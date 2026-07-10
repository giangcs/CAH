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

@WebSocketGateway({ cors: true })
export class ChatGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  constructor(private prisma: PrismaService) {}

  handleConnection(client: Socket) {
    console.log('Client connected:', client.id);
  }

  handleDisconnect(client: Socket) {
    console.log('Client disconnected:', client.id);
  }

  @SubscribeMessage('sendMessage')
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
    this.server.to('ROOM_001').emit('message', message);

    console.log('Emitted');
  }
  @SubscribeMessage('joinRoom')
  joinRoom(
    @ConnectedSocket() client: Socket,
  ) {
    client.join('ROOM_001');

    console.log(client.id, 'joined ROOM_001');
  }
}