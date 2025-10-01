// chat/chat.gateway.ts
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class ChatGateway {
  constructor(private chatService: ChatService) {}

  @WebSocketServer()
  server: Server;

  // Gruppaga qo'shilish
  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @MessageBody() data: { room: string; user: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.join(data.room);

    // Oxirgi xabarlarni yuborish
    const messages = await this.chatService.getMessages(data.room);
    client.emit('oldMessages', messages);

    this.server.to(data.room).emit('message', {
      user: 'system',
      text: `${data.user} qo'shildi 👋`,
    });
  }

  // Xabar yuborish
  @SubscribeMessage('chatMessage')
  async handleChatMessage(
    @MessageBody() data: { room: string; user: string; text: string },
  ) {
    // DB ga saqlash
    const msg = await this.chatService.saveMessage(
      data.room,
      data.user,
      data.text,
    );

    // Xonaga yuborish
    this.server.to(data.room).emit('message', msg);
  }

  // Chiqish
  @SubscribeMessage('leaveRoom')
  handleLeaveRoom(
    @MessageBody() data: { room: string; user: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.leave(data.room);
    this.server.to(data.room).emit('message', {
      user: 'system',
      text: `${data.user} chiqib ketdi ❌`,
    });
  }
}
