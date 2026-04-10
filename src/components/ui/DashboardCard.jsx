import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Card reutilizable para dashboards
 * @param {Object} props
 * @param {string} props.title - Título del card
 * @param {string} props.description - Descripción del card
 * @param {string} props.linkTo - Ruta a la que navegar
 * @param {string} props.linkText - Texto del enlace (default: "Ver")
 * @param {React.ReactNode} props.icon - Icono opcional
 */
function DashboardCard({ title, description, linkTo, linkText = 'Ver', icon, onClick }) {
    const cardClasses = 'app-card app-card-hover block h-full cursor-pointer p-6 group';

    const content = (
        <>
            {icon && (
                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-200 bg-brand-50 text-brand-600 transition-transform duration-200 group-hover:scale-105 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-400">
                    {icon}
                </div>
            )}
            <h3 className="mb-2 text-xl font-title font-semibold text-slate-900 transition-colors group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                {title}
            </h3>
            <p className="mb-4 font-body text-slate-600 dark:text-slate-400">
                {description}
            </p>
            <span
                className="inline-flex items-center font-body text-brand-600 transition-colors dark:text-brand-400"
            >
                {linkText}
                <svg
                    className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 5l7 7-7 7"
                    />
                </svg>
            </span>
        </>
    );

    if (linkTo) {
        return (
            <Link to={linkTo} className={cardClasses}>
                {content}
            </Link>
        );
    }

    if (onClick) {
        return (
            <div onClick={onClick} className={cardClasses} role="button" tabIndex={0}>
                {content}
            </div>
        );
    }

    return (
        <div className={cardClasses}>
            {content}
        </div>
    );
}

export default DashboardCard;
