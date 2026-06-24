import { Body, Controller, Delete, Get, NotFoundException, Param, Post, Put, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../common/admin.guard";
import { create, find, list, remove, ResourceName, update } from "../data/mock-store";

const resources: ResourceName[] = [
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
      inquiries: list("inquiries").length,
      orders: list("orders").length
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
    const row = update(assertResource(resource), Number(id), body);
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
