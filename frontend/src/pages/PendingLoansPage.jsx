import React, { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { Clock, CheckCircle, XCircle, DollarSign, Hash, User } from 'lucide-react'
import { getPendingLoans, reviewLoan, getAllEmployees } from '../api/employee'
import { useAuth } from '../context/AuthContext'
import ConfirmModal from '../components/ConfirmModal'
import EmptyState from '../components/EmptyState'
import { SkeletonCard } from '../components/Skeleton'

const fmt = n => new Intl.NumberFormat('es-CO', { style:'currency', currency:'COP', maximumFractionDigits:0 }).format(n)

export default function PendingLoansPage() {
  const { user } = useAuth()
  const [loans, setLoans]         = useState([])
  const [employees, setEmployees] = useState([])
  const [selectedEmp, setSelectedEmp] = useState('')
  const [loading, setLoading]     = useState(true)
  const [confirm, setConfirm]     = useState(null)
  const [processing, setProcessing] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    Promise.all([getPendingLoans(), getAllEmployees()])
      .then(([l, e]) => {
        setLoans(l); setEmployees(e)
        if (!selectedEmp) {
          const me = e.find(emp => emp.id === user?.id)
          setSelectedEmp(String(me?.id || e[0]?.id || ''))
        }
      })
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false))
  }, [user])
  useEffect(() => { load() }, [load])

  const handleReview = async () => {
    if (!confirm) return
    if (!selectedEmp) { toast.error('Selecciona un empleado revisor'); return }
    setProcessing(true)
    try {
      await reviewLoan(parseInt(selectedEmp), confirm.loan.id, confirm.isApproved)
      toast.success(confirm.isApproved
        ? `✓ Préstamo #${confirm.loan.id} aprobado`
        : `Préstamo #${confirm.loan.id} rechazado`
      )
      setConfirm(null); load()
    } catch(e) { toast.error(e.message) }
    finally { setProcessing(false) }
  }

  return (
    <div className="p-6 max-w-screen-xl fade-up">
      {confirm && (
        <ConfirmModal
          title={confirm.isApproved ? 'Aprobar préstamo' : 'Rechazar préstamo'}
          message={`¿${confirm.isApproved ? 'Aprobar' : 'Rechazar'} el préstamo #${confirm.loan.id} de ${confirm.loan.cliente?.nombre_cliente} ${confirm.loan.cliente?.apellido} por ${fmt(confirm.loan.monto_original)}?`}
          onConfirm={handleReview} onClose={() => setConfirm(null)}
          loading={processing} danger={!confirm.isApproved}
        />
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">Préstamos Pendientes</h1>
          <p className="page-sub">{loans.length} solicitud{loans.length !== 1 ? 'es' : ''} pendiente{loans.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-text-muted whitespace-nowrap">Revisor:</label>
          <select className="input w-48" value={selectedEmp} onChange={e => setSelectedEmp(e.target.value)}>
            {employees.map(e => (
              <option key={e.id} value={e.id}>{e.nombre_empleado} {e.apellido}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <SkeletonCard key={i} />)}</div>
      ) : loans.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CheckCircle}
            title="Sin préstamos pendientes"
            subtitle="Todas las solicitudes han sido procesadas"
          />
        </div>
      ) : (
        <div className="space-y-3">
          {loans.map(loan => (
            <div key={loan.id} className="card-hover">
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div className="w-10 h-10 rounded-xl bg-warning-dim border border-warning/20 flex items-center justify-center flex-shrink-0">
                  <Clock size={16} className="text-warning-text" />
                </div>

                {/* Info grid */}
                <div className="flex-1 grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div>
                    <div className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-0.5">ID</div>
                    <div className="text-sm font-mono text-text-primary">#{loan.id}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-0.5">Cliente</div>
                    <div className="text-sm text-text-primary">
                      {loan.cliente ? `${loan.cliente.nombre_cliente} ${loan.cliente.apellido}` : `#${loan.cliente_id}`}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-0.5">Tipo</div>
                    <div className="text-sm text-text-secondary">{loan.tipo_prestamo}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-0.5">Monto</div>
                    <div className="text-sm font-semibold text-text-primary">{fmt(loan.monto_original)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-0.5">Cuota/mes</div>
                    <div className="text-sm text-text-secondary">{fmt(loan.cuota_mensual)}</div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    className="btn-danger btn-sm"
                    onClick={() => setConfirm({ loan, isApproved: false })}
                  >
                    <XCircle size={13} /> Rechazar
                  </button>
                  <button
                    className="btn-success btn-sm"
                    onClick={() => setConfirm({ loan, isApproved: true })}
                  >
                    <CheckCircle size={13} /> Aprobar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
