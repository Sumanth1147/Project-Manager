import type { TaskPriority } from '../../types/task'
import { ALL, type TaskFilters } from './taskFilters'
import { PRIORITY_ORDER } from './taskPriority'
import { DEFAULT_TASK_SORT, SORT_OPTIONS, type TaskSort } from './taskSort'

export const SEARCH_PARAM = 'q'
export const PRIORITY_PARAM = 'priority'
export const SORT_PARAM = 'sort'

// A URL is user input - anything unrecognised falls back to the default
function isTaskPriority(value: string | null): value is TaskPriority {
  return value !== null && (PRIORITY_ORDER as readonly string[]).includes(value)
}

function isTaskSort(value: string | null): value is TaskSort {
  return value !== null && SORT_OPTIONS.some((option) => option.value === value)
}

export function readFilters(params: URLSearchParams): TaskFilters {
  const priority = params.get(PRIORITY_PARAM)

  return {
    search: params.get(SEARCH_PARAM) ?? '',
    priority: isTaskPriority(priority) ? priority : ALL,
  }
}

export function readSort(params: URLSearchParams): TaskSort {
  const sort = params.get(SORT_PARAM)

  return isTaskSort(sort) ? sort : DEFAULT_TASK_SORT
}

// Defaults are left out so a clean board has a clean URL
export function writeParams(
  filters: TaskFilters,
  sort: TaskSort,
): URLSearchParams {
  const params = new URLSearchParams()
  const search = filters.search.trim()

  if (search !== '') {
    params.set(SEARCH_PARAM, search)
  }

  if (filters.priority !== ALL) {
    params.set(PRIORITY_PARAM, filters.priority)
  }

  if (sort !== DEFAULT_TASK_SORT) {
    params.set(SORT_PARAM, sort)
  }

  return params
}
