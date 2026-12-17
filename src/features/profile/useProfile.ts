import { useState } from 'react'
import { getSessionUser } from '../auth/fakeAuth'
import { mockUsers } from '../../data/users'

export function useProfile() {
  const [user, setUser] = useState(() => getSessionUser())

  const updateName = (nextName: string) => {
    if (!user) {
      return
    }

    const index = mockUsers.findIndex((u) => u.id === user.id)

    if (index === -1) {
      return
    }

    mockUsers[index] = { ...mockUsers[index], name: nextName }
    setUser(mockUsers[index])
  }

  return { user, updateName }
}
