import React, { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { Briefcase, Plus, Pencil, Trash2 } from 'lucide-react'
import { getAllEmployees, createEmployee, updateEmployee, deleteEmployee } from '../api/employee'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import EmptyState from '../components/EmptyState'
import { TableSkeleton } from '../components/Skeleton'

function EmployeeForm({ initial, onClose, onSuccess, title }) {
  const [form, setForm] = useState(initial || {
    numDocumento:'', nombreEmpleado:'', apellido:'',
    cargo:'', emailCorp:'', sucursal:'', fechaIngreso:''
  })
  const [loading, setLoading] = useState(false)
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (initial?.id) { await updateEmployee(initial.id, form); toast.success('Empleado actualizado') }
      else             { await createEmployee(form);             toast.success('Empleado creado') }
      onSuccess(); onClose()
    } catch(e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handle} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="input-group">
            <label className="label">Num. documento *</label>
            <input className="input" required value={form.numDocumento} onChange={e=>set('numDocumento',e.target.value)} />
          </div>
          <div className="input-group">
            <label className="label">Nombre(s) *</label>
            <input className="input" required value={form.nombreEmpleado} onChange={e=>set('nombreEmpleado',e.target.value)} />
          </div>
          <div className="input-group">
            <label className="label">Apellido(s) *</label>
            <input className="input" required value={form.apellido} onChange={e=>set('apellido',e.target.value)} />
          </div>
          <div className="input-group">
            <label className="label">Cargo *</label>
            <input className="input" required value={form.cargo} onChange={e=>set('cargo',e.target.value)} placeholder="Asesor, Gerente..." />
          </div>
          <div className="input-group">
            <label className="label">Email corporativo *</label>
            <input className="input" type="email" required value={form.emailCorp} onChange={e=>set('emailCorp',e.target.value)} />
          </div>
          <div className="input-group">
            <label className="label">Sucursal</label>
            <input className="input" value={form.sucursal} onChange={e=>set('sucursal',e.target.value)} />
          </div>
          <div className="input-group col-span-2">
            <label className="label">Fecha de ingreso *</label>
            <input className="input" type="date" required value={form.fechaIngreso} onChange={e=>set('fechaIngreso',e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Guardando...' : (initial?.id ? 'Guardar cambios' : 'Crear empleado')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading]     = useState(true)
  const [modal, setModal]         = useState(null)
  const [deleting, setDeleting]   = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    getAllEmployees()
      .then(setEmployees)
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false))
  }, [])
  useEffect(() => { load() }, [load])

  const handleDelete = async () => {
    if (!modal?.emp) return
    setDeleting(true)
    try {
      await deleteEmployee(modal.emp.id)
      toast.success(`Empleado ${modal.emp.nombre_empleado} ${modal.emp.apellido} eliminado`)
      setModal(null); load()
    } catch(e) { toast.error(e.message) }
    finally { setDeleting(false) }
  }

  return (
    <div className="p-6 max-w-screen-xl fade-up">
      {modal === 'create' && (
        <EmployeeForm title="Nuevo empleado" onClose={() => setModal(null)} onSuccess={load} />
      )}
      {modal?.type === 'edit' && (
        <EmployeeForm
          title={`Editar empleado #${modal.emp.id}`}
          initial={{
            id: modal.emp.id,
            numDocumento:  modal.emp.num_documento,
            nombreEmpleado:modal.emp.nombre_empleado,
            apellido:      modal.emp.apellido,
            cargo:         modal.emp.cargo,
            emailCorp:     modal.emp.email_corp,
            sucursal:      modal.emp.sucursal || '',
            fechaIngreso:  modal.emp.fecha_ingreso?.split('T')[0] || '',
          }}
          onClose={() => setModal(null)} onSuccess={load}
        />
      )}
      {modal?.type === 'delete' && (
        <ConfirmModal
          title="Eliminar empleado"
          message={`¿Eliminar a ${modal.emp.nombre_empleado} ${modal.emp.apellido}?`}
          onConfirm={handleDelete} onClose={() => setModal(null)} loading={deleting}
        />
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">Empleados</h1>
          <p className="page-sub">{employees.length} empleado{employees.length !== 1 ? 's' : ''} registrados</p>
        </div>
        <button className="btn-primary" onClick={() => setModal('create')}>
          <Plus size={15} /> Nuevo empleado
        </button>
      </div>

      <div className="table-wrap bg-surface-1">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-th">ID</th>
              <th className="table-th">Empleado</th>
              <th className="table-th">Documento</th>
              <th className="table-th">Email corp.</th>
              <th className="table-th">Cargo</th>
              <th className="table-th">Sucursal</th>
              <th className="table-th">Estado</th>
              <th className="table-th text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <TableSkeleton rows={6} cols={8} />
            ) : employees.length === 0 ? (
              <tr><td colSpan={8}>
                <EmptyState icon={Briefcase} title="Sin empleados registrados" />
              </td></tr>
            ) : employees.map(e => (
              <tr key={e.id} className="table-row">
                <td className="table-td font-mono text-xs text-text-muted">#{e.id}</td>
                <td className="table-td">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-surface-3 border border-border flex items-center justify-center text-text-secondary text-[11px] font-bold flex-shrink-0">
                      {e.nombre_empleado?.[0]}{e.apellido?.[0]}
                    </div>
                    <span className="font-medium text-text-primary">{e.nombre_empleado} {e.apellido}</span>
                  </div>
                </td>
                <td className="table-td font-mono text-xs">{e.num_documento}</td>
                <td className="table-td text-text-muted text-xs">{e.email_corp}</td>
                <td className="table-td">
                  <span className="text-xs bg-accent-subtle border border-accent-border text-accent-glow px-2 py-0.5 rounded-full">
                    {e.cargo || '—'}
                  </span>
                </td>
                <td className="table-td text-text-muted">{e.sucursal || '—'}</td>
                <td className="table-td">
                  <span className={`badge ${e.estado === 'Activo' ? 'badge-green' : 'badge-red'}`}>{e.estado || 'Activo'}</span>
                </td>
                <td className="table-td">
                  <div className="flex items-center justify-end gap-1">
                    <button className="btn-ghost btn-sm" onClick={() => setModal({ type:'edit', emp:e })} title="Editar">
                      <Pencil size={13} />
                    </button>
                    <button
                      className="btn-ghost btn-sm text-danger-text/60 hover:text-danger-text hover:bg-danger-dim/30"
                      onClick={() => setModal({ type:'delete', emp:e })} title="Eliminar"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
