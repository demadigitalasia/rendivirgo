import { ArrayMaxSize, ArrayMinSize, IsArray, IsString, MaxLength, ValidateNested } from "class-validator";
import { Type } from "class-transformer";

export class ApplyProductNameItemDto {
  @IsString()
  @MaxLength(60)
  id: string;

  @IsString()
  @MaxLength(160)
  expectedName: string;
}

export class ApplyProductNamesDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(300)
  @ValidateNested({ each: true })
  @Type(() => ApplyProductNameItemDto)
  items: ApplyProductNameItemDto[];
}
