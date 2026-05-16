import { Metadata } from 'next';
import SarlaftSearch from './_components/sarlaft-search';

export const metadata: Metadata = {
  title: 'Cumplimiento y SARLAFT | ColTrade',
  description: 'Verificación de contrapartes en listas restrictivas y cumplimiento aduanero.',
};

export default function CompliancePage() {
  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Cumplimiento Legal (SARLAFT)</h2>
      </div>
      
      <div className="grid gap-6">
        <SarlaftSearch />
      </div>
    </div>
  );
}
