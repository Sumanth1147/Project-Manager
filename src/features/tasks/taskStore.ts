import { mockTasks } from '../../data/tasks'
import type { Task, TaskStatus } from '../../types/task'

export function updateTaskStatus(
  taskId: string,
  status: TaskStatus,
  updatedAt: string,
): void {
  const task = mockTasks.find((t) => t.id === taskId)

  if (task) {
    task.status = status
    task.updatedAt = updatedAt
  }
}

export function addTask(task: Task): void {
  mockTasks.push(task)
}
