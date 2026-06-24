import { Controller, Get, NotFoundException, Param, Query } from "@nestjs/common";
import { find, list } from "../data/mock-store";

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
    return {
      homeGallery: [
        "/assets/gallery/qinguan-01.jpg",
        "/assets/gallery/qinguan-02.jpg",
        "/assets/gallery/qinguan-03.jpg",
        "/assets/gallery/qinguan-04.jpg",
        "/assets/gallery/qinguan-05.jpg",
        "/assets/gallery/qinguan-06.jpg",
        "/assets/gallery/qinguan-07.jpg",
        "/assets/gallery/qinguan-08.jpg",
        "/assets/gallery/qinguan-09.jpg"
      ],
      home: {
        qinguanIntro: "和合琴馆是一处以古琴为核心的东方文人生活空间。这里既有琴课、雅集与诗文，也有书房、庭院、民宿与山水行走，让学习古琴回到安静、审美与日常生活之中。",
        hostIntro: "琴馆由哲学家、诗人、旅行者与古琴家、诗人、教育者共同经营。一位以思想、诗文和山河路线打开远方，一位以古琴教学、考级辅导和琴学美育照亮近处。"
      },
      sections: {
        courses: {
          title: "古琴课程",
          subtitle: "从体验课到考级、教资与私教，先理解琴，再进入长期练习。",
          heroImage: "/assets/courses/course-01.jpg"
        },
        stays: {
          title: "文人民宿",
          subtitle: "可以居住的文人书房，也有可以慢下来的田园小院。",
          heroImage: "/assets/stays/stay-hero.jpg"
        },
        travel: {
          title: "游学旅行",
          subtitle: "古琴学习、诗文讲解、山水行走与私人路线定制。",
          heroImage: "/assets/travel/travel-hero.jpg"
        }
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
