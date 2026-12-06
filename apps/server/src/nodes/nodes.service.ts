import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { WorksService } from '../works/works.service';

const LOCK_TIMEOUT_MS = 2 * 60 * 1000;

@Injectable()
export class NodesService {
  constructor(
    private prisma: PrismaService,
    private works: WorksService,
  ) {}

  async listByWork(workId: string) {
    return this.prisma.node.findMany({
      where: { workId },
      orderBy: { orderIndex: 'asc' },
      include: {
        dialogues: { orderBy: { orderIndex: 'asc' } },
        choices: { orderBy: { orderIndex: 'asc' } },
      },
    });
  }

  async create(workId: string, userId: string, data: any) {
    await this.works.assertCanEdit(workId, userId);
    const count = await this.prisma.node.count({ where: { workId } });
    return this.prisma.node.create({
      data: {
        workId,
        chapterId: data.chapterId,
        type: data.type || 'DIALOGUE',
        title: data.title,
        orderIndex: data.orderIndex ?? count,
        conditions: data.conditions,
        effects: data.effects,
        nextNodeId: data.nextNodeId,
        isEnding: data.isEnding || false,
        endingId: data.endingId,
      },
    });
  }

  async update(nodeId: string, userId: string, data: any) {
    const node = await this.prisma.node.findUnique({ where: { id: nodeId } });
    if (!node) throw new NotFoundException('节点不存在');
    await this.works.assertCanEdit(node.workId, userId);
    this.assertLock(node, userId);
    return this.prisma.node.update({ where: { id: nodeId }, data });
  }

  async remove(nodeId: string, userId: string) {
    const node = await this.prisma.node.findUnique({ where: { id: nodeId } });
    if (!node) throw new NotFoundException('节点不存在');
    await this.works.assertCanEdit(node.workId, userId);
    await this.prisma.node.delete({ where: { id: nodeId } });
    return { ok: true };
  }

  async reorder(workId: string, userId: string, ids: string[]) {
    await this.works.assertCanEdit(workId, userId);
    await this.prisma.$transaction(
      ids.map((id, idx) =>
        this.prisma.node.update({
          where: { id },
          data: { orderIndex: idx },
        }),
      ),
    );
    return { ok: true };
  }

  async acquireLock(nodeId: string, userId: string) {
    const node = await this.prisma.node.findUnique({ where: { id: nodeId } });
    if (!node) throw new NotFoundException('节点不存在');
    const expired =
      node.lockedAt &&
      Date.now() - node.lockedAt.getTime() > LOCK_TIMEOUT_MS;
    if (node.lockedBy && node.lockedBy !== userId && !expired) {
      throw new BadRequestException('节点已被他人锁定');
    }
    await this.prisma.node.update({
      where: { id: nodeId },
      data: { lockedBy: userId, lockedAt: new Date() },
    });
    return { ok: true };
  }

  async releaseLock(nodeId: string, userId: string) {
    const node = await this.prisma.node.findUnique({ where: { id: nodeId } });
    if (node && node.lockedBy === userId) {
      await this.prisma.node.update({
        where: { id: nodeId },
        data: { lockedBy: null, lockedAt: null },
      });
    }
    return { ok: true };
  }

  private assertLock(node: any, userId: string) {
    if (!node.lockedBy || node.lockedBy === userId) return;
    const expired =
      node.lockedAt &&
      Date.now() - node.lockedAt.getTime() > LOCK_TIMEOUT_MS;
    if (!expired) throw new BadRequestException('节点已被他人锁定');
  }
  }
