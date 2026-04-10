import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../ui/ThemeToggle';

/**
 * Componente de barra de navegación
 * @param {Object} props
 * @param {string} props.title - Título a mostrar en la navbar
 */
function Navbar({ title = 'Inversiones Puengar' }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const handleGoHome = async () => {
        navigate('/');
    };

    return (
        <nav className="border-b border-app-borderLight bg-white/85 backdrop-blur-xl dark:border-app-borderDark dark:bg-slate-950/70">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex min-h-[72px] items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate(-1)}
                            className="btn-ghost h-11 w-11 rounded-2xl px-0 py-0"
                            aria-label="Volver atrás"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </button>

                        <img
                            src="./images/logo.png"
                            alt="Inversiones Puengar Logo"
                            className="h-10 w-auto cursor-pointer object-contain"
                            onClick={handleGoHome}
                            onError={(e) => {
                                console.error('Error cargando imagen:', e.target.src);
                                e.target.src = '/images/logo.png';
                            }}
                        />

                        
                    </div>

                    <div className="flex items-center gap-3 sm:gap-4">
                        <ThemeToggle />
                        {user && (
                            <>
                                <div className="hidden text-right sm:block">
                                    <p className="font-body text-sm font-medium text-slate-800 dark:text-slate-100">
                                        {user.username}
                                    </p>
                                    <p className="font-body text-xs uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                                        {user.role}
                                    </p>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="btn-secondary px-4 py-2.5"
                                >
                                    Cerrar Sesión
                                </button>
                                <span className="sr-only">
                                    {user.username}
                                </span>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
