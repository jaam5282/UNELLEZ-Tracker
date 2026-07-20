'use client';
import MapWrapper from '@/components/MapWrapper';
import { useAppStore } from '@/store/useAppStore';

export default function EstudianteDashboard() {
  const { students, stops } = useAppStore();

  const waiting = students.filter(s => s.status === 'waiting');
  const onBus = students.filter(s => s.status === 'onbus');

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="glass p-4" style={{ borderRadius: '16px' }}>
        <h3 className="font-bold text-primary">Vista de Estudiante</h3>
        <p className="text-sm text-muted">Visualiza los autobuses en tiempo real y el estado de la parada.</p>
        
        <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem', backgroundColor: 'var(--bg-surface)', padding: '1rem', borderRadius: '8px' }}>
          <div style={{ flex: 1 }}>
            <h4 className="text-sm font-bold" style={{ color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🚶 Esperando en parada:
            </h4>
            <ul className="custom-scroll" style={{ fontSize: '13px', paddingLeft: '1.5rem', marginTop: '0.5rem', color: 'var(--text)', maxHeight: '120px', overflowY: 'auto' }}>
              {waiting.length === 0 ? <li className="text-muted">No hay estudiantes esperando</li> : waiting.map(s => {
                const stop = stops.find(st => st.id === s.stopId);
                return <li key={s.id}><strong>{s.name}</strong> - Parada: {stop?.name}</li>;
              })}
            </ul>
          </div>
          <div style={{ flex: 1, borderLeft: '1px solid var(--border)', paddingLeft: '2rem' }}>
            <h4 className="text-sm font-bold" style={{ color: '#22c55e', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🚌 Estudiantes a bordo:
            </h4>
            <ul className="custom-scroll" style={{ fontSize: '13px', paddingLeft: '1.5rem', marginTop: '0.5rem', color: 'var(--text)', maxHeight: '120px', overflowY: 'auto' }}>
              {onBus.length === 0 ? <li className="text-muted">Ninguno</li> : onBus.map(s => <li key={s.id}><strong>{s.name}</strong></li>)}
            </ul>
          </div>
        </div>
      </div>
      
      <div style={{ flex: 1 }}>
        <MapWrapper role="estudiante" />
      </div>
    </div>
  );
}
