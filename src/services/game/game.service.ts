import { Injectable } from '@nestjs/common';
import { WHITE_CARDS } from '../../cards/white-cards';
import { BLACK_CARDS } from '../../cards/black-cards';

@Injectable()
export class GameService {

  rooms = new Map();

  createRoom(roomId: string) {

      this.rooms.set(roomId, {

          roomId,

          players: [],

          started: false,

          whiteDeck: [],

          blackDeck: [],

          hands: {},

          currentBlackCard: null,

          round: 1,

      });

  }

  joinRoom(roomId: string, player: any) {
    const room = this.rooms.get(roomId);
    if (!room) return;

    // Tìm theo playerId, KHÔNG phải socketId
    const existing = room.players.find(
      (p: any) => p.playerId === player.playerId
    );

    if (existing) {
      // Chỉ cập nhật socket mới
      existing.socketId = player.socketId;
      existing.name = player.name;
    } else {
      room.players.push(player);
    }
  }

  getRoom(roomId: string) {
    return this.rooms.get(roomId);
  }

  leaveRoom(socketId: string) {
    const room = this.rooms.get('ROOM001');
    if (!room) return;

    room.players = room.players.filter(
      (p: any) => p.socketId !== socketId
    );
  }

  shuffle(cards:any[]) {

    return [...cards].sort(() => Math.random() - 0.5);

  }
  startGame(roomId: string) {

      console.log("startGame called");

      const room = this.rooms.get(roomId);

      console.log(room);

      room.started = true;

      room.whiteDeck = this.shuffle(WHITE_CARDS);

      room.blackDeck = this.shuffle(BLACK_CARDS);

      console.log(room);

  }
}