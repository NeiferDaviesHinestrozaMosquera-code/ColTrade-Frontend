import apiClient from '@/lib/axios';

export interface CalculateDto {
  fobValue: number;
  insurance: number;
  freightMode: string;
  dutyPercent: number;
  port: string;
}

export interface CalculationResult {
  inputs: CalculateDto;
  outputs: {
    freight: number;
    cifValue: number;
    dutyAmount: number;
    ivaAmount: number;
    agencyFee: number;
    portFees: number;
    totalLanded: number;
  };
}

export async function calculateCost(dto: CalculateDto): Promise<CalculationResult> {
  const res = await apiClient.post<CalculationResult>('/calculator/calculate', dto);
  return res.data;
}

export async function saveQuote(dto: CalculateDto): Promise<any> {
  const res = await apiClient.post('/calculator/save', dto);
  return res.data;
}

export async function getQuoteHistory(): Promise<any[]> {
  const res = await apiClient.get('/calculator/history');
  return res.data;
}
