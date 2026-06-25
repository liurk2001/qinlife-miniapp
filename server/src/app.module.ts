import { Module } from "@nestjs/common";
import { AdminController } from "./modules/admin.controller";
import { AuthController } from "./modules/auth.controller";
import { InquiryController } from "./modules/inquiry.controller";
import { OrderController } from "./modules/order.controller";
import { PaymentController } from "./modules/payment.controller";
import { PublicController } from "./modules/public.controller";
import { SystemController } from "./modules/system.controller";
import { UploadController } from "./modules/upload.controller";

@Module({
  controllers: [
    AuthController,
    PublicController,
    InquiryController,
    OrderController,
    PaymentController,
    SystemController,
    UploadController,
    AdminController
  ]
})
export class AppModule {}
