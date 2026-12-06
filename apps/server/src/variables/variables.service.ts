import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { WorksService } from '../works/works.service';

@Injectable()
export class VariablesService {
  constructor(
    private prisma: PrismaService,
    private works: WorksService,
  ) {}

  list(workId: string) {
    return this.prisma.variable.findMany({ where: { workId } });
  }

  async create(workId: string, userId: string, data: any) {
    await this.works.assertCanEdit(workId, userId);
    return this.prisma.variable.create({
      data: {
        workId,
        key: data.key,
        type: data.type || 'number',
        defaultValue: data.defaultValue ?? 0,
        scope: data.scope || 'global',
      },
    });
  }

  async update(id: string, userId: string, data: any) {
    const v = await this.prisma.variable.findUnique({ where: { id } });
    if (!v) throw new NotFoundException('变量不存在');
    await this.works.assertCanEdit(v.workId, userId);
    return this.prisma.variable.update({ where: { id }, data });
  }

  async remove(id: string, userId: string) {
    const v = await this.prisma.variable.findUnique({ where: { id } });
    if (!v) throw new NotFoundException('变量不存在');
    await this.works.assertCanEdit(v.workId, userId);
    await this.prisma.variable.delete({ where: { id } });
    return { ok: true };
  }
}
