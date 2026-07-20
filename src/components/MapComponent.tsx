'use client';

import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useAppStore } from '@/store/useAppStore';
import { useEffect, useState, useRef } from 'react';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const createIcon = (color: string, emoji: string) => L.divIcon({
  html: `<div style="background-color: ${color}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.2); font-size: 16px;">${emoji}</div>`,
  className: 'custom-leaflet-icon',
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

const busIcon = createIcon('#0ea5e9', '🚌');
const studentIcon = createIcon('#f59e0b', '🚶');
const stopIcon = createIcon('#ef4444', '🚏');
const unellezIcon = createIcon('#22c55e', '🎓');

function MapClickHandler({ isActive, onAddStop }: { isActive: boolean, onAddStop: (loc: [number, number]) => void }) {
  useMapEvents({
    click(e) {
      if (isActive) {
        onAddStop([e.latlng.lat, e.latlng.lng]);
      }
    }
  });
  return null;
}

// Botón superpuesto para centrar cámara
function CenterButton({ nucleoLocation }: { nucleoLocation: [number, number] | undefined }) {
  const map = useMap();
  if (!nucleoLocation) return null;
  return (
    <div style={{ position: 'absolute', bottom: 20, right: 20, zIndex: 1000 }}>
      <button 
        className="btn"
        style={{ backgroundColor: '#22c55e', color: 'white', borderRadius: '50%', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', fontSize: '20px', border: '2px solid white' }}
        onClick={(e) => {
          e.stopPropagation();
          map.flyTo(nucleoLocation, 16, { animate: true, duration: 1.5 });
        }}
        title="Centrar en UNELLEZ"
      >
        🎓
      </button>
    </div>
  );
}

export default function MapComponent({ 
  center = [9.6600, -68.5800], 
  zoom = 15,
  role = 'estudiante'
}: { 
  center?: [number, number], 
  zoom?: number,
  role?: string 
}) {
  const { 
    buses, students, stops, routes, 
    boardBus, alightBus, updateBusLocation, 
    isDemoRunning, isEditMode, addStop, updateStopLocation, deleteStop 
  } = useAppStore();
  
  const [realRoutes, setRealRoutes] = useState<{id: string, busId: string, path: [number, number][]}[]>([]);
  const nucleo = stops.find(s => s.type === 'nucleo');

  // Estados de resaltado (Highlighting)
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [selectedStudentStopId, setSelectedStudentStopId] = useState<string | null>(null);

  // Hash para no recalcular OSRM a menos que cambien las paradas o asignaciones
  const routeHash = JSON.stringify(buses.map(b => `${b.id}-${(b.assignedStops||[]).join(',')}`)) + JSON.stringify(stops.map(s => s.location));

  // Calcular rutas individuales por autobús
  useEffect(() => {
    const fetchRoutes = async () => {
      if (stops.length < 2 || !nucleo) return;
      
      const newRoutes: {id: string, busId: string, path: [number, number][]}[] = [];

      await Promise.all(buses.map(async (bus) => {
        try {
          // Si no tiene assignedStops, asume todas por defecto
          const assignedIds = bus.assignedStops || stops.filter(s => s.type === 'parada').map(s => s.id);
          const paradas = assignedIds.map(id => stops.find(s => s.id === id)).filter(Boolean);
          
          if (paradas.length === 0) return;

          const routeStops = [nucleo, ...paradas, nucleo];
          const coordsString = routeStops.map(s => `${s!.location[1]},${s!.location[0]}`).join(';');
          const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordsString}?overview=full&geometries=geojson`);
          const data = await response.json();
          
          if (data.routes && data.routes[0]) {
            const realPath = data.routes[0].geometry.coordinates.map((coord: number[]) => [coord[1], coord[0]] as [number, number]);
            newRoutes.push({ id: bus.routeId, busId: bus.id, path: realPath });
          }
        } catch(e) {
          console.error("OSRM error for bus", bus.id, e);
        }
      }));

      if (newRoutes.length > 0) {
        setRealRoutes(newRoutes);
      }
    };
    fetchRoutes();
  }, [routeHash]);

  const routesRef = useRef(realRoutes);
  useEffect(() => {
    routesRef.current = realRoutes;
  }, [realRoutes]);

  // Lógica de Demo Automática (SMART DEMO) - Optimizada sin dependencias reactivas
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isDemoRunning) {
      interval = setInterval(() => {
        const state = useAppStore.getState();
        
        state.buses.forEach(bus => {
          // Buscar la ruta específica del bus, si no existe, usar fallback
          const currentRoute = routesRef.current.find(r => r.busId === bus.id);
          if (currentRoute && currentRoute.path.length > 0) {
            
            let nextIdx = (bus.routeProgressIdx || 0) + 1;
            if (nextIdx >= currentRoute.path.length) {
              nextIdx = 0; 
            }
            
            const nextLoc = currentRoute.path[nextIdx];
            state.updateBusDetails(bus.id, { location: nextLoc, routeProgressIdx: nextIdx });
            
            // Subir/Bajar pasajeros en paradas (solo las asignadas)
            const assignedIds = bus.assignedStops || state.stops.filter(s => s.type === 'parada').map(s => s.id);
            
            state.stops.forEach(stop => {
              if (Math.abs(stop.location[0] - nextLoc[0]) < 0.001 && Math.abs(stop.location[1] - nextLoc[1]) < 0.001) {
                if (stop.type === 'parada' && assignedIds.includes(stop.id)) {
                  state.students.filter(s => s.stopId === stop.id && s.status === 'waiting').forEach(s => {
                    state.boardBus(s.id, bus.id);
                  });
                } else if (stop.type === 'nucleo') {
                  state.students.filter(s => s.busId === bus.id).forEach(s => {
                    state.alightBus(s.id);
                  });
                }
              }
            });
            
          }
        });
      }, 500); // Se mueve cada medio segundo para mayor fluidez
    }
    return () => clearInterval(interval);
  }, [isDemoRunning]);

  return (
    <div style={{ height: '100%', width: '100%', borderRadius: '16px', overflow: 'hidden', border: isEditMode ? '4px solid #f59e0b' : '1px solid var(--border)', position: 'relative', zIndex: 1 }}>
      {isEditMode && (
        <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 1000, background: '#f59e0b', color: 'white', padding: '4px 12px', borderRadius: '20px', fontWeight: 'bold', fontSize: '12px', pointerEvents: 'none', boxShadow: 'var(--shadow)' }}>
          MODO EDICIÓN: Haz clic en el mapa, o arrastra/elimina paradas existentes.
        </div>
      )}
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%', zIndex: 1, cursor: isEditMode ? 'crosshair' : 'grab' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <CenterButton nucleoLocation={nucleo?.location} />
        
        <MapClickHandler isActive={role === 'admin' && isEditMode} onAddStop={addStop} />
        
        {realRoutes.length > 0 ? realRoutes.map(route => {
          const bus = buses.find(b => b.id === route.busId);
          let isHighlighted = false;
          let isDimmed = false;

          if (selectedBusId || selectedStudentStopId) {
            isDimmed = true; 
            if (selectedBusId === route.busId) {
              isHighlighted = true;
              isDimmed = false;
            }
            if (selectedStudentStopId) {
              const assigned = bus?.assignedStops || stops.filter(s => s.type === 'parada').map(s => s.id);
              if (assigned.includes(selectedStudentStopId)) {
                isHighlighted = true;
                isDimmed = false;
              }
            }
          }

          return (
            <Polyline 
              key={`route-${route.busId}-${isHighlighted ? 'hi' : 'lo'}-${isDimmed ? 'dim' : 'nodim'}`} 
              positions={route.path} 
              color={isHighlighted ? "#f59e0b" : "#0ea5e9"}
              weight={isHighlighted ? 9 : 5}
              opacity={isDimmed ? 0.2 : (isHighlighted ? 1.0 : 0.7)}
            />
          );
        }) : routes.map(route => (
          <Polyline key={route.id} positions={route.path} color="#0ea5e9" weight={5} opacity={0.7} />
        ))}

        {stops.map((stop) => (
          <Marker 
            key={stop.id} 
            position={stop.location} 
            icon={stop.type === 'nucleo' ? unellezIcon : stopIcon}
            draggable={isEditMode}
            eventHandlers={{
              dragend: (e) => updateStopLocation(stop.id, [e.target.getLatLng().lat, e.target.getLatLng().lng])
            }}
          >
            <Popup>
              <div style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '14px' }}>{stop.name}</strong>
                <p style={{ margin: '4px 0', color: '#64748b' }}>
                  {stop.type === 'nucleo' ? 'Núcleo UNELLEZ' : `Esperando: ${students.filter(s => s.stopId === stop.id && s.status === 'waiting').length}`}
                </p>
                {isEditMode && (
                  <>
                    <button 
                      className="btn w-full text-xs" 
                      style={{backgroundColor: '#3b82f6', color: 'white', marginTop: '4px', padding: '4px'}} 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        const newName = prompt('Nuevo nombre de la parada:', stop.name);
                        if (newName && newName.trim()) {
                          useAppStore.getState().updateStopName(stop.id, newName.trim());
                        }
                      }}
                    >
                      Renombrar
                    </button>
                    <button 
                      className="btn w-full text-xs" 
                      style={{backgroundColor: '#ef4444', color: 'white', marginTop: '4px', padding: '4px'}} 
                      onClick={(e) => { e.stopPropagation(); deleteStop(stop.id); }}
                    >
                      Eliminar Parada
                    </button>
                  </>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {students.filter(s => s.status === 'waiting').map((student, idx) => {
          const stop = stops.find(st => st.id === student.stopId);
          if (!stop) return null;
          return (
            <Marker 
              key={student.id} 
              position={[stop.location[0] + (0.0001 * (idx+1)), stop.location[1] + (0.0001 * (idx+1))]} 
              icon={studentIcon}
              eventHandlers={{
                click: () => setSelectedStudentStopId(student.stopId),
                popupclose: () => setSelectedStudentStopId(null)
              }}
            >
              <Popup>
                <div style={{ textAlign: 'center' }}>
                  <strong>{student.name} {student.surname}</strong> <br/>
                  <span style={{color: '#f59e0b', fontSize: '12px'}}>Esperando en {stop.name}</span>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {buses.map(bus => (
          <Marker 
            key={bus.id} 
            position={bus.location} 
            icon={busIcon}
            eventHandlers={{
              click: () => setSelectedBusId(bus.id),
              popupclose: () => setSelectedBusId(null)
            }}
          >
            <Popup>
              <div style={{ textAlign: 'center', minWidth: '160px' }}>
                <img src={bus.photoUrl} alt="Bus" style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '8px', marginBottom: '8px' }} />
                <h3 style={{ margin: 0, color: '#0ea5e9' }}>{bus.plate}</h3>
                <div style={{ backgroundColor: '#f8fafc', padding: '8px', borderRadius: '8px', marginTop: '8px', border: '1px solid #e2e8f0' }}>
                  <p style={{ margin: 0, fontWeight: 'bold', color: '#0f172a' }}>Pasajeros: {students.filter(s => s.busId === bus.id).length} / {bus.capacity}</p>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
