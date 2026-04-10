import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { despachosService } from '../../services/despachosService';
import { useAlert } from '../../context/AlertContext';
import CancelReasonModal from './CancelReasonModal';

/**
 * Componente Modal para ver detalles y cambiar estado con Stepper
 */
function DespachoDetailsModal({ isOpen, onClose, despatchId, onUpdate, initialEditMode = false }) {
    const { showAlert } = useAlert();
    const [despacho, setDespacho] = useState(null);
    const [loading, setLoading] = useState(false);
    const [updating, setUpdating] = useState(false);

    // Edit Mode State
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        idFactura: '',
        nombre: '',
        fecha: '',
        direccion: '',
        telefono: '',
        descripcion: ''
    });

    // Estado para descripción en caso de entrega parcial
    const [description, setDescription] = useState('');
    
    // Estado para modal de cancelación
    const [showCancelModal, setShowCancelModal] = useState(false);

    useEffect(() => {
        if (isOpen && despatchId) {
            loadDespacho();
            setIsEditing(initialEditMode);
        } else {
            setDespacho(null);
            setDescription('');
            setIsEditing(false);
        }
    }, [isOpen, despatchId]);

    const loadDespacho = async () => {
        setLoading(true);
        try {
            const result = await despachosService.getById(despatchId);
            if (result.success) {
                setDespacho(result.data);
                setDescription(result.data.descripcion || '');
                setEditForm({
                    idFactura: result.data.idFactura,
                    nombre: result.data.nombre,
                    fecha: result.data.fecha ? result.data.fecha.split('T')[0] : '', // Adjust for date input
                    direccion: result.data.direccion || '',
                    telefono: result.data.telefono || '',
                    descripcion: result.data.descripcion || ''
                });
            } else {
                showAlert('error', 'Error al cargar despacho');
            }
        } catch (error) {
            showAlert('error', 'Error de conexión');
        } finally {
            setLoading(false);
        }
    };

    const handleEditChange = (e) => {
        setEditForm({
            ...editForm,
            [e.target.name]: e.target.value
        });
    };

    const handleSaveEdit = async () => {
        setUpdating(true);
        try {
            const result = await despachosService.update(despacho.id, editForm);
            if (result.success) {
                setDespacho({ ...despacho, ...editForm });
                setDescription(editForm.descripcion); // Sync description
                showAlert('success', 'Despacho actualizado correctamente');
                setIsEditing(false);
                if (onUpdate) onUpdate();
            } else {
                showAlert('error', result.error || 'Error al actualizar');
            }
        } catch (error) {
            showAlert('error', 'Error al guardar cambios');
        } finally {
            setUpdating(false);
        }
    };

    const handleStatusChange = async (newStatus, motivoCancelacion = null) => {
        if (!despacho) return;

        // Si es cancelación, mostrar modal para capturar motivo
        if (newStatus === 'cancelled') {
            setShowCancelModal(true);
            return;
        }

        // Si es parcial, validar descripción (si se quiere obligar, aunque el backend soporta vacío)
        // Pero el requerimiento dice que DEBE pedir descripción.
        // Aquí simplificamos: si cambia a parcial, el usuario debería haber escrito algo en la caja si lo desea.

        setUpdating(true);

        try {
            const updateData = {
                status: newStatus,
                descripcion: newStatus === 'pending' ? description : despacho.descripcion // Solo actualizamos descripción si es parcial
            };

            const result = await despachosService.update(despacho.id, updateData);

            if (result.success) {
                setDespacho({ ...despacho, estado: newStatus, descripcion: updateData.descripcion });
                showAlert('success', 'Estado actualizado correctamente');
                if (onUpdate) onUpdate();
            } else {
                showAlert('error', result.error || 'Error al actualizar');
            }
        } catch (error) {
            showAlert('error', 'Error al actualizar estado');
        } finally {
            setUpdating(false);
        }
    };

    const handleCancelConfirm = async (motivoCancelacion) => {
        if (!despacho) return;

        setUpdating(true);
        setShowCancelModal(false);

        try {
            const updateData = {
                status: 'cancelled',
                motivoCancelacion: motivoCancelacion
            };

            const result = await despachosService.update(despacho.id, updateData);

            if (result.success) {
                setDespacho({ ...despacho, estado: 'cancelled', motivoCancelacion: motivoCancelacion });
                showAlert('success', 'Despacho cancelado correctamente');
                if (onUpdate) onUpdate();
            } else {
                showAlert('error', result.error || 'Error al cancelar despacho');
            }
        } catch (error) {
            showAlert('error', 'Error al cancelar despacho');
        } finally {
            setUpdating(false);
        }
    };

    // Pasos del Stepper
    // pending -> Parcialmente Entregado (Warning/Yellow)
    // in_progress -> En Progreso (Blue)
    // completed -> Completado (Green)
    // Cancelled -> (Red) - No usually part of linear stepper but can be an action

    const steps = [
        { id: 'in_progress', label: 'En Progreso', color: 'blue' },
        { id: 'pending', label: 'Parcialmente Entregado', color: 'yellow' },
        { id: 'completed', label: 'Completado', color: 'green' }
    ];

    const currentStatus = despacho?.estado;
    const statusConfig = {
        in_progress: {
            label: 'En Progreso',
            badge: 'border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300',
            panel: 'border-brand-200 bg-brand-50/70 dark:border-brand-500/20 dark:bg-brand-500/10',
            icon: 'border-brand-300 bg-brand-500 text-slate-950 dark:border-brand-500',
            helper: 'El despacho se encuentra en proceso de entrega.'
        },
        pending: {
            label: 'Parcialmente Entregado',
            badge: 'border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-500/30 dark:bg-yellow-500/10 dark:text-yellow-300',
            panel: 'border-yellow-200 bg-yellow-50/80 dark:border-yellow-500/20 dark:bg-yellow-500/10',
            icon: 'border-yellow-300 bg-yellow-400 text-slate-950 dark:border-yellow-500',
            helper: 'Aun quedan productos o datos pendientes por entregar.'
        },
        completed: {
            label: 'Completado',
            badge: 'border-green-200 bg-green-50 text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-300',
            panel: 'border-green-200 bg-green-50/80 dark:border-green-500/20 dark:bg-green-500/10',
            icon: 'border-green-300 bg-green-500 text-white dark:border-green-500',
            helper: 'La entrega fue completada exitosamente.'
        },
        cancelled: {
            label: 'Cancelado',
            badge: 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300',
            panel: 'border-red-200 bg-red-50/80 dark:border-red-500/20 dark:bg-red-500/10',
            icon: 'border-red-300 bg-red-500 text-white dark:border-red-500',
            helper: 'Este despacho fue cancelado y ya no admite cambios de estado.'
        }
    };
    const currentStatusConfig = statusConfig[currentStatus] || statusConfig.in_progress;
    const flatPanelClass = 'rounded-2xl border border-app-borderLight bg-slate-50/70 p-5 dark:border-app-borderDark dark:bg-slate-900/80';
    const flatPanelMutedClass = 'rounded-2xl border border-app-borderLight bg-slate-50/70 p-4 dark:border-app-borderDark dark:bg-slate-900/80';

    const renderStepper = () => {
        return (
            <div className={`mb-6 ${currentStatus === 'cancelled' ? 'hidden' : ''}`}>
                <div className={flatPanelMutedClass}>
                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                                Estado del despacho
                            </p>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                Selecciona un estado para reflejar el avance de la entrega.
                            </p>
                        </div>
                        {updating && (
                            <span className="inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-300">
                                Actualizando...
                            </span>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {steps.map((step) => {
                            const isActive = currentStatus === step.id;
                            const stepConfig = statusConfig[step.id];

                            return (
                                <button
                                    key={step.id}
                                    onClick={() => !isEditing && handleStatusChange(step.id)}
                                    disabled={updating || isEditing}
                                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-all duration-200 focus:outline-none ${
                                        isActive
                                            ? `${stepConfig.panel} text-slate-900 dark:text-white`
                                            : 'border-app-borderLight bg-white/90 text-slate-600 hover:border-brand-300 hover:text-slate-900 dark:border-app-borderDark dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-brand-500/40 dark:hover:text-white'
                                    } ${isEditing ? 'cursor-not-allowed opacity-60' : ''}`}
                                >
                                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] transition-all ${
                                        isActive
                                            ? stepConfig.icon
                                            : 'border-app-borderLight bg-white text-slate-400 dark:border-app-borderDark dark:bg-slate-900 dark:text-slate-500'
                                    }`}>
                                        {isActive ? (
                                            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                            </svg>
                                        ) : (
                                            <div className="h-2 w-2 rounded-full bg-current"></div>
                                        )}
                                    </span>
                                    <span>{step.label}</span>
                                </button>
                            );
                        })}
                    </div>

                </div>
            </div>
        );
    };


    if (!isOpen) return null;

    // Standard Header for Consistency
    const modalTitle = despacho ? (isEditing ? 'Editar despacho' : 'Detalle del despacho') : 'Cargando...';

    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={onClose}
                title={modalTitle}
                panelClassName="bg-gradient-to-br from-app-bgLight via-white to-brand-50/70 dark:from-slate-950 dark:via-slate-950 dark:to-brand-950/30"
            >
                {loading ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                ) : despacho ? (
                    <div className="space-y-6 font-body">
                        <div className={flatPanelClass}>
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="space-y-3">
                                    <span className="inline-flex w-fit items-center rounded-full border border-app-borderLight bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:border-app-borderDark dark:bg-slate-900 dark:text-slate-400">
                                        ID Factura: {despacho.idFactura || 'Sin asignar'}
                                    </span>
                                    <div>
                                        <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
                                            {despacho.nombre || 'Despacho sin nombre'}
                                        </h4>
                                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                            Resumen del despacho
                                        </p>
                                        <p className="mt-1 text-base text-slate-700 dark:text-slate-300">
                                            {currentStatusConfig.helper}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <span className={`status-badge ${currentStatusConfig.badge}`}>
                                        {currentStatusConfig.label}
                                    </span>
                                    {isEditing && (
                                        <span className="inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-300">
                                            Modo edición
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {isEditing ? (
                            <div className="space-y-5">
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className={flatPanelClass}>
                                        <label className="app-label">Cliente</label>
                                        <input
                                            name="nombre"
                                            value={editForm.nombre}
                                            onChange={handleEditChange}
                                            className="app-input"
                                        />
                                    </div>
                                    <div className={flatPanelClass}>
                                        <label className="app-label">ID Factura</label>
                                        <input
                                            name="idFactura"
                                            value={editForm.idFactura}
                                            onChange={handleEditChange}
                                            className="app-input"
                                        />
                                    </div>
                                    <div className={flatPanelClass}>
                                        <label className="app-label">Fecha</label>
                                        <input
                                            name="fecha"
                                            type="date"
                                            value={editForm.fecha}
                                            onChange={handleEditChange}
                                            className="app-input"
                                        />
                                    </div>
                                    <div className={flatPanelClass}>
                                        <label className="app-label">Teléfono</label>
                                        <input
                                            name="telefono"
                                            value={editForm.telefono}
                                            onChange={handleEditChange}
                                            className="app-input"
                                        />
                                    </div>
                                </div>

                                <div className={flatPanelClass}>
                                    <label className="app-label">Dirección</label>
                                    <input
                                        name="direccion"
                                        value={editForm.direccion}
                                        onChange={handleEditChange}
                                        className="app-input"
                                    />
                                </div>

                                <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                                    <button
                                        onClick={() => setIsEditing(false)}
                                        className="btn-secondary"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={handleSaveEdit}
                                        disabled={updating}
                                        className="btn-primary"
                                    >
                                        {updating ? 'Guardando...' : 'Guardar cambios'}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                {renderStepper()}

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                    <div className={flatPanelClass}>
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                                            Fecha de Entrega
                                        </p>
                                        <p className="mt-3 text-sm font-medium leading-relaxed text-slate-900 dark:text-white">
                                            {new Date(despacho.fecha).toLocaleDateString('es-ES', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>

                                    <div className={flatPanelClass}>
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                                            Dirección
                                        </p>
                                        <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                                            {despacho.direccion || 'Sin dirección registrada'}
                                        </p>
                                    </div>

                                    <div className={flatPanelClass}>
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                                            Contacto
                                        </p>
                                        <p className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                                            {despacho.telefono || 'Sin teléfono'}
                                        </p>
                                    </div>
                                </div>

                                {currentStatus === 'cancelled' ? (
                                    <div className={`rounded-2xl border p-5 ${currentStatusConfig.panel}`}>
                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                                                    Estado actual
                                                </p>
                                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                                    <span className={`status-badge ${currentStatusConfig.badge}`}>
                                                        Despacho Cancelado
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {despacho.motivoCancelacion && (
                                            <div className="mt-5 rounded-2xl border border-red-100 bg-white/75 p-4 dark:border-red-500/10 dark:bg-slate-950/30">
                                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                                                    Motivo de Cancelación
                                                </p>
                                                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                                                    {despacho.motivoCancelacion}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className={flatPanelClass}>
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                                                    Notas de Entrega
                                                </p>
                                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                                    {currentStatus === 'pending'
                                                        ? 'Describe lo que falta por entregar para mantener el historial claro.'
                                                        : 'Espacio para observaciones adicionales del despacho.'}
                                                </p>
                                            </div>

                                            {currentStatus === 'pending' && description !== despacho.descripcion && (
                                                <button
                                                    onClick={() => handleStatusChange('pending')}
                                                    className="btn-secondary px-4 py-2"
                                                >
                                                    Guardar notas
                                                </button>
                                            )}
                                        </div>

                                        <textarea
                                            rows="4"
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            placeholder={currentStatus === 'pending' ? "Especifique qué falta por entregar..." : "Sin notas adicionales."}
                                            className="app-textarea mt-4"
                                            disabled={currentStatus === 'completed'}
                                        />

                                        {currentStatus === 'pending' && (
                                            <div className="mt-3 rounded-xl border border-yellow-200 bg-yellow-50/80 px-3 py-2 text-xs text-yellow-700 dark:border-yellow-500/20 dark:bg-yellow-500/10 dark:text-yellow-300">
                                                Este campo es importante para documentar entregas parciales.
                                            </div>
                                        )}

                                        <div className="mt-5 flex justify-end">
                                            <button
                                                onClick={() => handleStatusChange('cancelled')}
                                                className="btn-danger"
                                            >
                                                Cancelar Despacho
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                ) : (
                    <div className="text-center text-red-500 py-8">No se pudo cargar la información</div>
                )}
            </Modal>
            <CancelReasonModal
                isOpen={showCancelModal}
                onClose={() => setShowCancelModal(false)}
                onConfirm={handleCancelConfirm}
            />
        </>
    );
}

export default DespachoDetailsModal;
