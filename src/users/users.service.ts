import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

import { hashPassword } from '../common/auth.utils';
import { PrismaService } from '../prisma/prisma.service';
import type { UserEntity, UserResponse } from '../types';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(): Promise<UserEntity[]> {
    return this.prisma.user.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async getById(id: string): Promise<UserEntity | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async create(payload: Record<string, unknown>): Promise<UserEntity> {
    const user = this.createUser(payload);
    const password = await hashPassword(user.password);

    return this.prisma.user.create({
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        password: password.hash,
        salt: password.salt,
      },
    });
  }

  async update(id: string, payload: Record<string, unknown>): Promise<UserEntity | null> {
    const existingUser = await this.getById(id);
    if (!existingUser) {
      return null;
    }

    let password = existingUser.password;
    let salt = existingUser.salt;

    if (typeof payload['password'] === 'string') {
      const passwordResult = await hashPassword(payload['password']);
      password = passwordResult.hash;
      salt = passwordResult.salt;
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        email: typeof payload['email'] === 'string' ? payload['email'] : existingUser.email,
        name: typeof payload['name'] === 'string' ? payload['name'] : existingUser.name,
        password,
        salt,
      },
    });
  }

  async remove(id: string): Promise<UserEntity | null> {
    const existingUser = await this.getById(id);
    if (!existingUser) {
      return null;
    }

    await this.prisma.user.delete({
      where: { id },
    });

    return existingUser;
  }

  toResponse(user: UserEntity): UserResponse {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
    };
  }

  private createUser(payload: Record<string, unknown>): UserEntity {
    return {
      id: typeof payload['id'] === 'string' ? payload['id'] : uuidv4(),
      email: typeof payload['email'] === 'string' ? payload['email'] : 'user@example.com',
      name: typeof payload['name'] === 'string' ? payload['name'] : 'USER',
      password: typeof payload['password'] === 'string' ? payload['password'] : 'P@55w0rd',
      salt: typeof payload['salt'] === 'string' ? payload['salt'] : 'salt',
    };
  }
}
