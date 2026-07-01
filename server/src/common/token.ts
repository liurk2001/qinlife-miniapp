import { createHmac, timingSafeEqual } from "crypto";

const ADMIN_TOKEN_PREFIX = "qinlife-admin.";
const USER_TOKEN_PREFIX = "qinlife-user.";

type TokenPayload = {
  type: "admin" | "user";
  username?: string;
  role?: string;
  phone?: string;
  canDelete?: boolean;
  openid?: string;
  ts: number;
  exp: number;
};

function jwtSecret() {
  return process.env.JWT_SECRET || "local-dev-secret-change-before-production";
}

function ttlSeconds() {
  return Number(process.env.JWT_EXPIRES_IN_SECONDS || 7 * 24 * 60 * 60);
}

function sign(payload: string) {
  return createHmac("sha256", jwtSecret()).update(payload).digest("base64url");
}

function issueToken(prefix: string, payload: Omit<TokenPayload, "ts" | "exp">) {
  const now = Math.floor(Date.now() / 1000);
  const encoded = Buffer.from(JSON.stringify({ ...payload, ts: now, exp: now + ttlSeconds() })).toString("base64url");
  return `${prefix}${encoded}.${sign(encoded)}`;
}

function readToken(prefix: string, token?: string): TokenPayload | null {
  if (!token || !token.startsWith(prefix)) return null;
  const value = token.slice(prefix.length);
  const [encoded, signature] = value.split(".");
  if (!encoded || !signature) return null;
  const expected = sign(encoded);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as TokenPayload;
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function issueAdminToken(username: string, options: { role?: string; phone?: string; canDelete?: boolean } = {}) {
  return issueToken(ADMIN_TOKEN_PREFIX, { type: "admin", username, ...options });
}

export function issueUserToken(openid: string) {
  return issueToken(USER_TOKEN_PREFIX, { type: "user", openid });
}

export function isAdminToken(token?: string) {
  if (!token) return false;
  if (process.env.ADMIN_DEV_TOKEN && token === process.env.ADMIN_DEV_TOKEN) return true;
  const payload = readToken(ADMIN_TOKEN_PREFIX, token);
  if (payload?.type === "admin" && payload.username) return true;
  return token.startsWith(ADMIN_TOKEN_PREFIX) && !token.includes(".");
}

export function readAdminToken(token?: string) {
  const payload = readToken(ADMIN_TOKEN_PREFIX, token);
  if (payload?.type === "admin" && payload.username) return payload;
  if (process.env.ADMIN_DEV_TOKEN && token === process.env.ADMIN_DEV_TOKEN) {
    return { type: "admin" as const, username: "dev-token", role: "admin", canDelete: true, ts: 0, exp: 0 };
  }
  if (token?.startsWith(ADMIN_TOKEN_PREFIX) && !token.includes(".")) {
    return { type: "admin" as const, username: "legacy-admin", role: "admin", canDelete: true, ts: 0, exp: 0 };
  }
  return null;
}

export function readUserToken(token?: string) {
  const payload = readToken(USER_TOKEN_PREFIX, token);
  if (payload?.type === "user" && payload.openid) return payload;
  if (token?.startsWith(USER_TOKEN_PREFIX) && !token.includes(".")) {
    try {
      const raw = token.slice(USER_TOKEN_PREFIX.length);
      const legacy = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as { openid?: string };
      if (legacy.openid) return { type: "user" as const, openid: legacy.openid, ts: 0, exp: 0 };
    } catch {
      return null;
    }
  }
  return null;
}

export function readBearerUser(authorization = "") {
  return readUserToken(authorization.replace(/^Bearer\s+/i, ""));
}
