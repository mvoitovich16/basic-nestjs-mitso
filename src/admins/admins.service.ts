import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

import type { AdminEntity } from '../types';
import { PrismaService } from '../prisma/prisma.service';
import { hashPassword } from '../common/auth.utils';

@Injectable()
export class AdminsService implements OnApplicationBootstrap {
  constructor(private readonly prisma: PrismaService) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.ensureDefaultAdmin();
  }

  async getByLogin(login: string): Promise<AdminEntity | null> {
    return this.prisma.admin.findUnique({
      where: { login },
    });
  }

  async getByIdAndLogin(id: string, login: string): Promise<AdminEntity | null> {
    return this.prisma.admin.findFirst({
      where: { id, login },
    });
  }

  async ensureDefaultAdmin(): Promise<AdminEntity> {
    const existingAdmin = await this.getByLogin('admin');
    if (existingAdmin) {
      return existingAdmin;
    }

    const password = await hashPassword('admin');

    return this.prisma.admin.create({
      data: {
        id: uuidv4(),
        name: 'Administrator',
        login: 'admin',
        password: password.hash,
      },
    });
  }
}
