import React from 'react';

const Modal = ({ isOpen, onClose, title, children, panelClassName = '', bodyClassName = '' }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden bg-slate-950/65 p-4 backdrop-blur-sm transition-opacity">
            <div className={`app-panel relative flex max-h-[calc(100vh-2rem)] w-full max-w-2xl flex-col overflow-hidden ${panelClassName}`}>
                <div className="flex items-center justify-between border-b border-app-borderLight px-6 py-5 dark:border-app-borderDark">
                    <h3 className="font-title text-xl font-semibold text-slate-900 dark:text-white">
                        {title}
                    </h3>
                    <button
                        onClick={onClose}
                        type="button"
                        className="btn-ghost ms-auto h-10 w-10 rounded-2xl px-0 py-0 text-slate-500 dark:text-slate-400"
                    >
                        <svg className="h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                            <path
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                            />
                        </svg>
                        <span className="sr-only">Cerrar modal</span>
                    </button>
                </div>
                <div className={`overflow-y-auto p-6 ${bodyClassName}`}>
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Modal;
