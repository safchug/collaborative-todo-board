import { IsString, IsInt, IsOptional, MaxLength, Min } from "class-validator";

export class UpdateColumnDto {
  @IsString()
  @MaxLength(255)
  @IsOptional()
  name?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  position?: number;

  @IsInt()
  @IsOptional()
  @Min(1)
  wipLimit?: number;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  color?: string;
}
