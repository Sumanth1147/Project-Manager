import { Link, useParams } from 'react-router-dom'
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
import {
  DEFAULT_TASK_SORT,
  sortTasks,
  type TaskSort,
} from '../features/tasks/taskSort'
import { mockTasks } from '../data/tasks'
import type { Task, TaskStatus } from '../types/task'
import type { CreateTaskValues } from '../features/tasks/validateTask'

export function ProjectPage() {
  const { projectId } = useParams()
  const project = mockProjects.find((p) => p.id === projectId)

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [filters, setFilters] = useState<TaskFilters>(INITIAL_TASK_FILTERS)
  const [sort, setSort] = useState<TaskSort>(DEFAULT_TASK_SORT)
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

  // useMemo is a hook, so it has to sit above the guard below.
  // Recomputes only when the task list, the filters or the sort change.
  // sortTasks copies, so the state array is never sorted in place.
  const visibleTasks = useMemo(
    () => sortTasks(filterTasks(tasks, filters), sort),
    [tasks, filters, sort],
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
        filters={filters}
        onChange={setFilters}
        sort={sort}
        onSortChange={setSort}
      />

      {noMatches ? (
        <EmptyState
          title="No matching tasks"
          message="No tasks match the current search and filters."
          action={
            <Button
              variant="secondary"
              onClick={() => setFilters(INITIAL_TASK_FILTERS)}
            >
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
