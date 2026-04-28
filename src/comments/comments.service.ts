import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

import { PrismaService } from '../prisma/prisma.service';
import type { CommentEntity } from '../types';

type StoredComment = {
  id: string;
  text: string;
  createdAt: bigint;
  userId: string | null;
  postId: string | null;
};

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(): Promise<CommentEntity[]> {
    const comments = await this.prisma.comment.findMany({
      orderBy: { createdAt: 'asc' },
    });

    return comments.map((comment) => this.toEntity(comment));
  }

  async getById(id: string): Promise<CommentEntity | null> {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
    });

    return comment ? this.toEntity(comment) : null;
  }

  async getByUserId(userId: string): Promise<CommentEntity[]> {
    const comments = await this.prisma.comment.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });

    return comments.map((comment) => this.toEntity(comment));
  }

  async getByPostId(postId: string): Promise<CommentEntity[]> {
    const comments = await this.prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'asc' },
    });

    return comments.map((comment) => this.toEntity(comment));
  }

  async create(payload: Record<string, unknown>): Promise<CommentEntity> {
    const comment = this.createComment(payload);
    const createdComment = await this.prisma.comment.create({
      data: {
        id: comment.id,
        text: comment.text,
        createdAt: BigInt(comment.createdAt),
        userId: comment.userId,
        postId: comment.postId,
      },
    });

    return this.toEntity(createdComment);
  }

  async update(id: string, payload: Record<string, unknown>): Promise<CommentEntity | null> {
    const existingComment = await this.getById(id);
    if (!existingComment) {
      return null;
    }

    const data: Prisma.CommentUncheckedUpdateInput = {};

    if (typeof payload['text'] === 'string') {
      data.text = payload['text'];
    }

    if (typeof payload['createdAt'] === 'number') {
      data.createdAt = BigInt(payload['createdAt']);
    }

    if (typeof payload['userId'] === 'string' || payload['userId'] === null) {
      data.userId = payload['userId'];
    }

    if (typeof payload['postId'] === 'string' || payload['postId'] === null) {
      data.postId = payload['postId'];
    }

    const updatedComment = await this.prisma.comment.update({
      where: { id },
      data,
    });

    return this.toEntity(updatedComment);
  }

  async remove(id: string): Promise<CommentEntity | null> {
    const existingComment = await this.getById(id);
    if (!existingComment) {
      return null;
    }

    await this.prisma.comment.delete({
      where: { id },
    });

    return existingComment;
  }

  private createComment(payload: Record<string, unknown>): CommentEntity {
    return {
      id: typeof payload['id'] === 'string' ? payload['id'] : uuidv4(),
      text: typeof payload['text'] === 'string' ? payload['text'] : 'Comment text',
      createdAt: typeof payload['createdAt'] === 'number' ? payload['createdAt'] : Date.now(),
      userId:
        typeof payload['userId'] === 'string' || payload['userId'] === null
          ? payload['userId']
          : null,
      postId:
        typeof payload['postId'] === 'string' || payload['postId'] === null
          ? payload['postId']
          : null,
    };
  }

  private toEntity(comment: StoredComment): CommentEntity {
    return {
      id: comment.id,
      text: comment.text,
      createdAt: Number(comment.createdAt),
      userId: comment.userId,
      postId: comment.postId,
    };
  }
}
