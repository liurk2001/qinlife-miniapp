import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, Headers, NotFoundException, Param, Post, Put, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../common/admin.guard";
import { readAdminToken } from "../common/token";
import { updateAdminPassword } from "../data/admin-credentials";
import { create, exportStore, find, list, normalizeImport, remove, replaceStore, ResourceName, update } from "../data/mock-store";
import { updateOrderWithStatusGuard } from "../domain/order-state";

const resources: ResourceName[] = [
  "users",
  "hosts",
  "courses",
  "stays",
  "rooms",
  "travel-routes",
  "articles",
  "content-sources",
  "inquiries",
  "orders",
  "home-banners",
  "home-modules",
  "home-module-items",
  "site-settings",
  "display-settings",
  "content-sections",
  "qinguan-media",
  "website-pages",
  "website-media",
  "website-contacts"
];

function assertResource(name: string): ResourceName {
  if (!resources.includes(name as ResourceName)) {
    throw new NotFoundException("资源不存在");
  }
  return name as ResourceName;
}

function buildImportPreview(payload: unknown) {
  const current = exportStore();
  const incoming = normalizeImport(payload);
  return resources.map((resource) => {
    const currentCount = current[resource].length;
    const incomingCount = incoming[resource].length;
    return {
      resource,
      currentCount,
      incomingCount,
      delta: incomingCount - currentCount
    };
  });
}

function bearerToken(header = "") {
  return header.replace(/^Bearer\s+/i, "");
}

@Controller("admin")
@UseGuards(AdminGuard)
export class AdminController {
  @Get("dashboard")
  dashboard() {
    return {
      courses: list("courses").length,
      rooms: list("rooms").length,
      routes: list("travel-routes").length,
      articles: list("articles").length,
      siteSettings: list("site-settings").length,
      homeModules: list("home-modules").length,
      homeModuleItems: list("home-module-items").length,
      displaySettings: list("display-settings").length,
      sections: list("content-sections").length,
      websitePages: list("website-pages").length,
      websiteMedia: list("website-media").length,
      websiteContacts: list("website-contacts").length,
      users: list("users").length,
      inquiries: list("inquiries").length,
      orders: list("orders").length
    };
  }

  @Get("export")
  export() {
    return {
      exportedAt: new Date().toISOString(),
      version: "phase-2-json-store",
      data: exportStore()
    };
  }

  @Post("import/preview")
  importPreview(@Body() body: Record<string, unknown>) {
    return {
      checkedAt: new Date().toISOString(),
      resources: buildImportPreview(body.backup || body)
    };
  }

  @Post("import/restore")
  importRestore(@Body() body: Record<string, unknown>) {
    if (body.confirmText !== "确认恢复") {
      throw new BadRequestException("确认文字不正确");
    }
    const restored = replaceStore(body.backup || body);
    return {
      restoredAt: new Date().toISOString(),
      resources: resources.map((resource) => ({ resource, count: restored[resource].length }))
    };
  }

  @Post("password")
  changePassword(@Body() body: { currentPassword?: string; nextPassword?: string }) {
    const nextPassword = String(body.nextPassword || "");
    if (nextPassword.length < 8) {
      throw new BadRequestException("新密码至少需要 8 位");
    }
    if (!updateAdminPassword(String(body.currentPassword || ""), nextPassword)) {
      throw new BadRequestException("当前密码不正确");
    }
    return {
      updatedAt: new Date().toISOString()
    };
  }

  @Get(":resource")
  list(@Param("resource") resource: string) {
    return list(assertResource(resource));
  }

  @Post(":resource")
  create(@Param("resource") resource: string, @Body() body: Record<string, unknown>) {
    return create(assertResource(resource), body);
  }

  @Get(":resource/:id")
  detail(@Param("resource") resource: string, @Param("id") id: string) {
    const row = find(assertResource(resource), Number(id));
    if (!row) throw new NotFoundException("记录不存在");
    return row;
  }

  @Put(":resource/:id")
  update(@Param("resource") resource: string, @Param("id") id: string, @Body() body: Record<string, unknown>) {
    const safeResource = assertResource(resource);
    const row = safeResource === "orders"
      ? updateOrderWithStatusGuard(Number(id), body, "admin")
      : update(safeResource, Number(id), body);
    if (!row) throw new NotFoundException("记录不存在");
    return row;
  }

  @Delete(":resource/:id")
  delete(@Param("resource") resource: string, @Param("id") id: string, @Headers("authorization") authorization?: string) {
    const admin = readAdminToken(bearerToken(authorization));
    if (admin?.canDelete === false) {
      throw new ForbiddenException("当前管理员账号不允许删除");
    }
    const row = remove(assertResource(resource), Number(id));
    if (!row) throw new NotFoundException("记录不存在");
    return row;
  }
}
