import { BadRequestException, Body, Controller, Headers, Post, UnauthorizedException } from "@nestjs/common";
import { issueAdminToken, issueUserToken, readUserToken } from "../common/token";
import { verifyAdminPassword } from "../data/admin-credentials";
import { list, upsertUserByOpenid } from "../data/mock-store";

type WechatSessionResponse = {
  openid?: string;
  session_key?: string;
  unionid?: string;
  errcode?: number;
  errmsg?: string;
};

type WechatAccessTokenResponse = {
  access_token?: string;
  expires_in?: number;
  errcode?: number;
  errmsg?: string;
};

type WechatPhoneResponse = {
  errcode?: number;
  errmsg?: string;
  phone_info?: {
    phoneNumber?: string;
    purePhoneNumber?: string;
    countryCode?: string;
  };
};

let accessTokenCache: { token: string; expiresAt: number } | null = null;
const miniAdminPhones = ["18982339090", "19728723235"];
const noDeleteMiniAdminPhones = ["19728723235"];

function wechatAppId() {
  return process.env.WECHAT_APPID || process.env.WECHAT_APP_ID || "";
}

function wechatSecret() {
  return process.env.WECHAT_SECRET || process.env.WECHAT_APP_SECRET || "";
}

function bearerToken(header = "") {
  return header.replace(/^Bearer\s+/i, "");
}

function wechatConfigured() {
  return Boolean(wechatAppId() && wechatSecret());
}

function normalizePhone(phone = "") {
  return String(phone).replace(/[^\d+]/g, "");
}

function validateManualProfile(body: { nickname?: string; phone?: string; phoneCountryCode?: string; gender?: string; wechatId?: string }) {
  const nickname = String(body.nickname || "").trim();
  const phoneCountryCode = body.phoneCountryCode || "+86";
  const phone = normalizePhone(body.phone || "");
  const gender = String(body.gender || "").trim();
  if (!nickname) throw new BadRequestException("请填写昵称");
  if (!["男", "女"].includes(gender)) throw new BadRequestException("请选择性别");
  if (phoneCountryCode === "+86" && !/^1[3-9]\d{9}$/.test(phone)) {
    throw new BadRequestException("请填写正确的大陆手机号");
  }
  if (phoneCountryCode !== "+86" && !/^\d{5,20}$/.test(phone)) {
    throw new BadRequestException("请填写正确的电话号码");
  }
  return { nickname, phone, phoneCountryCode, gender, wechatId: String(body.wechatId || "").trim() };
}

async function fetchWechatAccessToken() {
  if (accessTokenCache && accessTokenCache.expiresAt > Date.now() + 60_000) {
    return accessTokenCache.token;
  }
  const appid = wechatAppId();
  const secret = wechatSecret();
  const url = new URL("https://api.weixin.qq.com/cgi-bin/token");
  url.searchParams.set("grant_type", "client_credential");
  url.searchParams.set("appid", appid);
  url.searchParams.set("secret", secret);
  const response = await fetch(url);
  const body = await response.json() as WechatAccessTokenResponse;
  if (!response.ok || body.errcode || !body.access_token) {
    throw new UnauthorizedException(body.errmsg || "微信 access_token 获取失败");
  }
  accessTokenCache = {
    token: body.access_token,
    expiresAt: Date.now() + Math.max(Number(body.expires_in || 7200) - 300, 60) * 1000
  };
  return accessTokenCache.token;
}

async function fetchWechatPhone(code: string) {
  const accessToken = await fetchWechatAccessToken();
  const url = new URL("https://api.weixin.qq.com/wxa/business/getuserphonenumber");
  url.searchParams.set("access_token", accessToken);
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code })
  });
  const body = await response.json() as WechatPhoneResponse;
  if (!response.ok || body.errcode || !body.phone_info?.phoneNumber) {
    throw new UnauthorizedException(body.errmsg || "手机号授权失败");
  }
  return body.phone_info;
}

@Controller("auth")
export class AuthController {
  @Post("mock-login")
  mockLogin() {
    return {
      token: "mock-user-token",
      user: {
        id: 1,
        openid: "mock-openid",
        nickname: "琴馆访客"
      }
    };
  }

