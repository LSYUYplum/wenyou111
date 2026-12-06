import { Module } from '@nestjs/common';
import { DialoguesService } from './dialogues.service';
import { DialoguesController } from './dialogues.controller';

@Module({
  providers: [DialoguesService],
  controllers: [DialoguesController],
})
export class DialoguesModule {}
