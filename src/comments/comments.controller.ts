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

import type { PostEntity, CommentEntity, UserResponse } from '../types';
import { PostsService } from '../posts/posts.service';
import { UsersService } from '../users/users.service';
import { CommentsService } from './comments.service';

@Controller('comments')
export class CommentsController {
  constructor(
    private readonly commentsService: CommentsService,
    private readonly usersService: UsersService,
    private readonly postsService: PostsService,
  ) {}

  @Get()
  async getAll(): Promise<CommentEntity[]> {
    return this.commentsService.getAll();
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<CommentEntity> {
    if (!id) {
      throw new BadRequestException('Invalid comment id');
    }

    const comment = await this.commentsService.getById(id);
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return comment;
  }

  @Get(':id/user')
  async getUserByCommentId(@Param('id') id: string): Promise<UserResponse> {
    if (!id) {
      throw new BadRequestException('Invalid comment id');
    }

    const comment = await this.commentsService.getById(id);
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (!comment.userId) {
      throw new NotFoundException('User not found for this comment');
    }

    const user = await this.usersService.getById(comment.userId);
    if (!user) {
      throw new NotFoundException('User not found for this comment');
    }

    return this.usersService.toResponse(user);
  }

  @Get(':id/post')
  async getPostByCommentId(@Param('id') id: string): Promise<PostEntity> {
    if (!id) {
      throw new BadRequestException('Invalid comment id');
    }

    const comment = await this.commentsService.getById(id);
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (!comment.postId) {
      throw new NotFoundException('Post not found for this comment');
    }

    const post = await this.postsService.getById(comment.postId);
    if (!post) {
      throw new NotFoundException('Post not found for this comment');
    }

    return post;
  }

  @Post()
  async create(
    @Body() body: Record<string, unknown> = {},
    @Query('userId') queryUserId?: string,
    @Query('postId') queryPostId?: string,
  ): Promise<CommentEntity> {
    const userId = typeof body['userId'] === 'string' ? body['userId'] : queryUserId ?? null;
    const postId = typeof body['postId'] === 'string' ? body['postId'] : queryPostId ?? null;

    if (!userId || !postId) {
      throw new BadRequestException('userId and postId are required');
    }

    const user = await this.usersService.getById(userId);
    const post = await this.postsService.getById(postId);
    if (!user || !post) {
      throw new BadRequestException('userId or postId is invalid');
    }

    return this.commentsService.create({ ...body, userId, postId });
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() body: Record<string, unknown> = {},
  ): Promise<CommentEntity> {
    if (typeof body['userId'] === 'string') {
      const user = await this.usersService.getById(body['userId']);
      if (!user) {
        throw new BadRequestException('userId is invalid');
      }
    }

    if (typeof body['postId'] === 'string') {
      const post = await this.postsService.getById(body['postId']);
      if (!post) {
        throw new BadRequestException('postId is invalid');
      }
    }

    if (!id) {
      throw new BadRequestException('Invalid comment id');
    }

    const comment = await this.commentsService.update(id, body);
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return comment;
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string): Promise<void> {
    if (!id) {
      throw new BadRequestException('Invalid comment id');
    }

    const comment = await this.commentsService.remove(id);
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
  }
}
