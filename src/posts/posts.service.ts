import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

import { PrismaService } from '../prisma/prisma.service';
import type { PostEntity } from '../types';

type StoredPost = {
  id: string;
  title: string;
  text: string;
  createdAt: bigint;
  userId: string | null;
};

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(): Promise<PostEntity[]> {
    const posts = await this.prisma.post.findMany({
      orderBy: { createdAt: 'asc' },
    });

    return posts.map((post) => this.toEntity(post));
  }

  async getById(id: string): Promise<PostEntity | null> {
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    return post ? this.toEntity(post) : null;
  }

  async getByUserId(userId: string): Promise<PostEntity[]> {
    const posts = await this.prisma.post.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });

    return posts.map((post) => this.toEntity(post));
  }

  async create(payload: Record<string, unknown>): Promise<PostEntity> {
    const post = this.createPost(payload);
    const createdPost = await this.prisma.post.create({
      data: {
        id: post.id,
        title: post.title,
        text: post.text,
        createdAt: BigInt(post.createdAt),
        userId: post.userId,
      },
    });

    return this.toEntity(createdPost);
  }

  async update(id: string, payload: Record<string, unknown>): Promise<PostEntity | null> {
    const existingPost = await this.getById(id);
    if (!existingPost) {
      return null;
    }

    const data: Prisma.PostUncheckedUpdateInput = {};

    if (typeof payload['title'] === 'string') {
      data.title = payload['title'];
    }

    if (typeof payload['text'] === 'string') {
      data.text = payload['text'];
    }

    if (typeof payload['createdAt'] === 'number') {
      data.createdAt = BigInt(payload['createdAt']);
    }

    if (typeof payload['userId'] === 'string' || payload['userId'] === null) {
      data.userId = payload['userId'];
    }

    const updatedPost = await this.prisma.post.update({
      where: { id },
      data,
    });

    return this.toEntity(updatedPost);
  }

  async remove(id: string): Promise<PostEntity | null> {
    const existingPost = await this.getById(id);
    if (!existingPost) {
      return null;
    }

    await this.prisma.post.delete({
      where: { id },
    });

    return existingPost;
  }

  private createPost(payload: Record<string, unknown>): PostEntity {
    return {
      id: typeof payload['id'] === 'string' ? payload['id'] : uuidv4(),
      title: typeof payload['title'] === 'string' ? payload['title'] : 'Post title',
      text: typeof payload['text'] === 'string' ? payload['text'] : 'Post content',
      createdAt: typeof payload['createdAt'] === 'number' ? payload['createdAt'] : Date.now(),
      userId:
        typeof payload['userId'] === 'string' || payload['userId'] === null
          ? payload['userId']
          : null,
    };
  }

  private toEntity(post: StoredPost): PostEntity {
    return {
      id: post.id,
      title: post.title,
      text: post.text,
      createdAt: Number(post.createdAt),
      userId: post.userId,
    };
  }
}
