import { Controller, Get, Query } from '@nestjs/common';
import { CryptoService } from './crypto.service';
import { EndPoints, MODULE } from 'src/enums/endpoint.enum';
import { GetHistoryDto } from './dto/getHistoryDto';

@Controller(MODULE.API)
export class CryptoController {
  constructor(private readonly cryptoService: CryptoService) {}

  @Get(EndPoints.HISTORY)
  async getHistory(
    @Query() dto: GetHistoryDto,
  ) {
      const {symbol, currency, limit} = dto
    return this.cryptoService.getHistoricalData(symbol, currency, limit);
  }
}
