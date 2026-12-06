import {
  Body,
  Controller,
  Delete,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AssetsService } from './assets.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('assets')
export class AssetsController {
  constructor(private assets: AssetsService) {}

  @Post('upload/work/:workId')
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.assets.upload(workId, u.id, file);
  }

  @Post('character/work/:workId')
  createCharacter(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: any,
  ) {
    return this.assets.createCharacter(workId, u.id, body);
  }

  @Delete('character/:id')
  removeCharacter(@Param('id') id: string, @CurrentUser() u: any) {
    return this.assets.removeCharacter(id, u.id);
  }

  @Post('expression/character/:characterId')
  addExpression(
    @Param('characterId') characterId: string,
    @CurrentUser() u: any,
    @Body() body: any,
  ) {
    return this.assets.addExpression(characterId, u.id, body);
  }

  @Delete('expression/:id')
  removeExpression(@Param('id') id: string, @CurrentUser() u: any) {
    return this.assets.removeExpression(id, u.id);
  }

  @Post('background/work/:workId')
  createBackground(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: any,
  ) {
    return this.assets.createBackground(workId, u.id, body);
  }

  @Delete('background/:id')
  removeBackground(@Param('id') id: string, @CurrentUser() u: any) {
    return this.assets.removeBackground(id, u.id);
  }

  @Post('audio/work/:workId')
  createAudio(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: any,
  ) {
    return this.assets.createAudio(workId, u.id, body);
  }

  @Delete('audio/:id')
  removeAudio(@Param('id') id: string, @CurrentUser() u: any) {
    return this.assets.removeAudio(id, u.id);
  }

  @Post('cg/work/:workId')
  createCg(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: any,
  ) {
    return this.assets.createCg(workId, u.id, body);
  }

  @Delete('cg/:id')
  removeCg(@Param('id') id: string, @CurrentUser() u: any) {
    return this.assets.removeCg(id, u.id);
  }

  @Post('item/work/:workId')
  createItem(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: any,
  ) {
    return this.assets.createItem(workId, u.id, body);
  }

  @Delete('item/:id')
  removeItem(@Param('id') id: string, @CurrentUser() u: any) {
    return this.assets.removeItem(id, u.id);
  }

  @Post('achievement/work/:workId')
  createAchievement(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: any,
  ) {
    return this.assets.createAchievement(workId, u.id, body);
  }

  @Delete('achievement/:id')
  removeAchievement(@Param('id') id: string, @CurrentUser() u: any) {
    return this.assets.removeAchievement(id, u.id);
  }

  @Post('ending/work/:workId')
  createEnding(
    @Param('workId') workId: string,
    @CurrentUser() u: any,
    @Body() body: any,
  ) {
    return this.assets.createEnding(workId, u.id, body);
  }

  @Delete('ending/:id')
  removeEnding(@Param('id') id: string, @CurrentUser() u: any) {
    return this.assets.removeEnding(id, u.id);
  }
}
