// src/types/market.types.ts

export interface TrmRecord {
  vigenciadesde: string;
  vigenciahasta: string;
  valor: string;
  unidad: string;
}

export interface TrmResponse {
  current: TrmRecord;
  history: TrmRecord[];
}

export interface PortTrafficRecord {
  [key: string]: string | number;
}

export interface DianRutData {
  razonSocial: string;
  nit: string;
  estadoRut: string;
  tipoEntidad: string;
  municipio: string;
  actividadesEconomicas: string[];
  fechaConsulta: string;
}

export interface DianSessionStatus {
  active: boolean;
  nit?: string;
  expiresAt?: string;
  data?: DianRutData;
}

export interface NandinaResult {
  code: string;
  description: string;
  confidence: number;
  section?: string;
}
