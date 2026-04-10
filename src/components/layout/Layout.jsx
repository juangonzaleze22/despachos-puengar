import React from 'react';
import Navbar from './Navbar';

/**
 * Componente de layout principal
 * @param {Object} props
 * @param {React.ReactNode} props.children - Contenido a renderizar
 * @param {string} props.title - Título para la navbar
 */
function Layout({ children, title }) {
    return (
        <div className="app-shell">
            <Navbar title={title} />
            <main className="app-main">
                {children}
            </main>
        </div>
    );
}

export default Layout;
