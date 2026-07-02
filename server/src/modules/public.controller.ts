import { Controller, Get, NotFoundException, Param, Query } from "@nestjs/common";
import { find, list } from "../data/mock-store";

function isVisible(item: Record<string, unknown>) {
  const status = String(item.status || "published");
  return ["published", "active"].includes(status);
}

function visibleList(resource: Parameters<typeof list>[0]) {
  return list(resource)
    .filter(isVisible)
    .sort((a, b) => {
      const orderA = Number(a.sortOrder ?? a.id ?? 0);
      const orderB = Number(b.sortOrder ?? b.id ?? 0);
      return orderA - orderB;
    });
}

function visibleFind(resource: Parameters<typeof list>[0], id: number) {
  const row = find(resource, id);
  return row && isVisible(row) ? row : undefined;
}

function homeSetting() {
  return visibleList("site-settings").find((item) => item.key === "home") || {};
}

function homeGallery(home: Record<string, unknown>) {
  const galleryImages = Array.isArray(home.galleryImages) ? home.galleryImages : [];
  const bannerImages = visibleList("home-banners")
    .map((item) => item.imageUrl)
    .filter(Boolean);
  return galleryImages.length ? galleryImages : bannerImages;
}

function homeBanners(home: Record<string, unknown>) {
  const banners = visibleList("home-banners");
  const galleryImages = Array.isArray(home.galleryImages) ? home.galleryImages : [];
  const bannerImages = banners.map((item) => item.imageUrl).filter(Boolean);
  const imageCount = Math.max(galleryImages.length, bannerImages.length);
  const sourceImages = Array.from({ length: imageCount }, (_, index) => galleryImages[index] || bannerImages[index]).filter(Boolean);
  return sourceImages.slice(0, 9).map((imageUrl, index) => {
    const banner = banners[index] || {};
    return {
      id: banner.id || index + 1,
      title: banner.title !== undefined ? banner.title : "在琴声里生活",
      subtitle: banner.subtitle !== undefined ? banner.subtitle : "在和合琴馆，听琴、读书、会友，也把生活慢慢安放下来。",
      imageUrl: banner.imageUrl || imageUrl,
      linkType: banner.linkType,
      linkId: banner.linkId,
      sortOrder: banner.sortOrder ?? (index + 1) * 10,
      status: banner.status || "active"
    };
  });
}

function sectionSetting(sectionKey: string) {
  return visibleList("content-sections").find((item) => item.sectionKey === sectionKey) || {};
}

function displaySettings() {
  return list("display-settings")
    .sort((a, b) => {
      const orderA = Number(a.sortOrder ?? a.id ?? 0);
      const orderB = Number(b.sortOrder ?? b.id ?? 0);
      return orderA - orderB;
    })
    .reduce((settings, item) => ({
    ...settings,
    [String(item.scopeKey || "")]: item
  }), {} as Record<string, Record<string, unknown>>);
}

@Controller()
export class PublicController {
  @Get("home")
  home() {
    return {
      banners: homeBanners(homeSetting()),
      featuredCourses: visibleList("courses").slice(0, 3),
      featuredStays: visibleList("stays"),
      featuredRoutes: visibleList("travel-routes").slice(0, 2),
      articles: visibleList("articles").slice(0, 3)
    };
  }

  @Get("content")
  content() {
    const home = homeSetting();
    return {
      homeGallery: homeGallery(home),
      homeBanners: homeBanners(home),
      home: {
        qinguanIntro: home.qinguanIntro,
        hostIntro: home.hostIntro
      },
      sections: {
        qinguan: sectionSetting("qinguan"),
        hosts: sectionSetting("hosts"),
        courses: sectionSetting("courses"),
        stays: sectionSetting("stays"),
        travel: sectionSetting("travel"),
        articles: sectionSetting("articles")
      },
      displaySettings: displaySettings(),
      homeModules: visibleList("home-modules"),
      homeModuleItems: visibleList("home-module-items"),
      qinguanMedia: visibleList("qinguan-media"),
      courses: visibleList("courses"),
      stays: visibleList("stays"),
      travel: visibleList("travel-routes"),
      articles: visibleList("articles")
    };
  }

  @Get("hosts")
  hosts() {
    return visibleList("hosts");
  }

  @Get("hosts/:id")
  host(@Param("id") id: string) {
    const row = visibleFind("hosts", Number(id));
    if (!row) throw new NotFoundException("主人资料不存在");
    return row;
  }

  @Get("courses")
  courses(@Query("type") type?: string) {
    const rows = visibleList("courses");
    return type ? rows.filter((item) => item.courseType === type) : rows;
  }

  @Get("courses/:id")
  course(@Param("id") id: string) {
    const row = visibleFind("courses", Number(id));
    if (!row) throw new NotFoundException("课程不存在");
    return row;
  }

  @Get("stays")
  stays() {
    return visibleList("stays");
  }

  @Get("rooms")
  rooms(@Query("propertyId") propertyId?: string) {
    const rows = visibleList("rooms");
    return propertyId ? rows.filter((item) => Number(item.propertyId) === Number(propertyId)) : rows;
  }

  @Get("rooms/:id")
  room(@Param("id") id: string) {
    const row = visibleFind("rooms", Number(id));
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
    return visibleList("travel-routes");
  }

  @Get("travel-routes/:id")
  travelRoute(@Param("id") id: string) {
    const row = visibleFind("travel-routes", Number(id));
    if (!row) throw new NotFoundException("路线不存在");
    return row;
  }

  @Get("articles")
  articles(@Query("sourceType") sourceType?: string) {
    const rows = visibleList("articles");
    return sourceType ? rows.filter((item) => item.articleType === sourceType) : rows;
  }

  @Get("articles/:id")
  article(@Param("id") id: string) {
    const row = visibleFind("articles", Number(id));
    if (!row) throw new NotFoundException("文章不存在");
    return row;
  }

  @Get("content-sources")
  contentSources() {
    return visibleList("content-sources");
  }

  @Get("qinguan-media")
  qinguanMedia() {
    return visibleList("qinguan-media");
  }

  @Get("website-display")
  websiteDisplay() {
    return {
      pages: visibleList("website-pages"),
      media: visibleList("website-media"),
      contacts: visibleList("website-contacts")
    };
  }
}
