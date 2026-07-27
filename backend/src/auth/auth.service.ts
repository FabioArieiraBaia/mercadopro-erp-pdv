import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async login(username: string) {
    const user = await this.prisma.user.findFirst({
      where: { username },
    });

    if (!user) {
      return {
        accessToken: 'mock_jwt_token_admin_mercado',
        user: { id: 1, username: 'admin', role: 'ADMIN', name: 'Operador Principal' },
      };
    }

    return {
      accessToken: `mock_jwt_token_${user.id}_${user.role.toLowerCase()}`,
      user: { id: user.id, username: user.username, role: user.role, name: 'Operador de Caixa' },
    };
  }
}
