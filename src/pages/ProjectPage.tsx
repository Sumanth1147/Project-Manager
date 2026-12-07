import { Link, useParams, useSearchParams } from 'react-router-dom'
import { mockProjects } from '../data/projects'
import { EmptyState } from '../components/EmptyState'
import { mockUsers } from '../data/users'
import { Card } from '../components/Card'
import './ProjectPage.css'
import type { User } from '../types/user'
import { KanbanBoard } from '../features/tasks/KanbanBoard'
import { Avatar } from '../components/Avatar'
import { useEffect, useMemo, useState } from 'react'
import { Modal } from '../components/Modal'
import { CreateTaskForm } from '../features/tasks/CreateTaskForm'
import { Button } from '../components/Button'
import { TaskFilterBar } from '../features/tasks/TaskFilterBar'
import {
  filterTasks,
  hasActiveFilters,
  INITIAL_TASK_FILTERS,
  type TaskFilters,
} from '../features/tasks/taskFilters'
import { sortTasks, type TaskSort } from '../features/tasks/taskSort'
import {
  readFilters,
  readSort,
  SEARCH_PARAM,
  writeParams,
} from '../features/tasks/taskSearchParams'
import { useDebounce } from '../hooks/useDebounce'
import { mockTasks } from '../data/tasks'
import type { Task, TaskStatus } from '../types/task'
import type { CreateTaskValues } from '../features/tasks/validateTask'

export function ProjectPage() {
  const { projectId } = useParams()
  const project = mockProjects.find((p) => p.id === projectId)

  const [searchParams, setSearchParams] = useSearchParams()

  // The URL owns the applied filters, so a link reproduces the exact view
  const filters = readFilters(searchParams)
  const sort = readSort(searchParams)

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  // Only the raw text is local, so typing stays instant
  const [searchInput, setSearchInput] = useState(() => filters.search)
  const [tasks, setTasks] = useState<Task[]>([])
  // Track which projectId the tasks belong to — avoids setState sync in the effect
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

  const debouncedSearch = useDebounce(searchInput, 300)

  // Mirror the settled text into the URL. replace: true keeps typing from
  // stacking one history entry per keystroke.
  useEffect(() => {
    const applied = searchParams.get(SEARCH_PARAM) ?? ''
    const next = debouncedSearch.trim()

    // Guard makes this idempotent - no write, no navigation, no loop
    if (applied === next) {
      return
    }

    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev)

        if (next === '') {
          params.delete(SEARCH_PARAM)
        } else {
          params.set(SEARCH_PARAM, next)
        }

        return params
      },
      { replace: true },
    )
  }, [debouncedSearch, searchParams, setSearchParams])

  // useMemo is a hook, so it has to sit above the guard below.
  // Filters come from the URL, so the memo depends on those primitives -
  // `filters` itself is a fresh object every render and would defeat it.
  // sortTasks copies, so the state array is never sorted in place.
  const visibleTasks = useMemo(
    () =>
      sortTasks(
        filterTasks(tasks, {
          search: filters.search,
          priority: filters.priority,
        }),
        sort,
      ),
    [tasks, filters.search, filters.priority, sort],
  )

  if (!project) {
    return (
      <section className="page">
        <EmptyState
          title="Project not found"
          message="This project may have been deleted, or the link is incorrect."
          action={<Link to="/projects">Back to projects</Link>}
        />
      </section>
    )
  }

  const owner = mockUsers.find((user) => user.id === project.ownerId)
  const members = project.memberIds
    .map((id) => mockUsers.find((user) => user.id === id))
    .filter((user): user is User => user !== undefined)

  // Three empty columns would not explain why - say it once instead
  const noMatches =
    !isLoading && hasActiveFilters(filters) && visibleTasks.length === 0

  // The bar reads the live text, but the applied priority from the URL
  const barFilters: TaskFilters = {
    search: searchInput,
    priority: filters.priority,
  }

  const handleFiltersChange = (next: TaskFilters) => {
    setSearchInput(next.search)

    // Priority is a discrete choice, so it goes straight to the URL
    if (next.priority !== filters.priority) {
      setSearchParams(
        writeParams({ ...filters, priority: next.priority }, sort),
        {
          replace: true,
        },
      )
    }
  }

  const handleSortChange = (nextSort: TaskSort) => {
    setSearchParams(writeParams(filters, nextSort), { replace: true })
  }

  const clearFilters = () => {
    setSearchInput('')
    setSearchParams(writeParams(INITIAL_TASK_FILTERS, sort), { replace: true })
  }

  const moveTask = (taskId: string, nextStatus: TaskStatus) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: nextStatus,
              updatedAt: new Date().toISOString(),
            }
          : task,
      ),
    )
  }

  const handleCreateTask = (values: CreateTaskValues) => {
    const now = new Date().toISOString()

    const task: Task = {
      id: crypto.randomUUID(),
      projectId: project.id,
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
      priority: values.priority,
      //  Form fields are strings - convert back to the domain shape
      assigneeId: values.assigneeId === '' ? null : values.assigneeId,
      createdAt: now,
      updatedAt: now,
    }

    // New task first so it is visible without scrolling
    setTasks((prev) => [task, ...prev])
    setIsCreateOpen(false)
  }

  return (
    <section className="page project-page">
      <header className="page-header">
        <div className="page-header-actions">
          <h2>{project.name}</h2>
          <Button variant="primary" onClick={() => setIsCreateOpen(true)}>
            Create Task
          </Button>
        </div>
        <Link to="/projects">Back to Projects</Link>
      </header>

      <Card>
        <p className="project-detail-description">{project.description}</p>
        <dl className="project-detail-meta">
          <div>
            <dt>Owner</dt>
            <dd>{owner?.name ?? 'Unknown'}</dd>
          </div>

          <div>
            <dt>Members</dt>
            <dd>
              <ul className="project-detail-member-list">
                {members.map((member) => (
                  <li key={member.id} className="project-detail-member">
                    <Avatar
                      name={member.name}
                      src={member.avatarUrl}
                      size="sm"
                      aria-hidden="true"
                    />
                    {member.name}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </Card>

      <TaskFilterBar
        filters={barFilters}
        onChange={handleFiltersChange}
        sort={sort}
        onSortChange={handleSortChange}
      />

      {noMatches ? (
        <EmptyState
          title="No matching tasks"
          message="No tasks match the current search and filters."
          action={
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <KanbanBoard
          tasks={visibleTasks}
          isLoading={isLoading}
          onMove={moveTask}
        />
      )}

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="New Task"
      >
        <CreateTaskForm
          onSubmit={handleCreateTask}
          onCancel={() => setIsCreateOpen(false)}
        />
      </Modal>
    </section>
  )
}
