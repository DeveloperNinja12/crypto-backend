import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class GetHistoryDto {
  @IsString()
  @IsNotEmpty()
  symbol: string = 'BTC';

  @IsString()
  @IsNotEmpty()
  currency: string = 'USD';

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(2000)
  limit: number = 30;
}
