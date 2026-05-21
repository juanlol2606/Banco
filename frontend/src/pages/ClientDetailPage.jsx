import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Wallet, CreditCard, TrendingDown, ArrowUpDown,
  Plus, CheckCircle, XCircle, Lock, Unlock, Slash,
  ChevronRight, Calendar, User, Building2
} from 'lucide-react'
import { getClientSummary, requestLoan, payLoan, makeTransaction, updateCardStatus } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import EmptyState from '../components/EmptyState'
import { SkeletonCard } from '../components/Skeleton'

const fmt = n => new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n)
const fmtDate = d => d ? new Date(d).toLocaleDateString('es-CO',{day:'2-digit',month:'short',year:'numeric'}) : '—'

function StatusBadge({ s }) {
  if (!s) return null
  if (s==='Activa'||s==='Activo')  return <span className="badge badge-green">{s}</span>
  if (s==='Pendiente')             return <span className="badge badge-yellow">{s}</span>
  if (s==='Bloqueada'||s==='Rechazado') return <span className="badge badge-red">{s}</span>
  return <span className="badge badge-blue">{s}</span>
}

// ── Loan Modal ──────────────────────────────────────────────────────────────
function LoanModal({ clientId, onClose, onSuccess }) {
  const [form, setForm] = useState({ tipoPrestamo:'Personal', montoOriginal:'', tasaInteres:'', numCuotas:'', cuotaMensual:'' })
  const [loading, setLoading] = useState(false)
  const set = (k,v) => setForm(f=>({...f,[k]:v}))
  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await requestLoan(clientId, {
        tipoPrestamo:form.tipoPrestamo, montoOriginal:parseFloat(form.montoOriginal),
        tasaInteres:parseFloat(form.tasaInteres), numCuotas:parseInt(form.numCuotas), cuotaMensual:parseFloat(form.cuotaMensual),
      })
      toast.success('Solicitud enviada — pendiente de aprobación')
      onSuccess(); onClose()
    } catch(e) { toast.error(e.message) }
    finally { setLoading(false) }
  }
  return (
    <Modal title="Solicitar préstamo" onClose={onClose}>
      <form onSubmit={handle} className="space-y-4">
        <div className="input-group">
          <label className="label">Tipo de préstamo</label>
          <select className="input" value={form.tipoPrestamo} onChange={e=>set('tipoPrestamo',e.target.value)}>
            {['Personal','Hipotecario','Libre Inversión','Vehicular'].map(v=><option key={v}>{v}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="input-group">
            <label className="label">Monto (COP) *</label>
            <input className="input" type="number" min="1" required value={form.montoOriginal} onChange={e=>set('montoOriginal',e.target.value)} placeholder="5000000" />
          </div>
          <div className="input-group">
            <label className="label">Tasa interés mensual *</label>
            <input className="input" type="number" step="0.0001" min="0" required value={form.tasaInteres} onChange={e=>set('tasaInteres',e.target.value)} placeholder="0.015" />
          </div>
          <div className="input-group">
            <label className="label">N° cuotas *</label>
            <input className="input" type="number" min="1" required value={form.numCuotas} onChange={e=>set('numCuotas',e.target.value)} placeholder="24" />
          </div>
          <div className="input-group">
            <label className="label">Cuota mensual (COP) *</label>
            <input className="input" type="number" min="1" required value={form.cuotaMensual} onChange={e=>set('cuotaMensual',e.target.value)} placeholder="250000" />
          </div>
        </div>
        <div className="text-xs text-warning-text bg-warning-dim border border-warning/20 rounded-lg px-3 py-2">
          El préstamo quedará en estado Pendiente hasta que un empleado lo apruebe.
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={loading}>{loading?'Enviando...':'Solicitar'}</button>
        </div>
      </form>
    </Modal>
  )
}

// ── Pay Loan Modal ──────────────────────────────────────────────────────────
function PayLoanModal({ clientId, loan, accounts, onClose, onSuccess }) {
  const [accountId, setAccountId] = useState(String(accounts[0]?.id||''))
  const [amount, setAmount]       = useState('')
  const [loading, setLoading]     = useState(false)
  const cuota = Number(loan.cuota_mensual)
  const toPay = amount ? parseFloat(amount) : cuota
  const selected = accounts.find(a=>String(a.id)===accountId)

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const body = { accountId: parseInt(accountId) }
      if (amount) body.amount = parseFloat(amount)
      await payLoan(clientId, loan.id, body)
      toast.success(`Cuota pagada — ${fmt(toPay)}`)
      onSuccess(); onClose()
    } catch(e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <Modal title={`Pagar cuota — Préstamo #${loan.id}`} onClose={onClose}>
      <form onSubmit={handle} className="space-y-3">
        <div className="input-group">
          <label className="label">Cuenta de débito *</label>
          <select className="input" value={accountId} onChange={e=>setAccountId(e.target.value)} required>
            {accounts.map(a=><option key={a.id} value={a.id}>#{a.id} — {a.tipo_cuenta} — {fmt(a.saldo)}</option>)}
          </select>
        </div>
        {selected && (
          <div className="text-xs bg-surface-2 border border-border rounded-lg px-3 py-2">
            Saldo disponible: <span className="text-success-text font-semibold">{fmt(selected.saldo)}</span>
          </div>
        )}
        <div className="input-group">
          <label className="label">Monto (deja vacío para pagar cuota mensual: {fmt(cuota)})</label>
          <input className="input" type="number" min="1" value={amount} onChange={e=>setAmount(e.target.value)} placeholder={String(cuota)} />
        </div>
        <div className="text-xs bg-surface-2 border border-border rounded-lg px-3 py-2">
          Saldo restante del préstamo: <span className="text-warning-text font-semibold">{fmt(loan.saldo_pendiente)}</span>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Procesando...' : `Pagar ${fmt(toPay)}`}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ── Transaction Modal ───────────────────────────────────────────────────────
function TransactionModal({ clientId, accounts, onClose, onSuccess }) {
  const [form, setForm] = useState({ tipo:'Deposito', monto:'', descripcion:'', cuentaOrigenId:'', cuentaDestinoId:'' })
  const [loading, setLoading] = useState(false)
  const set = (k,v) => setForm(f=>({...f,[k]:v}))
  const needsOrigen  = ['Retiro','Transferencia','Pago_Servicio'].includes(form.tipo)
  const needsDestino = ['Deposito','Transferencia'].includes(form.tipo)

  const handle = async (e) => {
    e.preventDefault()
    if (!form.monto||parseFloat(form.monto)<=0) { toast.error('El monto debe ser mayor a 0'); return }
    setLoading(true)
    try {
      const body = { tipo:form.tipo, monto:parseFloat(form.monto), descripcion:form.descripcion||undefined }
      if (needsOrigen  && form.cuentaOrigenId)  body.cuentaOrigenId  = parseInt(form.cuentaOrigenId)
      if (needsDestino && form.cuentaDestinoId) body.cuentaDestinoId = parseInt(form.cuentaDestinoId)
      await makeTransaction(clientId, body)
      toast.success('Transacción realizada')
      onSuccess(); onClose()
    } catch(e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <Modal title="Nueva transacción" onClose={onClose}>
      <form onSubmit={handle} className="space-y-3">
        <div className="input-group">
          <label className="label">Tipo</label>
          <select className="input" value={form.tipo} onChange={e=>set('tipo',e.target.value)}>
            <option value="Deposito">Depósito</option>
            <option value="Retiro">Retiro</option>
            <option value="Transferencia">Transferencia</option>
            <option value="Pago_Servicio">Pago de Servicio</option>
          </select>
        </div>
        <div className="input-group">
          <label className="label">Monto (COP) *</label>
          <input className="input" type="number" min="1" required value={form.monto} onChange={e=>set('monto',e.target.value)} placeholder="100000" />
        </div>
        {needsOrigen && (
          <div className="input-group">
            <label className="label">Cuenta origen *</label>
            <select className="input" value={form.cuentaOrigenId} onChange={e=>set('cuentaOrigenId',e.target.value)} required>
              <option value="">Selecciona cuenta</option>
              {accounts.map(a=><option key={a.id} value={a.id}>#{a.id} — {a.tipo_cuenta} — {fmt(a.saldo)}</option>)}
            </select>
          </div>
        )}
        {needsDestino && (
          <div className="input-group">
            <label className="label">Cuenta destino (ID) *</label>
            <input className="input" type="number" placeholder="ID de la cuenta destino" value={form.cuentaDestinoId} onChange={e=>set('cuentaDestinoId',e.target.value)} required />
          </div>
        )}
        <div className="input-group">
          <label className="label">Descripción (opcional)</label>
          <input className="input" value={form.descripcion} onChange={e=>set('descripcion',e.target.value)} placeholder="Descripción" />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={loading}>{loading?'Procesando...':'Realizar'}</button>
        </div>
      </form>
    </Modal>
  )
}

// ── Card Status Modal ───────────────────────────────────────────────────────
function CardStatusModal({ clientId, card, onClose, onSuccess }) {
  const [estado, setEstado] = useState('Bloqueada')
  const [loading, setLoading] = useState(false)
  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateCardStatus(clientId, card.id, { estado })
      toast.success(`Tarjeta ···· ${card.num_tarjeta?.slice(-4)} → ${estado}`)
      onSuccess(); onClose()
    } catch(e) { toast.error(e.message) }
    finally { setLoading(false) }
  }
  return (
    <Modal title={`Estado tarjeta ···· ${card.num_tarjeta?.slice(-4)}`} onClose={onClose} maxWidth="max-w-sm">
      <form onSubmit={handle} className="space-y-3">
        <div className="bg-surface-2 rounded-lg border border-border px-3 py-3 text-xs space-y-1.5">
          <div className="flex justify-between"><span className="text-text-muted">Tipo</span><span className="text-text-primary">{card.tipo_tarjeta} {card.marca}</span></div>
          <div className="flex justify-between"><span className="text-text-muted">Estado actual</span><StatusBadge s={card.estado} /></div>
        </div>
        <div className="input-group">
          <label className="label">Nuevo estado</label>
          <select className="input" value={estado} onChange={e=>setEstado(e.target.value)}>
            <option value="Activa">Activa (desbloquear)</option>
            <option value="Bloqueada">Bloqueada</option>
            <option value="Cancelada">Cancelada</option>
          </select>
        </div>
        {estado==='Cancelada' && (
          <div className="text-xs text-danger-text bg-danger-dim border border-danger/20 rounded-lg px-3 py-2">
            ⚠ La cancelación es irreversible.
          </div>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className={estado==='Cancelada'?'btn-danger':'btn-primary'} disabled={loading}>
            {loading?'Guardando...':'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ── Main ────────────────────────────────────────────────────────────────────
const TABS = [
  { id:'cuentas',       label:'Cuentas',       icon:Wallet },
  { id:'tarjetas',      label:'Tarjetas',       icon:CreditCard },
  { id:'prestamos',     label:'Préstamos',      icon:TrendingDown },
  { id:'transacciones', label:'Transacciones',  icon:ArrowUpDown },
]

export default function ClientDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isEmployee } = useAuth()
  const [data, setData]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [tab, setTab]     = useState('cuentas')

  useEffect(() => {
    if (user?.role==='cliente' && user?.id!==parseInt(id))
      navigate(`/client/${user.id}`, { replace:true })
  }, [user, id, navigate])

  const load = useCallback(() => {
    setLoading(true)
    getClientSummary(id)
      .then(setData)
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false))
  }, [id])
  useEffect(() => { load() }, [load])

  if (loading) return <div className="p-6 space-y-4">{[1,2,3].map(i=><SkeletonCard key={i}/>)}</div>
  if (!data)   return <div className="p-10"><EmptyState emoji="❌" title="Cliente no encontrado" /></div>

  const cuentas        = data.cuenta||[]
  const tarjetas       = cuentas.flatMap(c=>c.tarjeta||[])
  const prestamos      = data.prestamo||[]
  const transacciones  = cuentas.flatMap(c=>[
    ...(c.transaccion_transaccion_cuenta_origen_idTocuenta||[]),
    ...(c.transaccion_transaccion_cuenta_destino_idTocuenta||[]),
  ]).sort((a,b)=>new Date(b.fecha_transaccion)-new Date(a.fecha_transaccion))

  const saldoTotal     = cuentas.reduce((s,c)=>s+Number(c.saldo||0),0)
  const prestActivosCnt = prestamos.filter(p=>p.estado==='Activo').length
  const prestPendCnt   = prestamos.filter(p=>p.estado==='Pendiente').length
  const cuentasActivas = cuentas.filter(c=>c.estado==='Activa')

  const counts = { cuentas:cuentas.length, tarjetas:tarjetas.length, prestamos:prestamos.length, transacciones:transacciones.length }

  return (
    <div className="p-6 max-w-screen-xl fade-up">
      {/* Modals */}
      {modal?.type==='loan'        && <LoanModal        clientId={id} onClose={()=>setModal(null)} onSuccess={load} />}
      {modal?.type==='payloan'     && <PayLoanModal     clientId={id} loan={modal.payload} accounts={cuentasActivas} onClose={()=>setModal(null)} onSuccess={load} />}
      {modal?.type==='transaction' && <TransactionModal clientId={id} accounts={cuentasActivas} onClose={()=>setModal(null)} onSuccess={load} />}
      {modal?.type==='cardstatus'  && <CardStatusModal  clientId={id} card={modal.payload} onClose={()=>setModal(null)} onSuccess={load} />}

      {/* Back + actions */}
      <div className="flex items-center justify-between mb-5">
        {isEmployee && (
          <button onClick={()=>navigate('/client')} className="btn-ghost btn-sm -ml-1 text-text-muted">
            <ArrowLeft size={14}/> Volver
          </button>
        )}
        <div className="flex gap-2 ml-auto">
          <button className="btn-secondary" onClick={()=>setModal({type:'transaction'})}>
            <ArrowUpDown size={14}/> Transacción
          </button>
          <button className="btn-primary" onClick={()=>setModal({type:'loan'})}>
            <Plus size={14}/> Solicitar préstamo
          </button>
        </div>
      </div>

      {/* Profile card */}
      <div className="card mb-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-accent flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-glow-blue">
            {data.nombre_cliente?.[0]}{data.apellido?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-text-primary">{data.nombre_cliente} {data.apellido}</h1>
            <div className="flex flex-wrap gap-3 mt-1 text-xs text-text-muted">
              <span className="flex items-center gap-1"><User size={11}/>{data.tipo_documento}: {data.num_documento}</span>
              <span>{data.email}</span>
              {data.ciudad && <span className="flex items-center gap-1"><Building2 size={11}/>{data.ciudad}</span>}
              {data.telefono && <span>{data.telefono}</span>}
              {data.fecha_registro && <span className="flex items-center gap-1"><Calendar size={11}/>Cliente desde {fmtDate(data.fecha_registro)}</span>}
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 pt-4 border-t border-border">
          <div className="stat-card">
            <div className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">Saldo total</div>
            <div className="text-xl font-bold text-success-text">{fmt(saldoTotal)}</div>
          </div>
          <div className="stat-card">
            <div className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">Cuentas</div>
            <div className="text-xl font-bold text-text-primary">{cuentas.length}</div>
          </div>
          <div className="stat-card">
            <div className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">Tarjetas</div>
            <div className="text-xl font-bold text-text-primary">{tarjetas.length}</div>
          </div>
          <div className="stat-card">
            <div className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">Préstamos activos</div>
            <div className="text-xl font-bold text-text-primary">
              {prestActivosCnt}
              {prestPendCnt>0 && <span className="ml-2 text-sm font-normal text-warning-text">+{prestPendCnt} pendiente{prestPendCnt>1?'s':''}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 border-b border-border">
        {TABS.map(t=>{
          const Icon = t.icon
          return (
            <button
              key={t.id}
              onClick={()=>setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                tab===t.id
                  ? 'border-accent text-accent-glow'
                  : 'border-transparent text-text-muted hover:text-text-primary'
              }`}
            >
              <Icon size={13}/>
              {t.label}
              <span className={`ml-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                tab===t.id ? 'bg-accent/20 text-accent-glow' : 'bg-surface-3 text-text-muted'
              }`}>
                {counts[t.id]}
              </span>
            </button>
          )
        })}
      </div>

      {/* ── Cuentas ── */}
      {tab==='cuentas' && (
        <div className="table-wrap bg-surface-1">
          {cuentas.length===0 ? <EmptyState icon={Wallet} title="Sin cuentas registradas" /> : (
            <table className="w-full">
              <thead><tr>
                <th className="table-th">ID</th><th className="table-th">Tipo</th>
                <th className="table-th">Número</th><th className="table-th">Saldo</th>
                <th className="table-th">Tasa</th><th className="table-th">Apertura</th>
                <th className="table-th">Estado</th>
              </tr></thead>
              <tbody>
                {cuentas.map(c=>(
                  <tr key={c.id} className="table-row">
                    <td className="table-td font-mono text-xs text-text-muted">#{c.id}</td>
                    <td className="table-td font-medium text-text-primary">{c.tipo_cuenta}</td>
                    <td className="table-td font-mono text-xs">{c.num_cuenta}</td>
                    <td className="table-td font-semibold text-success-text">{fmt(c.saldo)}</td>
                    <td className="table-td text-text-muted">{c.tasa_interes!=null ? `${(Number(c.tasa_interes)*100).toFixed(2)}%` : '—'}</td>
                    <td className="table-td text-xs text-text-muted">{fmtDate(c.fecha_apertura)}</td>
                    <td className="table-td"><StatusBadge s={c.estado}/></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── Tarjetas ── */}
      {tab==='tarjetas' && (
        <div className="table-wrap bg-surface-1">
          {tarjetas.length===0 ? (
            <EmptyState icon={CreditCard} title="Sin tarjetas" subtitle="Ve a Emitir Tarjeta para crear una" />
          ) : (
            <table className="w-full">
              <thead><tr>
                <th className="table-th">ID</th><th className="table-th">Número</th>
                <th className="table-th">Tipo</th><th className="table-th">Marca</th>
                <th className="table-th">Cupo</th><th className="table-th">Disponible</th>
                <th className="table-th">Vencimiento</th><th className="table-th">Estado</th>
                <th className="table-th text-right">Acción</th>
              </tr></thead>
              <tbody>
                {tarjetas.map(t=>(
                  <tr key={t.id} className="table-row">
                    <td className="table-td font-mono text-xs text-text-muted">#{t.id}</td>
                    <td className="table-td font-mono text-xs">•••• {t.num_tarjeta?.slice(-4)}</td>
                    <td className="table-td">{t.tipo_tarjeta}</td>
                    <td className="table-td">{t.marca}</td>
                    <td className="table-td">{t.cupo_credito!=null ? fmt(t.cupo_credito) : '—'}</td>
                    <td className="table-td">{t.cupo_disponible!=null ? fmt(t.cupo_disponible) : '—'}</td>
                    <td className="table-td text-xs text-text-muted">{fmtDate(t.fecha_vencimiento)}</td>
                    <td className="table-td"><StatusBadge s={t.estado}/></td>
                    <td className="table-td text-right">
                      <button
                        className="btn-secondary btn-sm"
                        disabled={t.estado==='Cancelada'}
                        onClick={()=>setModal({type:'cardstatus',payload:t})}
                      >
                        {t.estado==='Activa' ? <><Lock size={11}/>Bloquear</> :
                         t.estado==='Bloqueada' ? <><Unlock size={11}/>Activar</> :
                         <><Slash size={11}/>Cancelada</>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── Préstamos ── */}
      {tab==='prestamos' && (
        <div className="space-y-3">
          {prestamos.length===0 ? (
            <div className="card">
              <EmptyState icon={TrendingDown} title="Sin préstamos" action={
                <button className="btn-primary btn-sm" onClick={()=>setModal({type:'loan'})}>
                  <Plus size={13}/> Solicitar préstamo
                </button>
              }/>
            </div>
          ) : prestamos.map(p=>{
            const pct = p.monto_original>0
              ? Math.round((1-Number(p.saldo_pendiente)/Number(p.monto_original))*100)
              : 0
            return (
              <div key={p.id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      p.estado==='Activo'    ? 'bg-success/10 border border-success/20' :
                      p.estado==='Pendiente' ? 'bg-warning-dim border border-warning/20' :
                      p.estado==='Pagado'    ? 'bg-info-dim border border-info/20' :
                                              'bg-danger-dim border border-danger/20'
                    }`}>
                      {p.estado==='Activo' ? <CheckCircle size={15} className="text-success-text"/> :
                       p.estado==='Pendiente' ? <TrendingDown size={15} className="text-warning-text"/> :
                       p.estado==='Pagado' ? <CheckCircle size={15} className="text-info-text"/> :
                       <XCircle size={15} className="text-danger-text"/>}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-text-primary">
                        Préstamo #{p.id} — {p.tipo_prestamo}
                      </div>
                      <div className="text-xs text-text-muted mt-0.5">
                        {p.num_cuotas} cuotas · {fmt(p.cuota_mensual)}/mes
                        {p.empleado && ` · Aprobado por ${p.empleado.nombre_empleado} ${p.empleado.apellido}`}
                      </div>
                    </div>
                  </div>
                  <StatusBadge s={p.estado}/>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4 pt-3 border-t border-border">
                  <div>
                    <div className="text-[10px] text-text-muted uppercase tracking-wider mb-0.5">Monto original</div>
                    <div className="text-sm font-semibold text-text-primary">{fmt(p.monto_original)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-text-muted uppercase tracking-wider mb-0.5">Saldo pendiente</div>
                    <div className="text-sm font-semibold text-warning-text">{fmt(p.saldo_pendiente)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-text-muted uppercase tracking-wider mb-0.5">Cuotas pagadas</div>
                    <div className="text-sm font-semibold text-text-primary">{p.pago_prestamo?.length||0} / {p.num_cuotas}</div>
                  </div>
                </div>

                {p.estado!=='Pendiente' && p.monto_original>0 && (
                  <div className="mt-3">
                    <div className="flex justify-between text-[10px] text-text-muted mb-1">
                      <span>Progreso de pago</span><span>{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-surface-3 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-accent rounded-full transition-all duration-500" style={{width:`${pct}%`}}/>
                    </div>
                  </div>
                )}

                {p.estado==='Activo' && cuentasActivas.length>0 && (
                  <div className="mt-3 flex justify-end">
                    <button className="btn-secondary btn-sm" onClick={()=>setModal({type:'payloan',payload:p})}>
                      Pagar cuota <ChevronRight size={12}/>
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* ── Transacciones ── */}
      {tab==='transacciones' && (
        <div className="table-wrap bg-surface-1">
          {transacciones.length===0 ? <EmptyState icon={ArrowUpDown} title="Sin transacciones"/> : (
            <table className="w-full">
              <thead><tr>
                <th className="table-th">ID</th><th className="table-th">Tipo</th>
                <th className="table-th">Monto</th><th className="table-th">Descripción</th>
                <th className="table-th">Origen</th><th className="table-th">Destino</th>
                <th className="table-th">Fecha</th><th className="table-th">Estado</th>
              </tr></thead>
              <tbody>
                {transacciones.map(t=>(
                  <tr key={t.id} className="table-row">
                    <td className="table-td font-mono text-xs text-text-muted">#{t.id}</td>
                    <td className="table-td">
                      <span className={`badge ${
                        t.tipo==='Deposito'      ? 'badge-green' :
                        t.tipo==='Retiro'        ? 'badge-red'   :
                        t.tipo==='Pago_Prestamo' ? 'badge-yellow':
                                                   'badge-blue'
                      }`}>{t.tipo?.replace('_',' ')}</span>
                    </td>
                    <td className={`table-td font-semibold ${t.tipo==='Deposito'?'text-success-text':'text-text-primary'}`}>
                      {t.tipo==='Deposito'?'+':'-'}{fmt(t.monto)}
                    </td>
                    <td className="table-td text-text-muted text-xs max-w-[140px] truncate">{t.descripcion||'—'}</td>
                    <td className="table-td font-mono text-xs text-text-muted">{t.cuenta_origen_id?`#${t.cuenta_origen_id}`:'—'}</td>
                    <td className="table-td font-mono text-xs text-text-muted">{t.cuenta_destino_id?`#${t.cuenta_destino_id}`:'—'}</td>
                    <td className="table-td text-xs text-text-muted">{t.fecha_transaccion?new Date(t.fecha_transaccion).toLocaleString('es-CO',{dateStyle:'short',timeStyle:'short'}):'—'}</td>
                    <td className="table-td"><StatusBadge s={t.estado}/></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
