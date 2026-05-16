// src/hooks/use-checklist.ts
import { useState, useCallback } from 'react';
import * as checklistService from '../services/checklist.service';
import { toast } from 'sonner';

export function useChecklist() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<checklistService.ChecklistResponse | null>(null);

  const fetchChecklist = useCallback(async (operationId: string) => {
    try {
      setLoading(true);
      const res = await checklistService.getChecklist(operationId);
      setData(res);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al cargar checklist');
    } finally {
      setLoading(false);
    }
  }, []);

  const addTask = async (operationId: string, taskData: Partial<checklistService.Task>) => {
    try {
      await checklistService.addTask(operationId, taskData);
      toast.success('Tarea agregada');
      await fetchChecklist(operationId);
    } catch (error: any) {
      toast.error('Error al agregar tarea');
    }
  };

  const toggleTask = async (taskId: string, isCompleted: boolean, operationId: string) => {
    try {
      await checklistService.toggleTask(taskId, isCompleted);
      await fetchChecklist(operationId);
    } catch (error: any) {
      toast.error('Error al actualizar tarea');
    }
  };

  const addEntity = async (operationId: string, entityData: Partial<checklistService.Entity>) => {
    try {
      await checklistService.addEntity(operationId, entityData);
      toast.success('Entidad agregada');
      await fetchChecklist(operationId);
    } catch (error: any) {
      toast.error('Error al agregar entidad');
    }
  };

  return {
    data,
    loading,
    fetchChecklist,
    addTask,
    toggleTask,
    addEntity,
  };
}
