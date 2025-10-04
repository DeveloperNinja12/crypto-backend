import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { CryptoService } from '../crypto/crypto.service';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class SocketGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // track per client interval
  private clientIntervals: Map<string, NodeJS.Timeout> = new Map();

  constructor(private readonly cryptoService: CryptoService) {}

  afterInit() {
    console.log('Ticker Gateway initialized');
  }

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    // stop its polling if exists
    if (this.clientIntervals.has(client.id)) {
      clearInterval(this.clientIntervals.get(client.id)!);
      this.clientIntervals.delete(client.id);
    }
  }

  @SubscribeMessage('subscribe')
  async handleSubscribe(
    @MessageBody() data: { symbol: string; currency: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { symbol, currency } = data;
    console.log(`Client ${client.id} subscribed to ${symbol}/${currency}`);

    // clear old interval if already running
    if (this.clientIntervals.has(client.id)) {
      clearInterval(this.clientIntervals.get(client.id)!);
      this.clientIntervals.delete(client.id);
    }

    // start polling for this client
    const interval = setInterval(async () => {
      try {
        const payload = await this.cryptoService.fetchPrice(symbol, currency);
        client.emit('ticker', payload);
      } catch (err) {
        console.error(`Ticker fetch error for ${symbol}/${currency}`, err?.message);
      }
    }, 10000);

    this.clientIntervals.set(client.id, interval);

    // send one immediate response instead of waiting 10s
    this.fetchAndSendOnce(symbol, currency, client);
  }

  private async fetchAndSendOnce(symbol: string, currency: string, client: Socket) {
    try {
      const payload = await this.cryptoService.fetchPrice(symbol, currency);
      client.emit('ticker', payload);
    } catch (err) {
      console.error(`Initial fetch error for ${symbol}/${currency}`, err?.message);
    }
  }
}
