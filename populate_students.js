const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'database.json');

const nombres = ['Carlos', 'María', 'José', 'Ana', 'Luis', 'Sofía', 'Miguel', 'Laura', 'Pedro', 'Carmen'];
const apellidos = ['Gómez', 'Pérez', 'Rodríguez', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Díaz', 'Torres', 'Ramírez'];

const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

try {
  if (fs.existsSync(dbPath)) {
    const data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    
    // Limpiar estudiantes generados previamente y sus usuarios asociados
    const oldGeneratedIds = data.students.filter(s => s.name === 'Estudiante' && s.surname.startsWith('Generado')).map(s => s.id);
    data.students = data.students.filter(s => !oldGeneratedIds.includes(s.id));
    data.users = data.users.filter(u => !oldGeneratedIds.includes(u.linkedId));
    
    // Add 2 students for every stop of type 'parada'
    const paradas = data.stops.filter(s => s.type === 'parada');
    
    paradas.forEach((parada, idx) => {
      for(let i=1; i<=2; i++) {
        const stdId = `std-auto-${Date.now()}-${idx}-${i}`;
        const name = randomItem(nombres);
        const surname = randomItem(apellidos);
        const username = `${name.toLowerCase()}${surname.toLowerCase().substring(0, 3)}${Math.floor(Math.random()*100)}`;
        
        data.students.push({ id: stdId, name: name, surname: surname, status: 'waiting', stopId: parada.id });
        data.users.push({ id: `usr-${stdId}`, username: username, password: '123', role: 'estudiante', linkedId: stdId });
      }
    });
    
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
    console.log("Estudiantes con nombres reales inyectados correctamente.");
  } else {
    console.log("No database.json found.");
  }
} catch (e) {
  console.error("Error", e);
}
