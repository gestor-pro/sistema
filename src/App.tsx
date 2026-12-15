import { useEffect, useMemo, useState } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, ArrowDownLeft, ArrowUpRight, Bell, Boxes, BriefcaseBusiness,
  ChartNoAxesCombined, ChevronDown, ClipboardList,
  LayoutDashboard, LogOut, Menu, Package, Plus, Search, Settings,
  ShoppingCart, Truck, Users, Wallet, X, Pencil, Trash2, Filter, Download,
  UserRound, MapPin, Building2, Save, CheckCheck, AlertTriangle, Sun, Moon,
} from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Login from './pages/Login'
import Register from './pages/Register'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './contexts/AuthContext'

type SectionKey = 'products' | 'clients' | 'suppliers' | 'transactions'
type RecordItem = { id: string; name: string; detail?: string; category?: string; price?: number; quantity?: number; status?: string; type?: 'income' | 'expense'; date?: string; createdAt: string }

const navigation = [
  { label: 'Visão geral', path: '/', icon: LayoutDashboard },
  { label: 'Produtos', path: '/produtos', icon: Package },
  { label: 'Estoque', path: '/estoque', icon: Boxes },
  { label: 'Vendas e compras', path: '/movimentacoes', icon: ShoppingCart },
  { label: 'Clientes', path: '/clientes', icon: Users },
  { label: 'Fornecedores', path: '/fornecedores', icon: Truck },
  { label: 'Financeiro', path: '/financeiro', icon: Wallet },
  { label: 'Relatórios', path: '/relatorios', icon: ChartNoAxesCombined },
  { label: 'Configurações', path: '/configuracoes', icon: Settings },
  { label: 'Minha conta', path: '/perfil', icon: UserRound },
]
const storageKey = (section: SectionKey, userId: string) => `gestorpro_${section}_${userId}`
const readRecords = (section: SectionKey, userId: string): RecordItem[] => {
  try { return JSON.parse(localStorage.getItem(storageKey(section, userId)) || '[]') as RecordItem[] } catch { return [] }
}
const money = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

