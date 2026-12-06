import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { WorksService } from './works.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';

@Controller('works')
export class WorksController {
  constructor(private works: WorksService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@CurrentUser() u: any, @Body() body: any) {
    return this.works.create(u.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('mine')
  mine(@CurrentUser() u: any) {
    return this.works.listMine(u.id);
  }

  @Get('plaza')
  plaza(@Query() q: any) {
    return this.works.plaza(q);
  }

  @Get('user/:userId')
  byUser(@Param('userId') userId: string) {
    return this.works.listPublishedByUser(userId);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.works.get(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @CurrentUser() u: any, @Body() body: any) {
    return this.works.update(id, u.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() u: any) {
    return this.works.remove(id, u.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/submit')
  submit(@Param('id') id: string, @CurrentUser() u: any) {
    return this.works.submitForReview(id, u.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('REVIEWER', 'ADMIN')
  @Post(':id/review')
  review(
    @Param('id') id: string,
    @CurrentUser() u: any,
    @Body() body: { approve: boolean; note?: string },
  ) {
    return this.works.review(id, u.id, body.approve, body.note);
  }
}
