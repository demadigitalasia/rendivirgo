import { Module } from "@nestjs/common";
import { SettingsModule } from "../settings/settings.module";
import { AdminMaterialInquiriesController, MaterialInquiriesController } from "./inquiries.controller";
import { InquiriesService } from "./inquiries.service";

@Module({
  imports: [SettingsModule],
  controllers: [MaterialInquiriesController, AdminMaterialInquiriesController],
  providers: [InquiriesService],
})
export class InquiriesModule {}
