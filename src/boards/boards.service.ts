import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Board } from "./entities/board.entity";
import { BoardColumn } from "./entities/board-column.entity";
import { BoardMember, BoardRole } from "./entities/board-member.entity";
import { CreateBoardDto } from "./dto/create-board.dto";
import { UpdateBoardDto } from "./dto/update-board.dto";
import { CreateColumnDto } from "./dto/create-column.dto";
import { UpdateColumnDto } from "./dto/update-column.dto";
import { AddMemberDto } from "./dto/add-member.dto";
import { UpdateMemberDto } from "./dto/update-member.dto";

@Injectable()
export class BoardsService {
  constructor(
    @InjectRepository(Board)
    private boardRepository: Repository<Board>,
    @InjectRepository(BoardColumn)
    private columnRepository: Repository<BoardColumn>,
    @InjectRepository(BoardMember)
    private memberRepository: Repository<BoardMember>
  ) {}

  // ==================== BOARD OPERATIONS ====================

  async createBoard(
    createBoardDto: CreateBoardDto,
    ownerId: string
  ): Promise<Board> {
    const board = this.boardRepository.create({
      ...createBoardDto,
      ownerId,
    });

    const savedBoard = await this.boardRepository.save(board);

    // Add owner as a member
    await this.memberRepository.save({
      boardId: savedBoard.id,
      userId: ownerId,
      role: BoardRole.OWNER,
    });

    return this.findBoardById(savedBoard.id);
  }

  async findAllBoards(userId: string): Promise<Board[]> {
    // Find all boards where user is a member or boards that are public
    const boards = await this.boardRepository
      .createQueryBuilder("board")
      .leftJoinAndSelect("board.columns", "columns")
      .leftJoinAndSelect("board.members", "members")
      .where("board.isPublic = :isPublic", { isPublic: true })
      .orWhere("members.userId = :userId", { userId })
      .orderBy("columns.position", "ASC")
      .getMany();

    return boards;
  }

  async findBoardById(id: string): Promise<Board> {
    const board = await this.boardRepository.findOne({
      where: { id },
      relations: ["columns", "members"],
      order: {
        columns: {
          position: "ASC",
        },
      },
    });

    if (!board) {
      throw new NotFoundException(`Board with ID ${id} not found`);
    }

    return board;
  }

  async updateBoard(
    id: string,
    updateBoardDto: UpdateBoardDto,
    userId: string
  ): Promise<Board> {
    const board = await this.findBoardById(id);
    await this.checkPermission(id, userId, "update");

    Object.assign(board, updateBoardDto);
    await this.boardRepository.save(board);

    return this.findBoardById(id);
  }

  async deleteBoard(id: string, userId: string): Promise<void> {
    const board = await this.findBoardById(id);

    // Only owner can delete board
    if (board.ownerId !== userId) {
      throw new ForbiddenException("Only the board owner can delete the board");
    }

    await this.boardRepository.remove(board);
  }

  // ==================== COLUMN OPERATIONS ====================

  async createColumn(
    boardId: string,
    createColumnDto: CreateColumnDto,
    userId: string
  ): Promise<BoardColumn> {
    await this.checkPermission(boardId, userId, "update");

    const column = this.columnRepository.create({
      ...createColumnDto,
      boardId,
    });

    return this.columnRepository.save(column);
  }

  async updateColumn(
    boardId: string,
    columnId: string,
    updateColumnDto: UpdateColumnDto,
    userId: string
  ): Promise<BoardColumn> {
    await this.checkPermission(boardId, userId, "update");

    const column = await this.columnRepository.findOne({
      where: { id: columnId, boardId },
    });

    if (!column) {
      throw new NotFoundException(`Column with ID ${columnId} not found`);
    }

    Object.assign(column, updateColumnDto);
    return this.columnRepository.save(column);
  }

