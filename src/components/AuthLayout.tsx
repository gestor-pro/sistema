
import type { ReactNode } from 'react'

interface AuthLayoutProps {
  children: ReactNode
  compact?: boolean
}

export default function AuthLayout({ children, compact = false }: AuthLayoutProps) {
  return (
    <main className={`auth-page ${compact ? "auth-register-page" : ""}`}>
      <div className="auth-decoration">
        <div className="auth-glow auth-glow-one" />
        <div className="auth-glow auth-glow-two" />
        <div className="auth-brand">
          <div className="brand-mark">G</div>
          <div>
            <strong>gestor<span>pro</span></strong>
            <small>GESTÃO INTELIGENTE</small>
          </div>
        </div>

        <div className="auth-presentation">
          <span className="auth-eyebrow">GESTÃO MAIS INTELIGENTE</span>
          <h1>Sua empresa merece evoluir.</h1>
          <p>
            Organize sua operação, acompanhe seus resultados
            e tenha uma visão completa do seu negócio.
          </p>
          <div className="auth-feature">
            <span>01</span>
            <div>
              <strong>Controle centralizado</strong>
              <small>Tudo o que sua empresa precisa em um só lugar.</small>
            </div>
          </div>
          <div className="auth-feature">
            <span>02</span>
            <div>
              <strong>Decisões inteligentes</strong>
              <small>Informações organizadas para facilitar sua gestão.</small>
            </div>
          </div>
        </div>

        <p className="auth-copyright">
          © 2026 Gestor Pro. Todos os direitos reservados.
        </p>
      </div>

      <section className="auth-content">
        {children}
      </section>
    </main>
  )
}
