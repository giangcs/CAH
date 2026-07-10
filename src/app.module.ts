import { Module } from '@nestjs/common';
import { ChatGateway } from './gateways/chat.gateway';
import { PrismaService } from './prisma.service';

@Module({
  imports: [],
  controllers: [],
  providers: [ChatGateway, PrismaService],
})
export class AppModule {}