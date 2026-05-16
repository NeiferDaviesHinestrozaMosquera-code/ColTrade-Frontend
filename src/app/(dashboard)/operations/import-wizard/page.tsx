'use client';

import { useImportWizard, IMPORT_STEPS } from './_hooks/use-import-wizard';
import { StepProductInfo } from './_components/StepProductInfo';
import { StepNandina } from './_components/StepNandina';
import { StepPortSelection } from './_components/StepPortSelection';
import { StepSummary } from './_components/StepSummary';

export default function ImportWizardPage() {
  const wizard = useImportWizard();

  return (
    <div className="max-w-3xl mx-auto pb-12 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={wizard.goToOperations}
          className="w-9 h-9 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:text-white hover:border-[var(--brand-500)] transition-all"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Asistente de Importación</h1>
        </div>
        <button className="w-9 h-9 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:text-white hover:border-[var(--brand-500)] transition-all">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-[var(--text-muted)]">{IMPORT_STEPS[wizard.currentStep - 1].label}</span>
          <span className="text-xs text-[var(--text-muted)]">Paso {wizard.currentStep} de {IMPORT_STEPS.length}</span>
        </div>
        <div className="wizard-progress-bar">
          {IMPORT_STEPS.map((step) => (
            <div key={step.id} className={`wizard-progress-segment ${step.id <= wizard.currentStep ? 'active' : ''}`} />
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="wizard-step-content">
        {wizard.currentStep === 1 && (
          <StepProductInfo
            productName={wizard.productName} originCountry={wizard.originCountry}
            weightKg={wizard.weightKg} valueUsd={wizard.valueUsd} countries={wizard.countries}
            setProductName={wizard.setProductName} setOriginCountry={wizard.setOriginCountry}
            setWeightKg={wizard.setWeightKg} setValueUsd={wizard.setValueUsd}
          />
        )}
        {wizard.currentStep === 2 && (
          <StepNandina
            productName={wizard.productName} originCountryName={wizard.originCountryName}
            valueUsd={wizard.valueUsd} isClassifying={wizard.isClassifying}
            nandinaResult={wizard.nandinaResult} classifyError={wizard.classifyError}
            handleClassifyNandina={wizard.handleClassifyNandina}
          />
        )}
        {wizard.currentStep === 3 && (
          <StepPortSelection
            ports={wizard.ports} selectedPort={wizard.selectedPort}
            setSelectedPort={wizard.setSelectedPort}
          />
        )}
        {wizard.currentStep === 4 && (
          <StepSummary
            productName={wizard.productName} originCountryName={wizard.originCountryName}
            weightKg={wizard.weightKg} valueUsd={wizard.valueUsd}
            selectedPort={wizard.selectedPort} selectedPortData={wizard.selectedPortData}
            nandinaResult={wizard.nandinaResult} preliquidation={wizard.preliquidation}
            isCalculating={wizard.isCalculating}
          />
        )}
      </div>

      {/* Footer Buttons */}
      <div className="mt-8 flex gap-3">
        {wizard.currentStep > 1 && (
          <button onClick={wizard.handleBack} disabled={wizard.isLoading}
            className="flex-1 py-3 px-6 bg-[var(--bg-card)] border border-[var(--border-default)] text-[var(--text-primary)] rounded-xl font-medium transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-50">
            ← Anterior
          </button>
        )}
        {wizard.currentStep < 4 ? (
          <button onClick={wizard.handleNext}
            disabled={
              wizard.isLoading || wizard.isClassifying ||
              (wizard.currentStep === 1 && (!wizard.productName.trim() || !wizard.originCountry || !wizard.weightKg || !wizard.valueUsd)) ||
              (wizard.currentStep === 2 && !wizard.nandinaResult) ||
              (wizard.currentStep === 3 && !wizard.selectedPort)
            }
            className="flex-1 py-3 px-6 wizard-primary-btn disabled:opacity-50">
            {wizard.isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Guardando...
              </span>
            ) : 'Continuar con el Expediente >'}
          </button>
        ) : (
          <button onClick={wizard.handleComplete} disabled={wizard.isLoading}
            className="flex-1 py-3 px-6 wizard-primary-btn disabled:opacity-50">
            {wizard.isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Generando...
              </span>
            ) : '✅ Generar Expediente'}
          </button>
        )}
      </div>
    </div>
  );
}
