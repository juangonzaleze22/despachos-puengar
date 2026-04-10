import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/ui/Alert';
import ThemeToggle from '../components/ui/ThemeToggle';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState(null);

    const { login, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            const redirectPath = user.role === 'supervisor'
                ? '/dashboard/supervisor'
                : '/dashboard/despachador';
            navigate(redirectPath, { replace: true });
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setAlert(null);
        setLoading(true);

        try {
            const result = await login(username, password, remember);

            if (result.success) {
                const redirectPath = result.user.role === 'supervisor'
                    ? '/dashboard/supervisor'
                    : '/dashboard/despachador';
                navigate(redirectPath, { replace: true });
            } else {
                setAlert({
                    type: 'error',
                    message: result.error || 'Error al iniciar sesión'
                });
            }
        } catch (error) {
            console.error('Error en login:', error);
            setAlert({
                type: 'error',
                message: 'Error al iniciar sesión. Por favor, intenta de nuevo.'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-surface min-h-screen">
            <div className="mx-auto flex min-h-screen max-w-7xl items-center px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid w-full overflow-hidden rounded-3xl border border-app-borderLight bg-white/85 shadow-panel backdrop-blur-sm dark:border-app-borderDark dark:bg-slate-950/80 lg:grid-cols-[1.15fr_0.85fr]">
                    <section className="login-brand-panel flex flex-col justify-between px-6 py-10 sm:px-10 lg:px-12">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,203,17,0.18),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(255,225,111,0.18),_transparent_28%)] dark:bg-[radial-gradient(circle_at_top_left,_rgba(255,203,17,0.22),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(255,225,111,0.12),_transparent_28%)]" />

                        <div className="relative">
                            <div className="mb-8 flex items-center gap-3">
                                <span className="inline-flex rounded-full border border-brand-300/40 bg-brand-100/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-700 dark:border-brand-300/30 dark:bg-brand-400/10 dark:text-brand-100">
                                    Operación y logística
                                </span>
                            </div>

                            <div className="grid items-center gap-8 lg:grid-cols-[auto_1fr]">
                                <div className="flex justify-center lg:justify-start">
                                    <img
                                        src="./images/logo-background-circle.png"
                                        alt="Inversiones Puengar Logo"
                                        className="h-48 w-auto object-contain drop-shadow-2xl sm:h-56 lg:h-64"
                                        onError={(e) => {
                                            console.error('Error cargando imagen:', e.target.src);
                                            e.target.src = '/images/logo.png';
                                        }}
                                    />
                                </div>

                                <div className="space-y-4 text-center lg:text-left">
                                    <h1 className="font-title text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                                        Inversiones Puengar
                                    </h1>
                                    <p className="max-w-xl font-body text-base text-slate-700 dark:text-slate-100 sm:text-lg">
                                        Centraliza despachos, seguimiento y control operativo desde una sola plataforma.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="relative mt-10 grid gap-4 sm:grid-cols-3">
                            <div className="rounded-2xl border border-app-borderLight bg-white/70 p-4 backdrop-blur-sm dark:border-white/10 dark:bg-white/5">
                                <p className="font-title text-lg font-semibold text-slate-900 dark:text-white">Despachos</p>
                                <p className="mt-2 font-body text-sm text-slate-600 dark:text-gray-200">
                                    Registra y organiza cada envío de forma clara y rápida.
                                </p>
                            </div>
                            <div className="rounded-2xl border border-app-borderLight bg-white/70 p-4 backdrop-blur-sm dark:border-white/10 dark:bg-white/5">
                                <p className="font-title text-lg font-semibold text-slate-900 dark:text-white">Trazabilidad</p>
                                <p className="mt-2 font-body text-sm text-slate-600 dark:text-gray-200">
                                    Visualiza el estado operativo y mejora el control diario.
                                </p>
                            </div>
                            <div className="rounded-2xl border border-app-borderLight bg-white/70 p-4 backdrop-blur-sm dark:border-white/10 dark:bg-white/5">
                                <p className="font-title text-lg font-semibold text-slate-900 dark:text-white">Colaboración</p>
                                <p className="mt-2 font-body text-sm text-slate-600 dark:text-gray-200">
                                    Mantén alineados a supervisores y despachadores en tiempo real.
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="flex items-center bg-white/85 px-6 py-10 dark:bg-slate-950/80 sm:px-10 lg:px-12">
                        <div className="w-full">
                            <div className="mb-8 flex items-start justify-between gap-4">
                                <div>
                                    <p className="mb-2 font-body text-sm uppercase tracking-[0.25em] text-brand-500 dark:text-brand-400">
                                        Acceso seguro
                                    </p>
                                    <h2 className="font-title text-3xl font-bold text-slate-900 dark:text-white">
                                        Inicia sesión
                                    </h2>
                                    <p className="mt-3 font-body text-sm text-slate-500 dark:text-slate-400">
                                        Ingresa tus credenciales para continuar en Inversiones Puengar.
                                    </p>
                                </div>
                                <ThemeToggle />
                            </div>

                            {alert && (
                                <div className="mb-6">
                                    <Alert
                                        type={alert.type}
                                        message={alert.message}
                                        onDismiss={() => setAlert(null)}
                                    />
                                </div>
                            )}

                            <div className="app-panel rounded-2xl p-6 sm:p-8">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div>
                                        <label
                                            htmlFor="username"
                                            className="app-label font-body"
                                        >
                                            Usuario
                                        </label>
                                        <input
                                            type="text"
                                            id="username"
                                            name="username"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            className="app-input"
                                            placeholder="nombre_usuario"
                                            required
                                            disabled={loading}
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="password"
                                            className="app-label font-body"
                                        >
                                            Contraseña
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                id="password"
                                                name="password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                className="app-input pr-12"
                                                placeholder="••••••••"
                                                required
                                                disabled={loading}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 transition-colors hover:text-brand-500 dark:hover:text-brand-400"
                                                aria-label="Mostrar/Ocultar contraseña"
                                                disabled={loading}
                                            >
                                                {showPassword ? (
                                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                                    </svg>
                                                ) : (
                                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <input
                                                id="remember"
                                                type="checkbox"
                                                checked={remember}
                                                onChange={(e) => setRemember(e.target.checked)}
                                                className="h-4 w-4 rounded border border-app-borderLight bg-white text-brand-500 focus:ring-2 focus:ring-brand-500 dark:border-app-borderDark dark:bg-slate-800"
                                                disabled={loading}
                                            />
                                            <label htmlFor="remember" className="ml-2 text-sm text-slate-600 dark:text-slate-300 font-body">
                                                Recordar sesión
                                            </label>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="btn-primary w-full"
                                    >
                                        {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

export default Login;
