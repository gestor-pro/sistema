
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function onlyNumbers(value: string): string {
  return value.replace(/\D/g, '')
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function isValidCPF(value: string): boolean {
  const cpf = onlyNumbers (value)

  if (cpf.length !== 11) return false

  if (/^(\d)\1{10}$/.test(cpf)) return false

  let sum = 0

  for (let i = 0; i < 9; i++) {
    sum += Number(cpf[i]) * (10 - i)
  }

  let digit = (sum * 10) % 11
  if (digit === 10) digit = 0

  if (digit !== Number(cpf[9])) return false

  sum = 0

  for (let i = 0; i < 10; i++) {
    sum += Number(cpf[i]) * (11 - i)
  }

  digit = (sum * 10) % 11
  if (digit === 10) digit = 0

  return digit === Number(cpf[10])
}

export function isValidPassword(password: string): boolean {
  return password.length >= 8
}

export function formatCPF(value: string): string {
  const cpf = onlyNumbers(value).slice(0, 11)

  return cpf
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

export function formatPhone(value: string): string {
  const phone = onlyNumbers(value).slice(0, 11)

  if (phone.length <= 10) {
    return phone
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2')
  }

  return phone
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
}
