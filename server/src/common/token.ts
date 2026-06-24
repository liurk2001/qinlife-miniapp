const TOKEN_PREFIX = "qinlife-admin.";

export function issueAdminToken(username: string) {
  const payload = Buffer.from(JSON.stringify({ username, ts: Date.now() })).toString("base64url");
  return `${TOKEN_PREFIX}${payload}`;
}

export function isAdminToken(token?: string) {
  if (!token) return false;
  if (process.env.ADMIN_DEV_TOKEN && token === process.env.ADMIN_DEV_TOKEN) return true;
  return token.startsWith(TOKEN_PREFIX);
}
