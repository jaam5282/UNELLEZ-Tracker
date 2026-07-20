'use client';
import MapWrapper from '@/components/MapWrapper';
import { useAppStore } from '@/store/useAppStore';

export default function ConductorDashboard() {
  const { buses, startRoute, stopRoute, isDemoRunning } = useAppStore();
  const myBusId = 'bus-1'; // Simulando el bus del chofer que inició sesión
  const myBus = buses.find(b => b.id === myBusId);

  if (!myBus) return <div>Bus no encontrado</div>;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="glass p-4" style={{ borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 className="font-bold text-primary">Panel de Conductor: {myBus.driverName}</h3>
          <p className="text-sm text-muted">
            {myBus.isRouteStarted 
              ? '✅ Transmisión GPS Activa. Tu ubicación está siendo compartida con los estudiantes.' 
              : '❌ Presiona "Iniciar Ruta" cuando arranques la unidad para compartir tu GPS.'}
          </p>
        </div>
        <div>
          {myBus.isRouteStarted ? (
            <button className="btn" style={{ backgroundColor: '#ef4444', color: 'white' }} onClick={() => stopRoute(myBus.id)}>
              Finalizar Ruta
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => startRoute(myBus.id)}>
              Iniciar Ruta
            </button>
          )}
        </div>
      </div>
      
      {!isDemoRunning && myBus.isRouteStarted && (
        <div className="card text-center" style={{ padding: '0.5rem', backgroundColor: '#e0f2fe', color: '#0369a1', border: 'none' }}>
          <small>⚠️ Modo Presentación: Recuerda activar la Demo en el menú superior para simular que el bus se mueve físicamente por las calles.</small>
        </div>
      )}

      <div style={{ flex: 1 }}>
        <MapWrapper role="conductor" />
      </div>
    </div>
  );
}
