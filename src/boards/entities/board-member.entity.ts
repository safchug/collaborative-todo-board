import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from "typeorm";
import { Board } from "./board.entity";

export enum BoardRole {
  OWNER = "owner",
  ADMIN = "admin",
  MEMBER = "member",
  VIEWER = "viewer",
}

@Entity("board_members")
@Unique(["boardId", "userId"])
export class BoardMember {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "board_id", type: "uuid" })
  boardId: string;

  @Column({ name: "user_id", type: "uuid" })
  userId: string;

  @Column({
    type: "enum",
    enum: BoardRole,
    default: BoardRole.MEMBER,
  })
  role: BoardRole;

  @Column({ type: "jsonb", nullable: true })
  permissions: Record<string, boolean>;

  @ManyToOne(() => Board, (board) => board.members, { onDelete: "CASCADE" })
  @JoinColumn({ name: "board_id" })
  board: Board;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;
}
