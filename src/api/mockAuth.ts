// src/api/mockAuth.ts

const mockUsers = [
  {
    login: 'driver',
    password: '123',
    user: {
      id: '2',
      fullName: 'Иванов Иван Иванович',
      role: 'driver' as const,
      status: 'online' as const
    }
  },
  {
    login: 'admin',
    password: '123',
    user: {
      id: '4',
      fullName: 'Администраторов Админ Админович',
      role: 'admin' as const,
      status: 'online' as const
    }
  },
  {
    login: 'warehouse',
    password: '123',
    user: {
      id: '5',
      fullName: 'Кладовщиков Склад Складович',
      role: 'warehouse' as const,
      status: 'online' as const
    }
  }
]

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const mockLogin = async (login: string, password: string) => {
  await delay(500)
  
  const found = mockUsers.find(
    u => u.login === login && u.password === password
  )
  
  if (!found) {
    throw new Error('Неверный логин или пароль')
  }
  
  return {
    user: found.user,
    token: `mock-token-${Date.now()}`
  }
}

export const mockCheckAuth = async () => {
  await delay(300)
  return null
}
