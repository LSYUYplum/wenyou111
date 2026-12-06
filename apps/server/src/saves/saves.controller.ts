import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { SavesService } from './saves.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('saves')
export class SavesController {
  constructor(private saves: SavesService) {}

  @Get('work/:workId')
  list(@Param('workId') workId: string, @CurrentUser() u: any) {
    return this.saves.list(u.id, workId);
  }

  @Post('work/:workId')
  save(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: { slot: number; state: any; name?: string },
  ) {
    return this.saves.save(u.id, workId, body.slot, body.state, body.name);
  }

  @Get('work/:workId/slot/:slot')
  load(
    @Param('workId') workId: string,
    @Param('slot') slot: string,
    @CurrentUser() u: any,
  ) {
    return this.saves.load(u.id, workId, Number(slot));
  }

  @Delete('work/:workId/slot/:slot')
  remove(
    @Param('workId') workId: string,
    @Param('slot') slot: string,
    @CurrentUser() u: any,
  ) {
    return this.saves.remove(u.id, workId, Number(slot));
  }
}