  @Post("wechat-login")
  async wechatLogin(@Body() body: { code?: string; nickname?: string; avatarUrl?: string; phone?: string; phoneCountryCode?: string; gender?: string; wechatId?: string }) {
    if (!body.code) {
      throw new BadRequestException("缺少微信登录 code");
    }
    const profile = validateManualProfile(body);

    const appid = wechatAppId();
    const secret = wechatSecret();
    if (appid && secret) {
      const url = new URL("https://api.weixin.qq.com/sns/jscode2session");
      url.searchParams.set("appid", appid);
      url.searchParams.set("secret", secret);
      url.searchParams.set("js_code", body.code);
      url.searchParams.set("grant_type", "authorization_code");
      const response = await fetch(url);
      const session = await response.json() as WechatSessionResponse;
      if (!response.ok || session.errcode) {
        throw new UnauthorizedException(session.errmsg || "微信登录失败");
      }
      const openid = session.openid || "";
      const user = upsertUserByOpenid(openid, {
        unionid: session.unionid || "",
        nickname: profile.nickname,
        avatarUrl: body.avatarUrl || "",
        phone: profile.phone,
        phoneCountryCode: profile.phoneCountryCode,
        gender: profile.gender,
        wechatId: profile.wechatId,
        loginMode: "wechat",
        lastLoginAt: new Date().toISOString()
      });
      return {
        token: issueUserToken(openid),
        user,
        mode: "wechat"
      };
    }

    const mockOpenid = `mock-${body.code}`;
    const user = upsertUserByOpenid(mockOpenid, {
      nickname: profile.nickname,
      avatarUrl: body.avatarUrl || "",
      phone: profile.phone,
      phoneCountryCode: profile.phoneCountryCode,
      gender: profile.gender,
      wechatId: profile.wechatId,
      loginMode: "mock",
      lastLoginAt: new Date().toISOString()
    });
    return {
      token: issueUserToken(mockOpenid),
      user,
      mode: "mock",
      phase: "未配置 WECHAT_APPID/WECHAT_SECRET，当前返回 mock 用户。"
    };
  }

  @Post("wechat-phone")
  async wechatPhone(@Body() body: { code?: string; encryptedData?: string; iv?: string }, @Headers("authorization") authorization?: string) {
    if (!body.code && (!body.encryptedData || !body.iv)) {
      throw new BadRequestException("缺少手机号授权参数");
    }

    const userToken = readUserToken(bearerToken(authorization));
    if (body.code && wechatConfigured()) {
      const phoneInfo = await fetchWechatPhone(body.code);
      const phone = phoneInfo.phoneNumber || phoneInfo.purePhoneNumber || "";
      const user = userToken?.openid ? upsertUserByOpenid(userToken.openid, {
        phone,
        phoneCountryCode: phoneInfo.countryCode || "",
        phoneBoundAt: new Date().toISOString()
      }) : undefined;
      return {
        phone,
        countryCode: phoneInfo.countryCode || "",
        user,
        mode: "wechat"
      };
    }

    const user = userToken?.openid ? upsertUserByOpenid(userToken.openid, {
      phoneBoundAt: new Date().toISOString(),
      phoneAuthMode: "mock"
    }) : undefined;
    return {
      phone: "",
      user,
      mode: "reserved",
      phase: "未配置 WECHAT_APPID/WECHAT_SECRET，手机号授权仅记录预留状态。"
    };
  }

  @Post("admin-login")
  adminLogin(@Body() body: { username?: string; password?: string }) {
    const username = process.env.ADMIN_USERNAME || "admin";
    if (body.username !== username || !verifyAdminPassword(body.password || "")) {
      throw new UnauthorizedException("账号或密码错误");
    }
    return {
      token: issueAdminToken(username, { role: "admin", canDelete: true }),
      admin: {
        username,
        role: "admin",
        canDelete: true
      }
    };
  }

  @Post("mini-admin-login")
  miniAdminLogin(@Headers("authorization") authorization?: string) {
    const userToken = readUserToken(bearerToken(authorization));
    if (!userToken?.openid) {
      throw new UnauthorizedException("请先完成小程序登录");
    }
    const user = list("users").find((item) => String(item.openid || "") === userToken.openid);
    const phone = String(user?.phone || "").replace(/\D/g, "");
    if (!miniAdminPhones.includes(phone)) {
      throw new UnauthorizedException("当前账号无管理权限");
    }
    const canDelete = !noDeleteMiniAdminPhones.includes(phone);
    return {
      token: issueAdminToken(`mini-${phone}`, { role: "mini-admin", phone, canDelete }),
      admin: {
        username: `mini-${phone}`,
        role: "mini-admin",
        phone,
        canDelete
      }
    };
  }
}
