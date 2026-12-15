
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react'

import { authService } from '../services/authService'

import type {
  LoginData,
  PublicUser,
  RegisterData,
} from '../types/auth'

interface AuthContextData {
  user: PublicUser | null
  login: (data: LoginData) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  updateProfile: (changes: Parameters<typeof authService.updateProfile>[1]) => void
}

const AuthContext = createContext<AuthContextData | undefined>(
  undefined,
)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<PublicUser | null>(() => {
    return authService.getCurrentUser()
  })

  async function login(data: LoginData): Promise<void> {
    const authenticatedUser = await authService.login(data)
    setUser(authenticatedUser)
  }

  async function register(data: RegisterData): Promise<void> {
    const newUser = await authService.register(data)
    setUser(newUser)
  }

  function updateProfile(changes: Parameters<typeof authService.updateProfile>[1]): void {
    if (!user) throw new Error('Usuário não autenticado.')
    const updatedUser = authService.updateProfile(user.id, changes)
    setUser(updatedUser)
  }

  function logout(): void {
    authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextData {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth precisa ser utilizado dentro de AuthProvider.',
    )
  }

  return context
}
