import React from 'react';

const Input = ({
    label,
    type = 'text',
    id,
    placeholder,
    value,
    onChange,
    error,
    className = '',
    required = false
}) => {
    return (
        <div className={`w-full ${className}`}>
            {label && (
                <label htmlFor={id} className="block text-sm font-medium text-text-primary mb-1.5">
                    {label} {required && <span className="text-status-danger">*</span>}
                </label>
            )}
            <input
                type={type}
                id={id}
                className={`
                    block w-full px-3.5 py-2.5 
                    bg-surface-card border rounded-lg text-sm shadow-sm placeholder-text-muted
                    focus:outline-none focus:ring-2 focus:ring-offset-0 transition-colors
                    ${error
                        ? 'border-status-danger text-status-danger focus:ring-status-danger focus:border-status-danger'
                        : 'border-surface-border text-text-primary focus:ring-primary-500 focus:border-primary-500'}
                `}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
            />
            {error && (
                <p className="mt-1.5 text-sm text-status-danger">
                    {error}
                </p>
            )}
        </div>
    );
};

export default Input;
