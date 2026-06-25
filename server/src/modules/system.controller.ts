import { Controller, Get } from "@nestjs/common";

function enabled(value?: string) {
  return Boolean(value && value.trim());
}

function missing(keys: string[]) {
  return keys.filter((key) => !enabled(process.env[key]));
}

function mask(value?: string) {
  if (!value) return "";
  if (value.length <= 8) return "***";
  return `${value.slice(0, 4)}***${value.slice(-4)}`;
}

function check(keys: string[]) {
  const missed = missing(keys);
  return {
    ready: missed.length === 0,
    missing: missed
  };
}

@Controller("system")
export class SystemController {
  @Get("health")
  health() {
    return {
      ok: true,
      appEnv: process.env.APP_ENV || "local",
      checkedAt: new Date().toISOString()
    };
  }

  @Get("readiness")
  readiness() {
    const wechatIdentity = check(["WECHAT_APPID", "WECHAT_SECRET"]);
    const payment = check(["WECHAT_MCH_ID", "WECHAT_API_V3_KEY", "WECHAT_NOTIFY_URL", "WECHAT_MCH_SERIAL_NO", "WECHAT_PRIVATE_KEY_PATH"]);
    const storage = check(["UPLOAD_DIR"]);
    const server = check(["BASE_API_URL", "JWT_SECRET"]);
    const release = check(["MINIAPP_REQUEST_DOMAIN", "MINIAPP_PRIVACY_VERSION"]);
    return {
      appEnv: process.env.APP_ENV || "local",
      publicConfig: {
        baseApiUrl: process.env.BASE_API_URL || "",
        miniappRequestDomain: process.env.MINIAPP_REQUEST_DOMAIN || "",
        miniappPrivacyVersion: process.env.MINIAPP_PRIVACY_VERSION || "",
        wechatAppid: mask(process.env.WECHAT_APPID || process.env.WECHAT_APP_ID || ""),
        wechatMchId: mask(process.env.WECHAT_MCH_ID || "")
      },
      checks: {
        wechatLogin: {
          ...wechatIdentity,
          next: "真机调用 wx.login 后，请确认返回 mode=wechat 且后台用户管理出现 openid。"
        },
        wechatPhone: {
          ...wechatIdentity,
          next: "真机点击授权手机号后，请确认后台用户管理出现手机号绑定时间。"
        },
        wechatPayment: {
          ...payment,
          next: "配置齐全后才能接入 APIv3 下单签名和回调验签。"
        },
        localStorage: {
          ...storage,
          next: "本地上传目录存在即可；生产建议替换为对象存储或 CDN。"
        },
        serverRuntime: {
          ...server,
          next: "生产环境必须使用 HTTPS 域名和强随机 JWT_SECRET。"
        },
        miniappRelease: {
          ...release,
          next: "微信公众平台需要配置合法 request 域名，并完成隐私保护指引。"
        }
      },
      phase: "phase-3-readiness"
    };
  }
}
