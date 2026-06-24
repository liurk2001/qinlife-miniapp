import { Controller, Get, NotFoundException, Param, Query } from "@nestjs/common";
import { find, list } from "../data/mock-store";

function homeSetting() {
  return list("site-settings").find((item) => item.key === "home") || {};
}

function sectionSetting(sectionKey: string) {
  return list("content-sections").find((item) => item.sectionKey === sectionKey) || {};
}

@Controller()
export class PublicController {
  @Get("home")
  home() {
    return {
      banners: list("home-banners"),
      featuredCourses: list("courses").slice(0, 3),
      featuredStays: list("stays"),
      featuredRoutes: list("travel-routes").slice(0, 2),
      articles: list("articles").slice(0, 3)
    };
  }

  @Get("content")
  content() {
    const home = homeSetting();
    return {
      homeGallery: home.galleryImages || [],
      home: {
        qinguanIntro: home.qinguanIntro,
        hostIntro: home.hostIntro
      },
      sections: {
        courses: sectionSetting("courses"),
        stays: sectionSetting("stays"),
        travel: sectionSetting("travel")
      },
      courses: list("courses"),
      stays: list("stays"),
      travel: list("travel-routes"),
      articles: list("articles")
    };
  }

  @Get("hosts")
  hosts() {
    return list("hosts");
  }

  @Get("hosts/:id")
  host(@Param("id") id: string) {
    const row = find("hosts", Number(id));
    if (!row) throw new NotFoundException("主人资料不存在");
    return row;
  }

  @Get("courses")
  courses(@Query("type") type?: string) {
    const rows = list("courses");
    return type ? rows.filter((item) => item.courseType === type) : rows;
  }

  @Get("courses/:id")
  course(@Param("id") id: string) {
    const row = find("courses", Number(id));
    if (!row) throw new NotFoundException("课程不存在");
    return row;
  }

  @Get("stays")
  stays() {
    return list("stays");
  }

  @Get("rooms")
  rooms(@Query("propertyId") propertyId?: string) {
    const rows = list("rooms");
    return propertyId ? rows.filter((item) => Number(item.propertyId) === Number(propertyId)) : rows;
  }

  @Get("rooms/:id")
  room(@Param("id") id: string) {
    const row = find("rooms", Number(id));
    if (!row) throw new NotFoundException("房间不存在");
    return row;
  }

  @Get("rooms/:id/calendar")
  calendar(@Param("id") id: string) {
    return [
      { roomId: Number(id), date: new Date().toISOString().slice(0, 10), status: "available", stock: 1 }
    ];
  }

  @Get("travel-routes")
  travelRoutes() {
    return list("travel-routes");
  }

  @Get("travel-routes/:id")
  travelRoute(@Param("id") id: string) {
    const row = find("travel-routes", Number(id));
    if (!row) throw new NotFoundException("路线不存在");
    return row;
  }

  @Get("articles")
  articles(@Query("sourceType") sourceType?: string) {
    const rows = list("articles");
    return sourceType ? rows.filter((item) => item.articleType === sourceType) : rows;
  }

  @Get("articles/:id")
  article(@Param("id") id: string) {
    const row = find("articles", Number(id));
    if (!row) throw new NotFoundException("文章不存在");
    return row;
  }

  @Get("content-sources")
  contentSources() {
    return list("content-sources");
  }
}
