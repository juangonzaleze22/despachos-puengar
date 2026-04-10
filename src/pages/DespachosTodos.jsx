import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Alert from '../components/ui/Alert';
import Modal from '../components/ui/Modal';
import { despachosService } from '../services/despachosService';
import DespachosTable from '../components/despachos/DespachosTable';
import DespachoDetailsModal from '../components/despachos/DespachoDetailsModal';

function DespachosTodos() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [despachos, setDespachos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);

    // Initialize filter from URL param 'estado' or default to 'all'
    const [filter, setFilter] = useState(searchParams.get('estado') || 'all');

    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Modal state
    const [selectedDespatchId, setSelectedDespatchId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        id: null
    });

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    useEffect(() => {
        loadDespachos();
    }, []);

    // Update filter if URL changes (optional, but good for back button)
    useEffect(() => {
        const stateParam = searchParams.get('estado');
        if (stateParam) {
            setFilter(stateParam);
        }
    }, [searchParams]);

    // Reset pagination when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [filter, searchTerm, startDate, endDate]);

    const loadDespachos = async () => {
        setLoading(true);
        try {
            const result = await despachosService.getAll();
            if (result.success) {
                setDespachos(result.data || []);
            } else {
                setAlert({
                    type: 'error',
                    message: result.error || 'Error al cargar despachos'
                });
            }
        } catch (error) {
            console.error('Error al cargar despachos:', error);
            setAlert({
                type: 'error',
                message: 'Error al cargar despachos'
            });
        } finally {
            setLoading(false);
        }
    };

    const filteredDespachos = despachos.filter(d => {
        // Status filter
        if (filter !== 'all' && d.estado !== filter) return false;

        // Search term filter (Name, Invoice ID, Description)
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            const matchesName = d.nombre?.toLowerCase().includes(term);
            const matchesInvoice = d.idFactura?.toString().toLowerCase().includes(term);
            const matchesDesc = d.descripcion?.toLowerCase().includes(term);

            if (!matchesName && !matchesInvoice && !matchesDesc) return false;
        }

        // Date range filter
        if (startDate || endDate) {
            const dDate = new Date(d.fecha).toISOString().split('T')[0];

            if (startDate && dDate < startDate) return false;
            if (endDate && dDate > endDate) return false;
        }

        return true;
    });

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredDespachos.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredDespachos.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    const handleViewDetails = (id) => {
        setSelectedDespatchId(id);
        setIsModalOpen(true);
    };

    const handleEdit = (id) => {
        navigate(`/despachos/editar/${id}`);
    };

    const handleDeleteRequest = (id) => {
        setDeleteModal({
            isOpen: true,
            id
        });
    };

    const handleDeleteConfirm = async () => {
        if (!deleteModal.id) return;

        try {
            const result = await despachosService.delete(deleteModal.id);

            if (result.success) {
                setDeleteModal({ isOpen: false, id: null });
                setAlert({
                    type: 'success',
                    message: 'Despacho eliminado correctamente'
                });
                loadDespachos();
            } else {
                setAlert({
                    type: 'error',
                    message: result.error || 'Error al eliminar despacho'
                });
            }
        } catch (error) {
            console.error('Error al eliminar despacho:', error);
            setAlert({
                type: 'error',
                message: 'Error al eliminar despacho'
            });
        }
    };

    const handleDeleteCancel = () => {
        setDeleteModal({ isOpen: false, id: null });
    };

    const handleModalUpdate = () => {
        loadDespachos(); // Reload data when modal updates status
    };

    const filterOptions = [
        { value: 'all', label: `Todos (${despachos.length})` },
        { value: 'pending', label: `Parcialmente Entregado (${despachos.filter(d => d.estado === 'pending').length})` },
        { value: 'in_progress', label: `En Progreso (${despachos.filter(d => d.estado === 'in_progress').length})` },
        { value: 'completed', label: `Completados (${despachos.filter(d => d.estado === 'completed').length})` },
        { value: 'cancelled', label: `Cancelados (${despachos.filter(d => d.estado === 'cancelled').length})` }
    ];

    return (
        <Layout title="Inversiones Puengar">
            <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                    <h2 className="page-title">
                        Todos los Despachos
                    </h2>
                    <p className="page-subtitle">
                        Filtra, consulta y gestiona los despachos registrados en la operación.
                    </p>
                </div>
                <Link
                    to="/despachos/nuevo"
                    className="btn-primary"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Nuevo Despacho
                </Link>
            </div>

            <div className="app-panel mb-6 space-y-5 p-6 sm:p-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="col-span-1 md:col-span-2">
                        <label className="app-label">Buscar</label>
                        <input
                            type="text"
                            placeholder="Buscar por Cliente, ID Factura..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="app-input"
                        />
                    </div>
                    <div>
                        <label className="app-label">Desde</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="app-input"
                        />
                    </div>
                    <div>
                        <label className="app-label">Hasta</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="app-input"
                        />
                    </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                    {filterOptions.map((option) => (
                        <button
                            key={option.value}
                            onClick={() => setFilter(option.value)}
                            className={`filter-chip ${filter === option.value ? 'filter-chip-active' : ''}`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            </div>

            {alert && (
                <Alert
                    type={alert.type}
                    message={alert.message}
                    onDismiss={() => setAlert(null)}
                />
            )}

            {loading ? (
                <div className="app-panel py-12 text-center">
                    <div role="status">
                        <svg
                            className="inline w-12 h-12 animate-spin fill-brand-500 text-brand-100 dark:text-slate-700"
                            viewBox="0 0 100 101"
                            fill="none"
                        >
                            <path
                                d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                                fill="currentColor"
                            />
                            <path
                                d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                                fill="currentFill"
                            />
                        </svg>
                        <span className="sr-only">Cargando...</span>
                    </div>
                    <p className="mt-4 font-body text-slate-600 dark:text-slate-400">Cargando despachos...</p>
                </div>
            ) : filteredDespachos.length === 0 ? (
                <div className="app-panel py-12 text-center">
                    <svg className="mx-auto h-12 w-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-slate-900 dark:text-white font-title">
                        No hay despachos {filter !== 'all' || searchTerm || startDate || endDate ? 'con este filtro' : ''}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 font-body">
                        {filter !== 'all' || searchTerm || startDate || endDate ? 'Intenta con otro filtro.' : 'Comienza creando un nuevo despacho.'}
                    </p>
                </div>
            ) : (
                <DespachosTable
                    despachos={currentItems}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={paginate}
                    onView={handleViewDetails}
                    onEdit={handleEdit}
                    onDelete={handleDeleteRequest}
                />
            )}

            <DespachoDetailsModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                despatchId={selectedDespatchId}
                onUpdate={handleModalUpdate}
            />

            <Modal
                isOpen={deleteModal.isOpen}
                onClose={handleDeleteCancel}
                title="Confirmar eliminación"
            >
                <div className="space-y-6">
                    <p className="font-body text-base text-slate-700 dark:text-slate-300">
                        ¿Estás seguro de que deseas eliminar este despacho? Esta acción no se puede deshacer.
                    </p>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={handleDeleteCancel}
                            className="btn-secondary"
                        >
                            Cancelar
                        </button>
                        <button
                            type="button"
                            onClick={handleDeleteConfirm}
                            className="btn-base bg-red-600 text-white shadow-lg shadow-red-500/20 hover:bg-red-700 focus:ring-red-200 dark:focus:ring-red-500/20"
                        >
                            Eliminar despacho
                        </button>
                    </div>
                </div>
            </Modal>
        </Layout>
    );
}

export default DespachosTodos;
