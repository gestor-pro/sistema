
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  User,
  CreditCard,
} from 'lucide-react'

import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../contexts/AuthContext'
import type { AccountType } from '../types/auth'
import { formatCPF, formatPhone } from '../utils/validators'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [cpf, setCpf] = useState('')
  const [phone, setPhone] = useState('')
  const [accountType, setAccountType] = useState<AccountType>('business')
  const [companyName, setCompanyName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.')
      return
    }

    setLoading(true)

    try {
      await register({
        name,
        email,
        cpf,
        phone,
        password,
        accountType,
        companyName: accountType === 'business' ? companyName : undefined,
      })

      navigate('/', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível criar sua conta.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout compact>
      <div className="auth-form-container auth-register-container">
        <Link to="/login" className="auth-back-link">
          <ArrowLeft size={16} />
          Voltar para o login
        </Link>

        <div className="auth-form-heading">
          <span className="auth-eyebrow">COMECE AGORA</span>
          <h2>Crie sua conta</h2>
          <p>
            Preencha seus dados para começar a organizar
            sua gestão com o Gestor Pro.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="name">Nome completo</label>
          <div className="auth-input-wrapper">
            <User size={18} />
            <input
              id="name"
              type="text"
              placeholder="Seu nome completo"
              value={name}
              onChange={event => setName(event.target.value)}
              autoComplete="name"
              required
            />
          </div>

          <label htmlFor="email">E-mail</label>
          <div className="auth-input-wrapper">
            <Mail size={18} />
            <input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={event => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <label htmlFor="cpf">CPF</label>
          <div className="auth-input-wrapper">
            <CreditCard size={18} />
            <input
              id="cpf"
              type="text"
              placeholder="000.000.000-00"
              value={cpf}
              onChange={event => setCpf(formatCPF(event.target.value))}
              inputMode="numeric"
              autoComplete="off"
              required
            />
          </div>

          <label htmlFor="phone">Telefone</label>
          <div className="auth-input-wrapper">
            <Phone size={18} />
            <input
              id="phone"
              type="tel"
              placeholder="(00) 00000-0000"
              value={phone}
              onChange={event => setPhone(formatPhone(event.target.value))}
              autoComplete="tel"
              required
            />
          </div>

          <div className="auth-field-group">
            <label>Tipo de cadastro</label>
            <div className="auth-account-options">
              <button
                type="button"
                className={accountType === 'business' ? 'selected' : ''}
                onClick={() => setAccountType('business')}
              >
                <Building2 size={17} />
                Empresa
              </button>

              <button
                type="button"
                className={accountType === 'individual' ? 'selected' : ''}
                onClick={() => setAccountType('individual')}
              >
                <User size={17} />
                Pessoal
              </button>
            </div>
          </div>

          {accountType === 'business' && (
            <>
              <label htmlFor="companyName">Nome da empresa</label>
              <div className="auth-input-wrapper">
                <Building2 size={18} />
                <input
                  id="companyName"
                  type="text"
                  placeholder="Nome do seu negócio"
                  value={companyName}
                  onChange={event => setCompanyName(event.target.value)}
                  required
                />
              </div>
            </>
          )}

          <label htmlFor="password">Senha</label>
          <div className="auth-input-wrapper">
            <LockKeyhole size={18} />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Mínimo de 8 caracteres"
              value={password}
              onChange={event => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
            <button
              type="button"
              className="auth-password-toggle"
              onClick={() => setShowPassword(value => !value)}
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <label htmlFor="confirmPassword">Confirmar senha</label>
          <div className="auth-input-wrapper">
            <LockKeyhole size={18} />
            <input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              placeholder="Digite sua senha novamente"
              value={confirmPassword}
              onChange={event => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Criando conta...' : 'Criar minha conta'}
          </button>
        </form>

        <div className="auth-form-footer">
          Já possui uma conta?
          <Link to="/login">Fazer login</Link>
        </div>

        <p className="auth-security-note">
          <LockKeyhole size={14} />
          Seus dados ficam armazenados neste dispositivo.
        </p>
      </div>
    </AuthLayout>
  )
}
