import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { ErrorBoundary } from './ErrorBoundary';
import './index.css';
import { playUi } from './sfx';
document.addEventListener('click', (e) => { if ((e.target as HTMLElement | null)?.closest?.('button, a, [role=button], label')) playUi('tap'); }, true);
createRoot(document.getElementById('root')!).render(<React.StrictMode><ErrorBoundary><HashRouter><App /></HashRouter></ErrorBoundary></React.StrictMode>);
