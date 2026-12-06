import { Injectable } from '@nestjs/common';

@Injectable()
export class MailService {
  async sendVerification(to: string, token: string) {
    const url = `${process.env.APP_URL || 'http://localhost:5173'}/verify?token=${token}`;
    console.log(`[Mail] Verify for ${to}: ${url}`);
  }
}
