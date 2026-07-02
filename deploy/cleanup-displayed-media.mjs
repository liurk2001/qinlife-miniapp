#!/usr/bin/env node
import { createRequire } from "module";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "fs";
import { basename, dirname, extname, join, resolve } from "path";

const require = createRequire(import.meta.url);
const appRoot = process.env.QINLIFE_APP_ROOT || "/opt/qinlife/app";
const args = new Set(process.argv.slice(2));
const execute = args.has("--delete");
const includeWebsite = args.has("--include-website");
const clearRefs = execute && !args.has("--keep-content-refs");
const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupDir = resolve(appRoot, "backups", `media-cleanup-${timestamp}`);
const mediaExt = /\.(jpe?g|png|webp|gif|mp4|m4v|mov|webm)$/i;

function loadEnv() {
  const envPath = resolve(appRoot, "deploy/env.production");
  if (!existsSync(envPath)) return {};
  return Object.fromEntries(readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#") && line.includes("="))
    .map((line) => {
      const index = line.indexOf("=");
      return [line.slice(0, index).trim(), line.slice(index + 1).trim().replace(/^["']|["']$/g, "")];
    }));
}

const env = { ...process.env, ...loadEnv() };

function contentStoreCandidates() {
  const configured = env.CONTENT_STORE_PATH
    ? [resolve(appRoot, "server", env.CONTENT_STORE_PATH), resolve(appRoot, env.CONTENT_STORE_PATH)]
    : [];
  return [
    ...configured,
    resolve(appRoot, "server/data/content-store.json"),
    resolve(appRoot, "deploy/data/content-store.json")
  ].filter((item, index, list) => list.indexOf(item) === index);
}

function uploadDirCandidates() {
  const configured = env.UPLOAD_DIR
    ? [resolve(appRoot, "server", env.UPLOAD_DIR), resolve(appRoot, env.UPLOAD_DIR)]
    : [];
  return [
    ...configured,
    resolve(appRoot, "server/data/uploads"),
    resolve(appRoot, "deploy/data/uploads")
  ].filter((item, index, list) => list.indexOf(item) === index);
}

function walkJson(value, output = new Set()) {
  if (typeof value === "string") {
    if (mediaExt.test(value)) output.add(value);
    return output;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => walkJson(item, output));
    return output;
  }
  if (value && typeof value === "object") {
    Object.values(value).forEach((item) => walkJson(item, output));
  }
  return output;
}

function clearMediaRefs(value) {
  if (typeof value === "string") {
    return mediaExt.test(value) ? "" : value;
  }
  if (Array.isArray(value)) {
    return value
      .map((item) => clearMediaRefs(item))
      .filter((item) => item !== "");
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clearMediaRefs(item)]));
  }
  return value;
}

function uploadFilenameFromUrl(value) {
  const matched = String(value).match(/\/api\/v1\/uploads\/([^?#\s]+)/);
  return matched ? decodeURIComponent(matched[1]) : "";
}

function decodeOssObject(filename) {
  const matched = filename.match(/^oss-([A-Za-z0-9_-]+)\.(?:jpe?g|png|webp|gif|mp4|m4v|mov|webm)$/i);
  if (!matched) return "";
  try {
    return Buffer.from(matched[1], "base64url").toString("utf8");
  } catch {
    return "";
  }
}

function getOssClient() {
  const bucket = env.OSS_BUCKET;
  const accessKeyId = env.OSS_ACCESS_KEY_ID || env.ALIBABA_CLOUD_ACCESS_KEY_ID;
  const accessKeySecret = env.OSS_ACCESS_KEY_SECRET || env.ALIBABA_CLOUD_ACCESS_KEY_SECRET;
  if (!bucket || !accessKeyId || !accessKeySecret) return null;
  const OSS = require(resolve(appRoot, "server/node_modules/ali-oss"));
  return new OSS({
    region: env.OSS_REGION || "oss-cn-chengdu",
    bucket,
    accessKeyId,
    accessKeySecret,
    endpoint: env.OSS_ENDPOINT || undefined,
    internal: env.OSS_INTERNAL === "true",
    secure: true
  });
}

function copyFileToBackup(filePath) {
  const relative = filePath.replace(appRoot, "").replace(/^\/+/, "");
  const target = resolve(backupDir, relative);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, readFileSync(filePath));
}

function collectWebsiteFiles() {
  const roots = [resolve(appRoot, "website/assets/images"), resolve(appRoot, "website/assets/videos")];
  const files = [];
  for (const root of roots) {
    if (!existsSync(root)) continue;
    for (const name of readdirSync(root)) {
      const filePath = join(root, name);
      if (statSync(filePath).isFile() && mediaExt.test(name)) files.push(filePath);
    }
  }
  return files;
}

const storePath = contentStoreCandidates().find(existsSync);
if (!storePath) {
  console.error("未找到 content-store.json，无法判断后台正在引用的展示素材。");
  process.exit(1);
}

const store = JSON.parse(readFileSync(storePath, "utf8"));
const mediaValues = [...walkJson(store)];
const uploadFilenames = [...new Set(mediaValues.map(uploadFilenameFromUrl).filter(Boolean))];
const localUploads = [];
for (const filename of uploadFilenames) {
  for (const dir of uploadDirCandidates()) {
    const filePath = resolve(dir, basename(filename));
    if (existsSync(filePath)) localUploads.push(filePath);
  }
}

const ossObjects = uploadFilenames.map(decodeOssObject).filter(Boolean);
const websiteFiles = includeWebsite ? collectWebsiteFiles() : [];

console.log(`模式：${execute ? "删除" : "预览"}`);
console.log(`内容数据：${storePath}`);
console.log(`后台内容仍引用素材 URL：${mediaValues.length}`);
console.log(`本地实际存在上传文件：${localUploads.length}`);
console.log(`后台内容引用的 OSS 对象：${ossObjects.length}`);
console.log(`展示页静态素材：${websiteFiles.length}`);
console.log(`清空内容引用：${clearRefs ? "是" : "否"}`);

console.log("\n== 本地上传文件 ==");
localUploads.forEach((item) => console.log(item));
console.log("\n== OSS 对象 ==");
ossObjects.forEach((item) => console.log(item));
if (includeWebsite) {
  console.log("\n== 展示页静态素材 ==");
  websiteFiles.forEach((item) => console.log(item));
}

if (!execute) {
  console.log("\n当前只是预览，不会删除。");
  console.log("如果上次删除后这里仍显示“后台内容仍引用素材 URL”，说明内容数据里旧链接还没清空。");
  console.log("执行 --delete 会删除文件，并默认清空内容数据里的图片/视频地址。");
  process.exit(0);
}

mkdirSync(backupDir, { recursive: true });
copyFileToBackup(storePath);
if (clearRefs) {
  writeFileSync(storePath, JSON.stringify(clearMediaRefs(store), null, 2));
}
for (const filePath of [...localUploads, ...websiteFiles]) {
  copyFileToBackup(filePath);
  rmSync(filePath, { force: true });
}

const oss = getOssClient();
if (oss && ossObjects.length) {
  for (const objectName of ossObjects) {
    await oss.delete(objectName);
  }
} else if (ossObjects.length) {
  console.warn("检测到 OSS 对象，但 OSS 环境变量不完整，未删除 OSS 文件。");
}

console.log(`已完成删除。备份目录：${backupDir}`);
