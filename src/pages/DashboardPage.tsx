// Build options from the status maps instead of hardcoding them

import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { mockProjects } from '../data/projects'
import { mockTasks } from '../data/tasks'
import { DashboardCard } from '../features/dashboard/DashboardCard'
import './DashboardPage.css'

export function DashboardPage() {
  return (
    <section className="page">
      <header className="page-header">
        <h2>DashBoard Page</h2>
      </header>
      <p>Tasks by project</p>

      {mockProjects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          message="Create your first project to start tracking tasks."
          action={
            <Button onClick={() => console.log('create project clicked')}>
              New Project
            </Button>
          }
        />
      ) : (
        <ul className="dashboard-list">
          {mockProjects.map((project) => {
            const projectTasks = mockTasks.filter(
              (task) => task.projectId === project.id,
            )

            return (
              <li key={project.id}>
                <DashboardCard project={project} tasks={projectTasks} />
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
