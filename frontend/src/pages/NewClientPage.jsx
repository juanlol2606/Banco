import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, UserPlus } from 'lucide-react'
import { createClient } from '../api/employee'

export default function NewClientPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    tipoDocumento:'CC', numDocumento:'', nombreCliente:'',
    apellido:'', email:'', telefono:'', ciudad:'',
    fechaNacimiento:'', tipoCuenta:'Ahorro', tasaInteres:'',
  })
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const body = {
        tipoDocumento:form.tipoDocumento, numDocumento:form.numDocumento,
        nombreCliente:form.nombreCliente, apellido:form.apellido,
        email:form.email, tipoCuenta:form.tipoCuenta,
      }
      if (form.telefono)       body.telefono       = form.telefono
      if (form.ciudad)         body.ciudad         = form.ciudad
      if (form.fechaNacimiento) body.fechaNacimiento = form.fechaNacimiento
      if (form.tasaInteres)    body.tasaInteres    = parseFloat(form.tasaInteres)

      const res = await createClient(body)
      toast.success(`Cliente ${res.nombre_cliente} ${res.apellido} creado`)
      setTimeout(() => navigate('/client'), 1000)
    } catch(e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="p-6 max-w-2xl fade-up">
      <button
        onClick={() => navigate('/client')}
        className="btn-ghost btn-sm -ml-1 mb-5 text-text-muted"
      >
        <ArrowLeft size={14} /> Volver a clientes
      </button>

      <div className="page-header mb-6">
        <div>
          <h1 className="page-title">Nuevo cliente</h1>
          <p className="page-sub">Se creará el cliente con su primera cuenta bancaria</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Personal */}
        <div className="card">
          <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-4">
            Información personal
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="input-group">
              <label className="label">Tipo documento *</label>
              <select className="input" value={form.tipoDocumento} onChange={e=>set('tipoDocumento',e.target.value)}>
                <option value="CC">CC — Cédula de Ciudadanía</option>
                <option value="CE">CE — Cédula de Extranjería</option>
                <option value="NIT">NIT</option>
                <option value="PA">PA — Pasaporte</option>
              </select>
            </div>
            <div className="input-group">
              <label className="label">Número documento *</label>
              <input className="input" required value={form.numDocumento} onChange={e=>set('numDocumento',e.target.value)} placeholder="1234567890" />
            </div>
            <div className="input-group">
              <label className="label">Nombre(s) *</label>
              <input className="input" required value={form.nombreCliente} onChange={e=>set('nombreCliente',e.target.value)} placeholder="Juan Carlos" />
            </div>
            <div className="input-group">
              <label className="label">Apellido(s) *</label>
              <input className="input" required value={form.apellido} onChange={e=>set('apellido',e.target.value)} placeholder="García López" />
            </div>
            <div className="input-group">
              <label className="label">Email *</label>
              <input className="input" type="email" required value={form.email} onChange={e=>set('email',e.target.value)} placeholder="juan@ejemplo.com" />
            </div>
            <div className="input-group">
              <label className="label">Teléfono</label>
              <input className="input" value={form.telefono} onChange={e=>set('telefono',e.target.value)} placeholder="3001234567" />
            </div>
            <div className="input-group">
              <label className="label">Ciudad</label>
              <input className="input" value={form.ciudad} onChange={e=>set('ciudad',e.target.value)} placeholder="Bogotá" />
            </div>
            <div className="input-group">
              <label className="label">Fecha nacimiento</label>
              <input className="input" type="date" value={form.fechaNacimiento} onChange={e=>set('fechaNacimiento',e.target.value)} />
            </div>
          </div>
        </div>

        {/* Account */}
        <div className="card">
          <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-4">
            Cuenta bancaria inicial
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="input-group">
              <label className="label">Tipo de cuenta *</label>
              <select className="input" value={form.tipoCuenta} onChange={e=>set('tipoCuenta',e.target.value)}>
                <option value="Ahorro">Ahorro</option>
                <option value="Corriente">Corriente</option>
                <option value="Inversion">Inversión</option>
              </select>
            </div>
            <div className="input-group">
              <label className="label">Tasa de interés (ej. 0.03 = 3%)</label>
              <input className="input" type="number" step="0.001" min="0" value={form.tasaInteres} onChange={e=>set('tasaInteres',e.target.value)} placeholder="0.030" />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => navigate('/client')}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (
              <><span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> Creando...</>
            ) : (
              <><UserPlus size={15} /> Crear cliente</>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
