# Manual Técnico - UNELLEZ Tracker

Este manual está diseñado para desarrolladores, auditores de código y administradores de sistemas que deseen comprender a fondo la arquitectura, el flujo de datos y el funcionamiento subyacente del sistema **UNELLEZ Tracker**.

---

## 1. Arquitectura del Sistema y Tecnologías Base

El sistema opera bajo un modelo Cliente-Servidor unificado gracias a los App Routers de Next.js.
- **Frontend (Cliente)**: Desarrollado en **React 18** bajo el framework **Next.js 14**. Se encarga del renderizado de la UI, el mapa geoespacial y la lógica de estado en memoria.
- **Backend (Servidor)**: APIs integradas en Next.js (Rutas API en `src/app/api/...`) ejecutándose en entorno Node.js, sirviendo de puente para operaciones de Lectura/Escritura en disco duro.
- **Estilos**: Tailwind CSS apoyado de un archivo `globals.css` nativo con variables CSS y diseño Glassmorphism (paneles traslúcidos).
- **Cartografía y Ruteo**:
  - `Leaflet` + `react-leaflet`: Librería de renderizado de mapas por capas. 
  - Tiles provistos por OpenStreetMap.
  - Generación de geometría de rutas viales exactas provistas por la API pública **Project OSRM** (Open Source Routing Machine).

---

## 2. Gestión de Estado Global (Zustand)

Toda la lógica de datos reside en el archivo `src/store/useAppStore.ts` utilizando la librería Zustand.

### 2.1 Flujo de Sincronización
- **`loadData`**: Función que ejecuta un HTTP GET a `/api/db`. Si falla (Error 500) o si hay procesos de guardado activos, ignora la actualización para evitar contaminar la memoria del cliente.
- **`saveData`**: Función que realiza un HTTP POST a `/api/db`. Implementa un **Debouncing de 1000ms**. Esto significa que si ocurren cambios muy veloces en el cliente (como en la Demo), el sistema esperará 1 segundo antes de enviar toda la carga al servidor para no colapsar la red ni el disco.

### 2.2 Entidades del Store
- `users`: Credenciales de acceso.
- `stops`: Paradas geográficas (Tipo `parada` o `nucleo`). Contienen coordenadas `[lat, lng]`.
- `buses`: Unidades de transporte. Contienen `assignedStops` (array de IDs de las paradas por las que pasa), `location` actual y progreso (`routeProgressIdx`).
- `students`: Estado de los pasajeros (`waiting` o `onbus`). Vinculados a un `stopId` y a un `busId`.

---

## 3. Lógica de "Smart Demo" (Demostración Inteligente)

Para propósitos académicos, el sistema incluye un simulador integrado.
1. Al pulsar `startDemo`, el `useAppStore` localiza el Núcleo y **fuerza las coordenadas (location)** de todos los autobuses hacia el núcleo y pone su `routeProgressIdx` en 0.
2. En `MapComponent.tsx` se dispara un `useEffect` basado en un `setInterval` de 500ms.
3. **Optimización de React**: Este bucle no utiliza las variables de estado reactivas directamente, sino que llama a `useAppStore.getState()` para leer la versión más reciente en memoria sin obligar a redibujar todo el componente cada iteración.
4. **Avance Geográfico**: El bucle extrae el siguiente punto de coordenada provisto por OSRM (la ruta que sigue las calles reales) y actualiza la posición del autobús.
5. **Detección de Proximidad**: Si el bus pasa a menos de `0.001` grados cartesianos de una de sus paradas asignadas, dispara los eventos `boardBus` (subir estudiantes esperando) o `alightBus` (si llegó al núcleo, baja a todos).

---

## 4. API Backend y Base de Datos Plana (`route.ts`)

Para evitar configuraciones complejas de Postgres o MongoDB, el sistema emplea una base de datos local JSON (`database.json`).

### Prevención de Corrupción de Datos (Bloqueos de Windows)
Debido a la alta frecuencia de guardados que dispara la Demostración Inteligente, se aplicaron medidas de mitigación contra fallos de I/O en sistemas Windows:
- **Escritura Atómica en POST**: Cuando el cliente guarda datos, el servidor escribe en un archivo temporal de nombre único: ``database.${Date.now()}.${Math.random()}.tmp``. Una vez finalizada la escritura, el servidor ejecuta `fs.rename` para reemplazar la base de datos oficial. Esto previene que una lectura concurrente obtenga un archivo corrupto a medio escribir.
- **Manejo de Errores en GET**: Si ocurre un fallo de parseo al leer `database.json`, el servidor devuelve un estatus `HTTP 500`, y el cliente descarta esa lectura. Únicamente si la base de datos no existe físicamente (`ENOENT`), el sistema genera una plantilla de inicio.

---

## 5. Acceso Remoto vía Red Local (LAN) y Dispositivos Móviles

Para demostraciones prácticas, es totalmente factible abrir este sistema **desde un teléfono celular inteligente**. Next.js genera un entorno web totalmente responsivo.

### Instrucciones para probarlo en el teléfono:
1. Conecte su computadora y su teléfono celular inteligente a la **misma red Wi-Fi** (puede ser compartiendo datos del celular a la PC).
2. Abra la consola en su computadora, asegúrese de estar en la carpeta `unellez-tracker` y arranque el servidor con `npm run dev`.
3. Busque la **Dirección IP local** de su computadora (En Windows, abra otra consola y escriba `ipconfig`, busque la dirección "IPv4" que suele empezar por `192.168...`).
4. Abra el navegador Safari o Chrome en su celular.
5. Ingrese la dirección IP seguida del puerto 3000. **Ejemplo: `http://192.168.1.15:3000`**
6. ¡Listo! Verá la plataforma en su teléfono y podrá loguearse como Estudiante mientras el Administrador (desde la laptop) mueve los autobuses.

---

## 6. Demostraciones Offline (Sin Acceso a Internet)

### Consideraciones Técnicas Importantes
Este software depende de dos APIs externas alojadas en la nube que requieren conexión a internet para funcionar correctamente:
1. **Los Mapas Base (Tiles)**: Los "bloques" de mapa dibujados provienen de OpenStreetMap.
2. **Las Geometrías Viales**: Las rutas precisas de calle por calle son calculadas por los servidores de OSRM en tiempo real.

### ¿Qué sucede si presento sin Internet?
Si ejecuta el software sin estar conectado a internet:
- **El fondo del mapa se mostrará en color gris sólido** (porque no podrá descargar las imágenes satelitales/calles).
- **Las rutas (líneas) no se dibujarán**, dado que OSRM no podrá enviar las matemáticas de las calles. Los autobuses se quedarán estáticos aunque inicie la Demostración, porque no saben qué ruta seguir.

**Recomendación de Oro**: Para una demostración universitaria impecable, la recomendación técnica es **compartir Wi-Fi ("Datos Móviles" / "Hotspot")** desde el celular del ponente hacia la laptop, únicamente durante los 10 minutos de la exposición. El software consume muy pocos datos (menos de 5MB) ya que solo carga texto JSON y unas cuantas baldosas de mapas.
