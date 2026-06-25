import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Post, Put, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../common/admin.guard";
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
  "site-settings",
  "content-sections"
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
      sections: list("content-sections").length,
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
  delete(@Param("resource") resource: string, @Param("id") id: string) {
    const row = remove(assertResource(resource), Number(id));
    if (!row) throw new NotFoundException("记录不存在");
    return row;
  }
}
