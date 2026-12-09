import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ProProvider } from './context/ProContext';
import { SettingsProvider } from './context/SettingsContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <SettingsProvider>
    <ProProvider>
      <App />
    </ProProvider>
  </SettingsProvider>
);
