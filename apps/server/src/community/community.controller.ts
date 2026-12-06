import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CommunityService } from './community.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';

@Controller('community')
export class CommunityController {
  constructor(private community: CommunityService) {}

  @Get('comments/work/:workId')
  comments(@Param('workId') workId: string) {
    return this.community.comments(workId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('comments/work/:workId')
  comment(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: { content: string; parentId?: string },
  ) {
    return this.community.comment(u.id, workId, body.content, body.parentId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('reports')
  report(
    @CurrentUser() u: any,
    @Body() body: { targetType: string; targetId: string; reason: string },
  ) {
    return this.community.report(
      u.id,
      body.targetType,
      body.targetId,
      body.reason,
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('REVIEWER', 'ADMIN')
  @Get('reports')
  reports() {
    return this.community.reports();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('REVIEWER', 'ADMIN')
  @Post('reports/:id/handle')
  handleReport(
    @Param('id') id: string,
    @CurrentUser() u: any,
    @Body() body: { status: 'HANDLED' | 'REJECTED' },
  ) {
    return this.community.handleReport(id, u.id, body.status);
  }

  @UseGuards(JwtAuthGuard)
  @Post('follow/:userId')
  follow(@Param('userId') userId: string, @CurrentUser() u: any) {
    return this.community.follow(u.id, userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('follow/:userId')
  unfollow(@Param('userId') userId: string, @CurrentUser() u: any) {
    return this.community.unfollow(u.id, userId);
  }

  @Get('followers/:userId')
  followers(@Param('userId') userId: string) {
    return this.community.followers(userId);
  }

  @Get('following/:userId')
  following(@Param('userId') userId: string) {
    return this.community.following(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('collect/:workId')
  collect(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: { group?: string },
  ) {
    return this.community.collect(u.id, workId, body.group);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('collect/:workId')
  uncollect(@Param('workId') workId: string, @CurrentUser() u: any) {
    return this.community.uncollect(u.id, workId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('collections')
  collections(@CurrentUser() u: any) {
    return this.community.collections(u.id);
  }
}