import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class ReviewService {
  constructor(private prisma: PrismaService) {}

  pending() {
    return this.prisma.reviewQueue.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'asc' },
      include: {
        work: {
          select: {
            id: true,
            title: true,
            cover: true,
            description: true,
            author: { select: { id: true, nickname: true } },
          },
        },
      },
    });
  }

  history() {
    return this.prisma.reviewQueue.findMany({
      where: { status: { not: 'PENDING' } },
      orderBy: { updatedAt: 'desc' },
      take: 100,
      include: { work: { select: { id: true, title: true } } },
    });
  }
}