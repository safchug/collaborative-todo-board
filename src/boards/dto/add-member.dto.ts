import { IsString, IsEnum, IsOptional, IsUUID } from "class-validator";
import { BoardRole } from "../entities/board-member.entity";

export class AddMemberDto {
  @IsUUID()
  userId: string;

  @IsEnum(BoardRole)
  @IsOptional()
  role?: BoardRole;

  @IsOptional()
  permissions?: Record<string, boolean>;
}
