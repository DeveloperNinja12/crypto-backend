import { Module } from '@nestjs/common';
import { SocketGateway } from './socket.gateway';
import { CryptoService } from '../crypto/crypto.service';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [HttpModule, ConfigModule],
  providers: [SocketGateway, CryptoService],
  exports: [SocketGateway],
})
export class SocketModule {}
