import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { isAdminToken } from "./token";

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ headers: Record<string, string | undefined> }>();
    const header = request.headers.authorization || "";
    const token = header.replace(/^Bearer\s+/i, "");
    if (!isAdminToken(token)) {
      throw new UnauthorizedException("管理员登录已过期");
    }
    return true;
  }
}
