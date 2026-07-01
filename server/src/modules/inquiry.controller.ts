import { Body, Controller, Get, Headers, Post, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../common/admin.guard";
import { readBearerUser } from "../common/token";
import { create, list, upsertUserByOpenid } from "../data/mock-store";

@Controller("inquiries")
export class InquiryController {
  @Post()
  create(@Body() body: Record<string, unknown>, @Headers("authorization") authorization?: string) {
    const user = readBearerUser(authorization);
    const row = create("inquiries", {
      inquiryType: body.type || body.inquiryType || "custom",
      status: "pending",
      userOpenid: user?.openid || "",
      userType: user?.openid ? "wechat" : "guest",
      ...body
    }) as Record<string, unknown>;
    if (user?.openid) {
      const userInquiries = list("inquiries").filter((inquiry) => String(inquiry.userOpenid || "") === user.openid);
      upsertUserByOpenid(user.openid, {
        wechatId: body.wechat || "",
        inquiryCount: userInquiries.length,
        lastInquiryAt: row.createdAt,
        lastInquiryType: row.inquiryType,
        lastInquiryStatus: row.status
      });
    }
    return row;
  }

  @Get()
  @UseGuards(AdminGuard)
  list() {
    return list("inquiries");
  }
}