function AppShell() {
  const { user, logout, updateProfile } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [theme, setTheme] = useState<'dark' | 'light'>(() => localStorage.getItem(`gestorpro_theme_${user?.id || 'device'}`) === 'light' ? 'light' : 'dark')
  const location = useLocation()
  const navigate = useNavigate()
  const initials = user?.name?.trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase() || 'U'
  const workspace = user?.accountType === 'business' ? user.companyName || user.name : user?.name || 'Minha empresa'
  const current = navigation.find(item => item.path === location.pathname)?.label || 'Visão geral'
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem(`gestorpro_theme_${user?.id || 'device'}`, theme) }, [theme, user?.id])
  return <div className={`app-shell theme-${theme}`}>
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark">G</div><div><strong>gestor<span>pro</span></strong><small>GESTÃO INTELIGENTE</small></div><button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Fechar menu"><X size={18}/></button></div>
      <div className="workspace"><div className="workspace-avatar">{workspace.charAt(0).toUpperCase()}</div><div className="workspace-copy"><strong>{workspace}</strong><small>Área de trabalho</small></div><ChevronDown size={15} className="muted"/></div>
      <p className="nav-caption">MENU PRINCIPAL</p>
      <nav className="nav-list">{navigation.map(({ label, path, icon: Icon }) => <NavLink end={path === '/'} to={path} key={path} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="user-row"><div className="user-avatar">{initials}</div><div className="user-copy"><strong>{user?.name || 'Usuário'}</strong><small>Minha conta</small></div><button className="logout-button" onClick={logout} title="Sair"><LogOut size={16}/></button></div></div>
    </aside>
    {mobileOpen && <button className="sidebar-backdrop" aria-label="Fechar menu" onClick={() => setMobileOpen(false)}/>}
    <main className="main-area"><header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"><Menu size={20}/></button><div className="breadcrumb">Página inicial <span>/</span> <strong>{current}</strong></div></div><div className="top-actions"><label className="searchbox"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar nesta página..."/></label><NotificationCenter userId={user?.id || ""}/><button className="theme-toggle" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} title={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"} aria-label="Alternar tema">{theme === "dark" ? <Sun size={18}/> : <Moon size={18}/>}</button><button className="top-avatar top-avatar-button" onClick={() => navigate("/perfil")} aria-label="Abrir minha conta">{initials}</button></div></header>
      <div className="page-content" key={location.pathname}><Routes><Route path="/" element={<Dashboard userId={user?.id || ''} user={user} onNavigate={navigate}/>} /><Route path="/produtos" element={<ManagementPage section="products" userId={user?.id || ''} search={search} title="Produtos" description="Cadastre e acompanhe os produtos da sua empresa."/>}/><Route path="/estoque" element={<ManagementPage section="products" userId={user?.id || ''} search={search} title="Controle de estoque" description="Acompanhe quantidades disponíveis e identifique itens com estoque baixo." stockOnly/>}/><Route path="/movimentacoes" element={<ManagementPage section="transactions" userId={user?.id || ''} search={search} title="Vendas e compras" description="Registre entradas e saídas da operação."/>}/><Route path="/clientes" element={<ManagementPage section="clients" userId={user?.id || ''} search={search} title="Clientes" description="Mantenha os dados e o relacionamento com seus clientes organizados."/>}/><Route path="/fornecedores" element={<ManagementPage section="suppliers" userId={user?.id || ''} search={search} title="Fornecedores" description="Centralize os contatos dos parceiros e fornecedores."/>}/><Route path="/financeiro" element={<FinancePage userId={user?.id || ''}/>} /><Route path="/relatorios" element={<ReportsPage userId={user?.id || ''}/>} /><Route path="/perfil" element={<ProfilePage user={user} onSave={updateProfile}/>} /><Route path="/configuracoes" element={<SettingsPage user={user}/>} /><Route path="*" element={<Navigate to="/" replace/>}/></Routes></div>
    </main>
  </div>
}


type ProfileChanges = Parameters<ReturnType<typeof useAuth>['updateProfile']>[0]

function NotificationCenter({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false)
  const [products, setProducts] = useState<RecordItem[]>([])
  const [transactions, setTransactions] = useState<RecordItem[]>([])
  const [readIds, setReadIds] = useState<string[]>([])
  const key = `gestorpro_notifications_read_${userId}`

  function refreshNotifications() {
    setProducts(readRecords('products', userId))
    setTransactions(readRecords('transactions', userId))
    try { setReadIds(JSON.parse(localStorage.getItem(key) || '[]')) } catch { setReadIds([]) }
  }

  useEffect(() => { refreshNotifications() }, [userId, key])

  const notifications = useMemo(() => {
    const stockAlerts = products.filter(item => Number(item.quantity || 0) <= 5).map(item => ({
      id: `stock-${item.id}`,
      title: Number(item.quantity || 0) === 0 ? 'Produto sem estoque' : 'Estoque baixo',
      description: `${item.name}: ${Number(item.quantity || 0)} unidade(s) disponível(is).`,
      date: item.createdAt,
      critical: Number(item.quantity || 0) === 0,
    }))
    const recent = transactions.slice(-3).reverse().map(item => ({
      id: `transaction-${item.id}`,
      title: item.type === 'expense' ? 'Despesa registrada' : 'Receita registrada',
      description: `${item.name}: ${money(Number(item.price || 0))}.`,
      date: item.createdAt,
      critical: false,
    }))
    return [...stockAlerts, ...recent].slice(0, 12)
  }, [products, transactions])
  const unread = notifications.filter(item => !readIds.includes(item.id)).length

  function markAllRead() {
    const next = notifications.map(item => item.id)
    setReadIds(next)
    localStorage.setItem(key, JSON.stringify(next))
  }

  function markRead(id: string) {
    if (readIds.includes(id)) return
    const next = [...readIds, id]
    setReadIds(next)
    localStorage.setItem(key, JSON.stringify(next))
  }

  return <div className="notification-wrap">
    <button className="icon-button notification-trigger" aria-label="Notificações" aria-expanded={open} onClick={() => { const next = !open; setOpen(next); if (next) refreshNotifications() }}>
      <Bell size={18}/>{unread > 0 && <span className="notification-count">{unread > 9 ? '9+' : unread}</span>}
    </button>
    {open && <div className="notification-panel">
      <div className="notification-header"><div><strong>Notificações</strong><small>{unread ? `${unread} não lida(s)` : 'Tudo em dia'}</small></div><button onClick={markAllRead} disabled={!unread}><CheckCheck size={15}/> Marcar lidas</button></div>
      <div className="notification-list">
        {notifications.length ? notifications.map(item => <button className={`notification-item ${readIds.includes(item.id) ? 'is-read' : ''}`} key={item.id} onClick={() => markRead(item.id)}>
          <span className={`notification-icon ${item.critical ? 'critical' : ''}`}>{item.critical ? <AlertTriangle size={16}/> : <Bell size={15}/>}</span>
          <span className="notification-copy"><strong>{item.title}</strong><small>{item.description}</small></span>
          {!readIds.includes(item.id) && <i/>}
        </button>) : <div className="notification-empty"><Bell size={22}/><strong>Nenhuma notificação</strong><span>Os avisos importantes aparecerão aqui.</span></div>}
      </div>
    </div>}
  </div>
}

function ProfilePage({ user, onSave }: { user: ReturnType<typeof useAuth>['user']; onSave: (changes: ProfileChanges) => void }) {
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    companyName: user?.companyName || '',
    legalName: user?.legalName || '',
    cnpj: user?.cnpj || '',
    companyAddress: user?.companyAddress || '',
    employeeCount: user?.employeeCount?.toString() || '',
    businessSegment: user?.businessSegment || '',
    monthlyRevenue: user?.monthlyRevenue?.toString() || '',
    monthlyRevenueGoal: user?.monthlyRevenueGoal?.toString() || '',
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm({
      name: user?.name || '', email: user?.email || '', phone: user?.phone || '',
      companyName: user?.companyName || '', legalName: user?.legalName || '',
      cnpj: user?.cnpj || '', companyAddress: user?.companyAddress || '',
      employeeCount: user?.employeeCount?.toString() || '',
      businessSegment: user?.businessSegment || '',
      monthlyRevenue: user?.monthlyRevenue?.toString() || '',
      monthlyRevenueGoal: user?.monthlyRevenueGoal?.toString() || '',
    })
  }, [user])

  const change = (field: keyof typeof form, value: string) => setForm(current => ({ ...current, [field]: value }))

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    setSaving(true)
    try {
      onSave({
        name: form.name,
        email: form.email,
        phone: form.phone,
        companyName: form.companyName,
        legalName: form.legalName,
        cnpj: form.cnpj,
        companyAddress: form.companyAddress,
        employeeCount: form.employeeCount ? Number(form.employeeCount) : undefined,
        businessSegment: form.businessSegment,
        monthlyRevenue: form.monthlyRevenue ? Number(form.monthlyRevenue) : undefined,
        monthlyRevenueGoal: form.monthlyRevenueGoal ? Number(form.monthlyRevenueGoal) : undefined,
      })
      setMessage('Seus dados foram atualizados com sucesso.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar seus dados.')
    } finally {
      setSaving(false)
    }
  }

  return <div className="profile-page">
    <div className="page-heading"><div><p className="eyebrow">PERFIL E PREFERÊNCIAS</p><h1>Minha conta</h1><p>Edite seus dados pessoais, cadastre sua empresa e acompanhe suas metas.</p></div><span className="profile-account-chip"><UserRound size={15}/> Perfil da conta</span></div>
    <form className="profile-form" onSubmit={save}>
      <section className="panel profile-section">
        <div className="profile-section-heading"><span className="profile-section-icon"><UserRound size={19}/></span><div><h2>Dados pessoais</h2><p>Informações do responsável pela conta.</p></div></div>
        <div className="profile-grid">
          <label className="field"><span>Nome completo</span><input value={form.name} onChange={e => change('name', e.target.value)} required minLength={3}/></label>
          <label className="field"><span>E-mail</span><input type="email" value={form.email} onChange={e => change('email', e.target.value)} required/></label>
          <label className="field"><span>Telefone</span><input type="tel" value={form.phone} onChange={e => change('phone', e.target.value)} required/></label>
          <label className="field"><span>CPF</span><input value={user?.cpf || ''} disabled/></label>
        </div>
      </section>
      <section className="panel profile-section">
        <div className="profile-section-heading"><span className="profile-section-icon"><Building2 size={19}/></span><div><h2>Dados da empresa</h2><p>Informe os dados do negócio. Você pode preencher ou atualizar quando quiser.</p></div></div>
        <div className="profile-grid">
          <label className="field"><span>Nome fantasia</span><input value={form.companyName} onChange={e => change('companyName', e.target.value)} placeholder="Nome comercial"/></label>
          <label className="field"><span>Razão social</span><input value={form.legalName} onChange={e => change('legalName', e.target.value)} placeholder="Razão social"/></label>
          <label className="field"><span>CNPJ</span><input value={form.cnpj} onChange={e => change('cnpj', e.target.value)} placeholder="00.000.000/0000-00"/></label>
          <label className="field"><span>Quantidade de funcionários</span><input type="number" min="0" value={form.employeeCount} onChange={e => change('employeeCount', e.target.value)} placeholder="Ex.: 8"/></label>
          <label className="field"><span>Segmento de atuação</span><input value={form.businessSegment} onChange={e => change('businessSegment', e.target.value)} placeholder="Ex.: Comércio, serviços..."/></label>
          <label className="field profile-field-wide"><span>Endereço da empresa</span><div className="profile-input-icon"><MapPin size={16}/><input value={form.companyAddress} onChange={e => change('companyAddress', e.target.value)} placeholder="Rua, número, bairro, cidade e estado"/></div></label>
        </div>
      </section>
      <section className="panel profile-section">
        <div className="profile-section-heading"><span className="profile-section-icon"><Wallet size={19}/></span><div><h2>Planejamento financeiro</h2><p>Defina valores de referência para acompanhar a evolução da empresa.</p></div></div>
        <div className="profile-grid">
          <label className="field"><span>Faturamento mensal atual (R$)</span><input type="number" min="0" step="0.01" value={form.monthlyRevenue} onChange={e => change('monthlyRevenue', e.target.value)} placeholder="0,00"/></label>
          <label className="field"><span>Meta de faturamento mensal (R$)</span><input type="number" min="0" step="0.01" value={form.monthlyRevenueGoal} onChange={e => change('monthlyRevenueGoal', e.target.value)} placeholder="0,00"/></label>
        </div>
        <p className="profile-hint">Esses valores são referências informadas por você; não substituem o cálculo das receitas registradas na área Financeiro.</p>
      </section>
      {error && <div className="profile-feedback error">{error}</div>}
      {message && <div className="profile-feedback success">{message}</div>}
      <div className="profile-save-row"><span>As alterações ficam salvas nesta conta e neste navegador.</span><button className="primary-button" type="submit" disabled={saving}><Save size={16}/>{saving ? 'Salvando...' : 'Salvar alterações'}</button></div>
    </form>
  </div>
}

