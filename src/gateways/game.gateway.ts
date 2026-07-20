import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PrismaService } from 'src/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { JoinRoomDto } from './dto/join-room.dto';
import { GameService } from 'src/services/game/game.service';

@WebSocketGateway({ cors: true })
export class GameGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  constructor(
    private prisma: PrismaService,
    private gameService: GameService,
  ) {
    this.gameService.createRoom('ROOM001');
  }

  handleConnection(client: Socket) {
    console.log('Client connected:', client.id);
  }

  handleDisconnect(client: Socket) {
    this.gameService.leaveRoom(client.id);

    const room = this.gameService.getRoom('ROOM001');

    this.server.to('ROOM001').emit('playersUpdated', room.players);
  }

  @SubscribeMessage('playCard')
  async handleMessage(
    @MessageBody() dto: CreateMessageDto,
    @ConnectedSocket() client: Socket,
  ) {
    console.log('Received:', dto);

    const message = await this.prisma.message.create({
      data: {
        content: dto.content,
        userId: Number(dto.userId),
        // roomId: dto.roomId,
        roomId: 'ROOM_001',
      },
      include: {
        user: true,
      },
    });

    console.log('Saved:', message);

    // this.server.to(dto.roomId).emit('message',message);
    this.server.to("ROOM001").emit("gameStarted");

    console.log('Emitted');
  }
  @SubscribeMessage('joinRoom')
  joinRoom(
    @MessageBody() dto: any,
    @ConnectedSocket() client: Socket,
  ) {
    if (!dto) return;

    client.join(dto.roomId);

    this.gameService.joinRoom(dto.roomId, {
      socketId: client.id,
      playerId: dto.playerId,
      name: dto.name,
    });

    const room = this.gameService.getRoom(dto.roomId);

    this.server.to(dto.roomId).emit('playersUpdated', room.players);
  }
  @SubscribeMessage("startGame")
  startGame(@ConnectedSocket() client: Socket) {

    console.log("Received startGame from", client.id);

    this.gameService.startGame("ROOM001");
  }
}