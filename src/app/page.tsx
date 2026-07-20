'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';

export default function Home() {
  const router = useRouter();
  const { users, login, loadData } = useAppStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // useEffect para cargar la base de datos al entrar a la pagina
  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanUsername = username.trim().toLowerCase();
    
    // Debug
    alert('Intentando login con: ' + cleanUsername);
    
    // Fallback maestro
    if (cleanUsername === 'admin' && password === '123') {
      alert('Fallback de Admin activado! Redirigiendo...');
      login({ id: 'usr-admin', username: 'admin', role: 'admin' });
      window.location.href = '/dashboard/admin';
      return;
    }

    const user = users.find(u => u.username === cleanUsername && u.password === password);
    
    if (user) {
      alert('Usuario encontrado. Redirigiendo...');
      login(user);
      window.location.href = '/dashboard/' + user.role;
    } else {
      alert('Usuario no encontrado en la base de datos.');
      setError('Credenciales incorrectas');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'var(--bg-default)' }}>
      <div className="glass p-8" style={{ maxWidth: '400px', width: '100%', borderRadius: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚌🎓</div>
        <h1 className="font-bold mb-2" style={{ fontSize: '1.5rem', color: 'var(--primary)' }}>UNELLEZ Tracker</h1>
        <p className="text-muted text-sm mb-8">Inicia sesion con tus credenciales institucionales.</p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
          <div>
            <label className="text-sm font-semibold ml-1">Usuario</label>
            <input 
              type="text" 
              className="input w-full" 
              placeholder="Ej. admin" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoCapitalize="none"
              autoCorrect="off"
              onKeyDown={handleKeyDown}
            />
          </div>
          <div>
            <label className="text-sm font-semibold ml-1">Contrasena</label>
            <input 
              type="password" 
              className="input w-full" 
              placeholder="******" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          
          {error && <p style={{ color: '#ef4444', fontSize: '12px', textAlign: 'center' }}>{error}</p>}
          
          <button 
            type="button" 
            onClick={() => handleLogin()} 
            onTouchStart={() => handleLogin()}
            className="btn btn-primary w-full mt-4"
          >
            Ingresar al Sistema
          </button>
        </div>
        
        <div style={{ marginTop: '2rem', fontSize: '12px', color: '#64748b', backgroundColor: '#f8fafc', padding: '8px', borderRadius: '8px' }}>
          <strong>Credenciales por defecto:</strong><br/>
          admin / 123 (Administrador)<br/>
          chofer1 / 123 (Conductor)<br/>
          estudiante1 / 123 (Estudiante)
        </div>
      </div>
    </div>
  );
}
