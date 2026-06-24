import { Body, Controller, Post, UnauthorizedException } from "@nestjs/common";
import { issueAdminToken } from "../common/token";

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
  wechatLogin(@Body() body: { code?: string }) {
    return {
      token: "mock-wechat-token",
      user: {
        id: 1,
        openid: body.code ? `mock-${body.code}` : "mock-openid",
        nickname: "琴馆访客"
      },
      phase: "微信真实登录二期接入；一期仅返回 mock 用户。"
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
