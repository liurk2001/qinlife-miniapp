import { BadRequestException, Body, Controller, Headers, Post, UnauthorizedException } from "@nestjs/common";
import { issueAdminToken, issueUserToken, readUserToken } from "../common/token";
import { upsertUserByOpenid } from "../data/mock-store";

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
  async wechatLogin(@Body() body: { code?: string }) {
    if (!body.code) {
      throw new BadRequestException("缺少微信登录 code");
    }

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
        nickname: "琴馆访客",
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
      nickname: "琴馆访客",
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
    const password = process.env.ADMIN_PASSWORD || "admin123456";
    if (body.username !== username || body.password !== password) {
      throw new UnauthorizedException("账号或密码错误");
    }
    return {
      token: issueAdminToken(username),
      admin: {
        username,
        role: "admin"
      }
    };
  }
}
