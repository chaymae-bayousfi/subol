import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './context/AuthContext.tsx'
import { SocketProvider } from "@/context/SocketProvider";
import { Toaster } from "sonner";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <SocketProvider>
      <App />
      <Toaster position="top-right" richColors theme="dark" />
        <App />
      </SocketProvider>
    </AuthProvider>
  </StrictMode>,
);
