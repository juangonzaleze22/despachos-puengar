import React, { useEffect, useState } from 'react';
import Modal from './Modal';

/**
 * Modal para mostrar errores del servidor
 */
function ServerErrorModal() {
    const [error, setError] = useState(null);

    useEffect(() => {
        // Escuchar errores del servidor
        if (window.electronAPI && window.electronAPI.onServerError) {
            window.electronAPI.onServerError((data) => {
                setError(data);
            });
        }
    }, []);

    if (!error) return null;

    const handleClose = () => {
        setError(null);
    };

    return (
        <Modal
            isOpen={!!error}
            onClose={handleClose}
            title={error.title || 'Error del Servidor'}
        >
            <div className="space-y-4 font-body">
                <div className="rounded-2xl border border-red-200 bg-red-50/90 p-4 dark:border-red-900/40 dark:bg-red-950/30">
                    <p className="whitespace-pre-wrap text-red-800 dark:text-red-200">
                        {error.message}
                    </p>
                </div>
                <div className="flex justify-end">
                    <button
                        onClick={handleClose}
                        className="btn-primary"
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </Modal>
    );
}

export default ServerErrorModal;

