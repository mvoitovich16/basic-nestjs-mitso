import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';

import { CommentsService } from '../comments/comments.service';
import type { CommentEntity, PostEntity, UserResponse } from '../types';
import { UsersService } from '../users/users.service';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(
    private readonly postsService: PostsService,
    private readonly usersService: UsersService,
    private readonly commentsService: CommentsService,
  ) {}

  @Get()
  async getAll(): Promise<PostEntity[]> {
    return this.postsService.getAll();
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<PostEntity> {
    if (!id) {
      throw new BadRequestException('Invalid post id');
    }

    const post = await this.postsService.getById(id);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  @Get(':id/user')
  async getUserByPostId(@Param('id') id: string): Promise<UserResponse> {
    if (!id) {
      throw new BadRequestException('Invalid post id');
    }

    const post = await this.postsService.getById(id);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (!post.userId) {
      throw new NotFoundException('User not found for this post');
    }

    const user = await this.usersService.getById(post.userId);
    if (!user) {
      throw new NotFoundException('User not found for this post');
    }

    return this.usersService.toResponse(user);
  }

  @Get(':id/comments')
  async getCommentsByPostId(@Param('id') id: string): Promise<CommentEntity[]> {
    if (!id) {
      throw new BadRequestException('Invalid post id');
    }

    const post = await this.postsService.getById(id);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return this.commentsService.getByPostId(id);
  }

  @Post()
  async create(
    @Body() body: Record<string, unknown> = {},
    @Query('userId') queryUserId?: string,
  ): Promise<PostEntity> {
    const userId = typeof body['userId'] === 'string' ? body['userId'] : queryUserId ?? null;

    if (!userId) {
      throw new BadRequestException('userId is required');
    }

    const user = await this.usersService.getById(userId);
    if (!user) {
      throw new BadRequestException('userId is invalid');
    }

    return this.postsService.create({ ...body, userId });
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() body: Record<string, unknown> = {},
  ): Promise<PostEntity> {
    if (typeof body['userId'] === 'string') {
      const user = await this.usersService.getById(body['userId']);
      if (!user) {
        throw new BadRequestException('userId is invalid');
      }
    }

    if (!id) {
      throw new BadRequestException('Invalid post id');
    }

    const post = await this.postsService.update(id, body);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string): Promise<void> {
    if (!id) {
      throw new BadRequestException('Invalid post id');
    }

    const post = await this.postsService.remove(id);
    if (!post) {
      throw new NotFoundException('Post not found');
    }
  }
}
