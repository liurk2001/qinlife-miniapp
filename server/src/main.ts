import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { json, urlencoded } from "express";
import { AppModule } from "./app.module";
import { ResponseInterceptor } from "./common/response.interceptor";
import { matchesUploadFilename, readUpload } from "./data/upload-storage";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(json({ limit: process.env.REQUEST_BODY_LIMIT || "20mb" }));
  app.use(urlencoded({ extended: true, limit: process.env.REQUEST_BODY_LIMIT || "20mb" }));
  app.use(async (request: { path?: string }, response: { setHeader: (name: string, value: string) => void; send: (body: Buffer) => void }, next: () => void) => {
    const rawPath = request.path || "";
    const filename = rawPath.startsWith("/") ? rawPath.slice(1) : rawPath;
    if (!matchesUploadFilename(filename)) {
      next();
      return;
    }
    const file = await readUpload(filename);
    if (!file) {
      next();
      return;
    }
    response.setHeader("Content-Type", file.contentType);
    response.setHeader("Cache-Control", process.env.UPLOAD_CACHE_CONTROL || "public, max-age=300");
    response.send(file.buffer);
  });
  app.setGlobalPrefix("api/v1");
  if (process.env.CORS_MODE !== "cloudbase-gateway") {
    app.enableCors();
  }
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalInterceptors(new ResponseInterceptor());
  await app.listen(Number(process.env.PORT || 3000), process.env.HOST || "127.0.0.1");
}

void bootstrap();
