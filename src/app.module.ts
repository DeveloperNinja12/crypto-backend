import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { CryptoModule } from './crypto/crypto.module';
import { SocketModule } from './socket/socket.module';
import { ScheduleModule } from '@nestjs/schedule';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // makes ConfigModule available across all modules without re-importing
      envFilePath: '.env', // default is '.env'
    }),
    CryptoModule,
    SocketModule,
    ScheduleModule.forRoot(),

  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
