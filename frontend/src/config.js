// Central place for environment-driven configuration.
// Vite exposes variables prefixed with VITE_ via import.meta.env.
export const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';
