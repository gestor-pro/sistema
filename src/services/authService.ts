
import type {
  AuthSession,
  LoginData,
  PublicUser,
  RegisterData,
  UserAccount,
} from '../types/auth'

import {
  getStorageItem,
  removeStorageItem,
  setStorageItem,
  storageKeys,
} from '../storage/localStorage'

import {
  isValidCPF,
  isValidEmail,
  isValidPassword,
  normalizeEmail,
  onlyNumbers,
} from '../utils/validators'

const getAccounts = (): UserAccount[] => {
  return getStorageItem<UserAccount[]>(storageKeys.accounts, [])
}

const saveAccounts = (accounts: UserAccount[]): void => {
  setStorageItem(storageKeys.accounts, accounts)
}

function createPublicUser(account: UserAccount): PublicUser {
  const {
    passwordHash,
    passwordSalt,
    ...publicUser
  } = account

  return publicUser
}

async function hashPassword(
  password: string,
  salt: Uint8Array,
): Promise<string> {
  const encoder = new TextEncoder()

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: 210000,
      hash: 'SHA-256',
    },
    key,
    256,
  )

  return Array.from(new Uint8Array(derivedBits))
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')
}

function createSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(16))
}

function saltToString(salt: Uint8Array): string {
  return Array.from(salt)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')
}

function stringToSalt(value: string): Uint8Array {
  const bytes = new Uint8Array(value.length / 2)

  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(value.slice(i * 2, i * 2 + 2), 16)
  }

  return bytes
}

function createId(): string {
  return crypto.randomUUID()
}

function createSession(userId: string): void {
  const session: AuthSession = {
    userId,
    createdAt: new Date().toISOString(),
  }

  setStorageItem(storageKeys.session, session)
}

export const authService = {
  async register(data: RegisterData): Promise<PublicUser> {
    const name = data.name.trim()
    const email = normalizeEmail(data.email)
    const cpf = onlyNumbers(data.cpf)
    const phone = onlyNumbers(data.phone)

    if (name.length < 3) {
      throw new Error('Informe seu nome completo.')
    }

    if (!isValidEmail(email)) {
      throw new Error('Informe um e-mail válido.')
    }

    if (!isValidCPF(cpf)) {
      throw new Error('O CPF informado é inválido.')
    }

    if (!isValidPassword(data.password)) {
      throw new Error('A senha precisa ter pelo menos 8 caracteres.')
    }

    if (phone.length < 10) {
      throw new Error('Informe um telefone válido.')
    }

    if (
      data.accountType === 'business' &&
      !data.companyName?.trim()
    ) {
      throw new Error('Informe o nome da empresa.')
    }

    const accounts = getAccounts()

    const emailAlreadyExists = accounts.some(
      account => normalizeEmail(account.email) === email,
    )

    if (emailAlreadyExists) {
      throw new Error('Este e-mail já está cadastrado.')
    }

    const cpfAlreadyExists = accounts.some(
      account => onlyNumbers(account.cpf) === cpf,
    )

    if (cpfAlreadyExists) {
      throw new Error('Este CPF já está cadastrado.')
    }

    const salt = createSalt()
    const passwordHash = await hashPassword(data.password, salt)

    const account: UserAccount = {
      id: createId(),
      name,
      email,
      cpf,
      phone,
      accountType: data.accountType,
      companyName: data.companyName?.trim() || undefined,
      passwordHash,
      passwordSalt: saltToString(salt),
      createdAt: new Date().toISOString(),
    }

    saveAccounts([...accounts, account])
    createSession(account.id)

    return createPublicUser(account)
  },

  async login(data: LoginData): Promise<PublicUser> {
    const email = normalizeEmail(data.email)
    const accounts = getAccounts()

    const account = accounts.find(
      item => normalizeEmail(item.email) === email,
    )

    if (!account) {
      throw new Error('E-mail ou senha incorretos.')
    }

    const salt = stringToSalt(account.passwordSalt)
    const passwordHash = await hashPassword(data.password, salt)

    if (passwordHash !== account.passwordHash) {
      throw new Error('E-mail ou senha incorretos.')
    }

    createSession(account.id)

    return createPublicUser(account)
  },

  getCurrentUser(): PublicUser | null {
    const session = getStorageItem<AuthSession | null>(
      storageKeys.session,
      null,
    )

    if (!session) return null

    const account = getAccounts().find(
      item => item.id === session.userId,
    )

    if (!account) {
      removeStorageItem(storageKeys.session)
      return null
    }

    return createPublicUser(account)
  },

  updateProfile(
    userId: string,
    changes: Partial<Pick<UserAccount, 'name' | 'email' | 'phone' | 'companyName' | 'legalName' | 'cnpj' | 'companyAddress' | 'employeeCount' | 'businessSegment' | 'monthlyRevenue' | 'monthlyRevenueGoal'>>,
  ): PublicUser {
    const accounts = getAccounts()
    const index = accounts.findIndex(account => account.id === userId)

    if (index === -1) {
      throw new Error('Não foi possível localizar esta conta.')
    }

    const current = accounts[index]
    const nextName = changes.name?.trim() ?? current.name
    const nextEmail = changes.email ? normalizeEmail(changes.email) : current.email
    const nextPhone = changes.phone !== undefined ? onlyNumbers(changes.phone) : current.phone

    if (nextName.length < 3) throw new Error('Informe um nome com pelo menos 3 caracteres.')
    if (!isValidEmail(nextEmail)) throw new Error('Informe um e-mail válido.')
    if (accounts.some(account => account.id !== userId && normalizeEmail(account.email) === nextEmail)) {
      throw new Error('Este e-mail já está sendo usado por outra conta.')
    }
    if (changes.phone !== undefined && nextPhone.length < 10) {
      throw new Error('Informe um telefone válido.')
    }

    const updated: UserAccount = {
      ...current,
      ...changes,
      name: nextName,
      email: nextEmail,
      phone: nextPhone,
      companyName: changes.companyName?.trim() ?? current.companyName,
      legalName: changes.legalName?.trim() ?? current.legalName,
      cnpj: changes.cnpj?.trim() ?? current.cnpj,
      companyAddress: changes.companyAddress?.trim() ?? current.companyAddress,
      businessSegment: changes.businessSegment?.trim() ?? current.businessSegment,
    }

    accounts[index] = updated
    saveAccounts(accounts)
    return createPublicUser(updated)
  },

  logout(): void {
    removeStorageItem(storageKeys.session)
  },

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null
  },
}
