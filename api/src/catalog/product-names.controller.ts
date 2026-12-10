import { Body, Controller, Get, Post, Req } from "@nestjs/common";
import type { AuthenticatedRequest } from "../common/types/authenticated-request";
import { auditContextFrom } from "../common/utils/audit-context";
import { ApplyProductNamesDto } from "./dto/product-names.dto";
import { ProductNamesService } from "./product-names.service";

@Controller("admin/product-names")
export class AdminProductNamesController {
  constructor(private readonly names: ProductNamesService) {}

  @Get()
  proposals() {
    return this.names.proposals();
  }

  @Post("apply")
  apply(@Body() dto: ApplyProductNamesDto, @Req() request: AuthenticatedRequest) {
    return this.names.apply(dto, auditContextFrom(request));
  }
}
