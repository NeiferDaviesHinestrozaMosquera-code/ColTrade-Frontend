'use client';

import { useState, useEffect } from 'react';
import axios from '@/lib/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AlertTriangle, CheckCircle2, Search, ShieldAlert, ShieldCheck, Clock, History } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface SearchHistoryEntry {
  id: string;
  query: string;
  matchCount: number;
  maxRiskLevel: string | null;
  createdAt: string;
  userId: string;
}

export default function SarlaftSearch() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [history, setHistory] = useState<SearchHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Cargar historial al montar
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const response = await axios.get('/compliance/history?limit=20');
      setHistory(response.data || []);
    } catch (error) {
      console.error('Error fetching compliance history', error);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    try {
      const response = await axios.get(`/compliance/search?q=${encodeURIComponent(query)}`);
      setResults(response.data.results || []);
      // Refrescar historial tras una búsqueda
      fetchHistory();
    } catch (error) {
      console.error('Error fetching SARLAFT data', error);
      setResults([]);
    } finally {
      setLoading(false);
      setHasSearched(true);
    }
  };

  const riskColors: Record<string, string> = {
    HIGH: 'bg-red-500/15 text-red-500 border-red-500/30',
    MEDIUM: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
    LOW: 'bg-blue-500/15 text-blue-500 border-blue-500/30',
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('es-CO', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Search Card */}
      <Card className="shadow-lg border-primary/10">
        <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>Validador de Cumplimiento (SARLAFT)</CardTitle>
              <CardDescription>
                Consulta listas restrictivas internacionales (OFAC, ONU, Interpol) gracias a OpenSanctions.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex gap-4 mb-6">
            <Input 
              placeholder="Ingrese el Nombre de la Empresa, Persona o NIT..." 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="text-lg py-6"
            />
            <Button onClick={handleSearch} disabled={loading} size="lg" className="px-8 h-auto">
              {loading ? <span className="animate-pulse">Buscando...</span> : <><Search className="mr-2 h-5 w-5" /> Buscar</>}
            </Button>
          </div>

          {hasSearched && !loading && results.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-green-600 bg-green-50 rounded-xl dark:bg-green-950/30">
              <CheckCircle2 className="h-16 w-16 mb-4 opacity-80" />
              <h3 className="text-xl font-bold">¡Todo en orden!</h3>
              <p className="opacity-80 mt-2">No se encontraron reportes o sanciones para &quot;{query}&quot;.</p>
            </div>
          )}

          {hasSearched && !loading && results.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-amber-600 mb-4 font-semibold">
                <AlertTriangle className="h-5 w-5" />
                <span>Se encontraron {results.length} coincidencias que requieren revisión:</span>
              </div>
              
              {results.map((entity, idx) => (
                <div key={idx} className={`p-4 rounded-lg border-l-4 shadow-sm ${
                  entity.riskLevel === 'HIGH' ? 'border-l-red-500 bg-red-50 dark:bg-red-950/20' : 
                  entity.riskLevel === 'MEDIUM' ? 'border-l-amber-500 bg-amber-50 dark:bg-amber-950/20' : 
                  'border-l-blue-500 bg-blue-50 dark:bg-blue-950/20'
                }`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-lg flex items-center gap-2">
                        {entity.caption}
                        {entity.riskLevel === 'HIGH' && <Badge variant="destructive">Riesgo Alto</Badge>}
                        {entity.riskLevel === 'MEDIUM' && <Badge className="bg-amber-500 hover:bg-amber-600">Precaución</Badge>}
                      </h4>
                      <p className="text-sm opacity-70 mt-1 capitalize">Tipo: {entity.schema}</p>
                      
                      {entity.countries?.length > 0 && (
                        <p className="text-sm mt-2 font-medium">
                          📍 Países vinculados: {entity.countries.join(', ').toUpperCase()}
                        </p>
                      )}
                      
                      {entity.topics?.length > 0 && (
                        <div className="flex gap-2 mt-3 flex-wrap">
                          {entity.topics.map((topic: string) => (
                            <Badge key={topic} variant="outline" className="capitalize text-xs bg-white/50">
                              {topic.replace('role.', '')}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    {entity.riskLevel === 'HIGH' && (
                      <ShieldAlert className="h-8 w-8 text-red-500 opacity-50" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* History Card */}
      <Card className="shadow-sm border-primary/5">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <History className="h-5 w-5 text-slate-600 dark:text-slate-400" />
            </div>
            <div>
              <CardTitle className="text-base">Historial de Verificaciones</CardTitle>
              <CardDescription>Registro de auditoría de las consultas SARLAFT realizadas.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No hay consultas registradas aún. Realiza tu primera búsqueda.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {history.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between py-3 hover:bg-muted/50 transition-colors px-2 rounded cursor-pointer"
                  onClick={() => { setQuery(entry.query); }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex-shrink-0">
                      {entry.matchCount === 0 ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      ) : (
                        <ShieldAlert className="h-5 w-5 text-amber-500" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{entry.query}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDate(entry.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs text-muted-foreground">
                      {entry.matchCount === 0 ? 'Sin coincidencias' : `${entry.matchCount} coincidencia${entry.matchCount > 1 ? 's' : ''}`}
                    </span>
                    {entry.maxRiskLevel && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${riskColors[entry.maxRiskLevel] || ''}`}>
                        {entry.maxRiskLevel}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
