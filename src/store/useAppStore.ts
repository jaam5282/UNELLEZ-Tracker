import { create } from 'zustand';

export type UserRole = 'admin' | 'monitor' | 'conductor' | 'estudiante';

export interface User {
  id: string;
  username: string;
  password?: string;
  role: UserRole;
  linkedId?: string; 
}

export interface Student {
  id: string;
  name: string;
  surname: string;
  status: 'waiting' | 'onbus';
  stopId: string;
  busId?: string;
}

export interface BusData {
  id: string;
  plate: string;
  color: string;
  driverId: string;
  driverName: string;
  photoUrl: string;
  location: [number, number];
  capacity: number;
  routeId: string;
  active: boolean;
  isRouteStarted: boolean;
  routeProgressIdx?: number;
  assignedStops?: string[]; // Paradas exclusivas de este autobús
}

export interface Route {
  id: string;
  name: string;
  path: [number, number][];
}

export interface Stop {
  id: string;
  name: string;
  location: [number, number];
  routeId: string;
  type: 'parada' | 'nucleo';
}

interface AppState {
  users: User[];
  currentUser: User | null;
  buses: BusData[];
  students: Student[];
  routes: Route[];
  stops: Stop[];
  
  isDemoRunning: boolean;
  isEditMode: boolean;
  isSaving: boolean;
  newStopType: 'parada' | 'nucleo';
  
  login: (user: User) => void;
  logout: () => void;
  startDemo: () => void;
  stopDemo: () => void;
  toggleEditMode: () => void;
  setNewStopType: (type: 'parada' | 'nucleo') => void;
  
  loadData: () => Promise<void>;
  saveData: () => Promise<void>;
  
  addUser: (user: User) => void;
  addStudent: (student: Student) => void;
  addBus: (bus: BusData) => void;
  
  updateBusLocation: (busId: string, location: [number, number]) => void;
  updateUserDetails: (userId: string, details: Partial<User>) => void;
  boardBus: (studentId: string, busId: string) => void;
  alightBus: (studentId: string) => void;
  startRoute: (busId: string) => void;
  stopRoute: (busId: string) => void;
  updateBusDetails: (busId: string, details: Partial<BusData>) => void;
  updateStudentDetails: (studentId: string, details: Partial<Student>) => void;
  
  addStop: (location: [number, number]) => void;
  updateStopLocation: (stopId: string, location: [number, number]) => void;
  updateStopName: (stopId: string, name: string) => void;
  deleteStop: (stopId: string) => void;
  updateRoutePath: (routeId: string, path: [number, number][]) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  users: [],
  currentUser: null,
  isDemoRunning: false,
  isEditMode: false,
  isSaving: false,
  newStopType: 'parada',
  buses: [],
  students: [],
  routes: [],
  stops: [],

  loadData: async () => {
    if (get().isSaving) return;
    try {
      const res = await fetch('/api/db');
      if (res.status !== 200) return;
      const data = await res.json();
      if (data.buses) set({ users: data.users || [], buses: data.buses, students: data.students, routes: data.routes, stops: data.stops });
    } catch (e) { console.error("Error loading DB", e) }
  },
  
