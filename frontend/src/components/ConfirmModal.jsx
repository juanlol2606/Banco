import React from 'react'
import { AlertTriangle, Trash2 } from 'lucide-react'
import Modal from './Modal'

export default function ConfirmModal({ title, message, onConfirm, onClose, loading, danger = true }) {
  return (
    <Modal title={title} onClose={onClose} maxWidth="max-w-sm">
      <div className="flex gap-4">
        <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${
          danger ? 'bg-danger-dim border border-danger/20' : 'bg-accent-subtle border border-accent-border'
        }`}>
          {danger ? <Trash2 size={16} className="text-danger-text" /> : <AlertTriangle size={16} className="text-accent-glow" />}
        </div>
        <div>
          <p className="text-sm text-text-primary font-medium mb-1">{title}</p>
          <p className="text-sm text-text-muted">{message}</p>
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-5">
        <button className="btn-secondary btn-sm" onClick={onClose} disabled={loading}>
          Cancelar
        </button>
        <button
          className={danger ? 'btn-danger btn-sm' : 'btn-primary btn-sm'}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? (
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 border-2 border-current/30 border-t-current rounded-full animate-spin" />
              Procesando...
            </span>
          ) : 'Confirmar'}
        </button>
      </div>
    </Modal>
  )
}