function MetricCard({ title, value, helper, icon: Icon, tone = 'blue' }: { title: string; value: string; helper: string; icon: typeof Wallet; tone?: string }) {
  return <article className="metric-card"><div className="metric-top"><span className="metric-label">{title}</span><span className={`metric-icon ${tone}`}><Icon size={18}/></span></div><div className="metric-value">{value}</div><div className="metric-description">{helper}</div></article>
}

function Dashboard({ userId, user, onNavigate }: { userId: string; user: ReturnType<typeof useAuth>['user']; onNavigate: (path: string) => void }) {
  const [products, setProducts] = useState<RecordItem[]>([])
  const [transactions, setTransactions] = useState<RecordItem[]>([])
  const [clients, setClients] = useState<RecordItem[]>([])
  useEffect(() => { setProducts(readRecords('products', userId)); setTransactions(readRecords('transactions', userId)); setClients(readRecords('clients', userId)) }, [userId])
  const income = transactions.filter(x => x.type === 'income').reduce((sum, x) => sum + Number(x.price || 0), 0)
  const expense = transactions.filter(x => x.type === 'expense').reduce((sum, x) => sum + Number(x.price || 0), 0)
  const chartData = useMemo(() => Array.from({ length: 6 }, (_, index) => { const date = new Date(); date.setMonth(date.getMonth() - (5 - index)); const month = date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''); const rows = transactions.filter(row => row.date && new Date(`${row.date}T12:00:00`).getMonth() === date.getMonth() && new Date(`${row.date}T12:00:00`).getFullYear() === date.getFullYear()); return { month: month.charAt(0).toUpperCase() + month.slice(1), receitas: rows.filter(x => x.type === 'income').reduce((s, x) => s + Number(x.price || 0), 0), despesas: rows.filter(x => x.type === 'expense').reduce((s, x) => s + Number(x.price || 0), 0) } }), [transactions])
  const lowStock = products.filter(x => Number(x.quantity || 0) <= 5).slice(0, 5)
  return <><div className="page-heading"><div><p className="eyebrow">{new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(new Date())}</p><h1>Olá, {(user?.companyName || user?.name || '').trim() || 'bem-vindo'}! Seja bem-vindo!</h1><p>Acompanhe o desempenho da sua empresa em um só lugar.</p></div><button className="primary-button" onClick={() => onNavigate('/movimentacoes')}><Plus size={17}/> Nova movimentação</button></div>
    <section className="metric-grid"><MetricCard title="Receitas registradas" value={money(income)} helper="Total das entradas cadastradas" icon={ArrowUpRight}/><MetricCard title="Despesas registradas" value={money(expense)} helper="Total das saídas cadastradas" icon={ArrowDownLeft} tone="rose"/><MetricCard title="Resultado" value={money(income - expense)} helper="Receitas menos despesas" icon={Activity} tone="green"/><MetricCard title="Produtos cadastrados" value={String(products.length)} helper={`${clients.length} clientes cadastrados`} icon={Package} tone="violet"/></section>
    <section className="dashboard-grid"><article className="panel chart-panel"><div className="panel-header"><div><h2>Visão financeira</h2><p>Entradas e saídas dos últimos 6 meses</p></div><span className="panel-chip">Dados cadastrados</span></div><div className="chart-legend"><span><i className="legend-blue"/> Receitas</span><span><i className="legend-slate"/> Despesas</span></div><div className="chart-container">{transactions.length ? <ResponsiveContainer width="100%" height="100%"><LineChart data={chartData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}><CartesianGrid stroke="#20344c" strokeDasharray="4 5" vertical={false}/><XAxis dataKey="month" tick={{ fill: '#8193aa', fontSize: 11 }} axisLine={false} tickLine={false}/><YAxis tick={{ fill: '#8193aa', fontSize: 10 }} axisLine={false} tickLine={false} width={48} tickFormatter={v => `R$${v}`}/><Tooltip contentStyle={{ background: '#102137', border: '1px solid #29415d', borderRadius: 10, color: '#e8eef7' }} formatter={(v) => money(Number(v))}/><Line type="monotone" dataKey="receitas" name="Receitas" stroke="#38bdf8" strokeWidth={3} dot={false}/><Line type="monotone" dataKey="despesas" name="Despesas" stroke="#8292a8" strokeWidth={2.5} dot={false}/></LineChart></ResponsiveContainer> : <div className="empty-chart"><ChartNoAxesCombined size={28}/><strong>Seu gráfico aparecerá aqui</strong><span>Registre vendas, compras ou despesas para visualizar seus resultados.</span><button className="text-button" onClick={() => onNavigate('/movimentacoes')}>Registrar movimentação <ArrowUpRight size={14}/></button></div>}</div></article>
      <article className="panel"><div className="panel-header"><div><h2>Estoque baixo</h2><p>Produtos com 5 unidades ou menos</p></div><button className="text-button" onClick={() => onNavigate('/estoque')}>Ver estoque <ArrowUpRight size={14}/></button></div>{lowStock.length ? <div className="stock-list">{lowStock.map(item => <div className="stock-item" key={item.id}><div className="stock-product"><span className="product-mini-icon"><Package size={16}/></span><div><strong>{item.name}</strong><small>{item.category || 'Sem categoria'}</small></div></div><span className={`stock-quantity ${Number(item.quantity) === 0 ? 'out' : ''}`}>{item.quantity || 0} un.</span></div>)}</div> : <div className="empty-state compact"><Boxes size={25}/><strong>Nenhum alerta de estoque</strong><span>Cadastre produtos para acompanhar suas quantidades.</span><button className="text-button" onClick={() => onNavigate('/produtos')}>Adicionar produto <Plus size={14}/></button></div>}</article></section>
    <section className="panel recent-panel"><div className="panel-header"><div><h2>Movimentações recentes</h2><p>Últimos lançamentos registrados</p></div><button className="text-button" onClick={() => onNavigate('/movimentacoes')}>Ver todas <ArrowUpRight size={14}/></button></div><RecordsTable rows={transactions.slice(-5).reverse()} type="transactions" empty="Nenhuma movimentação registrada ainda."/></section>
  </>
}

