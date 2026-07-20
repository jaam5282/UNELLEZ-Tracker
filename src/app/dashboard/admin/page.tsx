'use client';
import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import MapWrapper from '@/components/MapWrapper';

export default function AdminDashboard() {
  const { buses, students, stops, users, 
          updateBusDetails, updateStudentDetails, updateUserDetails,
          isEditMode, toggleEditMode, newStopType, setNewStopType,
          isDemoRunning, startDemo, stopDemo,
          addUser, addStudent, addBus } = useAppStore();

  const [showAddBus, setShowAddBus] = useState(false);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showAddMonitor, setShowAddMonitor] = useState(false);

  const [newBus, setNewBus] = useState({ plate: '', driverName: '', color: '' });
  const [newStudent, setNewStudent] = useState({ name: '', surname: '', username: '', password: '', stopId: stops[0]?.id || '' });
  const [newMonitor, setNewMonitor] = useState({ username: '', password: '' });

  // Edición
  const [editingBusId, setEditingBusId] = useState<string | null>(null);
  const [editBusForm, setEditBusForm] = useState({ plate: '', driverName: '', color: '', assignedStops: [] as string[] });

  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editStudentForm, setEditStudentForm] = useState({ name: '', surname: '', stopId: '' });

  const [editingMonitorId, setEditingMonitorId] = useState<string | null>(null);
  const [editMonitorForm, setEditMonitorForm] = useState({ username: '', password: '' });

  const monitors = users.filter(u => u.role === 'monitor');

  return (
    <div style={{ height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '2rem' }}>
      
      <div className="glass p-4" style={{ borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 className="font-bold" style={{ color: '#ef4444' }}>Panel de Administración de UNELLEZ</h3>
          <p className="text-sm text-muted">Gestión total de mapa, usuarios y rutas.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            className={`btn ${isDemoRunning ? 'btn-secondary' : 'btn-primary'}`}
            style={{ backgroundColor: isDemoRunning ? '#ef4444' : undefined, color: isDemoRunning ? 'white' : undefined, boxShadow: 'var(--shadow-md)' }}
            onClick={isDemoRunning ? stopDemo : startDemo}
          >
            {isDemoRunning ? '⏹ Detener Demo Inteligente' : '🚀 Iniciar Demo Inteligente'}
          </button>
        </div>
      </div>

      <div style={{ position: 'relative', background: 'var(--bg-surface)', padding: '1rem', borderRadius: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
          <h4 className="font-bold">Mapa de Control</h4>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {isEditMode && (
              <select className="input text-sm" value={newStopType} onChange={(e) => setNewStopType(e.target.value as any)}>
                <option value="parada">🚏 Crear Parada Normal</option>
                <option value="nucleo">🎓 Crear Núcleo Universitario</option>
              </select>
            )}
            <button 
              className={`btn ${isEditMode ? 'btn-primary' : 'btn-secondary'}`}
              onClick={toggleEditMode}
              style={{ backgroundColor: isEditMode ? '#f59e0b' : undefined }}
            >
              {isEditMode ? 'Desactivar Modo Edición' : 'Activar Modo Edición'}
            </button>
          </div>
        </div>
        <div style={{ height: '450px', borderRadius: '12px', overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
           <MapWrapper role="admin" />
        </div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
        
        {/* MODULO AUTOBUSES Y CHOFERES */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h4 className="font-bold">🚌 Flota y Choferes</h4>
            <button className="btn btn-secondary text-xs" onClick={() => setShowAddBus(!showAddBus)}>
              {showAddBus ? 'Ocultar' : '+ Añadir Unidad'}
            </button>
          </div>
          
          {showAddBus && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <input className="input text-sm" placeholder="Placa de la Unidad" value={newBus.plate} onChange={e => setNewBus({...newBus, plate: e.target.value})} />
              <input className="input text-sm" placeholder="Color de la Unidad" value={newBus.color} onChange={e => setNewBus({...newBus, color: e.target.value})} />
              <input className="input text-sm" placeholder="Nombre del Chofer" value={newBus.driverName} onChange={e => setNewBus({...newBus, driverName: e.target.value})} />
              <button className="btn btn-primary mt-2" onClick={() => {
                const busId = `bus-${Date.now()}`;
                const drvId = `usr-drv-${Date.now()}`;
                const nucleoData = stops.find(s => s.type === 'nucleo');
                const startLocation: [number, number] = nucleoData ? [nucleoData.location[0], nucleoData.location[1]] : [9.6500, -68.5833];
                
                addBus({ 
                  id: busId, plate: newBus.plate, color: newBus.color, driverName: newBus.driverName, 
                  driverId: drvId, capacity: 40, photoUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=300&q=80',
                  location: startLocation, active: true, routeId: 'route-1', isRouteStarted: false
                });
                addUser({ id: drvId, username: `chofer-${newBus.plate}`, password: '123', role: 'conductor', linkedId: busId });
                setNewBus({ plate: '', driverName: '', color: '' });
                setShowAddBus(false);
                alert(`Autobús registrado. Credenciales: Usuario: chofer-${newBus.plate} / Clave: 123`);
              }}>Guardar Unidad</button>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {buses.map(b => (
              <div key={b.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                {editingBusId === b.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <input className="input text-xs" value={editBusForm.plate} onChange={e => setEditBusForm({...editBusForm, plate: e.target.value})} placeholder="Placa" />
                    <input className="input text-xs" value={editBusForm.color} onChange={e => setEditBusForm({...editBusForm, color: e.target.value})} placeholder="Color" />
                    <input className="input text-xs" value={editBusForm.driverName} onChange={e => setEditBusForm({...editBusForm, driverName: e.target.value})} placeholder="Chofer" />
                    
                    <div style={{ marginTop: '0.25rem', marginBottom: '0.25rem' }}>
                      <span className="font-bold text-xs block mb-1">Paradas Asignadas:</span>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                        {stops.filter(s => s.type === 'parada').map(stop => (
                          <label key={stop.id} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '11px', marginBottom: '2px' }}>
                            <input 
                              type="checkbox" 
                              checked={editBusForm.assignedStops.includes(stop.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setEditBusForm(prev => ({ ...prev, assignedStops: [...prev.assignedStops, stop.id] }));
                                } else {
                                  setEditBusForm(prev => ({ ...prev, assignedStops: prev.assignedStops.filter(id => id !== stop.id) }));
                                }
                              }}
                            />
                            {stop.name}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-primary text-xs" onClick={() => { updateBusDetails(b.id, editBusForm); setEditingBusId(null); }}>Guardar</button>
                      <button className="btn btn-secondary text-xs" onClick={() => setEditingBusId(null)}>Cancelar</button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ display: 'block' }}>{b.plate} - {b.color}</span>
                      <span className="text-muted text-sm">{b.driverName}</span>
                    </div>
                    <button className="btn btn-secondary text-xs" onClick={() => { 
                      setEditingBusId(b.id); 
                      setEditBusForm({ 
                        plate: b.plate, color: b.color, driverName: b.driverName, 
                        assignedStops: b.assignedStops || stops.filter(s => s.type === 'parada').map(s => s.id) 
                      }); 
                    }}>Editar</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* MODULO ESTUDIANTES */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h4 className="font-bold">🚶 Estudiantes</h4>
            <button className="btn btn-secondary text-xs" onClick={() => setShowAddStudent(!showAddStudent)}>
              {showAddStudent ? 'Ocultar' : '+ Añadir Estudiante'}
            </button>
          </div>
          
          {showAddStudent && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <input className="input text-sm" placeholder="Nombre" value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} />
              <input className="input text-sm" placeholder="Apellido" value={newStudent.surname} onChange={e => setNewStudent({...newStudent, surname: e.target.value})} />
              <input className="input text-sm" placeholder="Usuario (Login)" value={newStudent.username} onChange={e => setNewStudent({...newStudent, username: e.target.value})} />
              <input className="input text-sm" placeholder="Contraseña" type="password" value={newStudent.password} onChange={e => setNewStudent({...newStudent, password: e.target.value})} />
              <select className="input text-sm" value={newStudent.stopId} onChange={e => setNewStudent({...newStudent, stopId: e.target.value})}>
                <option value="">Seleccionar Parada...</option>
                {stops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <button className="btn btn-primary mt-2" onClick={() => {
                if (!newStudent.stopId) return alert('Selecciona una parada');
                const id = `std-${Date.now()}`;
                addStudent({ id, name: newStudent.name, surname: newStudent.surname, stopId: newStudent.stopId, status: 'waiting' });
                addUser({ id: `usr-${id}`, username: newStudent.username, password: newStudent.password, role: 'estudiante', linkedId: id });
                setNewStudent({ name: '', surname: '', username: '', password: '', stopId: stops[0]?.id || '' });
                setShowAddStudent(false);
              }}>Guardar Estudiante</button>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '300px', overflowY: 'auto' }}>
            {students.length === 0 && <span className="text-muted text-sm">No hay estudiantes.</span>}
            {students.map(s => (
              <div key={s.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                {editingStudentId === s.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <input className="input text-xs" value={editStudentForm.name} onChange={e => setEditStudentForm({...editStudentForm, name: e.target.value})} placeholder="Nombre" />
                    <input className="input text-xs" value={editStudentForm.surname} onChange={e => setEditStudentForm({...editStudentForm, surname: e.target.value})} placeholder="Apellido" />
                    <select className="input text-xs" value={editStudentForm.stopId} onChange={e => setEditStudentForm({...editStudentForm, stopId: e.target.value})}>
                      {stops.map(st => <option key={st.id} value={st.id}>{st.name}</option>)}
                    </select>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-primary text-xs" onClick={() => { updateStudentDetails(s.id, editStudentForm); setEditingStudentId(null); }}>Guardar</button>
                      <button className="btn btn-secondary text-xs" onClick={() => setEditingStudentId(null)}>Cancelar</button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ display: 'block' }}>{s.name} {s.surname}</span>
                      <span style={{ color: s.status === 'waiting' ? '#f59e0b' : '#22c55e', fontSize: '11px', fontWeight: 'bold' }}>
                        {s.status === 'waiting' ? 'Esperando' : 'A bordo'}
                      </span>
                    </div>
                    <button className="btn btn-secondary text-xs" onClick={() => { setEditingStudentId(s.id); setEditStudentForm({ name: s.name, surname: s.surname, stopId: s.stopId }); }}>Editar</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* MODULO MONITORES */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h4 className="font-bold">👀 Monitores de Ruta</h4>
            <button className="btn btn-secondary text-xs" onClick={() => setShowAddMonitor(!showAddMonitor)}>
              {showAddMonitor ? 'Ocultar' : '+ Añadir Monitor'}
            </button>
          </div>
          
          {showAddMonitor && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <input className="input text-sm" placeholder="Usuario (Login)" value={newMonitor.username} onChange={e => setNewMonitor({...newMonitor, username: e.target.value})} />
              <input className="input text-sm" placeholder="Contraseña" type="password" value={newMonitor.password} onChange={e => setNewMonitor({...newMonitor, password: e.target.value})} />
              <button className="btn btn-primary mt-2" onClick={() => {
                addUser({ id: `usr-mon-${Date.now()}`, username: newMonitor.username, password: newMonitor.password, role: 'monitor' });
                setNewMonitor({ username: '', password: '' });
                setShowAddMonitor(false);
              }}>Guardar Monitor</button>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {monitors.length === 0 && <span className="text-muted text-sm">No hay monitores activos.</span>}
            {monitors.map(m => (
              <div key={m.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                {editingMonitorId === m.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <input className="input text-xs" value={editMonitorForm.username} onChange={e => setEditMonitorForm({...editMonitorForm, username: e.target.value})} placeholder="Usuario" />
                    <input className="input text-xs" value={editMonitorForm.password} onChange={e => setEditMonitorForm({...editMonitorForm, password: e.target.value})} placeholder="Nueva Clave" type="password" />
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-primary text-xs" onClick={() => { updateUserDetails(m.id, editMonitorForm); setEditingMonitorId(null); }}>Guardar</button>
                      <button className="btn btn-secondary text-xs" onClick={() => setEditingMonitorId(null)}>Cancelar</button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span className="font-semibold block">{m.username}</span>
                      <span className="text-muted text-xs">Activo</span>
                    </div>
                    <button className="btn btn-secondary text-xs" onClick={() => { setEditingMonitorId(m.id); setEditMonitorForm({ username: m.username, password: m.password || '' }); }}>Editar</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
