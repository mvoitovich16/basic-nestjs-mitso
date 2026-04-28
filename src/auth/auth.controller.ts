import { BadRequestException, Body, Controller, ForbiddenException, HttpCode, Post } from '@nestjs/common';

import { Public } from '../common/decorators/public.decorator';
import { AdminsService } from '../admins/admins.service';
import { AuthService } from './auth.service';

@Controller('login')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly adminsService: AdminsService,
  ) {}

  @Public()
  @Post()
  @HttpCode(200)
  async login(@Body() body: Record<string, unknown> = {}): Promise<{ token: string }> {
    const login = typeof body['login'] === 'string' ? body['login'] : null;
    const password = typeof body['password'] === 'string' ? body['password'] : null;

    if (!login || !password) {
      throw new BadRequestException('login and password are required');
    }

    const admin = await this.adminsService.getByLogin(login);
    if (!admin) {
      throw new ForbiddenException('Invalid login or password');
    }

    const isPasswordValid = await this.authService.comparePassword(password, admin.password);
    if (!isPasswordValid) {
      throw new ForbiddenException('Invalid login or password');
    }

    return { token: this.authService.signToken(admin) };
  }
}
