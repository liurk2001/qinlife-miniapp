import { BadRequestException, Body, Controller, Post, UnauthorizedException } from "@nestjs/common";
import { issueAdminToken } from "../common/token";

type WechatSessionResponse = {
  openid?: string;
  session_key?: string;
  unionid?: string;
  errcode?: number;
  errmsg?: string;
};

function wechatAppId() {
  return process.env.WECHAT_APPID || process.env.WECHAT_APP_ID || "";
}

function wechatSecret() {
  return process.env.WECHAT_SECRET || process.env.WECHAT_APP_SECRET || "";
}

function issueUserToken(openid: string) {
  return `qinlife-user.${Buffer.from(JSON.stringify({ openid, ts: Date.now() })).toString("base64url")}`;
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
      return {
        token: issueUserToken(openid),
        user: {
          id: openid,
          openid,
          unionid: session.unionid || "",
          nickname: "琴馆访客"
        },
        mode: "wechat"
      };
    }

    return {
      token: issueUserToken(`mock-${body.code}`),
      user: {
        id: `mock-${body.code}`,
        openid: `mock-${body.code}`,
        nickname: "琴馆访客"
      },
      mode: "mock",
      phase: "未配置 WECHAT_APPID/WECHAT_SECRET，当前返回 mock 用户。"
    };
  }

  @Post("wechat-phone")
  wechatPhone(@Body() body: { code?: string; encryptedData?: string; iv?: string }) {
    if (!body.code && (!body.encryptedData || !body.iv)) {
      throw new BadRequestException("缺少手机号授权参数");
    }

    return {
      phone: "",
      mode: "reserved",
      phase: "手机号授权接口已预留；正式环境需接入微信 getPhoneNumber code 换取手机号。"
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
