/*
 * Mounts the React application and loads the providers and styles it needs.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/manrope';
import { AuthProvider } from './hooks/useAuth.jsx';
import AppRoutes from './router/AppRoutes.jsx';
import './styles.css';

// Run this step to apply the module's setup.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
