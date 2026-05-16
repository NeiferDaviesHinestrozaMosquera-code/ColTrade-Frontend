// src/services/wizard.service.ts
import apiClient from '@/lib/axios';

export interface WizardStartResponse {
  operationId: string;
  wizardStep: number;
  type: 'IMPORT' | 'EXPORT';
}

export interface WizardStepResponse {
  operationId: string;
  wizardStep: number;
  type: 'IMPORT' | 'EXPORT';
}

export interface RequiredDocument {
  name: string;
  entity: string;
  required: boolean;
}

export interface ColombianPort {
  name: string;
  region: string;
  code: string;
  icon: string;
}

export interface Incoterm {
  code: string;
  name: string;
}

export interface Country {
  code: string;
  name: string;
}

export interface ReferenceData {
  ports: ColombianPort[];
  incoterms: Incoterm[];
  countries: Country[];
  alliedEntities: string[];
}

export interface RequiredDocsResponse {
  documents: RequiredDocument[];
  alliedEntities: string[];
}

// ─── API Calls ────────────────────────────────────────────────────────────────

export async function startWizard(data: {
  type: 'IMPORT' | 'EXPORT';
  productName?: string;
}): Promise<WizardStartResponse> {
  const res = await apiClient.post<WizardStartResponse>(
    '/operations/wizard/start',
    data,
  );
  return res.data;
}

export async function getWizardState(operationId: string) {
  const res = await apiClient.get(`/operations/wizard/${operationId}`);
  return res.data;
}

export async function updateWizardStep(
  operationId: string,
  data: Record<string, unknown>,
): Promise<WizardStepResponse> {
  const res = await apiClient.patch<WizardStepResponse>(
    `/operations/wizard/${operationId}/step`,
    data,
  );
  return res.data;
}

export async function completeWizard(operationId: string) {
  const res = await apiClient.post(
    `/operations/wizard/${operationId}/complete`,
  );
  return res.data;
}

export async function getRequiredDocuments(
  type: 'IMPORT' | 'EXPORT',
): Promise<RequiredDocsResponse> {
  const res = await apiClient.get<RequiredDocsResponse>(
    '/operations/wizard/ref/documents',
    { params: { type } },
  );
  return res.data;
}

export async function getReferenceData(): Promise<ReferenceData> {
  const res = await apiClient.get<ReferenceData>(
    '/operations/wizard/ref/data',
  );
  return res.data;
}
