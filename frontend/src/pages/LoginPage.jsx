import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Building2, ArrowRight, Fingerprint, ShieldCheck } from 'lucide-react'
import { login } from '../api/auth'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const [numDocumento, setNumDocumento] = useState('')
  const [loading, setLoading] = useState(false)
  const { login: authLogin } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!numDocumento.trim()) return
    setLoading(true)
    try {
      const res = await login(numDocumento.trim())
      authLogin(res.access_token, {
        id: res.id,
        nombre: res.nombre,
        role: res.role,
        cargo: res.cargo,
      })
      toast.success(`Bienvenido, ${res.nombre}`)
      if (res.role === 'empleado') navigate('/employee')
      else navigate(`/client/${res.id}`)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex">
      {/* Left panel – branding */}
      <div className="hidden lg:flex lg:w-2/5 flex-col justify-between p-10 bg-surface-1 border-r border-border relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-accent/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-accent/8 blur-3xl pointer-events-none" />

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-accent flex items-center justify-center shadow-glow-blue">
            <Building2 size={17} className="text-white" />
          </div>
          <span className="text-base font-bold text-text-primary tracking-tight">Aureabank</span>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            {[
              { icon: ShieldCheck, text: 'Gestión segura de clientes y cuentas' },
              { icon: Fingerprint, text: 'Acceso por número de documento' },
              { icon: Building2,   text: 'Portal empleados y portal cliente' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-text-secondary">
                <div className="w-7 h-7 rounded-lg bg-accent-subtle border border-accent-border flex items-center justify-center flex-shrink-0">
                  <Icon size={13} className="text-accent-glow" />
                </div>
                {text}
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-text-disabled">© 2026 Aureabank · Sistema Bancario Interno</p>
      </div>

      {/* Right panel – form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-7 fade-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-gradient-accent flex items-center justify-center shadow-glow-blue">
              <Building2 size={15} className="text-white" />
            </div>
            <span className="text-base font-bold text-text-primary">Aureabank</span>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">Iniciar sesión</h1>
            <p className="text-sm text-text-muted mt-1">Ingresa tu número de documento para continuar</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="input-group">
              <label className="label">Número de documento</label>
              <input
                className="input text-base"
                placeholder="Ej: 1234567890"
                value={numDocumento}
                onChange={e => setNumDocumento(e.target.value)}
                autoFocus
                required
              />
            </div>

            <button
              type="submit"
              className="btn-primary w-full justify-center h-10"
              disabled={loading || !numDocumento.trim()}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Verificando...
                </>
              ) : (
                <>
                  Ingresar
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <div className="rounded-xl border border-border bg-surface-2 p-4 space-y-2">
            <p className="text-xs font-medium text-text-secondary">Cómo funciona el acceso</p>
            <div className="space-y-1.5 text-xs text-text-muted">
              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-accent-subtle border border-accent-border text-accent-glow flex items-center justify-center text-[9px] font-bold flex-shrink-0 mt-0.5">E</span>
                <span><span className="text-text-secondary">Empleados</span> — ingresan con su número de documento de empleado</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-success/10 border border-success/20 text-success-text flex items-center justify-center text-[9px] font-bold flex-shrink-0 mt-0.5">C</span>
                <span><span className="text-text-secondary">Clientes</span> — ingresan con su número de documento registrado</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
