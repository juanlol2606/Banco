import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, CreditCard } from 'lucide-react'
import { getAllClients, getClientSummary } from '../api/client'
import { issueCard, getAllEmployees } from '../api/employee'

const fmt = n => new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n)

export default function IssueCardPage() {
  const navigate = useNavigate()
  const [clients, setClients]       = useState([])
  const [employees, setEmployees]   = useState([])
  const [selectedClient, setSelectedClient] = useState('')
  const [clientData, setClientData] = useState(null)
  const [loading, setLoading]       = useState(false)
  const [loadingClient, setLoadingClient] = useState(false)
  const [form, setForm] = useState({ employeeId:'', cuentaId:'', tipoTarjeta:'Débito', marca:'Visa', cupoCredito:'' })
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  useEffect(() => {
    Promise.all([
      getAllClients({ limit:200 }).then(r => r.data || []),
      getAllEmployees(),
    ]).then(([c,e]) => {
      setClients(c); setEmployees(e)
      if (e.length > 0) set('employeeId', String(e[0].id))
    }).catch(e => toast.error(e.message))
  }, [])

  useEffect(() => {
    if (!selectedClient) { setClientData(null); return }
    setLoadingClient(true)
    getClientSummary(selectedClient)
      .then(d => {
        setClientData(d)
        const first = (d.cuenta||[]).find(c=>c.estado==='Activa')
        if (first) set('cuentaId', String(first.id))
        else set('cuentaId', '')
      })
      .catch(e => toast.error(e.message))
      .finally(() => setLoadingClient(false))
  }, [selectedClient])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.employeeId) { toast.error('Selecciona un empleado'); return }
    if (!form.cuentaId)   { toast.error('Selecciona una cuenta'); return }
    if (form.tipoTarjeta === 'Crédito' && !form.cupoCredito) { toast.error('Ingresa el cupo de crédito'); return }
    setLoading(true)
    try {
      const body = { cuentaId: parseInt(form.cuentaId), tipoTarjeta: form.tipoTarjeta, marca: form.marca }
      if (form.tipoTarjeta === 'Crédito') body.cupoCredito = parseFloat(form.cupoCredito)
      await issueCard(parseInt(form.employeeId), body)
      toast.success(`Tarjeta ${form.tipoTarjeta} ${form.marca} emitida`)
      setTimeout(() => navigate(`/client/${selectedClient}`), 1000)
    } catch(e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const cuentas = clientData?.cuenta || []

  return (
    <div className="p-6 max-w-xl fade-up">
      <button onClick={() => navigate('/client')} className="btn-ghost btn-sm -ml-1 mb-5 text-text-muted">
        <ArrowLeft size={14} /> Volver
      </button>
      <div className="page-header mb-6">
        <div>
          <h1 className="page-title">Emitir tarjeta</h1>
          <p className="page-sub">Asigna una tarjeta a la cuenta de un cliente</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Step 1 */}
        <div className="card">
          <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-4">1. Selección</h2>
          <div className="space-y-3">
            <div className="input-group">
              <label className="label">Empleado que emite *</label>
              <select className="input" value={form.employeeId} onChange={e=>set('employeeId',e.target.value)} required>
                <option value="">Selecciona empleado</option>
                {employees.map(e=>(
                  <option key={e.id} value={e.id}>{e.nombre_empleado} {e.apellido} — {e.cargo}</option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label className="label">Cliente *</label>
              <select className="input" value={selectedClient} onChange={e=>setSelectedClient(e.target.value)} required>
                <option value="">Selecciona cliente</option>
                {clients.map(c=>(
                  <option key={c.id} value={c.id}>#{c.id} — {c.nombre_cliente} {c.apellido}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Step 2 */}
        {selectedClient && (
          <div className="card">
            <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-4">2. Cuenta</h2>
            {loadingClient ? (
              <div className="text-sm text-text-muted">Cargando cuentas...</div>
            ) : cuentas.length === 0 ? (
              <div className="text-sm text-warning-text bg-warning-dim border border-warning/20 rounded-lg px-3 py-2">
                Este cliente no tiene cuentas activas
              </div>
            ) : (
              <div className="input-group">
                <label className="label">Cuenta *</label>
                <select className="input" value={form.cuentaId} onChange={e=>set('cuentaId',e.target.value)} required>
                  <option value="">Selecciona cuenta</option>
                  {cuentas.map(c=>(
                    <option key={c.id} value={c.id} disabled={c.estado!=='Activa'}>
                      #{c.id} — {c.tipo_cuenta} — {fmt(c.saldo)} {c.estado!=='Activa'?`(${c.estado})`:''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Step 3 */}
        <div className="card">
          <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-4">3. Datos de la tarjeta</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="input-group">
              <label className="label">Tipo *</label>
              <select className="input" value={form.tipoTarjeta} onChange={e=>set('tipoTarjeta',e.target.value)}>
                <option value="Débito">Débito</option>
                <option value="Crédito">Crédito</option>
              </select>
            </div>
            <div className="input-group">
              <label className="label">Marca *</label>
              <select className="input" value={form.marca} onChange={e=>set('marca',e.target.value)}>
                <option value="Visa">Visa</option>
                <option value="Mastercard">Mastercard</option>
                <option value="Amex">American Express</option>
              </select>
            </div>
            {form.tipoTarjeta === 'Crédito' && (
              <div className="input-group col-span-2">
                <label className="label">Cupo de crédito (COP) *</label>
                <input className="input" type="number" min="1" required={form.tipoTarjeta==='Crédito'} value={form.cupoCredito} onChange={e=>set('cupoCredito',e.target.value)} placeholder="5000000" />
              </div>
            )}
          </div>
          <div className="mt-3 text-xs text-text-muted bg-surface-2 border border-border rounded-lg px-3 py-2">
            La tarjeta será válida por <span className="text-text-secondary font-medium">5 años</span> desde la fecha de emisión.
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => navigate('/client')}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={loading || !selectedClient || !form.cuentaId}>
            {loading ? (
              <><span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> Emitiendo...</>
            ) : (
              <><CreditCard size={14} /> Emitir tarjeta</>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
