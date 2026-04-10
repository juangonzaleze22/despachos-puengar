import React, { useState } from 'react';
import Modal from '../ui/Modal';

/**
 * Modal para capturar el motivo de cancelación de un despacho
 */
function CancelReasonModal({ isOpen, onClose, onConfirm }) {
    const [motivo, setMotivo] = useState('');
    const [error, setError] = useState('');

    const handleConfirm = () => {
        if (!motivo.trim()) {
            setError('El motivo de cancelación es requerido');
            return;
        }

        onConfirm(motivo.trim());
        setMotivo('');
        setError('');
    };

    const handleClose = () => {
        setMotivo('');
        setError('');
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title="Motivo de Cancelación"
        >
            <div className="space-y-5 font-body">
                <div className="rounded-2xl border border-red-200 bg-red-50/80 p-4 dark:border-red-900/40 dark:bg-red-950/20">
                    <p className="text-sm leading-relaxed text-red-700 dark:text-red-200">
                        Indica el motivo por el cual este despacho será cancelado. Esta información quedará registrada en el historial.
                    </p>
                </div>

                <div>
                    <label className="app-label">
                        Motivo de Cancelación <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        value={motivo}
                        onChange={(e) => {
                            setMotivo(e.target.value);
                            setError('');
                        }}
                        rows={4}
                        placeholder="Ingrese el motivo de la cancelación..."
                        className={`app-textarea ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-200 dark:focus:ring-red-500/20' : ''}`}
                    />
                    {error && (
                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
                    )}
                </div>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                    <button
                        onClick={handleClose}
                        className="btn-secondary"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleConfirm}
                        className="btn-danger"
                    >
                        Confirmar Cancelación
                    </button>
                </div>
            </div>
        </Modal>
    );
}

export default CancelReasonModal;

