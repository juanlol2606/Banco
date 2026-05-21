import React, { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { List, Filter } from 'lucide-react'
import { getAllLoans } from '../api/employee'
import { TableSkeleton } from '../components/Skeleton'
import EmptyState from '../components/EmptyState'

const fmt = n => new Intl.NumberFormat('es-CO', { style:'currency', currency:'COP', maximumFractionDigits:0 }).format(n)

function StatusBadge({ s }) {
  if (!s) return null
  if (s === 'Activo')    return <span className="badge badge-green">{s}</span>
  if (s === 'Pendiente') return <span className="badge badge-yellow">{s}</span>
  if (s === 'Rechazado') return <span className="badge badge-red">{s}</span>
  return <span className="badge badge-blue">{s}</span>
}

const ESTADOS = ['', 'Pendiente', 'Activo', 'Rechazado', 'Pagado']

export default function AllLoansPage() {
  const [loans, setLoans]   = useState([])
  const [loading, setLoading] = useState(true)
  const [estado, setEstado] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    getAllLoans(estado ? { estado } : {})
      .then(setLoans)
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false))
  }, [estado])
  useEffect(() => { load() }, [load])

  return (
    <div className="p-6 max-w-screen-xl fade-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Todos los Préstamos</h1>
          <p className="page-sub">{loans.length} registro{loans.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-2">
          <Filter size={13} className="text-text-muted" />
          <select className="input w-40" value={estado} onChange={e => setEstado(e.target.value)}>
            {ESTADOS.map(e => <option key={e} value={e}>{e || 'Todos los estados'}</option>)}
          </select>
        </div>
      </div>

      <div className="table-wrap bg-surface-1">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-th">ID</th>
              <th className="table-th">Cliente</th>
              <th className="table-th">Tipo</th>
              <th className="table-th">Monto original</th>
              <th className="table-th">Cuota</th>
              <th className="table-th">Cuotas</th>
              <th className="table-th">Saldo restante</th>
              <th className="table-th">Estado</th>
              <th className="table-th">Aprobado por</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <TableSkeleton rows={8} cols={9} />
            ) : loans.length === 0 ? (
              <tr><td colSpan={9}>
                <EmptyState icon={List} title="Sin préstamos" subtitle={estado ? `Sin resultados en estado "${estado}"` : ''} />
              </td></tr>
            ) : loans.map(p => (
              <tr key={p.id} className="table-row">
                <td className="table-td font-mono text-xs text-text-muted">#{p.id}</td>
                <td className="table-td text-text-primary">
                  {p.cliente ? `${p.cliente.nombre_cliente} ${p.cliente.apellido}` : `#${p.cliente_id}`}
                </td>
                <td className="table-td text-text-secondary">{p.tipo_prestamo}</td>
                <td className="table-td font-semibold text-text-primary">{fmt(p.monto_original)}</td>
                <td className="table-td text-text-secondary">{fmt(p.cuota_mensual)}</td>
                <td className="table-td text-text-muted">{p.num_cuotas}</td>
                <td className="table-td font-semibold text-warning-text">{fmt(p.saldo_pendiente)}</td>
                <td className="table-td"><StatusBadge s={p.estado} /></td>
                <td className="table-td text-text-muted text-xs">
                  {p.empleado ? `${p.empleado.nombre_empleado} ${p.empleado.apellido}` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
