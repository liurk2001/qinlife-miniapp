import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../common/admin.guard";
import { create, list } from "../data/mock-store";

@Controller("inquiries")
export class InquiryController {
  @Post()
  create(@Body() body: Record<string, unknown>) {
    return create("inquiries", {
      inquiryType: body.type || body.inquiryType || "custom",
      status: "pending",
      ...body
    });
  }

  @Get()
  @UseGuards(AdminGuard)
  list() {
    return list("inquiries");
  }
}
