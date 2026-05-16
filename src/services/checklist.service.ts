// src/services/checklist.service.ts
import apiClient from '@/lib/axios';

export interface Task {
  id: string;
  operationId: string;
  title: string;
  description?: string;
  isCompleted: boolean;
  completedAt?: string;
  dueDate?: string;
  orderIndex: number;
}

export interface Entity {
  id: string;
  operationId: string;
  name: string;
  role: string;
  status: string;
  contactInfo?: string;
}

export interface ChecklistResponse {
  id: string;
  status: string;
  tasks: Task[];
  entities: Entity[];
  documents: any[];
}

export async function getChecklist(operationId: string): Promise<ChecklistResponse> {
  const res = await apiClient.get<ChecklistResponse>(`/operations/${operationId}/checklist`);
  return res.data;
}

export async function addTask(operationId: string, data: Partial<Task>): Promise<Task> {
  const res = await apiClient.post<Task>(`/operations/${operationId}/tasks`, data);
  return res.data;
}

export async function toggleTask(taskId: string, isCompleted: boolean): Promise<Task> {
  const res = await apiClient.patch<Task>(`/operations/tasks/${taskId}/toggle`, { isCompleted });
  return res.data;
}

export async function deleteTask(taskId: string): Promise<void> {
  await apiClient.delete(`/operations/tasks/${taskId}`);
}

export async function addEntity(operationId: string, data: Partial<Entity>): Promise<Entity> {
  const res = await apiClient.post<Entity>(`/operations/${operationId}/entities`, data);
  return res.data;
}

export async function updateEntityStatus(entityId: string, status: string): Promise<Entity> {
  const res = await apiClient.patch<Entity>(`/operations/entities/${entityId}/status`, { status });
  return res.data;
}

export async function deleteEntity(entityId: string): Promise<void> {
  await apiClient.delete(`/operations/entities/${entityId}`);
}
