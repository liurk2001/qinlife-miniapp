import { BadRequestException, Body, Controller, Get, Param, Post, Res, UseGuards } from "@nestjs/common";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { extname, resolve } from "path";
import { AdminGuard } from "../common/admin.guard";

const uploadRoot = resolve(process.cwd(), process.env.UPLOAD_DIR || "data/uploads");
const maxUploadBytes = Number(process.env.MAX_UPLOAD_BYTES || 5 * 1024 * 1024);

function sanitizeFilename(filename: string) {
  return filename
    .replace(/[\\/]/g, "-")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function contentTypeFor(filename: string) {
  const ext = extname(filename).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  return "image/jpeg";
}

@Controller()
export class UploadController {
  @Post("admin/uploads")
  @UseGuards(AdminGuard)
  upload(@Body() body: { filename?: string; base64?: string }) {
    if (!body.base64) {
      throw new BadRequestException("缺少图片内容");
    }

    const base64 = body.base64.includes(",") ? body.base64.split(",").pop() || "" : body.base64;
    const buffer = Buffer.from(base64, "base64");
    if (!buffer.length) {
      throw new BadRequestException("图片内容为空");
    }
    if (buffer.length > maxUploadBytes) {
      throw new BadRequestException("图片超过大小限制");
    }

    const originalName = sanitizeFilename(body.filename || "upload.jpg");
    const filename = `${Date.now()}-${originalName || "upload.jpg"}`;
    mkdirSync(uploadRoot, { recursive: true });
    writeFileSync(resolve(uploadRoot, filename), buffer);

    return {
      filename,
      size: buffer.length,
      url: `/api/v1/uploads/${filename}`
    };
  }

  @Get("uploads/:filename")
  serve(@Param("filename") filename: string, @Res() response: { setHeader: (name: string, value: string) => void; status: (code: number) => { send: (body: string) => void }; send: (body: Buffer) => void }) {
    const safeName = sanitizeFilename(filename);
    const filePath = resolve(uploadRoot, safeName);
    if (!filePath.startsWith(uploadRoot) || !existsSync(filePath)) {
      response.status(404).send("not found");
      return;
    }
    response.setHeader("Content-Type", contentTypeFor(safeName));
    response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    response.send(readFileSync(filePath));
  }
}
