import type { SelectOption } from '../../components/Dropdown/Select'
import type { Task, TaskPriority } from '../../types/task'
import { PRIORITY_LABELS, PRIORITY_ORDER } from './taskPriority'

// Sentinel for "no filter" - a <select> value has to be a string
export const ALL = 'all'

export interface TaskFilters {
  search: string
  priority: TaskPriority | typeof ALL
}

export const INITIAL_TASK_FILTERS: TaskFilters = {
  search: '',
  priority: ALL,
}

// Built once at module level - these never change
export const PRIORITY_FILTER_OPTIONS: SelectOption[] = [
  { value: ALL, label: 'All priorities' },
  ...PRIORITY_ORDER.map((priority) => ({
    value: priority,
    label: PRIORITY_LABELS[priority],
  })),
]

export function hasActiveFilters(filters: TaskFilters): boolean {
  return filters.search.trim() !== '' || filters.priority !== ALL
}

// One pass with one predicate - chaining .filter() calls would
// walk the list twice and allocate a throwaway array.
export function filterTasks(tasks: Task[], filters: TaskFilters): Task[] {
  // Same array reference back when nothing is filtered
  if (!hasActiveFilters(filters)) {
    return tasks
  }

  // Plain function, so no hooks here - the page debounces the search text
  const query = filters.search.trim().toLowerCase()

  return tasks.filter((task) => {
    if (filters.priority !== ALL && task.priority !== filters.priority) {
      return false
    }

    if (
      query !== '' &&
      !task.title.toLowerCase().includes(query) &&
      !task.description.toLowerCase().includes(query)
    ) {
      return false
    }

    return true
  })
}
