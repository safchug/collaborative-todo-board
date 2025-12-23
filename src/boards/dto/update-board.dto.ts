import { IsString, IsOptional, IsBoolean, MaxLength } from "class-validator";

export class UpdateBoardDto {
  @IsString()
  @MaxLength(255)
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;

  @IsOptional()
  settings?: Record<string, any>;
}
