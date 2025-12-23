import { IsString, IsOptional, IsBoolean, MaxLength } from "class-validator";

export class CreateBoardDto {
  @IsString()
  @MaxLength(255)
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;

  @IsOptional()
  settings?: Record<string, any>;
}
