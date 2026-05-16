'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAcademyModules, AcademyModule } from '@/services/academy.service';
import { BookOpen, CheckCircle, Clock } from 'lucide-react';

export default function AcademyPage() {
  const [modules, setModules] = useState<AcademyModule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModules = async () => {
      try {
        const data = await getAcademyModules();
        setModules(data);
      } catch (error) {
        console.error('Error fetching modules:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchModules();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto pb-10">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          Academia — Formación en Comercio Exterior
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Capacítate en importaciones, exportaciones y operaciones aduaneras colombianas
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
        </div>
      ) : (
        <div className="space-y-8 mt-6">
          {modules.map((mod) => (
            <div
              key={mod.id}
              className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-sm"
            >
              <div className="p-6 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                    {mod.order}. {mod.title}
                  </h3>
                  {mod.description && (
                    <p className="text-sm text-[var(--text-secondary)] mt-1">
                      {mod.description}
                    </p>
                  )}
                </div>
                <div className="w-full md:w-48">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[var(--text-secondary)]">Progreso</span>
                    <span className="font-medium text-[var(--text-primary)]">{mod.progressPercentage}%</span>
                  </div>
                  <div className="w-full bg-[var(--border-subtle)] rounded-full h-2">
                    <div
                      className="bg-brand-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${mod.progressPercentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-[var(--border-subtle)]">
                {mod.lessons.map((lesson) => (
                  <Link
                    href={`/academy/lesson/${lesson.id}`}
                    key={lesson.id}
                    className="flex items-center justify-between p-4 hover:bg-[var(--bg-subtle)] transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`p-2 rounded-full ${
                          lesson.completed
                            ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400'
                        }`}
                      >
                        {lesson.completed ? <CheckCircle size={18} /> : <BookOpen size={18} />}
                      </div>
                      <div>
                        <h4 className="font-medium text-[var(--text-primary)] group-hover:text-brand-500 transition-colors">
                          {lesson.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mt-0.5">
                          {lesson.durationMin && (
                            <span className="flex items-center gap-1">
                              <Clock size={12} /> {lesson.durationMin} min
                            </span>
                          )}
                          {lesson.completed && (
                            <span className="text-green-600 dark:text-green-400 font-medium">
                              • Completado
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-brand-600 dark:text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        {lesson.completed ? 'Repasar' : 'Comenzar'} →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}

          {modules.length === 0 && (
            <div className="text-center py-12 text-[var(--text-muted)]">
              No hay módulos disponibles en este momento.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
