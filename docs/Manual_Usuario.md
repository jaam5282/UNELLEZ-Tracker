# Manual de Usuario - UNELLEZ Tracker

## 1. Introducción al Sistema
**UNELLEZ Tracker** es una plataforma web inteligente diseñada para la gestión, monitorización y seguimiento de unidades de transporte de la Universidad Nacional Experimental de los Llanos Occidentales Ezequiel Zamora (UNELLEZ), específicamente en el Núcleo San Carlos.
El sistema permite que las autoridades administren la flota y que los estudiantes visualicen en tiempo real dónde viene su transporte.

## 2. Tipos de Usuarios y Roles

El sistema clasifica el acceso en cuatro roles fundamentales:

1. **Administrador**: Tiene el control maestro de la plataforma.
   - Puede ver el mapa completo.
   - Puede agregar, modificar y eliminar autobuses.
   - Puede agregar, modificar y eliminar paradas de la ciudad y núcleos.
   - Puede asignar qué paradas específicas recorrerá cada autobús.
   - Puede controlar la "Demostración Inteligente" para poner los autobuses en marcha.
2. **Estudiante**: Usuario de consulta.
   - Posee un panel dividido donde visualiza las paradas, quiénes están esperando, y un mapa.
   - Solo puede visualizar los movimientos en tiempo real, no puede modificar nada.
3. **Monitor**: Personal de apoyo de la universidad.
   - Visualiza listas y estados, pero tiene capacidades restringidas de edición (en la versión actual funciona como un espectador avanzado).
4. **Chofer**: Personal de transporte.
   - En una fase futura, ingresará al sistema para "Iniciar" su ruta, indicando que el autobús está en camino.

---

## 3. Guía Paso a Paso: Funciones del Administrador

Para acceder como administrador, utilice las siguientes credenciales en la pantalla de inicio:
- **Usuario**: `admin`
- **Contraseña**: `123`

Al ingresar, se topará con la pantalla principal dividida en dos secciones: **El Mapa Interactivo** (arriba) y los **Paneles de Control** (abajo).

### 3.1. Gestión del Mapa (Modo Edición)
Para modificar el terreno de juego, ubique el botón **"✏️ Modo Edición"** en la esquina superior izquierda del mapa.
- **Crear el Núcleo (Universidad)**: Seleccione el botón verde "Núcleo". Luego haga clic en cualquier lugar del mapa donde se ubica la universidad. (El sistema permite tener solo 1 núcleo activo como base principal).
- **Crear Paradas**: Seleccione el botón rojo "Parada". Haga clic en la calle del mapa donde desea crear una parada.
  - *Nota*: Al crear una parada, el sistema inyecta automáticamente a 2 estudiantes ficticios esperando en ella para propósitos de prueba.
- **Renombrar Paradas**: Haga clic sobre el ícono de una parada existente (con el Modo Edición encendido) y presione el botón azul "Renombrar". Escriba el nuevo nombre y acepte.
- **Eliminar Paradas**: Haga clic sobre la parada y presione el botón rojo "Eliminar Parada".
- **Mover Paradas**: Simplemente haga clic sobre la parada y arrástrela por el mapa hasta su nueva ubicación.

*(Importante: Al terminar de modificar sus paradas, vuelva a presionar el botón de Modo Edición para apagarlo y evitar clics accidentales).*

### 3.2. Gestión de Flota y Choferes
Desplácese hacia abajo hasta el panel "Flota y Choferes".
- **Añadir un Autobús**: Presione "+ Añadir Unidad". Escriba la Placa (ej. ABC-123), nombre del Chofer, y asigne un color al vehículo. Al guardar, el autobús se creará instantáneamente y se estacionará por defecto en el Núcleo Universitario.
- **Asignar Rutas a un Autobús (Independencia de unidades)**: 
  1. Ubique el autobús en la lista y presione **"Editar"**.
  2. Verá una sección llamada "Paradas Asignadas" con múltiples casillas de verificación (Checkboxes).
  3. Seleccione únicamente las paradas por donde quiere que pase ese autobús.
  4. Presione Guardar. El sistema trazará de inmediato una ruta única para ese autobús en el mapa.

### 3.3. Uso de la Demostración Inteligente
Para probar la logística de su sistema:
1. Asegúrese de tener al menos 1 núcleo, 1 parada y 1 autobús creado.
2. Presione el botón azul **"🚀 Iniciar Demo Inteligente"**.
3. **¿Qué ocurre?** 
   - Todos los autobuses se teletransportan al núcleo universitario.
   - Comienzan a moverse automáticamente por las calles reales de San Carlos trazando la curva de las vías (gracias al ruteo inteligente).
   - Al pasar cerca de una parada asignada, los estudiantes pasarán de estar "Esperando" a estar "A Bordo" del autobús.
   - Al llegar de vuelta a la universidad, los estudiantes se bajan.
4. Para detener la animación, presione **"⏹ Detener Demo"**.

### 3.4. Ayudas Visuales (Iluminación de rutas)
Cuando hay muchos autobuses, el mapa puede llenarse de líneas de colores.
- Si hace **clic sobre un Autobús** (ícono azul 🚌), su ruta específica se iluminará en naranja grueso y las demás se oscurecerán.
- Si hace **clic sobre un Estudiante** (ícono amarillo 🚶), se iluminarán las rutas de los autobuses que van a pasar por la parada de ese estudiante.

---

## 4. Guía Paso a Paso: Vista de Estudiante
Si desea probar qué ven los estudiantes, presione el botón "Salir" (arriba a la derecha) e inicie sesión con un usuario de estudiante (el script genera usuarios como `carlosgom32` con clave `123`, los cuales puede consultar en la base de datos).
- El estudiante **no puede modificar nada**.
- En la parte superior, verá una lista con todos los estudiantes esperando y otra con los que ya están en el autobús. (Estas listas tienen una barra deslizadora o "scroll" para no ocupar toda la pantalla).
- En el mapa podrá monitorear en tiempo real cómo se mueven los autobuses creados por el administrador.
- Posee un botón flotante verde 🎓 que permite centrar inmediatamente la cámara sobre la universidad si se pierde en el mapa.
