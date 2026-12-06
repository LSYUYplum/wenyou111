import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class StatsService {
  constructor(private prisma: PrismaService) {}

  async recordPlay(workId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const existing = await this.prisma.workStat.findFirst({
      where: { workId, date: today },
    });
    if (existing) {
      return this.prisma.workStat.update({
        where: { id: existing.id },
        data: { playCount: { increment: 1 } },
      });
    }
    return this.prisma.workStat.create({
      data: { workId, date: today, playCount: 1 },
    });
  }

  async summary(workId: string) {
    const stats = await this.prisma.workStat.findMany({
      where: { workId },
      orderBy: { date: 'asc' },
    });
    const saveCount = await this.prisma.save.count({ where: { workId } });
    const totalPlays = stats.reduce((sum, s) => sum + s.playCount, 0);
    return { stats, saveCount, totalPlays };
  }
}