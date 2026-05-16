'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useChecklist } from '@/hooks/use-checklist';

export default function OperationChecklistPage() {
  const params = useParams();
  const operationId = params.id as string;
  const { data, loading, fetchChecklist, addTask, toggleTask, addEntity } = useChecklist();

  const [activeTab, setActiveTab] = useState<'docs' | 'tasks' | 'entities'>('tasks');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newEntityName, setNewEntityName] = useState('');
  const [newEntityRole, setNewEntityRole] = useState('');

  useEffect(() => {
    if (operationId) {
      fetchChecklist(operationId);
    }
  }, [operationId, fetchChecklist]);

  if (loading && !data) {
    return <div className="p-8 text-center">Cargando operación...</div>;
  }

  if (!data) {
    return <div className="p-8 text-center text-red-500">Operación no encontrada</div>;
  }

  const completedTasks = data.tasks.filter((t) => t.isCompleted).length;
  const totalTasks = data.tasks.length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-12">
      
      {/* Header */}
      <div className="flex justify-between items-end border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Operación <span className="text-[var(--text-muted)] text-lg">#{operationId.substring(0, 8)}</span>
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Estado: <span className="font-semibold text-[var(--accent-primary)]">{data.status}</span>
          </p>
        </div>
        
        {/* Progress Bar */}
        <div className="w-64 text-right">
          <p className="text-xs text-[var(--text-secondary)] mb-1">
            Progreso del Checklist ({progress}%)
          </p>
          <div className="w-full bg-[var(--bg-elevated)] h-2 rounded-full overflow-hidden">
            <div 
              className="bg-[var(--accent-orange)] h-full transition-all duration-500" 
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-6 border-b border-[var(--border-subtle)]">
        {[
          { id: 'docs', label: '📄 Documentos' },
          { id: 'tasks', label: '✅ Orden de Ejecución' },
          { id: 'entities', label: '🏢 Entidades' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-2 text-sm font-medium transition-colors border-b-2 ${
              activeTab === tab.id
                ? 'border-[var(--accent-orange)] text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="pt-4">
        {/* TAB: TASKS */}
        {activeTab === 'tasks' && (
          <div className="space-y-4">
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
              {data.tasks.length === 0 ? (
                <div className="p-8 text-center text-[var(--text-muted)]">No hay tareas creadas.</div>
              ) : (
                <ul className="divide-y divide-[var(--border-subtle)]">
                  {data.tasks.map((task) => (
                    <li key={task.id} className="p-4 flex items-center hover:bg-[var(--bg-elevated)] transition-colors">
                      <input
                        type="checkbox"
                        checked={task.isCompleted}
                        onChange={(e) => toggleTask(task.id, e.target.checked, operationId)}
                        className="w-5 h-5 accent-[var(--accent-orange)] cursor-pointer rounded"
                      />
                      <span className={`ml-4 text-sm ${task.isCompleted ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                        {task.title}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Add Task Form */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (newTaskTitle.trim()) {
                  addTask(operationId, { title: newTaskTitle, orderIndex: data.tasks.length });
                  setNewTaskTitle('');
                }
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                placeholder="Nueva tarea..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="flex-1 bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-4 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
              <button
                type="submit"
                disabled={!newTaskTitle.trim()}
                className="bg-[var(--accent-primary)] hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
              >
                Agregar Tarea
              </button>
            </form>
          </div>
        )}

        {/* TAB: ENTITIES */}
        {activeTab === 'entities' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.entities.length === 0 ? (
                <div className="col-span-2 p-8 text-center text-[var(--text-muted)] border border-[var(--border-subtle)] rounded-xl border-dashed">
                  No hay entidades vinculadas.
                </div>
              ) : (
                data.entities.map((entity) => (
                  <div key={entity.id} className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-[var(--text-primary)]">{entity.name}</h3>
                        <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider">{entity.role}</p>
                      </div>
                      <span className="px-2 py-1 text-[10px] font-bold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-md text-[var(--text-secondary)]">
                        {entity.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add Entity Form */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (newEntityName.trim() && newEntityRole.trim()) {
                  addEntity(operationId, { name: newEntityName, role: newEntityRole });
                  setNewEntityName('');
                  setNewEntityRole('');
                }
              }}
              className="flex gap-2 p-4 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl"
            >
              <input
                type="text"
                placeholder="Nombre (ej. DIAN)"
                value={newEntityName}
                onChange={(e) => setNewEntityName(e.target.value)}
                className="flex-1 bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-4 py-2 text-sm text-[var(--text-primary)]"
              />
              <input
                type="text"
                placeholder="Rol (ej. Aduana)"
                value={newEntityRole}
                onChange={(e) => setNewEntityRole(e.target.value)}
                className="flex-1 bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-4 py-2 text-sm text-[var(--text-primary)]"
              />
              <button
                type="submit"
                disabled={!newEntityName.trim() || !newEntityRole.trim()}
                className="bg-[var(--accent-primary)] hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
              >
                Vincular
              </button>
            </form>
          </div>
        )}

        {/* TAB: DOCUMENTS */}
        {activeTab === 'docs' && (
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-8 text-center">
            {data.documents.length === 0 ? (
              <p className="text-[var(--text-muted)]">No hay documentos en esta operación.</p>
            ) : (
              <ul className="text-left divide-y divide-[var(--border-subtle)]">
                {data.documents.map((doc: any) => (
                  <li key={doc.id} className="py-3 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">{doc.name}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {(doc.sizeBytes / 1024).toFixed(1)} KB • {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <a 
                      href={doc.fileUrl} 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                    >
                      Descargar
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
