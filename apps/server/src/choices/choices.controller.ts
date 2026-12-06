import {
  Body,
  Controller,
  Delete,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ChoicesService } from './choices.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('choices')
export class ChoicesController {
  constructor(private choices: ChoicesService) {}

  @Post('node/:nodeId')
  create(
    @Param('nodeId') nodeId: string,
    @CurrentUser() u: any,
    @Body() body: any,
  ) {
    return this.choices.create(nodeId, u.id, body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @CurrentUser() u: any, @Body() body: any) {
    return this.choices.update(id, u.id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() u: any) {
    return this.choices.remove(id, u.id);
  }
}
