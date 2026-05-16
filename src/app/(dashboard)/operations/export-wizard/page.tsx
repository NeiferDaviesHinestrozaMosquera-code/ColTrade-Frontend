'use client';

import { useExportWizard, EXPORT_STEPS } from './_hooks/use-export-wizard';
import { StepNandina } from '../import-wizard/_components/StepNandina';
import { ExStepProduct } from './_components/ExStepProduct';
import { ExStepDestination } from './_components/ExStepDestination';
import { ExStepDocuments } from './_components/ExStepDocuments';
import { ExStepConfirmation } from './_components/ExStepConfirmation';

export default function ExportWizardPage() {
  const w = useExportWizard();

  return (
    <div className="max-w-3xl mx-auto pb-12 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={w.goToOperations}
          className="w-9 h-9 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:text-white hover:border-[var(--brand-500)] transition-all">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
          </svg>
        </button>
        <div><h1 className="text-xl font-bold text-[var(--text-primary)]">Asistente de Exportación</h1></div>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-[var(--text-muted)]">{EXPORT_STEPS[w.currentStep - 1].label}</span>
          <span className="text-xs text-[var(--text-muted)]">Paso {w.currentStep} de {EXPORT_STEPS.length}</span>
        </div>
        <div className="wizard-progress-bar">
          {EXPORT_STEPS.map((step) => (
            <div key={step.id} className={`wizard-progress-segment ${step.id <= w.currentStep ? 'active' : ''}`} />
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="wizard-step-content">
        {w.currentStep === 1 && (
          <ExStepProduct productName={w.productName} valueUsd={w.valueUsd}
            setProductName={w.setProductName} setValueUsd={w.setValueUsd} />
        )}
        {w.currentStep === 2 && (
          <StepNandina productName={w.productName} originCountryName="Colombia"
            valueUsd={w.valueUsd} isClassifying={w.isClassifying}
            nandinaResult={w.nandinaResult} classifyError={w.classifyError}
            handleClassifyNandina={w.handleClassifyNandina} />
        )}
        {w.currentStep === 3 && (
          <ExStepDestination destCountry={w.destCountry} transportMode={w.transportMode}
            selectedPort={w.selectedPort} incoterm={w.incoterm}
            countries={w.countries} ports={w.ports} incoterms={w.incoterms}
            setDestCountry={w.setDestCountry} setTransportMode={w.setTransportMode}
            setSelectedPort={w.setSelectedPort} setIncoterm={w.setIncoterm} />
        )}
        {w.currentStep === 4 && (
          <ExStepDocuments documents={w.documents} docStatus={w.docStatus}
            alliedEntities={w.alliedEntities} toggleDoc={w.toggleDoc} />
        )}
        {w.currentStep === 5 && (
          <ExStepConfirmation productName={w.productName} nandinaResult={w.nandinaResult}
            destCountryName={w.destCountryName} transportMode={w.transportMode}
            selectedPort={w.selectedPort} selectedPortData={w.selectedPortData}
            incoterm={w.incoterm} completedDocs={w.completedDocs} totalDocs={w.totalDocs}
            valueUsd={w.valueUsd} preliquidation={w.preliquidation} isCalculating={w.isCalculating} />
        )}
      </div>

      {/* Footer Buttons */}
      <div className="mt-8 flex gap-3">
        {w.currentStep > 1 && (
          <button onClick={w.handleBack} disabled={w.isLoading}
            className="flex-1 py-3 px-6 bg-[var(--bg-card)] border border-[var(--border-default)] text-[var(--text-primary)] rounded-xl font-medium transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-50">
            ← Anterior
          </button>
        )}
        {w.currentStep < 5 ? (
          <button onClick={w.handleNext}
            disabled={
              w.isLoading || w.isClassifying ||
              (w.currentStep === 1 && (!w.productName.trim() || !w.valueUsd)) ||
              (w.currentStep === 2 && !w.nandinaResult) ||
              (w.currentStep === 3 && (!w.destCountry || !w.incoterm || !w.selectedPort))
            }
            className="flex-1 py-3 px-6 wizard-primary-btn disabled:opacity-50">
            {w.isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Guardando...
              </span>
            ) : 'Siguiente Paso →'}
          </button>
        ) : (
          <button onClick={w.handleComplete} disabled={w.isLoading}
            className="flex-1 py-3 px-6 wizard-primary-btn disabled:opacity-50">
            {w.isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generando...
              </span>
            ) : '✅ Generar Checklist'}
          </button>
        )}
      </div>
    </div>
  );
}
