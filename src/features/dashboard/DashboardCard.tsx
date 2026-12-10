import { Link } from 'react-router-dom'
import type { Project } from '../../types/project'
import { Card } from '../../components/Card'
import type { Task } from '../../types/task'
import './DashboardCard.css'

interface ProjectCardProps {
  project: Project
  tasks: Task[]
}

export function DashboardCard({ project, tasks }: ProjectCardProps) {
  const total = tasks.length
  const todo = tasks.filter((task) => task.status === 'todo').length
  const inProgress = tasks.filter(
    (task) => task.status === 'in_progress',
  ).length
  const done = tasks.filter((task) => task.status === 'done').length

  return (
    <>
      <Link to={`/projects/${project.id}`} className="dashboard-card-item-link">
        <h2 className="dashboard-card-title">{project.name}</h2>
      </Link>
      <div className="dashboard-card">
        <Card className="dashboard-card-item">
          <h3 className="dashboard-card-item-title">Total tasks</h3>
          <p className="dashboard-card-item-description">{total}</p>
        </Card>
        <Card className="dashboard-card-item">
          <h3 className="dashboard-card-item-title">To do</h3>
          <p className="dashboard-card-item-description">{todo}</p>
        </Card>
        <Card className="dashboard-card-item">
          <h3 className="dashboard-card-item-title">In progress</h3>
          <p className="dashboard-card-item-description">{inProgress}</p>
        </Card>
        <Card className="dashboard-card-item">
          <h3 className="dashboard-card-item-title">Done</h3>
          <p className="dashboard-card-item-description">{done}</p>
        </Card>
      </div>
    </>
  )
}
