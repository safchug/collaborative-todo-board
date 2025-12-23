import { IsString, IsInt, IsOptional, MaxLength, Min } from "class-validator";

export class CreateColumnDto {
  @IsString()
  @MaxLength(255)
  name: string;

  @IsInt()
  @Min(0)
  position: number;

  @IsInt()
  @IsOptional()
  @Min(1)
  wipLimit?: number;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  color?: string;
}
