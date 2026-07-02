import { BadRequestException, Body, Controller, Get, Param, Post, Req, Res, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { AdminGuard } from "../common/admin.guard";
import { maxUploadBytes, readUpload, sanitizeFilename, saveUpload } from "../data/upload-storage";

type RequestLike = {
  headers?: Record<string, string | string[] | undefined>;
};

@Controller()
export class UploadController {
  @Post("admin/uploads/file")
  @UseGuards(AdminGuard)
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: maxUploadBytes } }))
  async uploadFile(@UploadedFile() file: { originalname?: string; buffer?: Buffer; size?: number }, @Req() request?: RequestLike) {
    if (!file?.buffer?.length) {
      throw new BadRequestException("缺少文件内容");
    }
    if (file.buffer.length > maxUploadBytes) {
      throw new BadRequestException("文件超过大小限制");
    }
    return saveUpload(sanitizeFilename(file.originalname || "upload.jpg"), file.buffer, request);
  }

  @Post("admin/uploads")
  @UseGuards(AdminGuard)
  async upload(@Body() body: { filename?: string; base64?: string }, @Req() request?: RequestLike) {
    if (!body.base64) {
      throw new BadRequestException("缺少文件内容");
    }

    const base64 = body.base64.includes(",") ? body.base64.split(",").pop() || "" : body.base64;
    const buffer = Buffer.from(base64, "base64");
    if (!buffer.length) {
      throw new BadRequestException("文件内容为空");
    }
    if (buffer.length > maxUploadBytes) {
      throw new BadRequestException("文件超过大小限制");
    }

    return saveUpload(sanitizeFilename(body.filename || "upload.jpg"), buffer, request);
  }

  @Get("uploads/:filename")
  async serve(@Param("filename") filename: string, @Res() response: { setHeader: (name: string, value: string) => void; status: (code: number) => { send: (body: string) => void }; send: (body: Buffer) => void }) {
    const file = await readUpload(filename);
    if (!file) {
      response.status(404).send("not found");
      return;
    }
    response.setHeader("Content-Type", file.contentType);
    response.setHeader("Cache-Control", process.env.UPLOAD_CACHE_CONTROL || "public, max-age=300");
    response.send(file.buffer);
  }
}
