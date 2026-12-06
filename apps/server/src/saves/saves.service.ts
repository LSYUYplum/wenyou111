import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { createHash } from 'crypto';

@Injectable()
export class SavesService {
  constructor(private prisma: PrismaService) {}

  private checksum(state: any) {
    return createHash('sha256').update(JSON.stringify(state)).digest('hex');
  }

  list(userId: string, workId: string) {
    return this.prisma.save.findMany({
      where: { userId, workId },
      orderBy: { slot: 'asc' },
    });
  }

  async save(
    userId: string,
    workId: string,
    slot: number,
    state: any,
    name?: string,
  ) {
    const checksum = this.checksum(state);
    return this.prisma.save.upsert({
      where: { userId_workId_slot: { userId, workId, slot } },
      create: { userId, workId, slot, state, checksum, name },
      update: { state, checksum, name },
    });
  }

  async load(userId: string, workId: string, slot: number) {
    const save = await this.prisma.save.findUnique({
      where: { userId_workId_slot: { userId, workId, slot } },
    });
    if (!save) return null;
    const valid = this.checksum(save.state) === save.checksum;
    return { ...save, valid };
  }

  async remove(userId: string, workId: string, slot: number) {
    await this.prisma.save
      .delete({
        where: { userId_workId_slot: { userId, workId, slot } },
      })
      .catch(() => {});
    return { ok: true };
  }
}
