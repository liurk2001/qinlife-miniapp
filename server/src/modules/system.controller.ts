import { Controller, Get } from "@nestjs/common";

function enabled(value?: string) {
  return Boolean(value && value.trim());
}

function missing(keys: string[]) {
  return keys.filter((key) => !enabled(process.env[key]));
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
    const wechatMissing = missing(["WECHAT_APPID", "WECHAT_SECRET"]);
    const paymentMissing = missing(["WECHAT_MCH_ID", "WECHAT_API_V3_KEY", "WECHAT_NOTIFY_URL"]);
    const storageMissing = missing(["UPLOAD_DIR"]);
    return {
      appEnv: process.env.APP_ENV || "local",
      checks: {
        wechatLogin: {
          ready: wechatMissing.length === 0,
          missing: wechatMissing
        },
        wechatPhone: {
          ready: wechatMissing.length === 0,
          missing: wechatMissing
        },
        wechatPayment: {
          ready: paymentMissing.length === 0,
          missing: paymentMissing
        },
        localStorage: {
          ready: storageMissing.length === 0,
          missing: storageMissing
        }
      },
      phase: "phase-3-readiness"
    };
  }
}