  async deleteColumn(
    boardId: string,
    columnId: string,
    userId: string
  ): Promise<void> {
    await this.checkPermission(boardId, userId, "update");

    const column = await this.columnRepository.findOne({
      where: { id: columnId, boardId },
    });

    if (!column) {
      throw new NotFoundException(`Column with ID ${columnId} not found`);
    }

    await this.columnRepository.remove(column);
  }

  // ==================== MEMBER OPERATIONS ====================

  async addMember(
    boardId: string,
    addMemberDto: AddMemberDto,
    requestUserId: string
  ): Promise<BoardMember> {
    await this.checkPermission(boardId, requestUserId, "manage_members");

    // Check if member already exists
    const existingMember = await this.memberRepository.findOne({
      where: { boardId, userId: addMemberDto.userId },
    });

    if (existingMember) {
      throw new ConflictException("User is already a member of this board");
    }

    const member = this.memberRepository.create({
      boardId,
      userId: addMemberDto.userId,
      role: addMemberDto.role || BoardRole.MEMBER,
      permissions: addMemberDto.permissions,
    });

    return this.memberRepository.save(member);
  }

  async updateMember(
    boardId: string,
    memberId: string,
    updateMemberDto: UpdateMemberDto,
    requestUserId: string
  ): Promise<BoardMember> {
    await this.checkPermission(boardId, requestUserId, "manage_members");

    const member = await this.memberRepository.findOne({
      where: { id: memberId, boardId },
    });

    if (!member) {
      throw new NotFoundException(`Member with ID ${memberId} not found`);
    }

    // Cannot change owner role
    if (member.role === BoardRole.OWNER) {
      throw new ForbiddenException("Cannot modify the board owner");
    }

    Object.assign(member, updateMemberDto);
    return this.memberRepository.save(member);
  }

  async removeMember(
    boardId: string,
    memberId: string,
    requestUserId: string
  ): Promise<void> {
    await this.checkPermission(boardId, requestUserId, "manage_members");

    const member = await this.memberRepository.findOne({
      where: { id: memberId, boardId },
    });

    if (!member) {
      throw new NotFoundException(`Member with ID ${memberId} not found`);
    }

    // Cannot remove owner
    if (member.role === BoardRole.OWNER) {
      throw new ForbiddenException("Cannot remove the board owner");
    }

    await this.memberRepository.remove(member);
  }

  async getBoardMembers(
    boardId: string,
    userId: string
  ): Promise<BoardMember[]> {
    await this.checkPermission(boardId, userId, "view");

    return this.memberRepository.find({
      where: { boardId },
    });
  }

  // ==================== PERMISSION CHECKS ====================

  private async checkPermission(
    boardId: string,
    userId: string,
    action: "view" | "update" | "manage_members"
  ): Promise<void> {
    const board = await this.boardRepository.findOne({
      where: { id: boardId },
    });

    if (!board) {
      throw new NotFoundException(`Board with ID ${boardId} not found`);
    }

    // Board owner has all permissions
    if (board.ownerId === userId) {
      return;
    }

    // Check if public and action is view
    if (board.isPublic && action === "view") {
      return;
    }

    // Check member permissions
    const member = await this.memberRepository.findOne({
      where: { boardId, userId },
    });

    if (!member) {
      throw new ForbiddenException("You do not have access to this board");
    }

    // Check role-based permissions
    const hasPermission = this.hasPermission(member.role, action);
    if (!hasPermission) {
      throw new ForbiddenException(
        `You do not have permission to ${action} this board`
      );
    }
  }

  private hasPermission(
    role: BoardRole,
    action: "view" | "update" | "manage_members"
  ): boolean {
    const permissions = {
      [BoardRole.OWNER]: ["view", "update", "manage_members"],
      [BoardRole.ADMIN]: ["view", "update", "manage_members"],
      [BoardRole.MEMBER]: ["view", "update"],
      [BoardRole.VIEWER]: ["view"],
    };

    return permissions[role]?.includes(action) || false;
  }
}
