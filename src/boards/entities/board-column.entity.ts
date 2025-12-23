import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Board } from "./board.entity";

@Entity("board_columns")
export class BoardColumn {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "board_id", type: "uuid" })
  boardId: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: "int" })
  position: number;

  @Column({ name: "wip_limit", type: "int", nullable: true })
  wipLimit: number;

  @Column({ type: "varchar", length: 50, default: "#E0E0E0" })
  color: string;

  @ManyToOne(() => Board, (board) => board.columns, { onDelete: "CASCADE" })
  @JoinColumn({ name: "board_id" })
  board: Board;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;
}
