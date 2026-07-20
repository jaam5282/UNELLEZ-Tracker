'use client';

import { useAppStore } from '@/store/useAppStore';
import { useRouter } from 'next/navigation';
import { LogOut, Play, Square } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isDemoRunning, startDemo, stopDemo } = useAppStore();
  
  return (
    <div className="app-container">
      <header className="glass" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 2rem', height: 'var(--header-height)', margin: '1rem', zIndex: 1000, position: 'relative' }}>
        <h2 className="text-primary font-bold">UNELLEZ Tracker</h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {isDemoRunning ? (
            <button className="btn" style={{ backgroundColor: '#ef4444', color: 'white' }} onClick={stopDemo}>
              <Square size={16} /> Detener Demo
            </button>
          ) : (
            <button className="btn btn-primary" onClick={startDemo}>
              <Play size={16} /> Iniciar Demo
            </button>
          )}
          <button className="btn btn-secondary" onClick={() => router.push('/')}>
            <LogOut size={16} /> Salir
          </button>
        </div>
      </header>
      <main className="app-main" style={{ padding: '0 1rem 1rem 1rem' }}>
        {children}
      </main>
    </div>
  );
}
