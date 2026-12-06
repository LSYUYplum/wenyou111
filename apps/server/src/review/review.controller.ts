import { Controller, Get, UseGuards } from '@nestjs/common';
import { ReviewService } from './review.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('REVIEWER', 'ADMIN')
@Controller('review')
export class ReviewController {
  constructor(private review: ReviewService) {}

  @Get('pending')
  pending() {
    return this.review.pending();
  }

  @Get('history')
  history() {
    return this.review.history();
  }
}