import type { ChangeEvent } from 'react'
import { Input } from '../../components/Input'
import { Select } from '../../components/Dropdown/Select'
import { PRIORITY_FILTER_OPTIONS, type TaskFilters } from './taskFilters'
import { SORT_OPTIONS, type TaskSort } from './taskSort'
import './TaskFilterBar.css'

// Controlled by the page - this component holds no state of its own.
// Sort is separate from filters: filters narrow the list, sort orders it.
interface TaskFilterBarProps {
  filters: TaskFilters
  onChange: (filters: TaskFilters) => void
  sort: TaskSort
  onSortChange: (sort: TaskSort) => void
}

export function TaskFilterBar({
  filters,
  onChange,
  sort,
  onSortChange,
}: TaskFilterBarProps) {
  // One handler for both - `name` must match a TaskFilters key
  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target
    onChange({ ...filters, [name]: value })
  }

  return (
    <div className="task-filter-bar">
      <div className="task-filter-bar-search">
        <Input
          label="Search tasks"
          type="search"
          name="search"
          placeholder="Title or description"
          value={filters.search}
          onChange={handleChange}
        />
      </div>

      <div className="task-filter-bar-select">
        <Select
          label="Priority"
          name="priority"
          options={PRIORITY_FILTER_OPTIONS}
          value={filters.priority}
          onChange={handleChange}
        />
      </div>

      <div className="task-filter-bar-select">
        <Select
          label="Sort by"
          name="sort"
          options={SORT_OPTIONS}
          value={sort}
          // A select value is always string, so the narrowing is ours to assert
          onChange={(event) => onSortChange(event.target.value as TaskSort)}
        />
      </div>
    </div>
  )
}
