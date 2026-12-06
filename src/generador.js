const catalogo = require('./catalogo'); // Importa productos y precios asociados.
const ciudades = ['Medellín','Bogotá','Cali','Pereira',' medellín ']; // Incluye variantes para probar normalización.
function enteroAzar(max) {
  return Math.floor(Math.random() * max); // Produce un entero entre cero y max-1.
}
function generarVentas(n) {
  if (!Number.isSafeInteger(n) || n < 0) throw new Error('n debe ser un entero no negativo');
  const ventas = []; // Arreglo que recibirá los objetos generados.
  const clientes = Math.max(1, Math.floor(n/3)); // Al menos un cliente si hay pocas ventas.
  for (let i=0; i<n; i++) {
    const p = catalogo[enteroAzar(catalogo.length)]; // Elige un producto y su precio real.
    ventas.push({
      id:i+1, // Identificador consecutivo.
      fecha:`2026-09-${String(i%30+1).padStart(2,'0')}`, // Reparte registros entre los 30 días de septiembre.
      cliente:`C${String(enteroAzar(clientes)+1).padStart(2,'0')}`, // Identificador aleatorio.
      producto:p.producto,
      ciudad:ciudades[enteroAzar(ciudades.length)],
      cantidad:enteroAzar(5)+1, // Entre 1 y 5 unidades.
      precio:p.precio
    });
  }
  return ventas;
}
module.exports = {generarVentas, enteroAzar};
