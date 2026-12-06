import { Module } from '@nestjs/common';
import { ChoicesService } from './choices.service';
import { ChoicesController } from './choices.controller';

@Module({
  providers: [ChoicesService],
  controllers: [ChoicesController],
})
export class ChoicesModule {}
