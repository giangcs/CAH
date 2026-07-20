import { Module } from '@nestjs/common';
import { GameGateway } from './gateways/game.gateway';
import { PrismaService } from './prisma.service';
import { GameService } from './services/game/game.service';

@Module({
  imports: [],
  controllers: [],
  providers: [GameGateway, PrismaService, GameService],
})
export class AppModule {}