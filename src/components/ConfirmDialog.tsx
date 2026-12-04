interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDialog({ title, message, confirmLabel, onCancel, onConfirm }: ConfirmDialogProps) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl p-5 space-y-4" style={{ background: 'var(--app-surface)', boxShadow: '0 20px 60px rgba(80, 40, 50, 0.18)' }}>
        <div>
          <h2 className="font-semibold" style={{ color: 'var(--app-text)' }}>{title}</h2>
          <p className="text-sm mt-1" style={{ color: '#59595D' }}>{message}</p>
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="px-3 py-2 rounded-xl text-sm" style={{ color: '#454549', background: '#F9E8EC' }}>Cancelar</button>
          <button onClick={onConfirm} className="px-3 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: '#D66D81' }}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
