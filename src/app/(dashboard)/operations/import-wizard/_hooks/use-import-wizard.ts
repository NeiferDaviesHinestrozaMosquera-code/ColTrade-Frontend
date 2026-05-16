'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  useStartWizard,
  useUpdateWizardStep,
  useCompleteWizard,
  useReferenceData,
} from '@/hooks/use-wizard';
import { classifyNandina } from '@/services/market-data.service';
import { calculateCost } from '@/services/calculator.service';
import type { NandinaResult } from '@/types/market.types';
import type { CalculationResult } from '@/services/calculator.service';

export interface ImportWizardState {
  currentStep: number;
  operationId: string | null;
  productName: string;
  originCountry: string;
  weightKg: string;
  valueUsd: string;
  selectedPort: string;
  nandinaResult: NandinaResult | null;
  isClassifying: boolean;
  classifyError: string | null;
  preliquidation: CalculationResult | null;
  isCalculating: boolean;
  isLoading: boolean;
  countries: { code: string; name: string }[];
  ports: { name: string; code: string; region: string; icon: string }[];
  selectedPortData: { name: string; code: string; region: string; icon: string } | undefined;
  originCountryName: string;
}

export interface ImportWizardActions {
  setProductName: (v: string) => void;
  setOriginCountry: (v: string) => void;
  setWeightKg: (v: string) => void;
  setValueUsd: (v: string) => void;
  setSelectedPort: (v: string) => void;
  handleClassifyNandina: () => Promise<void>;
  handleNext: () => Promise<void>;
  handleBack: () => void;
  handleComplete: () => Promise<void>;
  goToOperations: () => void;
}

export const IMPORT_STEPS = [
  { id: 1, label: 'Armando tu expediente' },
  { id: 2, label: 'Clasificación NANDINA' },
  { id: 3, label: 'Puerto de entrada' },
  { id: 4, label: 'Resumen del expediente' },
];

/**
 * Custom hook that encapsulates all Import Wizard state and business logic.
 * Follows the Single Responsibility Principle: UI components only render, this hook only manages state.
 */
export function useImportWizard(): ImportWizardState & ImportWizardActions {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [operationId, setOperationId] = useState<string | null>(null);

  // Form State
  const [productName, setProductName] = useState('');
  const [originCountry, setOriginCountry] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [valueUsd, setValueUsd] = useState('');
  const [selectedPort, setSelectedPort] = useState('');
  const [nandinaResult, setNandinaResult] = useState<NandinaResult | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [classifyError, setClassifyError] = useState<string | null>(null);
  const [preliquidation, setPreliquidation] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Hooks
  const startMutation = useStartWizard();
  const stepMutation = useUpdateWizardStep();
  const completeMutation = useCompleteWizard();
  const { data: refData } = useReferenceData();

  const countries = refData?.countries || [];
  const ports = refData?.ports || [];
  const selectedPortData = ports.find((p) => p.name === selectedPort);
  const originCountryName = countries.find((c) => c.code === originCountry)?.name || originCountry;

  const isLoading = startMutation.isPending || stepMutation.isPending || completeMutation.isPending;

  // ── NANDINA AI Classification ─────────────────────────────────────────────
  const handleClassifyNandina = useCallback(async () => {
    if (!productName) return;
    setIsClassifying(true);
    setClassifyError(null);
    try {
      const result = await classifyNandina(productName);
      setNandinaResult(result);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Error al clasificar el producto con IA';
      setClassifyError(msg);
      setNandinaResult(null);
    } finally {
      setIsClassifying(false);
    }
  }, [productName]);

  // ── Calculator API ─────────────────────────────────────────────────────────
  const handleCalculate = useCallback(async () => {
    if (!valueUsd || !selectedPort) return;
    setIsCalculating(true);
    try {
      const portData = ports.find((p) => p.name === selectedPort);
      const freightMode = portData?.icon === '✈️' ? 'air' : 'sea';
      const fobValue = parseFloat(valueUsd);
      const insurance = fobValue * 0.015;

      const result = await calculateCost({
        fobValue,
        insurance,
        freightMode,
        dutyPercent: 15,
        port: portData?.code || selectedPort,
      });
      setPreliquidation(result);
    } catch {
      setPreliquidation(null);
    } finally {
      setIsCalculating(false);
    }
  }, [valueUsd, selectedPort, ports]);

  // ── Navigation ─────────────────────────────────────────────────────────────
  const handleNext = useCallback(async () => {
    if (currentStep === 1) {
      if (!productName.trim() || !originCountry || !weightKg || !valueUsd) return;
      if (!operationId) {
        const result = await startMutation.mutateAsync({ type: 'IMPORT', productName });
        setOperationId(result.operationId);
        await stepMutation.mutateAsync({
          operationId: result.operationId,
          data: { step: 2, productName, originCountry, weightKg: parseFloat(weightKg), valueUsd: parseFloat(valueUsd) },
        });
      } else {
        await stepMutation.mutateAsync({
          operationId,
          data: { step: 2, productName, originCountry, weightKg: parseFloat(weightKg), valueUsd: parseFloat(valueUsd) },
        });
      }
      setCurrentStep(2);
      handleClassifyNandina();
    } else if (currentStep === 2) {
      if (operationId && nandinaResult) {
        await stepMutation.mutateAsync({
          operationId,
          data: { step: 3, nandinaCode: nandinaResult.code, description: nandinaResult.description },
        });
      }
      setCurrentStep(3);
    } else if (currentStep === 3) {
      if (!selectedPort) return;
      const portData = ports.find((p) => p.name === selectedPort);
      if (operationId) {
        await stepMutation.mutateAsync({
          operationId,
          data: { step: 4, portOfEntry: selectedPort, portCode: portData?.code || '' },
        });
      }
      setCurrentStep(4);
      handleCalculate();
    }
  }, [currentStep, productName, originCountry, weightKg, valueUsd, selectedPort, operationId, nandinaResult, ports, startMutation, stepMutation, handleClassifyNandina, handleCalculate]);

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleComplete = async () => {
    if (!operationId) return;
    await completeMutation.mutateAsync(operationId);
    router.push(`/operations/${operationId}`);
  };

  const goToOperations = () => router.push('/operations');

  return {
    // State
    currentStep,
    operationId,
    productName,
    originCountry,
    weightKg,
    valueUsd,
    selectedPort,
    nandinaResult,
    isClassifying,
    classifyError,
    preliquidation,
    isCalculating,
    isLoading,
    countries,
    ports,
    selectedPortData,
    originCountryName,
    // Actions
    setProductName,
    setOriginCountry,
    setWeightKg,
    setValueUsd,
    setSelectedPort,
    handleClassifyNandina,
    handleNext,
    handleBack,
    handleComplete,
    goToOperations,
  };
}
