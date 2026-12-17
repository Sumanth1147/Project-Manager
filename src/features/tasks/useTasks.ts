import { useEffect, useState } from 'react'
import { mockTasks } from '../../data/tasks'
import type { Task, TaskStatus } from '../../types/task'
import type { CreateTaskValues } from './validateTask'
import { addTask, updateTaskStatus } from './taskStore'

export function useTasks(projectId: string | undefined) {
  const [tasks, setTasks] = useState<Task[]>([])
  // Track which projectId the tasks belong to - avoids setState sync in the effect
  const [loadedProjectId, setLoadedProjectId] = useState<string | undefined>()
  const isLoading = loadedProjectId !== projectId

  // Fake the network delay so the loading UI is real
  useEffect(() => {
    const timer = setTimeout(() => {
      setTasks(mockTasks.filter((task) => task.projectId === projectId))
      setLoadedProjectId(projectId)
    }, 800)

    return () => clearTimeout(timer)
  }, [projectId])

  const moveTask = (taskId: string, nextStatus: TaskStatus) => {
    const updatedAt = new Date().toISOString()

    updateTaskStatus(taskId, nextStatus, updatedAt)

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: nextStatus,
              updatedAt,
            }
          : task,
      ),
    )
  }

  const createTask = (values: CreateTaskValues) => {
    // A task cannot exist without a project
    if (!projectId) {
      return
    }

    const now = new Date().toISOString()

    const task: Task = {
      id: crypto.randomUUID(),
      projectId,
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
      priority: values.priority,
      // Form fields are strings - convert back to the domain shape
      assigneeId: values.assigneeId === '' ? null : values.assigneeId,
      createdAt: now,
      updatedAt: now,
    }

    // add tasks to the shared store do task page can find it
    addTask(task)

    // New task first so it is visible without scrolling
    setTasks((prev) => [task, ...prev])
  }

  return { tasks, isLoading, moveTask, createTask }
}
