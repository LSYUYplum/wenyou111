import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma.module';
import { MailModule } from './common/mail.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { WorksModule } from './works/works.module';
import { NodesModule } from './nodes/nodes.module';
import { DialoguesModule } from './dialogues/dialogues.module';
import { ChoicesModule } from './choices/choices.module';
import { VariablesModule } from './variables/variables.module';
import { AssetsModule } from './assets/assets.module';
import { SavesModule } from './saves/saves.module';
import { ReviewModule } from './review/review.module';
import { CommunityModule } from './community/community.module';
import { NotificationsModule } from './notifications/notifications.module';
import { StatsModule } from './stats/stats.module';

@Module({
  imports: [
    PrismaModule,
    MailModule,
    AuthModule,
    UsersModule,
    WorksModule,
    NodesModule,
    DialoguesModule,
    ChoicesModule,
    VariablesModule,
    AssetsModule,
    SavesModule,
    ReviewModule,
    CommunityModule,
    NotificationsModule,
    StatsModule,
  ],
})
export class AppModule {}
