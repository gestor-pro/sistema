
export type AccountType = 'individual' | 'business'

export interface UserAccount {
  id: string
  name: string
  email: string
  cpf: string
  phone: string
  accountType: AccountType
  companyName?: string
  legalName?: string
  cnpj?: string
  companyAddress?: string
  employeeCount?: number
  businessSegment?: string
  monthlyRevenue?: number
  monthlyRevenueGoal?: number
  passwordHash: string
  passwordSalt: string
  createdAt: string
}

export interface PublicUser {
  id: string
  name: string
  email: string
  cpf: string
  phone: string
  accountType: AccountType
  companyName?: string
  legalName?: string
  cnpj?: string
  companyAddress?: string
  employeeCount?: number
  businessSegment?: string
  monthlyRevenue?: number
  monthlyRevenueGoal?: number
  createdAt: string
}

export interface AuthSession {
  userId: string
  createdAt: string
}

export interface RegisterData {
  name: string
  email: string
  cpf: string
  phone: string
  password: string
  accountType: AccountType
  companyName?: string
}

export interface LoginData {
  email: string
  password: string
}
