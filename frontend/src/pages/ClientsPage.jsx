import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Users, Plus, Search, Pencil, Trash2, Eye, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { getAllClients } from '../api/client'
import { deleteClient, updateClient } from '../api/employee'
import ConfirmModal from '../components/ConfirmModal'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'
import { TableSkeleton } from '../components/Skeleton'

function EditClientModal({ client, onClose, onSuccess }) {
  const [form, setForm] = useState({
    tipoDocumento: client.tipo_documento,
    numDocumento:  client.num_documento,
    nombreCliente: client.nombre_cliente,
    apellido:      client.apellido,
    email:         client.email,
    telefono:      client.telefono || '',
    ciudad:        client.ciudad   || '',
  })
  const [loading, setLoading] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateClient(client.id, form)
      toast.success('Cliente actualizado')
      onSuccess(); onClose()
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <Modal title={`Editar cliente #${client.id}`} onClose={onClose}>
      <form onSubmit={handle} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="input-group">
            <label className="label">Tipo documento</label>
            <select className="input" value={form.tipoDocumento} onChange={e => set('tipoDocumento', e.target.value)}>
              {['CC','CE','NIT','PA'].map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label className="label">Número documento *</label>
            <input className="input" required value={form.numDocumento} onChange={e => set('numDocumento', e.target.value)} />
          </div>
          <div className="input-group">
            <label className="label">Nombre(s) *</label>
            <input className="input" required value={form.nombreCliente} onChange={e => set('nombreCliente', e.target.value)} />
          </div>
          <div className="input-group">
            <label className="label">Apellido(s) *</label>
            <input className="input" required value={form.apellido} onChange={e => set('apellido', e.target.value)} />
          </div>
          <div className="input-group">
            <label className="label">Email *</label>
            <input className="input" type="email" required value={form.email} onChange={e => set('email', e.target.value)} />
          </div>
          <div className="input-group">
            <label className="label">Teléfono</label>
            <input className="input" value={form.telefono} onChange={e => set('telefono', e.target.value)} />
          </div>
          <div className="input-group col-span-2">
            <label className="label">Ciudad</label>
            <input className="input" value={form.ciudad} onChange={e => set('ciudad', e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function ClientsPage() {
  const [result, setResult]         = useState({ data: [], total: 0 })
  const [loading, setLoading]       = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch]         = useState('')
  const [page, setPage]             = useState(1)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [deleting, setDeleting]     = useState(false)
  const [editClient, setEditClient] = useState(null)
  const navigate = useNavigate()
  const limit = 20

  const load = useCallback(() => {
    setLoading(true)
    getAllClients({ search: search || undefined, page, limit })
      .then(setResult)
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false))
  }, [search, page])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(1) }, 380)
    return () => clearTimeout(t)
  }, [searchInput])

  const handleDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    try {
      await deleteClient(confirmDelete.id)
      toast.success(`Cliente ${confirmDelete.nombre_cliente} ${confirmDelete.apellido} eliminado`)
      setConfirmDelete(null)
      load()
    } catch (e) { toast.error(e.message) }
    finally { setDeleting(false) }
  }

  const clients    = result.data  || []
  const total      = result.total || 0
  const totalPages = Math.ceil(total / limit)

  return (
    <div className="p-6 max-w-screen-xl fade-up">
      {confirmDelete && (
        <ConfirmModal
          title="Eliminar cliente"
          message={`¿Eliminar a ${confirmDelete.nombre_cliente} ${confirmDelete.apellido}? Se eliminarán todas sus cuentas, tarjetas y préstamos.`}
          onConfirm={handleDelete} onClose={() => setConfirmDelete(null)} loading={deleting}
        />
      )}
      {editClient && (
        <EditClientModal client={editClient} onClose={() => setEditClient(null)} onSuccess={load} />
      )}

      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Clientes</h1>
          <p className="page-sub">{total.toLocaleString()} cliente{total !== 1 ? 's' : ''} registrados</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/employee/new-client')}>
          <Plus size={15} /> Nuevo cliente
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
          <input
            className="input pl-8 pr-8"
            placeholder="Buscar por nombre, documento o email..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
          />
          {searchInput && (
            <button className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary" onClick={() => setSearchInput('')}>
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="table-wrap bg-surface-1">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-th">ID</th>
              <th className="table-th">Cliente</th>
              <th className="table-th">Documento</th>
              <th className="table-th">Email</th>
              <th className="table-th">Ciudad</th>
              <th className="table-th">Teléfono</th>
              <th className="table-th text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <TableSkeleton rows={10} cols={7} />
            ) : clients.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    icon={Users}
                    title="Sin clientes"
                    subtitle={search ? `Sin resultados para "${search}"` : 'Crea el primer cliente'}
                    action={!search && (
                      <button className="btn-primary btn-sm" onClick={() => navigate('/employee/new-client')}>
                        <Plus size={13} /> Nuevo cliente
                      </button>
                    )}
                  />
                </td>
              </tr>
            ) : clients.map(c => (
              <tr key={c.id} className="table-row">
                <td className="table-td">
                  <span className="font-mono text-xs text-text-muted">#{c.id}</span>
                </td>
                <td className="table-td">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-accent-subtle border border-accent-border flex items-center justify-center text-accent-glow text-[11px] font-bold flex-shrink-0">
                      {c.nombre_cliente?.[0]}{c.apellido?.[0]}
                    </div>
                    <span className="font-medium text-text-primary">{c.nombre_cliente} {c.apellido}</span>
                  </div>
                </td>
                <td className="table-td">
                  <span className="font-mono text-xs bg-surface-3 px-2 py-0.5 rounded">
                    {c.tipo_documento}: {c.num_documento}
                  </span>
                </td>
                <td className="table-td text-text-muted">{c.email}</td>
                <td className="table-td text-text-muted">{c.ciudad || '—'}</td>
                <td className="table-td text-text-muted">{c.telefono || '—'}</td>
                <td className="table-td">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      className="btn-ghost btn-sm"
                      onClick={() => navigate(`/client/${c.id}`)}
                      title="Ver perfil"
                    >
                      <Eye size={13} />
                    </button>
                    <button
                      className="btn-ghost btn-sm"
                      onClick={() => setEditClient(c)}
                      title="Editar"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      className="btn-ghost btn-sm text-danger-text/60 hover:text-danger-text hover:bg-danger-dim/30"
                      onClick={() => setConfirmDelete(c)}
                      title="Eliminar"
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-xs text-text-muted">
          <span>Mostrando {(page-1)*limit+1}–{Math.min(page*limit,total)} de {total}</span>
          <div className="flex items-center gap-1">
            <button className="btn-secondary btn-sm" disabled={page===1} onClick={() => setPage(p=>p-1)}>
              <ChevronLeft size={13} />
            </button>
            <span className="px-3 py-1.5 bg-surface-2 rounded-lg border border-border">
              {page} / {totalPages}
            </span>
            <button className="btn-secondary btn-sm" disabled={page===totalPages} onClick={() => setPage(p=>p+1)}>
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
