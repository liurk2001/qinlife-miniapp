import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const nodeBinDir = path.dirname(process.execPath);
const binDir = path.join(rootDir, "node_modules", ".bin");
const serverPort = process.env.PORT || "3000";
const adminPort = process.env.ADMIN_PORT || "5173";
const apiBaseUrl = `http://localhost:${serverPort}/api/v1`;

function localIp() {
  const nets = os.networkInterfaces();
  for (const rows of Object.values(nets)) {
    for (const row of rows || []) {
      if (row.family === "IPv4" && !row.internal) return row.address;
    }
  }
  return "";
}

function bin(name) {
  const suffix = process.platform === "win32" ? ".cmd" : "";
  const file = path.join(binDir, `${name}${suffix}`);
  if (!existsSync(file)) {
    throw new Error(`缺少 ${name}，请先安装依赖`);
  }
  return file;
}

function hasViteRuntime() {
  const viteDir = path.join(rootDir, "node_modules", "vite");
  const esbuildNestedDir = path.join(viteDir, "node_modules", "esbuild");
  const esbuildNested = path.join(esbuildNestedDir, "index.js");
  const esbuildHoisted = path.join(rootDir, "node_modules", "esbuild", "lib", "main.js");
  if (!existsSync(viteDir)) return false;
  if (existsSync(esbuildNestedDir)) return existsSync(esbuildNested);
  return existsSync(esbuildHoisted);
}

function run(label, command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      PATH: `${nodeBinDir}:${binDir}:${process.env.PATH || ""}`,
      ADMIN_DEV_TOKEN: process.env.ADMIN_DEV_TOKEN || "local-admin-token",
      CONTENT_STORE_PATH: process.env.CONTENT_STORE_PATH || "data/content-store.json",
      UPLOAD_DIR: process.env.UPLOAD_DIR || "data/uploads",
      WECHAT_APPID: process.env.WECHAT_APPID || "",
      WECHAT_SECRET: process.env.WECHAT_SECRET || "",
      PORT: serverPort,
      HOST: process.env.HOST || "0.0.0.0"
    }
  });

  child.stdout.on("data", (chunk) => process.stdout.write(`[${label}] ${chunk}`));
  child.stderr.on("data", (chunk) => process.stderr.write(`[${label}] ${chunk}`));
  child.on("exit", (code) => {
    if (code && code !== 0) {
      console.error(`[${label}] exited with code ${code}`);
    }
  });
  return child;
}

const ip = localIp();
const children = [
  run("server", bin("nest"), ["start", "--watch"], path.join(rootDir, "server"))
];

if (hasViteRuntime()) {
  children.push(run("admin", bin("vite"), ["--host", "0.0.0.0", "--port", adminPort], path.join(rootDir, "admin")));
} else {
  console.warn("网页后台依赖不完整，暂未启动 admin。请在 qinlife-miniapp 目录执行 npm install 后再运行本脚本。");
}

console.log(`
和合琴馆第二期本地联调已启动

后端 API: ${apiBaseUrl}
网页后台: http://localhost:${adminPort}
后台账号: admin / admin123456

小程序端开启后端模式：
进入「我的」，输入白名单管理号码，打开「本地联调设置」并填写：
${apiBaseUrl}

开发者工具控制台备用命令：
wx.setStorageSync("qinlifeApiEnabled", true)
wx.setStorageSync("qinlifeApiBaseUrl", "${apiBaseUrl}")

恢复小程序离线模式：
wx.removeStorageSync("qinlifeApiEnabled")
wx.removeStorageSync("qinlifeApiBaseUrl")

${ip ? `真机调试同一 Wi-Fi 可尝试：http://${ip}:${serverPort}/api/v1` : "未检测到局域网 IP"}

按 Ctrl+C 停止后端和后台。
`);

function shutdown() {
  children.forEach((child) => child.kill("SIGTERM"));
  setTimeout(() => process.exit(0), 300);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
