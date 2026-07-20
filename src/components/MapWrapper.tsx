'use client';
import dynamic from 'next/dynamic';

const MapComponent = dynamic(() => import('./MapComponent'), {
  ssr: false,
  loading: () => (
    <div style={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-surface)', borderRadius: '16px', border: '1px solid var(--border)' }}>
      <p className="text-muted font-semibold">Cargando mapa en tiempo real...</p>
    </div>
  )
});

export default function MapWrapper(props: any) {
  return <MapComponent {...props} />;
}
