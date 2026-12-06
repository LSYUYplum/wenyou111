import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { NodesService } from './nodes.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@Controller('nodes')
export class NodesController {
  constructor(private nodes: NodesService) {}

  @Get('work/:workId')
  list(@Param('workId') workId: string) {
    return this.nodes.listByWork(workId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('work/:workId')
  create(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: any,
  ) {
    return this.nodes.create(workId, u.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Post('work/:workId/reorder')
  reorder(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: { ids: string[] },
  ) {
    return this.nodes.reorder(workId, u.id, body.ids);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @CurrentUser() u: any, @Body() body: any) {
    return this.nodes.update(id, u.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() u: any) {
    return this.nodes.remove(id, u.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/lock')
  lock(@Param('id') id: string, @CurrentUser() u: any) {
    return this.nodes.acquireLock(id, u.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/unlock')
  unlock(@Param('id') id: string, @CurrentUser() u: any) {
    return this.nodes.releaseLock(id, u.id);
  }
}
