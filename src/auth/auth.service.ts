import { Injectable } from '@nestjs/common';
import jwt, { type JwtPayload } from 'jsonwebtoken';

import { comparePassword as comparePasswordHash } from '../common/auth.utils';
import { JWT_SECRET_KEY } from '../common/config';
import type { AdminEntity, AuthTokenPayload } from '../types';

@Injectable()
export class AuthService {
  async comparePassword(password: string, passwordHash: string): Promise<boolean> {
    return comparePasswordHash(password, passwordHash);
  }

  signToken(admin: AdminEntity): string {
    return jwt.sign({ id: admin.id, login: admin.login }, JWT_SECRET_KEY, { expiresIn: '1h' });
  }

  verifyToken(token: string): AuthTokenPayload | null {
    try {
      const payload = jwt.verify(token, JWT_SECRET_KEY);
      if (!this.isTokenPayload(payload)) {
        return null;
      }

      return {
        id: payload.id,
        login: payload.login,
      };
    } catch {
      return null;
    }
  }

  private isTokenPayload(payload: string | JwtPayload): payload is JwtPayload & AuthTokenPayload {
    return (
      typeof payload !== 'string' &&
      typeof payload['id'] === 'string' &&
      typeof payload['login'] === 'string'
    );
  }
}
