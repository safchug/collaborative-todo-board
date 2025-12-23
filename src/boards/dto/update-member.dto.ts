import { IsEnum, IsOptional } from "class-validator";
import { BoardRole } from "../entities/board-member.entity";

export class UpdateMemberDto {
  @IsEnum(BoardRole)
  @IsOptional()
  role?: BoardRole;

  @IsOptional()
  permissions?: Record<string, boolean>;
}
