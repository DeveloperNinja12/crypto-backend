import { BadRequestException, Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class CryptoService {
  private readonly apiKey: string;
  private readonly baseUrl : string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('CRYPTO_API_KEY');
    if (!apiKey) {
      throw new Error('CRYPTOCOMPARE_API_KEY is not defined in environment variables');
    }

    const baseUrl = this.configService.get<string>('CRYPTO_API_BASE_URL');
    if (!baseUrl) {
      throw new Error('CRYPTO_API_BASE_URL is not defined in environment variables');
    }
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  async getHistoricalData(symbol: string, currency: string, limit: number) {
    const url = `${this.baseUrl}/v2/histoday`;
    const params = {
      fsym: symbol.toUpperCase(),
      tsym: currency.toUpperCase(),
      limit,
      api_key: this.apiKey,
    };

    try {
      const response = await this.httpService.axiosRef.get(url, { params });

      if (response.data.Response !== 'Success') {
        throw new Error(response.data.Message || 'Failed to fetch data');
      }

      // Transform into [{ time: "YYYY-MM-DD", price: number }]
      return response.data.Data.Data.map((item: any) => ({
        time: new Date(item.time * 1000).toISOString().split('T')[0],
        price: item.close,
      }));
    } catch (error) {
      if (error.response?.status === 400) {
        throw new BadRequestException('Invalid ticker');
      }
      throw new BadRequestException('Unable to fetch crypto data');
    }
  }

  async fetchPrice(symbol: string, currency: string) {
    try {
      const fsym = symbol.toUpperCase();
        const tsyms = currency.toUpperCase();
        const url = `${this.baseUrl}/price`;
        const params: any = { fsym, tsyms };
        if (this.apiKey) params.api_key = this.apiKey;

        const resp = await axios.get(url, { params });
        const price = resp?.data?.[tsyms] ?? null;

        const payload = {
          symbol: fsym,
          currency: tsyms,
          price,
          timestamp: new Date().toISOString(),
        };
        return payload
    } catch (error) {
      throw new BadRequestException("Failed to fetch price");
    }
  }
}
