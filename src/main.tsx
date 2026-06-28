import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { PinProvider } from './context/PinContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PinProvider>
      <App />
    </PinProvider>
  </StrictMode>,
);
