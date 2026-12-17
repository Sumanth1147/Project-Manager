import { useState, type SubmitEvent } from 'react'
import { Avatar } from '../components/Avatar'
import { Badge, type BadgeVariant } from '../components/Badge'
import { Card } from '../components/Card'
import { mockProjects } from '../data/projects'
import type { UserRole } from '../types/user'
import { EmptyState } from '../components/EmptyState'
import { Link } from 'react-router-dom'
import { mockTasks } from '../data/tasks'
import { Input } from '../components/Input'
import { Button } from '../components/Button'
import './ProfilePage.css'
import { useProfile } from '../features/profile/useProfile'

const ROLE_VARIANT: Record<UserRole, BadgeVariant> = {
  admin: 'danger',
  member: 'info',
  viewer: 'neutral',
}

export function ProfilePage() {
  const { user, updateName } = useProfile()
  const [name, setName] = useState(user?.name ?? '')

  const [error, setError] = useState('')

  if (!user) {
    return (
      <section className="page">
        <EmptyState
          title="You are not signed in"
          action={<Link to="/login">Go to login</Link>}
        />
      </section>
    )
  }

  const myProjects = mockProjects.filter((p) => p.memberIds.includes(user.id))
  const myTasks = mockTasks.filter((t) => t.assigneeId === user.id)
  const doneCount = myTasks.filter((t) => t.status === 'done').length
  const isDirty = name.trim() !== user.name

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (name.trim() === '') {
      setError('Name is required')
      return
    }

    setError('')
    updateName(name.trim())
  }

  const handleCancel = () => {
    setName(user.name)
    setError('')
  }

  return (
    <section className="page">
      <header className="page-header">
        <h2>Profile</h2>
      </header>

      <div className="profile-layout">
        <Card className="profile-summary">
          <Avatar name={user.name} size="lg" />
          <h3 className="profile-name">{user.name}</h3>
          <p className="profile-email">{user.email}</p>
          <Badge variant={ROLE_VARIANT[user.role]}>{user.role}</Badge>

          <dl className="profile-stats">
            <div>
              <dt>Projects</dt>
              <dd>{myProjects.length}</dd>
            </div>
            <div>
              <dt>Tasks</dt>
              <dd>{myTasks.length}</dd>
            </div>
            <div>
              <dt>Done</dt>
              <dd>{doneCount}</dd>
            </div>
          </dl>
        </Card>

        <div className="profile-main">
          <Card>
            <h3 className="profile-section-title">Personal details</h3>
            <form onSubmit={handleSubmit} noValidate className="profile-form">
              <Input
                label="Name"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={error || undefined}
              />

              <Input
                label="Email"
                name="email"
                value={user.email}
                disabled
                hint="Email can't be changed here"
              />
              <div className="profile-actions">
                <Button
                  variant="secondary"
                  onClick={handleCancel}
                  disabled={!isDirty}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={!isDirty}>
                  Save
                </Button>
              </div>
            </form>
          </Card>

          <Card>
            <h3 className="profile-section-title">My Projects</h3>
            {myProjects.length === 0 ? (
              <p>You are not a member of any project yet.</p>
            ) : (
              <ul className="profile-projects">
                {myProjects.map((project) => (
                  <li key={project.id}>
                    <Link to={`/projects/${project.id}`}>{project.name}</Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </section>
  )
}
