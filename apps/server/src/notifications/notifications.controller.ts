import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private notifications: NotificationsService) {}

  @Get()
  list(@CurrentUser() u: any) {
    return this.notifications.list(u.id);
  }

  @Get('unread-count')
  unread(@CurrentUser() u: any) {
    return this.notifications.unreadCount(u.id);
  }

  @Post(':id/read')
  read(@Param('id') id: string, @CurrentUser() u: any) {
    return this.notifications.markRead(u.id, id);
  }

  @Post('read-all')
  readAll(@CurrentUser() u: any) {
    return this.notifications.markAllRead(u.id);
  }
}