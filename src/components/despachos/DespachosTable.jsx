import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { formatTime12h, formatDate } from '../../js/utils/dateUtils';


function DespachosTable({ despachos, currentPage, totalPages, onPageChange, onView, onEdit, onDelete }) {
    const { user } = useAuth();

    const getStatusBadge = (status) => {
        const statusConfig = {
            pending: { label: 'Parcialmente Entregado', color: 'border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-900/40 dark:bg-yellow-900/20 dark:text-yellow-300' },
            in_progress: { label: 'En Progreso', color: 'border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-900/40 dark:bg-brand-900/20 dark:text-brand-300' },
            completed: { label: 'Completado', color: 'border-green-200 bg-green-50 text-green-700 dark:border-green-900/40 dark:bg-green-900/20 dark:text-green-300' },
            cancelled: { label: 'Cancelado', color: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-300' }
        };

        const config = statusConfig[status] || { label: status, color: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300' };

        return (
            <span className={`status-badge ${config.color}`}>
                {config.label}
            </span>
        );
    };

    return (
        <>
            <div className="table-shell">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
                        <thead className="table-header">
                            <tr>
                                <th scope="col" className="px-6 py-4 font-body">ID Factura</th>
                                <th scope="col" className="px-6 py-4 font-body">Cliente</th>
                                <th scope="col" className="px-6 py-4 font-body">Fecha</th>
                                <th scope="col" className="px-6 py-4 font-body">Hora</th>
                                <th scope="col" className="px-6 py-4 font-body">Estado</th>
                                <th scope="col" className="px-6 py-4 font-body">Despachador</th>
                                <th scope="col" className="px-6 py-4 font-body">Motivo Cancelación</th>
                                <th scope="col" className="px-6 py-4 font-body">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {despachos.map((despacho) => (
                                <tr
                                    key={despacho.id}
                                    className="table-row bg-white/90 dark:bg-transparent"
                                >
                                    <td className="px-6 py-4 font-body font-medium text-slate-900 dark:text-white">
                                        {despacho.idFactura || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 font-body">
                                        {despacho.nombre || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 font-body">
                                        {formatDate(despacho.fecha)}
                                    </td>
                                    <td className="px-6 py-4 font-body">
                                        {formatTime12h(despacho.fecha)}
                                    </td>
                                    <td className="px-6 py-4">
                                        {getStatusBadge(despacho.estado)}
                                    </td>
                                    <td className="px-6 py-4 font-body">
                                        {despacho.despachadorUsername || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 font-body">
                                        {despacho.estado === 'cancelled' && despacho.motivoCancelacion ? (
                                            <span className="text-sm text-slate-700 dark:text-slate-300" title={despacho.motivoCancelacion}>
                                                {despacho.motivoCancelacion.length > 50
                                                    ? `${despacho.motivoCancelacion.substring(0, 50)}...`
                                                    : despacho.motivoCancelacion}
                                            </span>
                                        ) : (
                                            <span className="text-sm text-slate-400 dark:text-slate-500">-</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 flex gap-3">
                                        <button
                                            onClick={() => onView(despacho.id)}
                                            className="text-brand-600 transition-colors hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300"
                                            title="Ver Detalles"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        </button>
                                        {(user?.role === 'admin' || user?.role === 'supervisor') && (
                                            <button
                                                onClick={() => onEdit(despacho.id)}
                                                className="text-indigo-600 transition-colors hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                                                title="Editar"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>
                                        )}
                                        {(user?.role === 'admin' || user?.role === 'supervisor') && (
                                            <button
                                                onClick={() => onDelete(despacho.id)}
                                                className="text-red-600 transition-colors hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                                                title="Eliminar"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                    />
                                                </svg>
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="mt-6 flex justify-center">
                    <nav aria-label="Page navigation" className="flex items-center gap-2">
                        <button
                            onClick={() => onPageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`btn-secondary rounded-2xl px-3 py-2 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <span className="sr-only">Anterior</span>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>

                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                            <button
                                key={number}
                                onClick={() => onPageChange(number)}
                                className={`rounded-2xl px-3 py-2 text-sm font-medium transition-colors ${currentPage === number
                                    ? 'bg-brand-500 text-slate-950 shadow-glow'
                                    : 'border border-app-borderLight bg-white text-slate-600 hover:bg-brand-50 hover:text-slate-900 dark:border-app-borderDark dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                                    }`}
                            >
                                {number}
                            </button>
                        ))}

                        <button
                            onClick={() => onPageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`btn-secondary rounded-2xl px-3 py-2 ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <span className="sr-only">Siguiente</span>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </nav>
                </div>
            )}
        </>
    );
}

export default DespachosTable;
