import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { WorksService } from '../works/works.service';
import { StorageService } from './storage.service';

@Injectable()
export class AssetsService {
  constructor(
    private prisma: PrismaService,
    private works: WorksService,
    private storage: StorageService,
  ) {}

  async upload(workId: string, userId: string, file: Express.Multer.File) {
    await this.works.assertCanEdit(workId, userId);
    if (!file) throw new NotFoundException('未收到文件');
    return this.storage.save(file.buffer, file.originalname, file.mimetype);
  }

  async createCharacter(workId: string, userId: string, data: any) {
    await this.works.assertCanEdit(workId, userId);
    return this.prisma.character.create({
      data: {
        workId,
        name: data.name,
        avatar: data.avatar,
        description: data.description,
      },
    });
  }

  async updateCharacter(id: string, userId: string, data: any) {
    const c = await this.prisma.character.findUnique({ where: { id } });
    if (!c) throw new NotFoundException('角色不存在');
    await this.works.assertCanEdit(c.workId, userId);
    return this.prisma.character.update({ where: { id }, data });
  }

  async removeCharacter(id: string, userId: string) {
    const c = await this.prisma.character.findUnique({ where: { id } });
    if (!c) throw new NotFoundException('角色不存在');
    await this.works.assertCanEdit(c.workId, userId);
    await this.prisma.character.delete({ where: { id } });
    return { ok: true };
  }

  async addExpression(
    characterId: string,
    userId: string,
    data: { name: string; image: string },
  ) {
    const c = await this.prisma.character.findUnique({
      where: { id: characterId },
    });
    if (!c) throw new NotFoundException('角色不存在');
    await this.works.assertCanEdit(c.workId, userId);
    return this.prisma.expression.create({
      data: { characterId, name: data.name, image: data.image },
    });
  }

  async removeExpression(id: string, userId: string) {
    const e = await this.prisma.expression.findUnique({ where: { id } });
    if (!e) throw new NotFoundException('表情不存在');
    const c = await this.prisma.character.findUnique({
      where: { id: e.characterId },
    });
    if (!c) throw new NotFoundException('角色不存在');
    await this.works.assertCanEdit(c.workId, userId);
    await this.prisma.expression.delete({ where: { id } });
    return { ok: true };
  }

  async createBackground(workId: string, userId: string, data: any) {
    await this.works.assertCanEdit(workId, userId);
    return this.prisma.background.create({
      data: { workId, name: data.name, url: data.url },
    });
  }

  async removeBackground(id: string, userId: string) {
    const b = await this.prisma.background.findUnique({ where: { id } });
    if (!b) throw new NotFoundException('背景不存在');
    await this.works.assertCanEdit(b.workId, userId);
    await this.prisma.background.delete({ where: { id } });
    return { ok: true };
  }

  async createAudio(workId: string, userId: string, data: any) {
    await this.works.assertCanEdit(workId, userId);
    return this.prisma.audio.create({
      data: {
        workId,
        name: data.name,
        url: data.url,
        kind: data.kind || 'bgm',
      },
    });
  }

  async removeAudio(id: string, userId: string) {
    const a = await this.prisma.audio.findUnique({ where: { id } });
    if (!a) throw new NotFoundException('音频不存在');
    await this.works.assertCanEdit(a.workId, userId);
    await this.prisma.audio.delete({ where: { id } });
    return { ok: true };
  }

  async createCg(workId: string, userId: string, data: any) {
    await this.works.assertCanEdit(workId, userId);
    return this.prisma.cg.create({
      data: {
        workId,
        name: data.name,
        url: data.url,
        unlockCondition: data.unlockCondition,
      },
    });
  }

  async removeCg(id: string, userId: string) {
    const c = await this.prisma.cg.findUnique({ where: { id } });
    if (!c) throw new NotFoundException('CG 不存在');
    await this.works.assertCanEdit(c.workId, userId);
    await this.prisma.cg.delete({ where: { id } });
    return { ok: true };
  }

  async createItem(workId: string, userId: string, data: any) {
    await this.works.assertCanEdit(workId, userId);
    return this.prisma.item.create({
      data: {
        workId,
        name: data.name,
        description: data.description,
        icon: data.icon,
        effect: data.effect,
      },
    });
  }

  async removeItem(id: string, userId: string) {
    const i = await this.prisma.item.findUnique({ where: { id } });
    if (!i) throw new NotFoundException('道具不存在');
    await this.works.assertCanEdit(i.workId, userId);
    await this.prisma.item.delete({ where: { id } });
    return { ok: true };
  }

  async createAchievement(workId: string, userId: string, data: any) {
    await this.works.assertCanEdit(workId, userId);
    return this.prisma.achievement.create({
      data: {
        workId,
        name: data.name,
        description: data.description,
        icon: data.icon,
        condition: data.condition,
      },
    });
  }

  async removeAchievement(id: string, userId: string) {
    const a = await this.prisma.achievement.findUnique({ where: { id } });
    if (!a) throw new NotFoundException('成就不存在');
    await this.works.assertCanEdit(a.workId, userId);
    await this.prisma.achievement.delete({ where: { id } });
    return { ok: true };
  }

  async createEnding(workId: string, userId: string, data: any) {
    await this.works.assertCanEdit(workId, userId);
    return this.prisma.ending.create({
      data: {
        workId,
        name: data.name,
        description: data.description,
        image: data.image,
        condition: data.condition,
      },
    });
  }

  async removeEnding(id: string, userId: string) {
    const e = await this.prisma.ending.findUnique({ where: { id } });
    if (!e) throw new NotFoundException('结局不存在');
    await this.works.assertCanEdit(e.workId, userId);
    await this.prisma.ending.delete({ where: { id } });
    return { ok: true };
  }
                                                     }
