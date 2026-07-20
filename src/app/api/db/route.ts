import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.json');

const defaultData = {
  users: [
    { id: 'usr-admin', username: 'admin', password: '123', role: 'admin' },
    { id: 'usr-monitor', username: 'monitor', password: '123', role: 'monitor' },
    { id: 'usr-driver-1', username: 'chofer1', password: '123', role: 'conductor', linkedId: 'bus-1' },
    { id: 'usr-std-1', username: 'estudiante1', password: '123', role: 'estudiante', linkedId: 'std-1' },
  ],
  buses: [
    {
      id: 'bus-1',
      plate: 'SC-UNELLEZ',
      color: 'Verde y Blanco',
      driverId: 'usr-driver-1',
      driverName: 'Pedro Luis',
      photoUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=300&q=80',
      location: [9.6500, -68.5833],
      capacity: 40,
      routeId: 'route-1',
      active: true,
      isRouteStarted: false,
    }
  ],
  students: [
    { id: 'std-1', name: 'Ana', surname: 'Pérez', status: 'waiting', stopId: 'stop-1' },
    { id: 'std-2', name: 'Luis', surname: 'Gómez', status: 'waiting', stopId: 'stop-1' },
    { id: 'std-3', name: 'María', surname: 'Rojas', status: 'waiting', stopId: 'stop-2' },
  ],
  routes: [
    {
      id: 'route-1',
      name: 'Ruta San Carlos Centro - UNELLEZ',
      path: [
        [9.6600, -68.5800],
        [9.6550, -68.5810],
        [9.6500, -68.5833]
      ]
    }
  ],
  stops: [
    { id: 'stop-1', name: 'Plaza Bolívar (Centro)', location: [9.6600, -68.5800], routeId: 'route-1', type: 'parada' },
    { id: 'stop-2', name: 'Avenida Principal', location: [9.6550, -68.5810], routeId: 'route-1', type: 'parada' },
    { id: 'stop-unellez', name: 'UNELLEZ San Carlos', location: [9.6500, -68.5833], routeId: 'route-1', type: 'nucleo' },
  ]
};

export async function GET() {
  try {
    const data = await fs.readFile(dbPath, 'utf8');
    const parsed = JSON.parse(data);
    
    // Migración automática si es una base de datos antigua
    let modified = false;
    if (!parsed.users) {
      parsed.users = defaultData.users;
      modified = true;
    }
    
    // Forzar que las paradas tengan tipo si es DB vieja
    parsed.stops = parsed.stops.map((s: any) => ({
      ...s,
      type: s.type || (s.id === 'stop-unellez' ? 'nucleo' : 'parada')
    }));

    if (modified) {
      await fs.writeFile(dbPath, JSON.stringify(parsed, null, 2));
    }
    
    return NextResponse.json(parsed);
  } catch (error) {
    console.error("GET DB Error:", error);
    if ((error as any).code === 'ENOENT') {
      // Solo si el archivo NO existe, creamos los defaults
      await fs.writeFile(dbPath, JSON.stringify(defaultData, null, 2));
      return NextResponse.json(defaultData);
    }
    // Si falla por otra razón (archivo bloqueado o JSON incompleto por colisión de Windows), 
    // retornar error 500 para evitar que el cliente sobrescriba con defaults.
    return NextResponse.json({ error: 'Database locked or parsing failed' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    // Usar un sufijo temporal para escritura atómica (único para evitar colisiones)
    const tempPath = `${dbPath}.${Date.now()}.${Math.floor(Math.random()*10000)}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(data, null, 2));
    await fs.rename(tempPath, dbPath);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to write DB' }, { status: 500 });
  }
}
