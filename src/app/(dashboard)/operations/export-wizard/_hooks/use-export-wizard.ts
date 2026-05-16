'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  useStartWizard,
  useUpdateWizardStep,
  useCompleteWizard,
  useRequiredDocuments,
  useReferenceData,
} from '@/hooks/use-wizard';
import { classifyNandina } from '@/services/market-data.service';
import { calculateCost } from '@/services/calculator.service';
import type { NandinaResult } from '@/types/market.types';
import type { CalculationResult } from '@/services/calculator.service';

export const EXPORT_STEPS = [
  { id: 1, label: 'Producto' },
  { id: 2, label: 'Clasificación NANDINA' },
  { id: 3, label: 'Destino y Transporte' },
  { id: 4, label: 'Documentos' },
  { id: 5, label: 'Confirmación' },
];

export interface ExportWizardState {
  currentStep: number;
  productName: string;
  destCountry: string;
  transportMode: 'AIR' | 'SEA' | 'LAND';
  selectedPort: string;
  incoterm: string;
  valueUsd: string;
  docStatus: Record<string, boolean>;
  nandinaResult: NandinaResult | null;
  isClassifying: boolean;
  classifyError: string | null;
  preliquidation: CalculationResult | null;
  isCalculating: boolean;
  isLoading: boolean;
  countries: { code: string; name: string }[];
  ports: { name: string; code: string; region: string; icon: string }[];
  incoterms: { code: string; name: string }[];
  documents: { name: string; entity: string }[];
  alliedEntities: string[];
  completedDocs: number;
  totalDocs: number;
  selectedPortData: { name: string; code: string; region: string; icon: string } | undefined;
  destCountryName: string;
}

export interface ExportWizardActions {
  setProductName: (v: string) => void;
  setDestCountry: (v: string) => void;
  setTransportMode: (v: 'AIR' | 'SEA' | 'LAND') => void;
  setSelectedPort: (v: string) => void;
  setIncoterm: (v: string) => void;
  setValueUsd: (v: string) => void;
  toggleDoc: (name: string) => void;
  handleClassifyNandina: () => Promise<void>;
  handleNext: () => Promise<void>;
  handleBack: () => void;
  handleComplete: () => Promise<void>;
  goToOperations: () => void;
}

/**
 * Custom hook for Export Wizard state and business logic (SRP).
 */
export function useExportWizard(): ExportWizardState & ExportWizardActions {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [operationId, setOperationId] = useState<string | null>(null);

  const [productName, setProductName] = useState('');
  const [destCountry, setDestCountry] = useState('');
  const [transportMode, setTransportMode] = useState<'AIR' | 'SEA' | 'LAND'>('SEA');
  const [selectedPort, setSelectedPort] = useState('');
  const [incoterm, setIncoterm] = useState('');
  const [valueUsd, setValueUsd] = useState('');
  const [docStatus, setDocStatus] = useState<Record<string, boolean>>({});
  const [nandinaResult, setNandinaResult] = useState<NandinaResult | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [classifyError, setClassifyError] = useState<string | null>(null);
  const [preliquidation, setPreliquidation] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const startMutation = useStartWizard();
  const stepMutation = useUpdateWizardStep();
  const completeMutation = useCompleteWizard();
  const { data: docsData } = useRequiredDocuments('EXPORT');
  const { data: refData } = useReferenceData();

  const documents = docsData?.documents || [];
  const countries = refData?.countries || [];
  const incotermsData = refData?.incoterms || [];
  const alliedEntities = docsData?.alliedEntities || [];
  const ports = refData?.ports || [];

  const completedDocs = Object.values(docStatus).filter(Boolean).length;
  const totalDocs = documents.length;
  const selectedPortData = ports.find((p) => p.name === selectedPort);
  const destCountryName = countries.find((c) => c.code === destCountry)?.name || destCountry;
  const isLoading = startMutation.isPending || stepMutation.isPending || completeMutation.isPending;

  const handleClassifyNandina = useCallback(async () => {
    if (!productName) return;
    setIsClassifying(true);
    setClassifyError(null);
    try {
      const result = await classifyNandina(productName);
      setNandinaResult(result);
    } catch (err: any) {
      setClassifyError(err?.response?.data?.message || 'Error al clasificar el producto con IA');
      setNandinaResult(null);
    } finally {
      setIsClassifying(false);
    }
  }, [productName]);

  const handleCalculate = useCallback(async () => {
    if (!valueUsd || !selectedPort) return;
    setIsCalculating(true);
    try {
      const portData = ports.find((p) => p.name === selectedPort);
      const freightMode = transportMode === 'AIR' ? 'air' : 'sea';
      const fobValue = parseFloat(valueUsd);
      const result = await calculateCost({
        fobValue, insurance: fobValue * 0.01, freightMode, dutyPercent: 0,
        port: portData?.code || selectedPort,
      });
      setPreliquidation(result);
    } catch {
      setPreliquidation(null);
    } finally {
      setIsCalculating(false);
    }
  }, [valueUsd, selectedPort, ports, transportMode]);

  const handleNext = useCallback(async () => {
    if (currentStep === 1) {
      if (!productName.trim()) return;
      if (!operationId) {
        const result = await startMutation.mutateAsync({ type: 'EXPORT', productName });
        setOperationId(result.operationId);
      } else {
        await stepMutation.mutateAsync({ operationId, data: { step: 2, productName } });
      }
      setCurrentStep(2);
      handleClassifyNandina();
    } else if (currentStep === 2) {
      if (operationId && nandinaResult) {
        await stepMutation.mutateAsync({ operationId, data: { step: 3, nandinaCode: nandinaResult.code, description: nandinaResult.description } });
      }
      setCurrentStep(3);
    } else if (currentStep === 3) {
      if (!destCountry || !incoterm || !selectedPort) return;
      if (operationId) {
        await stepMutation.mutateAsync({ operationId, data: { step: 4, destCountry, transportMode, incoterm, portOfEntry: selectedPort } });
      }
      setCurrentStep(4);
    } else if (currentStep === 4) {
      if (operationId) {
        await stepMutation.mutateAsync({ operationId, data: { step: 5 } });
      }
      setCurrentStep(5);
      handleCalculate();
    }
  }, [currentStep, productName, destCountry, transportMode, incoterm, operationId, nandinaResult, valueUsd, selectedPort, startMutation, stepMutation, handleClassifyNandina, handleCalculate]);

  const handleBack = () => { if (currentStep > 1) setCurrentStep(currentStep - 1); };
  const handleComplete = async () => { if (!operationId) return; await completeMutation.mutateAsync(operationId); router.push(`/operations/${operationId}`); };
  const toggleDoc = (name: string) => { setDocStatus((prev) => ({ ...prev, [name]: !prev[name] })); };
  const goToOperations = () => router.push('/operations');

  return {
    currentStep, productName, destCountry, transportMode, selectedPort, incoterm, valueUsd, docStatus,
    nandinaResult, isClassifying, classifyError, preliquidation, isCalculating, isLoading,
    countries, ports, incoterms: incotermsData, documents, alliedEntities,
    completedDocs, totalDocs, selectedPortData, destCountryName,
    setProductName, setDestCountry, setTransportMode, setSelectedPort, setIncoterm, setValueUsd,
    toggleDoc, handleClassifyNandina, handleNext, handleBack, handleComplete, goToOperations,
  };
}