const config: Record<SectionKey, { singular: string; fields: { key: string; label: string; placeholder: string; type?: string }[] }> = {
  products: { singular: 'produto', fields: [{ key: 'name', label: 'Nome do produto', placeholder: 'Ex.: Camiseta básica' }, { key: 'category', label: 'Categoria / SKU', placeholder: 'Ex.: Vestuário' }, { key: 'price', label: 'Preço de venda (R$)', placeholder: '0,00', type: 'number' }, { key: 'quantity', label: 'Quantidade em estoque', placeholder: '0', type: 'number' }] },
  clients: { singular: 'cliente', fields: [{ key: 'name', label: 'Nome completo', placeholder: 'Nome do cliente' }, { key: 'detail', label: 'E-mail ou telefone', placeholder: 'contato@exemplo.com' }, { key: 'category', label: 'Observações', placeholder: 'Informações adicionais' }] },
  suppliers: { singular: 'fornecedor', fields: [{ key: 'name', label: 'Nome / Empresa', placeholder: 'Nome do fornecedor' }, { key: 'detail', label: 'Contato', placeholder: 'E-mail ou telefone' }, { key: 'category', label: 'Produto / Serviço', placeholder: 'O que fornece?' }] },
  transactions: { singular: 'movimentação', fields: [{ key: 'name', label: 'Descrição', placeholder: 'Ex.: Venda de mercadoria' }, { key: 'price', label: 'Valor (R$)', placeholder: '0,00', type: 'number' }, { key: 'date', label: 'Data', placeholder: '', type: 'date' }] },
}

