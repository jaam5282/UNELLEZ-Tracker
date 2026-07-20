import MapWrapper from '@/components/MapWrapper';

export default function MonitorDashboard() {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="glass p-4" style={{ borderRadius: '16px' }}>
        <h3 className="font-bold text-secondary">Centro de Monitoreo</h3>
        <p className="text-sm text-muted">Supervisa el movimiento de toda la flota en tiempo real.</p>
      </div>
      <div style={{ flex: 1 }}>
        <MapWrapper role="monitor" />
      </div>
    </div>
  );
}
