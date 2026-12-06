import {
  Body,
  Controller,
  Delete,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { DialoguesService } from './dialogues.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('dialogues')
export class DialoguesController {
  constructor(private dialogues: DialoguesService) {}

  @Post('node/:nodeId')
  create(
    @Param('nodeId') nodeId: string,
    @CurrentUser() u: any,
    @Body() body: any,
  ) {
    return this.dialogues.create(nodeId, u.id, body);
  }

  @Post('node/:nodeId/reorder')
  reorder(
    @Param('nodeId') nodeId: string,
    @CurrentUser() u: any,
    @Body() body: { ids: string[] },
  ) {
    return this.dialogues.reorder(nodeId, u.id, body.ids);
  }

  @Patch(':id')
  update(@Param('id') id: string, @CurrentUser() u: any, @Body() body: any) {
    return this.dialogues.update(id, u.id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() u: any) {
    return this.dialogues.remove(id, u.id);
  }
}
