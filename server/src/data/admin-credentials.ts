import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

type StoredCredential = {
  salt: string;
  hash: string;
  updatedAt: string;
};

const credentialPath = resolve(process.cwd(), process.env.ADMIN_CREDENTIAL_PATH || "/tmp/qinlife/admin-credential.json");

function initialPassword() {
  return process.env.ADMIN_PASSWORD || "admin123456";
}

function hashPassword(password: string, salt = randomBytes(16).toString("hex")): StoredCredential {
  return {
    salt,
    hash: scryptSync(password, salt, 64).toString("hex"),
    updatedAt: new Date().toISOString()
  };
}

function readCredential(): StoredCredential | null {
  if (!existsSync(credentialPath)) return null;
  try {
    return JSON.parse(readFileSync(credentialPath, "utf8")) as StoredCredential;
  } catch {
    return null;
  }
}

function writeCredential(credential: StoredCredential) {
  mkdirSync(dirname(credentialPath), { recursive: true });
  const tmpPath = `${credentialPath}.tmp`;
  writeFileSync(tmpPath, `${JSON.stringify(credential, null, 2)}\n`, "utf8");
  renameSync(tmpPath, credentialPath);
}

function verifyAgainstHash(password: string, credential: StoredCredential) {
  const actual = scryptSync(password, credential.salt, 64);
  const expected = Buffer.from(credential.hash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function verifyAdminPassword(password = "") {
  const credential = readCredential();
  if (credential?.salt && credential.hash) {
    return verifyAgainstHash(password, credential);
  }
  return password === initialPassword();
}

export function updateAdminPassword(currentPassword = "", nextPassword = "") {
  if (!verifyAdminPassword(currentPassword)) return false;
  writeCredential(hashPassword(nextPassword));
  return true;
}
