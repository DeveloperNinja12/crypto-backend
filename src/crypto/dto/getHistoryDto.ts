import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class GetHistoryDto {
  @IsString()
  @IsNotEmpty()
  symbol: string = 'BTC';

  @IsString()
  @IsNotEmpty()
  currency: string = 'USD';

  @IsOptional()
  limit: number = 30;
}
