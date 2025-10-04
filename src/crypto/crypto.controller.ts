import { Controller, Get, Query } from '@nestjs/common';
import { CryptoService } from './crypto.service';

@Controller('api')
export class CryptoController {
  constructor(private readonly cryptoService: CryptoService) {}

  @Get('history')
  async getHistory(
    @Query('symbol') symbol: string = 'BTC',
    @Query('currency') currency: string = 'USD',
    @Query('limit') limit: number = 30,
  ) {
    return this.cryptoService.getHistoricalData(symbol, currency, limit);
  }
}
