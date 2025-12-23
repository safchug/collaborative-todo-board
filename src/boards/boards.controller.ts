import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from "@nestjs/common";
import { BoardsService } from "./boards.service";
import { CreateBoardDto } from "./dto/create-board.dto";
import { UpdateBoardDto } from "./dto/update-board.dto";
import { CreateColumnDto } from "./dto/create-column.dto";
import { UpdateColumnDto } from "./dto/update-column.dto";
import { AddMemberDto } from "./dto/add-member.dto";
import { UpdateMemberDto } from "./dto/update-member.dto";

@Controller("boards")
export class BoardsController {
  constructor(private readonly boardsService: BoardsService) {}

  // ==================== BOARD ENDPOINTS ====================

  @Post()
  async createBoard(@Body() createBoardDto: CreateBoardDto, @Request() req) {
    // In production, extract userId from JWT token
    const userId = req.user?.id || "00000000-0000-0000-0000-000000000001";
    return this.boardsService.createBoard(createBoardDto, userId);
  }

  @Get()
  async findAllBoards(@Request() req) {
    const userId = req.user?.id || "00000000-0000-0000-0000-000000000001";
    return this.boardsService.findAllBoards(userId);
  }

  @Get(":id")
  async findBoardById(@Param("id") id: string) {
    return this.boardsService.findBoardById(id);
  }

  @Put(":id")
  async updateBoard(
    @Param("id") id: string,
    @Body() updateBoardDto: UpdateBoardDto,
    @Request() req
  ) {
    const userId = req.user?.id || "00000000-0000-0000-0000-000000000001";
    return this.boardsService.updateBoard(id, updateBoardDto, userId);
  }

  @Delete(":id")
  async deleteBoard(@Param("id") id: string, @Request() req) {
    const userId = req.user?.id || "00000000-0000-0000-0000-000000000001";
    await this.boardsService.deleteBoard(id, userId);
    return { message: "Board deleted successfully" };
  }

  // ==================== COLUMN ENDPOINTS ====================

  @Post(":boardId/columns")
  async createColumn(
    @Param("boardId") boardId: string,
    @Body() createColumnDto: CreateColumnDto,
    @Request() req
  ) {
    const userId = req.user?.id || "00000000-0000-0000-0000-000000000001";
    return this.boardsService.createColumn(boardId, createColumnDto, userId);
  }

  @Put(":boardId/columns/:columnId")
  async updateColumn(
    @Param("boardId") boardId: string,
    @Param("columnId") columnId: string,
    @Body() updateColumnDto: UpdateColumnDto,
    @Request() req
  ) {
    const userId = req.user?.id || "00000000-0000-0000-0000-000000000001";
    return this.boardsService.updateColumn(
      boardId,
      columnId,
      updateColumnDto,
      userId
    );
  }

  @Delete(":boardId/columns/:columnId")
  async deleteColumn(
    @Param("boardId") boardId: string,
    @Param("columnId") columnId: string,
    @Request() req
  ) {
    const userId = req.user?.id || "00000000-0000-0000-0000-000000000001";
    await this.boardsService.deleteColumn(boardId, columnId, userId);
    return { message: "Column deleted successfully" };
  }

  // ==================== MEMBER ENDPOINTS ====================

  @Get(":boardId/members")
  async getBoardMembers(@Param("boardId") boardId: string, @Request() req) {
    const userId = req.user?.id || "00000000-0000-0000-0000-000000000001";
    return this.boardsService.getBoardMembers(boardId, userId);
  }

  @Post(":boardId/members")
  async addMember(
    @Param("boardId") boardId: string,
    @Body() addMemberDto: AddMemberDto,
    @Request() req
  ) {
    const userId = req.user?.id || "00000000-0000-0000-0000-000000000001";
    return this.boardsService.addMember(boardId, addMemberDto, userId);
  }

  @Put(":boardId/members/:memberId")
  async updateMember(
    @Param("boardId") boardId: string,
    @Param("memberId") memberId: string,
    @Body() updateMemberDto: UpdateMemberDto,
    @Request() req
  ) {
    const userId = req.user?.id || "00000000-0000-0000-0000-000000000001";
    return this.boardsService.updateMember(
      boardId,
      memberId,
      updateMemberDto,
      userId
    );
  }

  @Delete(":boardId/members/:memberId")
  async removeMember(
    @Param("boardId") boardId: string,
    @Param("memberId") memberId: string,
    @Request() req
  ) {
    const userId = req.user?.id || "00000000-0000-0000-0000-000000000001";
    await this.boardsService.removeMember(boardId, memberId, userId);
    return { message: "Member removed successfully" };
  }
}
