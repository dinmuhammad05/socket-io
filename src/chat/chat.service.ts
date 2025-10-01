// chat/chat.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Message } from './schemas/message.schema';

@Injectable()
export class ChatService {
  constructor(@InjectModel(Message.name) private messageModel: Model<Message>) {}

  async saveMessage(room: string, user: string, text: string): Promise<Message> {
    const msg = new this.messageModel({ room, user, text });
    return msg.save();
  }

  async getMessages(room: string): Promise<Message[]> {
    return this.messageModel.find({ room }).sort({ createdAt: 1 }).limit(50);
  }
}
