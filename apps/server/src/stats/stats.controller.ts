import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { StatsService } from './stats.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';

@Controller('stats')
export class StatsController {
  constructor(private stats: StatsService) {}

  @Post('play/:workId')
  play(@Param('workId') workId: string) {
    return this.stats.recordPlay(workId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('work/:workId')
  summary(@Param('workId') workId: string) {
    return this.stats.summary(workId);
  }
}