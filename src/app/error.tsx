'use client';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global Error Caught:", error);
  }, [error]);

  return (
    <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h2 style={{ color: 'red' }}>¡Algo salió mal en el teléfono!</h2>
      <p style={{ marginTop: '1rem', marginBottom: '1rem' }}>Por favor, envíale este mensaje exacto a tu asistente:</p>
      <pre style={{ background: '#f4f4f4', padding: '1rem', borderRadius: '8px', overflowX: 'auto', textAlign: 'left', fontSize: '12px' }}>
        {error.name}: {error.message}
        {'\n\n'}
        {error.stack}
      </pre>
      <button 
        onClick={() => reset()}
        style={{ marginTop: '2rem', padding: '0.5rem 1rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px' }}
      >
        Intentar de nuevo
      </button>
      <br/><br/>
      <a href="/" style={{ color: '#3b82f6' }}>Volver al Inicio</a>
    </div>
  );
}
