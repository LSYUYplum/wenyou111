import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class CommunityService {
  constructor(
    private prisma: PrismaService,
    private notify: NotificationsService,
  ) {}

  async comment(
    userId: string,
    workId: string,
    content: string,
    parentId?: string,
  ) {
    const c = await this.prisma.comment.create({
      data: { userId, workId, content, parentId },
    });
    if (parentId) {
      const parent = await this.prisma.comment.findUnique({
        where: { id: parentId },
      });
      if (parent && parent.userId !== userId) {
        await this.notify.create(
          parent.userId,
          'reply',
          '有人回复了你的评论',
          content,
          workId,
        );
      }
    }
    return c;
  }

  async comments(workId: string) {
    const all = await this.prisma.comment.findMany({
      where: { workId, status: 'ok' },
      orderBy: { createdAt: 'asc' },
      include: {
        user: { select: { id: true, nickname: true, avatar: true } },
      },
    });
    const map = new Map<string, any>();
    const roots: any[] = [];
    all.forEach((c) => map.set(c.id, { ...c, children: [] }));
    all.forEach((c) => {
      const item = map.get(c.id);
      if (c.parentId && map.has(c.parentId)) {
        map.get(c.parentId).children.push(item);
      } else {
        roots.push(item);
      }
    });
    return roots;
  }

  report(
    userId: string,
    targetType: string,
    targetId: string,
    reason: string,
  ) {
    return this.prisma.report.create({
      data: { reporterId: userId, targetType, targetId, reason },
    });
  }

  reports() {
    return this.prisma.report.findMany({
      where: { status: 'OPEN' },
      orderBy: { createdAt: 'asc' },
      include: { reporter: { select: { id: true, nickname: true } } },
    });
  }

  handleReport(id: string, handlerId: string, status: 'HANDLED' | 'REJECTED') {
    return this.prisma.report.update({
      where: { id },
      data: { status, handledBy: handlerId },
    });
  }

  async follow(userId: string, followingId: string) {
    if (userId === followingId) {
      throw new BadRequestException('不能关注自己');
    }
    await this.prisma.follow.upsert({
      where: {
        followerId_followingId: { followerId: userId, followingId },
      },
      create: { followerId: userId, followingId },
      update: {},
    });
    return { ok: true };
  }

  async unfollow(userId: string, followingId: string) {
    await this.prisma.follow
      .delete({
        where: {
          followerId_followingId: { followerId: userId, followingId },
        },
      })
      .catch(() => {});
    return { ok: true };
  }

  followers(userId: string) {
    return this.prisma.follow.findMany({
      where: { followingId: userId },
      include: {
        follower: { select: { id: true, nickname: true, avatar: true } },
      },
    });
  }

  following(userId: string) {
    return this.prisma.follow.findMany({
      where: { followerId: userId },
      include: {
        following: { select: { id: true, nickname: true, avatar: true } },
      },
    });
  }

  async collect(userId: string, workId: string, group = 'default') {
    await this.prisma.collection.upsert({
      where: { userId_workId: { userId, workId } },
      create: { userId, workId, group },
      update: { group },
    });
    return { ok: true };
  }

  async uncollect(userId: string, workId: string) {
    await this.prisma.collection
      .delete({ where: { userId_workId: { userId, workId } } })
      .catch(() => {});
    return { ok: true };
  }

  collections(userId: string) {
    return this.prisma.collection.findMany({
      where: { userId },
      include: {
        work: { select: { id: true, title: true, cover: true } },
      },
    });
  }
}