import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { WorksService } from '../works/works.service';

@Injectable()
export class DialoguesService {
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
    const count = await this.prisma.dialogue.count({ where: { nodeId } });
    return this.prisma.dialogue.create({
      data: {
        nodeId,
        orderIndex: data.orderIndex ?? count,
        speakerId: data.speakerId,
        text: data.text || '',
        conditionText: data.conditionText,
        expression: data.expression,
        backgroundId: data.backgroundId,
        bgmId: data.bgmId,
        sfxId: data.sfxId,
        effect: data.effect,
        transition: data.transition,
        variableHint: data.variableHint,
      },
    });
  }

  async update(id: string, userId: string, data: any) {
    const d = await this.prisma.dialogue.findUnique({ where: { id } });
    if (!d) throw new NotFoundException('对话不存在');
    const workId = await this.workIdOfNode(d.nodeId);
    await this.works.assertCanEdit(workId, userId);
    return this.prisma.dialogue.update({ where: { id }, data });
  }

  async remove(id: string, userId: string) {
    const d = await this.prisma.dialogue.findUnique({ where: { id } });
    if (!d) throw new NotFoundException('对话不存在');
    const workId = await this.workIdOfNode(d.nodeId);
    await this.works.assertCanEdit(workId, userId);
    await this.prisma.dialogue.delete({ where: { id } });
    return { ok: true };
  }

  async reorder(nodeId: string, userId: string, ids: string[]) {
    const workId = await this.workIdOfNode(nodeId);
    await this.works.assertCanEdit(workId, userId);
    await this.prisma.$transaction(
      ids.map((id, idx) =>
        this.prisma.dialogue.update({
          where: { id },
          data: { orderIndex: idx },
        }),
      ),
    );
    return { ok: true };
  }
}
