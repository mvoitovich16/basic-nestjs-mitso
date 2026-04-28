import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { CommentsService } from '../comments/comments.service';
import { PostsService } from '../posts/posts.service';
import type { PostEntity, CommentEntity, UserResponse } from '../types';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly postsService: PostsService,
    private readonly commentsService: CommentsService,
  ) {}

  @Get()
  async getAll(): Promise<UserResponse[]> {
    const users = await this.usersService.getAll();
    return users.map((user) => this.usersService.toResponse(user));
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<UserResponse> {
    if (!id) {
      throw new BadRequestException('Invalid user id');
    }

    const user = await this.usersService.getById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.usersService.toResponse(user);
  }

  @Get(':id/posts')
  async getPostsByUserId(@Param('id') id: string): Promise<PostEntity[]> {
    if (!id) {
      throw new BadRequestException('Invalid user id');
    }

    const user = await this.usersService.getById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.postsService.getByUserId(id);
  }

  @Get(':id/comments')
  async getCommentsByUserId(@Param('id') id: string): Promise<CommentEntity[]> {
    if (!id) {
      throw new BadRequestException('Invalid user id');
    }

    const user = await this.usersService.getById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.commentsService.getByUserId(id);
  }

  @Post()
  async create(@Body() body: Record<string, unknown> = {}): Promise<UserResponse> {
    const user = await this.usersService.create(body);
    return this.usersService.toResponse(user);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() body: Record<string, unknown> = {},
  ): Promise<UserResponse> {
    if (!id) {
      throw new BadRequestException('Invalid user id');
    }

    const user = await this.usersService.update(id, body);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.usersService.toResponse(user);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string): Promise<void> {
    if (!id) {
      throw new BadRequestException('Invalid user id');
    }

    const user = await this.usersService.remove(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
  }
}
