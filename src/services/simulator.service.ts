import apiClient from '@/lib/axios';

// ── Types ──────────────────────────────────────────────────────────────────

export interface SimulateTradeDto {
  direction: 'IMPORT' | 'EXPORT';
  productName: string;
  nandinaCode?: string;
  incoterm: string;
  originCountry: string;
  destCountry: string;
  port: string;
  fobValue: number;
  insurance: number;
  freightMode: string;
  freightCost?: number;
  dutyPercent: number;
  weightKg?: number;
  quantity?: number;
  trmRate?: number;
  hasIcui?: boolean;
  hasIbua?: boolean;
  exportTax?: number;
  certOriginCost?: number;
  phytosanitaryCost?: number;
  customsBrokerFee?: number;
}

export interface SimulationBreakdown {
  fobValue: number;
  insurance: number;
  freight: number;
  cifValue: number;
  dutyAmount: number;
  ivaAmount: number;
  icuiAmount: number;
  ibuaAmount: number;
  agencyFee: number;
  portFees: number;
  exportTaxAmount: number;
  certOriginCost: number;
  phytosanitaryCost: number;
  totalTaxes: number;
  totalLogistics: number;
  totalLanded: number;
  totalLandedCOP: number | null;
}

export interface SimulationResult {
  direction: string;
  inputs: Record<string, any>;
  breakdown: SimulationBreakdown;
}

export interface CompareResult {
  scenarios: SimulationResult[];
  bestIndex: number;
}

export interface TradeSimulationRecord {
  id: string;
  direction: string;
  productName: string;
  nandinaCode?: string;
  incoterm: string;
  originCountry: string;
  destCountry: string;
  port: string;
  fobValue: number;
  totalLanded: number;
  totalLandedCOP?: number;
  freightMode: string;
  inputSnapshot: Record<string, any>;
  outputSnapshot: SimulationBreakdown;
  createdAt: string;
}

export interface HistoryResponse {
  data: TradeSimulationRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ── API calls ──────────────────────────────────────────────────────────────

export async function runSimulation(dto: SimulateTradeDto): Promise<SimulationResult> {
  const res = await apiClient.post<SimulationResult>('/simulator/run', dto);
  return res.data;
}

export async function compareScenarios(dtos: SimulateTradeDto[]): Promise<CompareResult> {
  const res = await apiClient.post<CompareResult>('/simulator/compare', dtos);
  return res.data;
}

export async function saveSimulation(dto: SimulateTradeDto): Promise<any> {
  const res = await apiClient.post('/simulator/save', dto);
  return res.data;
}

export async function getHistory(params?: {
  direction?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<HistoryResponse> {
  const res = await apiClient.get<HistoryResponse>('/simulator/history', { params });
  return res.data;
}

export async function deleteSimulation(id: string): Promise<void> {
  await apiClient.delete(`/simulator/history/${id}`);
}
