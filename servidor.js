// Servidor Simple para GameTracker
// Sin complicaciones - código básico

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

// Base de datos en memoria
let juegos = [];
let proximoId = 1;

// Crear servidor
const servidor = http.createServer((req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Rutas API
  if (req.url === '/api/juegos' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(juegos));
    return;
  }

  if (req.url === '/api/juegos' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const datos = JSON.parse(body);
        const juego = {
          id: proximoId++,
          titulo: datos.titulo || 'Sin título',
          genero: datos.genero || 'No especificado',
          anio: datos.anio || 2024,
          desarrollador: datos.desarrollador || 'Desconocido',
          fechaAgregado: new Date().toLocaleDateString('es-ES')
        };
        juegos.push(juego);
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(juego));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Error' }));
      }
    });
    return;
  }

  if (req.url.startsWith('/api/juegos/') && req.method === 'DELETE') {
    const id = parseInt(req.url.split('/')[3]);
    const index = juegos.findIndex(j => j.id === id);
    if (index !== -1) {
      juegos.splice(index, 1);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    } else {
      res.writeHead(404);
      res.end('No encontrado');
    }
    return;
  }

  // Servir HTML
  if (req.url === '/' || req.url === '') {
    const filePath = path.join(__dirname, '..', 'public', 'index.html');
    fs.readFile(filePath, 'utf8', (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Archivo no encontrado: ' + filePath);
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data);
      }
    });
    return;
  }

  // Otros archivos estáticos
  const filePath = path.join(__dirname, '..', 'public', req.url);
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('No encontrado');
    } else {
      let tipo = 'application/octet-stream';
      if (req.url.endsWith('.html')) tipo = 'text/html';
      if (req.url.endsWith('.css')) tipo = 'text/css';
      if (req.url.endsWith('.js')) tipo = 'application/javascript';
      res.writeHead(200, { 'Content-Type': tipo });
      res.end(data);
    }
  });
});

servidor.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║  🎮 GameTracker - Servidor Simple    ║');
  console.log('║                                        ║');
  console.log(`║  Abre: http://localhost:${PORT}          ║`);
  console.log('║                                        ║');
  console.log('╚════════════════════════════════════════╝\n');
});
