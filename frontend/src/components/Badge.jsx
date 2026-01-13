import React from 'react';

const Badge = ({ children, variant = 'default', size = 'md', className = '' }) => {
    const baseStyles = "inline-flex items-center font-medium rounded-full";

    const sizes = {
        sm: "px-2 py-0.5 text-xs",
        md: "px-2.5 py-1 text-xs",
        lg: "px-3 py-1 text-sm"
    };

    const variants = {
        // Status variants matching reference design
        default: "bg-gray-100 text-text-secondary",
        primary: "bg-primary-100 text-primary-800",
        success: "bg-green-100 text-green-800",
        warning: "bg-amber-100 text-amber-800",
        danger: "bg-red-100 text-red-800",
        accent: "bg-orange-100 text-accent-700",

        // Table status pills from reference
        new: "bg-primary-100 text-primary-800",
        negotiating: "bg-gray-100 text-text-secondary",
        contacted: "bg-blue-100 text-blue-800",
        closed: "bg-gray-100 text-text-muted",
        paymentPending: "bg-amber-100 text-amber-800",

        // Risk levels
        high: "bg-accent text-white",
        medium: "bg-amber-100 text-amber-800",
        low: "bg-green-100 text-green-800"
    };

    return (
        <span className={`${baseStyles} ${sizes[size]} ${variants[variant]} ${className}`}>
            {children}
        </span>
    );
};

export default Badge;
