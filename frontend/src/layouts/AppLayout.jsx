import React, { useState } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import {
  Users, UserPlus, Briefcase, Clock, List,
  CreditCard, LayoutDashboard, LogOut, ChevronRight,
  Building2, Menu, X, Bell, Settings
} from 'lucide-react'

function NavSection({ label, children }) {
  return (
    <div>
      <div className="section-label">{label}</div>
      <div className="space-y-0.5">{children}</div>
    </div>
  )
}

function NavItem({ to, icon: Icon, label, end = false, badge }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `nav-item ${isActive ? 'active' : ''}`
      }
    >
      {Icon && <Icon className="nav-item-icon" size={15} />}
      <span className="flex-1">{label}</span>
      {badge && (
        <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-accent/20 text-accent-glow">
          {badge}
        </span>
      )}
    </NavLink>
  )
}

export default function AppLayout({ children }) {
  const { user, logout, isEmployee } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    toast('Sesión cerrada', { icon: '👋' })
    navigate('/login')
  }

  const initials = user?.nombre
    ? user.nombre.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
    : '?'

  const Sidebar = () => (
    <aside className="w-56 flex-shrink-0 flex flex-col h-screen sticky top-0 bg-surface-1 border-r border-border">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-border">
        <div className="w-7 h-7 rounded-lg bg-gradient-accent flex items-center justify-center flex-shrink-0 shadow-glow-blue">
          <Building2 size={14} className="text-white" />
        </div>
        <div>
          <div className="text-sm font-bold text-text-primary tracking-tight">Aureabank</div>
          <div className="text-[10px] text-text-muted">Sistema Bancario</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-3">
        {isEmployee ? (
          <>
            <NavSection label="Gestión">
              <NavItem to="/client"              icon={Users}         label="Clientes"       end />
              <NavItem to="/employee/new-client" icon={UserPlus}      label="Nuevo Cliente"  end />
              <NavItem to="/employee"            icon={Briefcase}     label="Empleados"      end />
            </NavSection>
            <NavSection label="Crédito">
              <NavItem to="/employee/loans"     icon={Clock}          label="Pendientes"    end />
              <NavItem to="/employee/loans/all" icon={List}           label="Todos"         end />
            </NavSection>
            <NavSection label="Productos">
              <NavItem to="/employee/issue-card" icon={CreditCard}    label="Emitir Tarjeta" end />
            </NavSection>
          </>
        ) : (
          <NavSection label="Mi Cuenta">
            <NavItem to={`/client/${user?.id}`} icon={LayoutDashboard} label="Mi Perfil" end />
          </NavSection>
        )}
      </nav>

      {/* User footer */}
      <div className="px-3 py-3 border-t border-border">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg bg-surface-2 border border-border mb-2">
          <div className="w-7 h-7 rounded-full bg-gradient-accent flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-text-primary truncate leading-tight">{user?.nombre}</div>
            <div className="text-[10px] text-text-muted capitalize truncate">{user?.role}{user?.cargo ? ` · ${user.cargo}` : ''}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="nav-item w-full text-danger-text/60 hover:text-danger-text hover:bg-danger-dim/20"
        >
          <LogOut size={14} className="flex-shrink-0" />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-56 z-50">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-12 flex items-center px-4 md:px-6 border-b border-border bg-surface-1/80 backdrop-blur-md sticky top-0 z-30 gap-3">
          <button
            className="md:hidden btn-ghost btn-sm -ml-1"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={16} />
          </button>
          <div className="flex-1" />
          <button className="btn-ghost btn-sm text-text-muted hover:text-text-primary">
            <Bell size={15} />
          </button>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <div className="w-2 h-2 rounded-full bg-success-text animate-pulse-slow" />
            API conectada
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