  saveData: async () => {
    // Si ya hay un guardado programado, ignorar este (debouncing simple)
    if (get().isSaving) return;
    
    set({ isSaving: true });
    
    // Pequeño retardo para agrupar cambios rápidos (ej. de la Demo)
    setTimeout(async () => {
      const state = get();
      const data = {
        users: state.users,
        buses: state.buses,
        students: state.students,
        routes: state.routes,
        stops: state.stops
      };
      try {
        await fetch('/api/db', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
      } catch (e) { console.error("Error saving DB", e) } finally {
        set({ isSaving: false });
      }
    }, 1000);
  },

  login: (user) => set({ currentUser: user }),
  logout: () => set({ currentUser: null }),
  
  startDemo: () => {
    const nucleo = get().stops.find(s => s.type === 'nucleo');
    if (nucleo) {
      set((s) => ({
        isDemoRunning: true,
        buses: s.buses.map(b => ({
          ...b,
          location: nucleo.location,
          routeProgressIdx: 0
        }))
      }));
    } else {
      set({ isDemoRunning: true });
    }
    get().saveData();
  },
  stopDemo: () => set({ isDemoRunning: false }),
  toggleEditMode: () => set((state) => ({ isEditMode: !state.isEditMode })),
  setNewStopType: (type) => set({ newStopType: type }),
  
  addUser: (user) => { set(s => ({ users: [...s.users, user] })); get().saveData(); },
  addStudent: (student) => { set(s => ({ students: [...s.students, student] })); get().saveData(); },
  addBus: (bus) => { set(s => ({ buses: [...s.buses, bus] })); get().saveData(); },
  updateUserDetails: (userId, details) => { set((s) => ({ users: s.users.map(u => u.id === userId ? { ...u, ...details } : u) })); get().saveData(); },
  
  updateBusLocation: (busId, location) => { set((s) => ({ buses: s.buses.map(b => b.id === busId ? { ...b, location } : b) })); get().saveData(); },
  boardBus: (studentId, busId) => { set((s) => ({ students: s.students.map(s2 => s2.id === studentId ? { ...s2, status: 'onbus', busId } : s2) })); get().saveData(); },
  alightBus: (studentId) => { set((s) => ({ students: s.students.map(s2 => s2.id === studentId ? { ...s2, status: 'waiting', busId: undefined } : s2) })); get().saveData(); },
  startRoute: (busId) => { set((s) => ({ buses: s.buses.map(b => b.id === busId ? { ...b, isRouteStarted: true } : b) })); get().saveData(); },
  stopRoute: (busId) => { set((s) => ({ buses: s.buses.map(b => b.id === busId ? { ...b, isRouteStarted: false } : b) })); get().saveData(); },
  updateBusDetails: (busId, details) => { set((s) => ({ buses: s.buses.map(b => b.id === busId ? { ...b, ...details } : b) })); get().saveData(); },
  updateStudentDetails: (studentId, details) => { set((s) => ({ students: s.students.map(s2 => s2.id === studentId ? { ...s2, ...details } : s2) })); get().saveData(); },
  
  addStop: (location) => {
    const type = get().newStopType;
    const stopId = `stop-${Date.now()}`;
    const newStop: Stop = { id: stopId, name: type === 'nucleo' ? 'Nuevo Núcleo' : 'Nueva Parada', location, routeId: 'route-1', type };
    
    set((s) => {
      const updates: any = { stops: [...s.stops, newStop], isEditMode: false };
      
      if (type === 'parada') {
        const nombres = ['Carlos', 'María', 'José', 'Ana', 'Luis', 'Sofía', 'Miguel', 'Laura', 'Pedro', 'Carmen'];
        const apellidos = ['Gómez', 'Pérez', 'Rodríguez', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Díaz', 'Torres', 'Ramírez'];
        
        const newStudents = [];
        const newUsers = [];
        
        for (let i = 0; i < 2; i++) {
           const name = nombres[Math.floor(Math.random() * nombres.length)];
           const surname = apellidos[Math.floor(Math.random() * apellidos.length)];
           const stdId = `std-auto-${Date.now()}-${i}`;
           const username = `${name.toLowerCase()}${surname.toLowerCase().substring(0, 3)}${Math.floor(Math.random()*100)}`;
           
           newStudents.push({ id: stdId, name, surname, status: 'waiting', stopId });
           newUsers.push({ id: `usr-${stdId}`, username, password: '123', role: 'estudiante', linkedId: stdId });
        }
        
        updates.students = [...s.students, ...newStudents];
        updates.users = [...s.users, ...newUsers];
      }
      
      return updates;
    });
    
    get().saveData();
  },
  
  updateStopLocation: (stopId, location) => {
    set((s) => ({ stops: s.stops.map(st => st.id === stopId ? { ...st, location } : st) }));
    get().saveData();
  },
  updateStopName: (stopId, name) => {
    set((s) => ({ stops: s.stops.map(st => st.id === stopId ? { ...st, name } : st) }));
    get().saveData();
  },
  deleteStop: (stopId) => {
    set((s) => ({ stops: s.stops.filter(st => st.id !== stopId) }));
    get().saveData();
  },
  
  updateRoutePath: (routeId, path) => { set((s) => ({ routes: s.routes.map(r => r.id === routeId ? { ...r, path } : r) })); get().saveData(); }
}));

if (typeof window !== 'undefined') {
  useAppStore.getState().loadData(); 
  setInterval(() => { useAppStore.getState().loadData(); }, 2000);
}
