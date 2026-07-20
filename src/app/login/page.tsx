'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';

export default function MobileLogin() {
  const { login } = useAppStore();
  const [msg, setMsg] = useState('Esperando accion...');

  const handleManualLogin = () => {
    setMsg('Boton presionado!');
    try {
      login({ id: 'usr-admin', username: 'admin', role: 'admin' });
      setMsg('Redirigiendo a panel...');
      setTimeout(() => {
        window.location.href = '/dashboard/admin';
      }, 500);
    } catch (e: any) {
      setMsg('Error: ' + e.message);
    }
  };

  return (
    <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'sans-serif', background: '#1e293b', color: 'white', minHeight: '100vh' }}>
      <h2>Prueba de Acceso Movil (Segura)</h2>
      <p>Estado actual: <strong>{msg}</strong></p>
      
      <div style={{ marginTop: '3rem' }}>
        <button 
          onClick={handleManualLogin}
          onTouchStart={handleManualLogin}
          style={{ padding: '1rem 2rem', background: '#3b82f6', color: 'white', fontSize: '18px', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}
        >
          Forzar Entrada de Administrador
        </button>
      </div>
      
      <p style={{ marginTop: '3rem', fontSize: '12px', color: '#94a3b8' }}>
        Si al presionar el boton no cambia el texto "Esperando accion...", el problema es tu navegador de celular que bloquea la pagina.
      </p>
    </div>
  );
}
