import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { extname, resolve } from "path";

const uploadRoot = resolve(process.cwd(), process.env.UPLOAD_DIR || "data/uploads");

type RequestLike = {
  headers?: Record<string, string | string[] | undefined>;
};

type StoredUpload = {
  filename: string;
  size: number;
  url: string;
};

let cloudbaseApp: any;
let ossClient: any;

export const maxUploadBytes = Number(process.env.MAX_UPLOAD_BYTES || 90 * 1024 * 1024);

export function sanitizeFilename(filename: string) {
  return filename
    .replace(/[\\/]/g, "-")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

export function contentTypeFor(filename: string) {
  const ext = extname(filename).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  if (ext === ".mp4") return "video/mp4";
  if (ext === ".m4v") return "video/x-m4v";
  if (ext === ".mov") return "video/quicktime";
  if (ext === ".webm") return "video/webm";
  return "image/jpeg";
}

export function matchesUploadFilename(filename: string) {
  return (
    /^\d{10,}-.+\.(jpe?g|png|webp|gif|mp4|m4v|mov|webm)$/i.test(filename) ||
    /^cloud-[A-Za-z0-9_-]+\.(jpe?g|png|webp|gif|mp4|m4v|mov|webm)$/i.test(filename) ||
    /^oss-[A-Za-z0-9_-]+\.(jpe?g|png|webp|gif|mp4|m4v|mov|webm)$/i.test(filename)
  );
}

export function publicUploadUrl(filename: string, request?: RequestLike) {
  const host = headerValue(request?.headers?.["x-forwarded-host"]) || headerValue(request?.headers?.host);
  const proto = headerValue(request?.headers?.["x-forwarded-proto"]) || "https";
  if (host) {
    const publicProto = /(^|\.)dlhhqg\.cn(?::\d+)?$/.test(host) ? "https" : proto;
    return `${publicProto}://${host}/api/v1/uploads/${filename}`;
  }
  const base = process.env.BASE_API_URL || "";
  if (!base) return `/api/v1/uploads/${filename}`;
  return `${base.replace(/\/+$/, "")}/uploads/${filename}`;
}

export async function saveUpload(originalName: string, buffer: Buffer, request?: RequestLike): Promise<StoredUpload> {
  if (ossStorageEnabled()) {
    try {
      return await saveOssUpload(originalName, buffer, request);
    } catch (error) {
      console.error("[upload] Aliyun OSS upload failed, falling back to local storage", error);
      if (process.env.UPLOAD_STORAGE_STRICT === "true") {
        throw error;
      }
    }
  }

  if (cloudStorageEnabled()) {
    try {
      return await saveCloudUpload(originalName, buffer, request);
    } catch (error) {
      console.error("[upload] CloudBase storage upload failed, falling back to local storage", error);
      if (process.env.UPLOAD_STORAGE_STRICT === "true") {
        throw error;
      }
    }
  }
  return saveLocalUpload(originalName, buffer, request);
}

export async function readUpload(filename: string) {
  const ossObjectName = decodeOssFilename(filename);
  if (ossObjectName) {
    return readOssUpload(ossObjectName, filename);
  }

  const cloudFileID = decodeCloudFilename(filename);
  if (cloudFileID) {
    return readCloudUpload(cloudFileID, filename);
  }

  const safeName = sanitizeFilename(filename);
  const filePath = resolve(uploadRoot, safeName);
  if (!filePath.startsWith(uploadRoot) || !existsSync(filePath)) {
    return null;
  }
  return {
    contentType: contentTypeFor(safeName),
    buffer: readFileSync(filePath)
  };
}

function saveLocalUpload(originalName: string, buffer: Buffer, request?: RequestLike): StoredUpload {
  const safeOriginalName = sanitizeFilename(originalName || "upload.jpg");
  const filename = `${Date.now()}-${safeOriginalName || "upload.jpg"}`;
  mkdirSync(uploadRoot, { recursive: true });
  writeFileSync(resolve(uploadRoot, filename), buffer);
  return {
    filename,
    size: buffer.length,
    url: publicUploadUrl(filename, request)
  };
}

async function saveCloudUpload(originalName: string, buffer: Buffer, request?: RequestLike): Promise<StoredUpload> {
  const safeOriginalName = sanitizeFilename(originalName || "upload.jpg");
  const cloudPath = `${cloudUploadPrefix()}/${Date.now()}-${safeOriginalName || "upload.jpg"}`;
  const result = await getCloudbaseApp().uploadFile({
    cloudPath,
    fileContent: buffer
  });
  const fileID = String(result?.fileID || result?.fileId || cloudPath);
  const filename = encodeCloudFilename(fileID, safeOriginalName);
  return {
    filename,
    size: buffer.length,
    url: publicUploadUrl(filename, request)
  };
}

async function saveOssUpload(originalName: string, buffer: Buffer, request?: RequestLike): Promise<StoredUpload> {
  const safeOriginalName = sanitizeFilename(originalName || "upload.jpg");
  const objectName = `${ossUploadPrefix()}/${Date.now()}-${safeOriginalName || "upload.jpg"}`;
  await getOssClient().put(objectName, buffer, {
    headers: {
      "Content-Type": contentTypeFor(safeOriginalName)
    }
  });
  const filename = encodeOssFilename(objectName, safeOriginalName);
  return {
    filename,
    size: buffer.length,
    url: publicUploadUrl(filename, request)
  };
}

async function readOssUpload(objectName: string, filename: string) {
  const result = await getOssClient().get(objectName);
  const content = result?.content;
  if (!content) return null;
  return {
    contentType: result?.res?.headers?.["content-type"] || contentTypeFor(filename),
    buffer: Buffer.isBuffer(content) ? content : Buffer.from(content)
  };
}

async function readCloudUpload(fileID: string, filename: string) {
  const tempURL = await getCloudTempURL(fileID);
  const response = await fetch(tempURL);
  if (!response.ok) return null;
  return {
    contentType: response.headers.get("content-type") || contentTypeFor(filename),
    buffer: Buffer.from(await response.arrayBuffer())
  };
}

async function getCloudTempURL(fileID: string) {
  const app = getCloudbaseApp();
  const attempts = [
    () => app.getTempFileURL({ fileList: [fileID] }),
    () => app.getTempFileURL({ fileList: [{ fileID, maxAge: 600 }] })
  ];

  for (const attempt of attempts) {
    const result = await attempt();
    const item = Array.isArray(result?.fileList) ? result.fileList[0] : Array.isArray(result) ? result[0] : undefined;
    const url = item?.tempFileURL || item?.tempFileUrl || item?.download_url || item?.url;
    if (url) return String(url);
  }
  throw new Error("无法获取云存储临时访问地址");
}

function getCloudbaseApp() {
  if (cloudbaseApp) return cloudbaseApp;
  const env = process.env.CLOUDBASE_ENV_ID || process.env.TCB_ENV || process.env.SCF_NAMESPACE;
  if (!env) {
    throw new Error("缺少 CLOUDBASE_ENV_ID，无法使用云存储");
  }
  // Loaded lazily so local development can still run without CloudBase SDK installed.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const cloudbase = require("@cloudbase/node-sdk");
  const secretId = process.env.CLOUDBASE_SECRET_ID || process.env.TENCENTCLOUD_SECRETID || process.env.SECRETID;
  const secretKey = process.env.CLOUDBASE_SECRET_KEY || process.env.TENCENTCLOUD_SECRETKEY || process.env.SECRETKEY;
  const config: Record<string, unknown> = { env };
  if (secretId && secretKey) {
    config.secretId = secretId;
    config.secretKey = secretKey;
  }
  cloudbaseApp = cloudbase.init(config);
  return cloudbaseApp;
}

function cloudStorageEnabled() {
  return process.env.UPLOAD_STORAGE === "cloudbase";
}

function ossStorageEnabled() {
  return process.env.UPLOAD_STORAGE === "oss";
}

function cloudUploadPrefix() {
  return (process.env.CLOUDBASE_UPLOAD_PREFIX || "qinlife/uploads").replace(/^\/+|\/+$/g, "");
}

function ossUploadPrefix() {
  return (process.env.OSS_UPLOAD_PREFIX || "qinlife/uploads").replace(/^\/+|\/+$/g, "");
}

function getOssClient() {
  if (ossClient) return ossClient;
  const region = process.env.OSS_REGION || "oss-cn-chengdu";
  const bucket = process.env.OSS_BUCKET;
  const accessKeyId = process.env.OSS_ACCESS_KEY_ID || process.env.ALIBABA_CLOUD_ACCESS_KEY_ID;
  const accessKeySecret = process.env.OSS_ACCESS_KEY_SECRET || process.env.ALIBABA_CLOUD_ACCESS_KEY_SECRET;
  if (!bucket || !accessKeyId || !accessKeySecret) {
    throw new Error("缺少 OSS_BUCKET / OSS_ACCESS_KEY_ID / OSS_ACCESS_KEY_SECRET，无法使用阿里云 OSS");
  }
  // Loaded lazily so local development can still run without ali-oss installed.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const OSS = require("ali-oss");
  ossClient = new OSS({
    region,
    bucket,
    accessKeyId,
    accessKeySecret,
    endpoint: process.env.OSS_ENDPOINT || undefined,
    internal: process.env.OSS_INTERNAL === "true",
    secure: true
  });
  return ossClient;
}

function encodeCloudFilename(fileID: string, originalName: string) {
  const ext = extname(originalName).toLowerCase() || ".jpg";
  return `cloud-${Buffer.from(fileID).toString("base64url")}${ext}`;
}

function decodeCloudFilename(filename: string) {
  const matched = filename.match(/^cloud-([A-Za-z0-9_-]+)\.(?:jpe?g|png|webp|gif|mp4|m4v|mov|webm)$/i);
  if (!matched) return "";
  try {
    return Buffer.from(matched[1], "base64url").toString("utf8");
  } catch {
    return "";
  }
}

function encodeOssFilename(objectName: string, originalName: string) {
  const ext = extname(originalName).toLowerCase() || ".jpg";
  return `oss-${Buffer.from(objectName).toString("base64url")}${ext}`;
}

function decodeOssFilename(filename: string) {
  const matched = filename.match(/^oss-([A-Za-z0-9_-]+)\.(?:jpe?g|png|webp|gif|mp4|m4v|mov|webm)$/i);
  if (!matched) return "";
  try {
    return Buffer.from(matched[1], "base64url").toString("utf8");
  } catch {
    return "";
  }
}

function headerValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
