import type { SelectOption } from '../../components/Dropdown/Select'
import type { Task } from '../../types/task'
import { PRIORITY_ORDER } from './taskPriority'

export type TaskSort =
  'created_desc' | 'created_asc' | 'priority_desc' | 'title_asc'

export const DEFAULT_TASK_SORT: TaskSort = 'created_desc'

// Built once at module level - these never change
export const SORT_OPTIONS: SelectOption[] = [
  { value: 'created_desc', label: 'Newest first' },
  { value: 'created_asc', label: 'Oldest first' },
  { value: 'priority_desc', label: 'Priority (high first)' },
  { value: 'title_asc', label: 'Title (A-Z)' },
]

// Rank comes from PRIORITY_ORDER so there is one source of truth
const priorityRank = (task: Task) => PRIORITY_ORDER.indexOf(task.priority)

export function sortTasks(tasks: Task[], sort: TaskSort): Task[] {
  // Copy first - sort() mutates in place and `tasks` may be the state array
  const sorted = [...tasks]

  switch (sort) {
    case 'created_desc':
      // ISO strings compare correctly as plain text, so no Date needed
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))

    case 'created_asc':
      return sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt))

    case 'priority_desc':
      return sorted.sort((a, b) => priorityRank(b) - priorityRank(a))

    case 'title_asc':
      return sorted.sort((a, b) => a.title.localeCompare(b.title))

    default: {
      // Add a sort option and this line stops compiling
      const exhaustive: never = sort
      return exhaustive
    }
  }
}
