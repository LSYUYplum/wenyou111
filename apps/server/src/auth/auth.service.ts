import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../common/prisma.service';
import { MailService } from '../common/mail.service';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private mail: MailService,
  ) {}

  async register(email: string, password: string, nickname: string) {
    const exist = await this.prisma.user.findUnique({ where: { email } });
    if (exist) throw new BadRequestException('邮箱已注册');

    const count = await this.prisma.user.count();
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        nickname,
        emailVerified: count === 0,
        role: count === 0 ? 'ADMIN' : 'USER',
      },
    });

    if (count > 0) {
      const token = randomBytes(24).toString('hex');
      await this.mail.sendVerification(email, token);
    }

    return {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      emailVerified: user.emailVerified,
      role: user.role,
    };
  }

  async verifyEmail(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new BadRequestException('用户不存在');
    await this.prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true },
    });
    return { ok: true };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('邮箱或密码错误');

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('邮箱或密码错误');

    const token = this.jwt.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        avatar: user.avatar,
        role: user.role,
        emailVerified: user.emailVerified,
      },
    };
  }
  }
