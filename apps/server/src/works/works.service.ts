import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class WorksService {
  constructor(
    private prisma: PrismaService,
    private notify: NotificationsService,
  ) {}

  async create(authorId: string, data: any) {
    return this.prisma.work.create({
      data: {
        authorId,
        title: data.title || '未命名作品',
        cover: data.cover,
        description: data.description,
        tags: data.tags || [],
        category: data.category,
        visibility: data.visibility || 'PUBLIC',
        accessPassword: data.accessPassword,
      },
    });
  }

  async listMine(authorId: string) {
    return this.prisma.work.findMany({
      where: { authorId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async get(id: string) {
    const work = await this.prisma.work.findUnique({
      where: { id },
      include: {
        chapters: { orderBy: { orderIndex: 'asc' } },
        characters: { include: { expressions: true } },
        backgrounds: true,
        audios: true,
        cgs: true,
        variables: true,
        endings: true,
        achievements: true,
        items: true,
        collaborators: true,
      },
    });
    if (!work) throw new NotFoundException('作品不存在');
    return work;
  }

  async assertCanEdit(workId: string, userId: string) {
    const work = await this.prisma.work.findUnique({
      where: { id: workId },
      include: { collaborators: true },
    });
    if (!work) throw new NotFoundException('作品不存在');
    const isAuthor = work.authorId === userId;
    const isEditor = work.collaborators.some(
      (c) =>
        c.userId === userId &&
        (c.role === 'EDITOR' || c.role === 'OWNER'),
    );
    if (!isAuthor && !isEditor) throw new ForbiddenException('无编辑权限');
    return work;
  }

  async update(workId: string, userId: string, data: any) {
    await this.assertCanEdit(workId, userId);
    return this.prisma.work.update({ where: { id: workId }, data });
  }

  async remove(workId: string, userId: string) {
    const work = await this.prisma.work.findUnique({ where: { id: workId } });
    if (!work) throw new NotFoundException('作品不存在');
    if (work.authorId !== userId) throw new ForbiddenException('只有作者可删除');
    await this.prisma.work.delete({ where: { id: workId } });
    return { ok: true };
  }

  async submitForReview(workId: string, userId: string) {
    const work = await this.prisma.work.findUnique({ where: { id: workId } });
    if (!work) throw new NotFoundException('作品不存在');
    if (work.authorId !== userId) throw new ForbiddenException('只有作者可提交审核');
    await this.prisma.$transaction([
      this.prisma.work.update({
        where: { id: workId },
        data: { status: 'PENDING' },
      }),
      this.prisma.reviewQueue.create({ data: { workId } }),
    ]);
    return { ok: true };
  }

  async review(
    workId: string,
    reviewerId: string,
    approve: boolean,
    note?: string,
  ) {
    const queue = await this.prisma.reviewQueue.findFirst({
      where: { workId, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
    });
    if (!queue) throw new NotFoundException('无待审记录');

    const work = await this.prisma.work.findUnique({ where: { id: workId } });
    await this.prisma.$transaction([
      this.prisma.reviewQueue.update({
        where: { id: queue.id },
        data: {
          status: approve ? 'APPROVED' : 'REJECTED',
          reviewerId,
          note,
        },
      }),
      this.prisma.work.update({
        where: { id: workId },
        data: { status: approve ? 'PUBLISHED' : 'REJECTED' },
      }),
    ]);

    if (work) {
      await this.notify.create(
        work.authorId,
        'review',
        approve ? '作品审核通过' : '作品审核驳回',
        note || '',
        workId,
      );
    }
    return { ok: true };
  }

  async plaza(query: {
    category?: string;
    tag?: string;
    page?: number;
    size?: number;
  }) {
    const page = Number(query.page) || 1;
    const size = Math.min(Number(query.size) || 20, 50);
    const where: any = { status: 'PUBLISHED', visibility: 'PUBLIC' };
    if (query.category) where.category = query.category;
    if (query.tag) where.tags = { has: query.tag };

    const [items, total] = await Promise.all([
      this.prisma.work.findMany({
        where,
        skip: (page - 1) * size,
        take: size,
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          title: true,
          cover: true,
          description: true,
          tags: true,
          category: true,
          author: {
            select: { id: true, nickname: true, avatar: true },
          },
        },
      }),
      this.prisma.work.count({ where }),
    ]);
    return { items, total, page, size };
  }

  async listPublishedByUser(userId: string) {
    return this.prisma.work.findMany({
      where: { authorId: userId, status: 'PUBLISHED', visibility: 'PUBLIC' },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, title: true, cover: true, description: true },
    });
  }
    }
