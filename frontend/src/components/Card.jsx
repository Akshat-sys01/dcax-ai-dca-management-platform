import React from 'react';

const Card = ({ children, className = '', onClick, hoverable = false, padding = 'p-6' }) => {
    return (
        <div
            className={`
                bg-surface-card rounded-card border border-surface-border shadow-card
                ${hoverable ? 'transition-all duration-200 hover:shadow-card-hover cursor-pointer' : ''}
                ${padding}
                ${className}
            `}
            onClick={onClick}
        >
            {children}
        </div>
    );
};

export default Card;
