import React from 'react';

interface LoadingBarProps {
    isLoading: boolean;
}

export function LoadingBar({ isLoading }: LoadingBarProps) {
    return (
        <div className={`loading-bar-container ${isLoading ? 'loading' : ''}`}>
            <div className="loading-bar-fill" />
        </div>
    );
}

export function PageLoader() {
    return (
        <div className="page-loader">
            <div className="loader-spinner" />
            <span className="loader-text">Initializing Platform...</span>
        </div>
    );
}
