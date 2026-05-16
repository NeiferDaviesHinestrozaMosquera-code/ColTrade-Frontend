'use client';

export function Field({ label, defaultValue, disabled, onChange }: {
  label: string;
  defaultValue: string;
  disabled?: boolean;
  onChange?: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">{label}</label>
      <input
        type="text"
        defaultValue={defaultValue}
        disabled={disabled}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        className={`w-full px-3 py-2 border rounded-lg outline-none transition-colors ${
          disabled
            ? 'bg-[var(--bg-input)]/50 border-[var(--border-default)] text-[var(--text-secondary)] cursor-not-allowed opacity-70'
            : 'bg-[var(--bg-input)] border-[var(--border-default)] text-[var(--text-primary)] focus:border-[var(--brand-500)]'
        }`}
      />
    </div>
  );
}

export function getInitials(name: string): string {
  return name
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
}
