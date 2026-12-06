import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { WorksService } from '../works/works.service';

@Injectable()
export class ChoicesService {
  constructor(
    private prisma: PrismaService,
    private works: WorksService,
  ) {}

  private async workIdOfNode(nodeId: string) {
    const node = await this.prisma.node.findUnique({ where: { id: nodeId } });
    if (!node) throw new NotFoundException('节点不存在');
    return node.workId;
  }

  async create(nodeId: string, userId: string, data: any) {
    const workId = await this.workIdOfNode(nodeId);
    await this.works.assertCanEdit(workId, userId);
    const count = await this.prisma.choice.count({ where: { nodeId } });
    return this.prisma.choice.create({
      data: {
        nodeId,
        orderIndex: data.orderIndex ?? count,
        text: data.text || '',
        condition: data.condition,
        effects: data.effects,
        targetNodeId: data.targetNodeId,
      },
    });
  }

  async update(id: string, userId: string, data: any) {
    const c = await this.prisma.choice.findUnique({ where: { id } });
    if (!c) throw new NotFoundException('选项不存在');
    await this.works.assertCanEdit(await this.workIdOfNode(c.nodeId), userId);
    return this.prisma.choice.update({ where: { id }, data });
  }

  async remove(id: string, userId: string) {
    const c = await this.prisma.choice.findUnique({ where: { id } });
    if (!c) throw new NotFoundException('选项不存在');
    await this.works.assertCanEdit(await this.workIdOfNode(c.nodeId), userId);
    await this.prisma.choice.delete({ where: { id } });
    return { ok: true };
  }
}
