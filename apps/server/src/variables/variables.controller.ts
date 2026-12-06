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
import { VariablesService } from './variables.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@Controller('variables')
export class VariablesController {
  constructor(private variables: VariablesService) {}

  @Get('work/:workId')
  list(@Param('workId') workId: string) {
    return this.variables.list(workId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('work/:workId')
  create(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: any,
  ) {
    return this.variables.create(workId, u.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @CurrentUser() u: any, @Body() body: any) {
    return this.variables.update(id, u.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() u: any) {
    return this.variables.remove(id, u.id);
  }
}