function ManagementPage({ section, userId, search, title, description, stockOnly = false }: { section: SectionKey; userId: string; search: string; title: string; description: string; stockOnly?: boolean }) {
  const [rows, setRows] = useState<RecordItem[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<RecordItem | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [type, setType] = useState<'income' | 'expense'>('income')
  const [error, setError] = useState('')
  const fields = config[section].fields
  const refresh = () => setRows(readRecords(section, userId))
  useEffect(() => { refresh() }, [section, userId])
  const filtered = rows.filter(row => `${row.name} ${row.detail || ''} ${row.category || ''}`.toLowerCase().includes(search.toLowerCase())).filter(row => !stockOnly || Number(row.quantity || 0) <= 5)
  const openNew = () => { setEditing(null); setForm({}); setError(''); setShowForm(true) }
  const openEdit = (row: RecordItem) => { setEditing(row); setForm(Object.fromEntries(fields.map(field => [field.key, String((row as any)[field.key] ?? '')]))); setError(''); setShowForm(true) }
  const save = (event: React.FormEvent) => { event.preventDefault(); const name = form.name?.trim(); if (!name) { setError('Informe uma descrição ou nome.'); return } const list = readRecords(section, userId); const now = new Date().toISOString(); const payload: RecordItem = { id: editing?.id || crypto.randomUUID(), name, detail: form.detail?.trim(), category: form.category?.trim(), price: Number(form.price || 0), quantity: Number(form.quantity || 0), date: form.date || new Date().toISOString().slice(0, 10), type: section === 'transactions' ? type : undefined, createdAt: editing?.createdAt || now }; const next = editing ? list.map(item => item.id === editing.id ? payload : item) : [...list, payload]; localStorage.setItem(storageKey(section, userId), JSON.stringify(next)); setShowForm(false); refresh() }
  const remove = (id: string) => { if (!window.confirm('Deseja realmente excluir este registro?')) return; const next = readRecords(section, userId).filter(row => row.id !== id); localStorage.setItem(storageKey(section, userId), JSON.stringify(next)); refresh() }
  return <><div className="page-heading"><div><p className="eyebrow">GESTÃO DA EMPRESA</p><h1>{title}</h1><p>{description}</p></div><button className="primary-button" onClick={openNew}><Plus size={17}/> Novo {config[section].singular}</button></div>
    <div className="summary-strip"><div><span>Registros encontrados</span><strong>{filtered.length}</strong></div>{section === 'products' && <div><span>Unidades em estoque</span><strong>{rows.reduce((sum, row) => sum + Number(row.quantity || 0), 0)}</strong></div>}{section === 'transactions' && <div><span>Total movimentado</span><strong>{money(rows.reduce((sum, row) => sum + Number(row.price || 0), 0))}</strong></div>}<div className="summary-action"><Filter size={16}/><span>{search ? 'Filtro de busca ativo' : 'Visão geral dos registros'}</span></div></div>
    {showForm && <div className="panel form-panel"><div className="panel-header"><div><h2>{editing ? 'Editar' : 'Cadastrar'} {config[section].singular}</h2><p>Preencha os campos abaixo para salvar as informações.</p></div><button className="icon-button" onClick={() => setShowForm(false)} aria-label="Fechar"><X size={17}/></button></div><form onSubmit={save}><div className="form-grid">{section === 'transactions' && <label className="field"><span>Tipo de movimentação</span><select value={type} onChange={e => setType(e.target.value as 'income' | 'expense')}><option value="income">Receita / Entrada</option><option value="expense">Despesa / Saída</option></select></label>}{fields.map(field => <label className="field" key={field.key}><span>{field.label}</span><input required={field.key === 'name'} type={field.type || 'text'} min={field.type === 'number' ? '0' : undefined} step={field.key === 'price' ? '0.01' : '1'} placeholder={field.placeholder} value={form[field.key] || ''} onChange={e => setForm(current => ({ ...current, [field.key]: e.target.value }))}/></label>)}</div>{error && <p className="form-error">{error}</p>}<div className="form-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancelar</button><button type="submit" className="primary-button">{editing ? 'Salvar alterações' : 'Salvar cadastro'}</button></div></form></div>}
    <section className="panel table-panel"><div className="panel-header"><div><h2>{stockOnly ? 'Itens que precisam de reposição' : `Todos os ${section === 'transactions' ? 'lançamentos' : section === 'products' ? 'produtos' : section === 'clients' ? 'clientes' : 'fornecedores'}`}</h2><p>Informações salvas neste dispositivo e nesta conta.</p></div><button className="secondary-button" onClick={() => { const csv = [fields.map(f => f.label).join(';'), ...filtered.map(row => fields.map(f => String((row as any)[f.key] ?? '').replace(/;/g, ',')).join(';'))].join('\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })); const a = document.createElement('a'); a.href = url; a.download = `${section}-gestor-pro.csv`; a.click(); URL.revokeObjectURL(url) }}><Download size={15}/> Exportar CSV</button></div><RecordsTable rows={filtered} type={section} onEdit={openEdit} onDelete={remove} empty={search ? 'Nenhum registro corresponde à busca.' : 'Ainda não há registros. Clique em “Novo” para começar.'}/></section>
  </>
}

function RecordsTable({ rows, type, onEdit, onDelete, empty }: { rows: RecordItem[]; type: SectionKey; onEdit?: (row: RecordItem) => void; onDelete?: (id: string) => void; empty: string }) {
  if (!rows.length) return <div className="empty-state"><ClipboardList size={28}/><strong>Nenhum dado por aqui</strong><span>{empty}</span></div>
  return <div className="table-wrap"><table><thead><tr><th>Descrição</th>{type === 'products' ? <><th>Categoria</th><th>Preço</th><th>Estoque</th></> : type === 'transactions' ? <><th>Tipo</th><th>Data</th><th>Valor</th></> : <><th>Contato</th><th>Informação</th><th>Cadastro</th></>}{(onEdit || onDelete) && <th className="actions-heading">Ações</th>}</tr></thead><tbody>{rows.map(row => <tr key={row.id}><td><strong className="table-primary">{row.name}</strong></td>{type === 'products' ? <><td>{row.category || '—'}</td><td>{money(Number(row.price || 0))}</td><td><span className={`status ${Number(row.quantity || 0) <= 5 ? 'warning' : ''}`}>{row.quantity || 0} un.</span></td></> : type === 'transactions' ? <><td><span className={`status ${row.type === 'expense' ? 'danger' : ''}`}>{row.type === 'expense' ? 'Despesa' : 'Receita'}</span></td><td>{row.date ? new Date(`${row.date}T12:00:00`).toLocaleDateString('pt-BR') : '—'}</td><td className={row.type === 'expense' ? 'text-danger' : 'text-success'}>{money(Number(row.price || 0))}</td></> : <><td>{row.detail || '—'}</td><td>{row.category || '—'}</td><td>{new Date(row.createdAt).toLocaleDateString('pt-BR')}</td></>}{(onEdit || onDelete) && <td><div className="row-actions">{onEdit && <button onClick={() => onEdit(row)} aria-label="Editar"><Pencil size={15}/></button>}{onDelete && <button onClick={() => onDelete(row.id)} aria-label="Excluir" className="delete-action"><Trash2 size={15}/></button>}</div></td>}</tr>)}</tbody></table></div>
}

function FinancePage({ userId }: { userId: string }) {
  const [rows, setRows] = useState<RecordItem[]>([])
  useEffect(() => setRows(readRecords('transactions', userId)), [userId])
  const income = rows.filter(x => x.type === 'income').reduce((s, x) => s + Number(x.price || 0), 0)
  const expenses = rows.filter(x => x.type === 'expense').reduce((s, x) => s + Number(x.price || 0), 0)
  return <><div className="page-heading"><div><p className="eyebrow">CONTROLE FINANCEIRO</p><h1>Financeiro</h1><p>Entenda suas entradas, saídas e o resultado da operação.</p></div></div><section className="metric-grid"><MetricCard title="Receitas" value={money(income)} helper="Entradas registradas" icon={ArrowUpRight}/><MetricCard title="Despesas" value={money(expenses)} helper="Saídas registradas" icon={ArrowDownLeft} tone="rose"/><MetricCard title="Saldo operacional" value={money(income - expenses)} helper="Receitas menos despesas" icon={Wallet} tone="green"/><MetricCard title="Lançamentos" value={String(rows.length)} helper="Movimentações cadastradas" icon={ClipboardList} tone="violet"/></section><section className="panel table-panel"><div className="panel-header"><div><h2>Extrato financeiro</h2><p>Histórico de movimentações cadastradas.</p></div></div><RecordsTable rows={rows.slice().reverse()} type="transactions" empty="Registre uma receita ou despesa na página Vendas e compras."/></section></>
}

function ReportsPage({ userId }: { userId: string }) {
  const [data, setData] = useState({ products: 0, clients: 0, suppliers: 0, transactions: 0, income: 0, expenses: 0 })
  useEffect(() => { const tx = readRecords('transactions', userId); setData({ products: readRecords('products', userId).length, clients: readRecords('clients', userId).length, suppliers: readRecords('suppliers', userId).length, transactions: tx.length, income: tx.filter(x => x.type === 'income').reduce((s, x) => s + Number(x.price || 0), 0), expenses: tx.filter(x => x.type === 'expense').reduce((s, x) => s + Number(x.price || 0), 0) }) }, [userId])
  return <><div className="page-heading"><div><p className="eyebrow">INTELIGÊNCIA DE NEGÓCIO</p><h1>Relatórios</h1><p>Resumo dos dados cadastrados na sua empresa.</p></div></div><section className="metric-grid"><MetricCard title="Produtos" value={String(data.products)} helper="Itens no catálogo" icon={Package}/><MetricCard title="Clientes" value={String(data.clients)} helper="Contatos cadastrados" icon={Users} tone="violet"/><MetricCard title="Fornecedores" value={String(data.suppliers)} helper="Parceiros cadastrados" icon={Truck} tone="green"/><MetricCard title="Movimentações" value={String(data.transactions)} helper="Lançamentos financeiros" icon={Activity} tone="rose"/></section><div className="report-grid"><article className="panel report-card"><span>Receitas acumuladas</span><strong className="text-success">{money(data.income)}</strong><small>Com base nos lançamentos registrados.</small></article><article className="panel report-card"><span>Despesas acumuladas</span><strong className="text-danger">{money(data.expenses)}</strong><small>Com base nos lançamentos registrados.</small></article><article className="panel report-card"><span>Resultado acumulado</span><strong>{money(data.income - data.expenses)}</strong><small>Receitas menos despesas.</small></article></div><div className="notice-card"><Activity size={18}/><p>Os relatórios são calculados a partir dos registros inseridos no Gestor Pro. Quanto mais dados você cadastrar, mais úteis serão as análises.</p></div></>
}

function SettingsPage({ user }: { user: ReturnType<typeof useAuth>['user'] }) {
  return <><div className="page-heading"><div><p className="eyebrow">PREFERÊNCIAS</p><h1>Configurações</h1><p>Consulte os dados do perfil conectado.</p></div></div><section className="panel settings-panel"><div className="settings-avatar">{user?.name?.charAt(0).toUpperCase() || 'U'}</div><div className="settings-details"><h2>Dados da conta</h2><p>Informações utilizadas nesta sessão.</p><div className="settings-fields"><div><span>Nome</span><strong>{user?.name || '—'}</strong></div><div><span>E-mail</span><strong>{user?.email || '—'}</strong></div><div><span>Telefone</span><strong>{user?.phone || '—'}</strong></div><div><span>Tipo de conta</span><strong>{user?.accountType === 'business' ? 'Empresa' : 'Individual'}</strong></div>{user?.companyName && <div><span>Empresa</span><strong>{user.companyName}</strong></div>}</div></div></section><div className="notice-card"><BriefcaseBusiness size={18}/><p>O Gestor Pro está em fase de desenvolvimento. Nesta versão, os dados ficam armazenados localmente neste navegador. A sincronização entre dispositivos e o gerenciamento avançado de usuários serão implementados em uma próxima etapa.</p></div></>
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/cadastro" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/*" element={<AppShell />} />
      </Route>
    </Routes>
  )
}
