const {performance} = require('node:perf_hooks'); // Reloj de alta resolución en milisegundos.

const a = require('../../src/analitica');

const {generarVentas,enteroAzar} = require('../../src/generador');

const {reporteV01,reporteV10} = require('../../src/reporte');

const catalogo = require('./catalogo');

const fs = require('node:fs'); // Permite guardar evidencia de las mediciones.

const path = require('node:path');

function medir(nombre, fn) {
  console.time(nombre); // Inicia el cronómetro solicitado en el reto.
  const inicio = performance.now();

  fn(); // Ejecuta solamente el trabajo que queremos medir.
  const ms = performance.now()-inicio;
  console.timeEnd(nombre);
  return Number(ms.toFixed(4)); // Devuelve un número para construir tablas.
}

function sinSalida(fn) {
  const log = console.log, table = console.table; // Conserva las funciones originales.
  try { console.log=()=>{}; console.table=()=>{}; fn(); } // Mide cálculo y formato sin ruido de terminal.
  finally { console.log=log; console.table=table; } // Restaura incluso si ocurre un error.
}

const evidencia = {node:process.version,fecha:new Date().toISOString(),operaciones:[],lento:[],recurrentes:[],reportes:[],funciones:[]};
for (const n of [100,1000,10000,100000]) {
  const ventas = generarVentas(n); // Genera una sola entrada compartida.
  const fila = {n};
  for (const nombre of ['totalVendido','ventaMayor','totalPorCiudad','primeraVenta']) {
    const contador = {ops:0}; // Reinicia el contador para cada función.
    a[nombre](ventas,contador); // La función modifica el objeto recibido.
    fila[nombre]=contador.ops;
  }
  evidencia.operaciones.push(fila);
}

console.table(evidencia.operaciones);
for (const n of [1000,2000,4000,8000,16000]) {
  const ventas=generarVentas(n);
  evidencia.lento.push({n,ms:medir('Original '+n,()=>a.clientesRecurrentes(ventas)),pares:n*(n-1)/2});
}

console.table(evidencia.lento);

const base=evidencia.lento.at(-1); // Usa la medición más grande como referencia.

evidencia.proyeccion=[100000,1000000].map(n=>({n,ms:base.ms*(n/base.n)**2})); // Modelo cuadrático aproximado.

console.table(evidencia.proyeccion);
// Se omite la prueba lenta de 100.000 por seguridad de ejecución; la estimación no garantiza su duración.

for (const n of [1000,10000,100000]) {
  const ventas=generarVentas(n);
  evidencia.recurrentes.push({n,original:n<=10000?medir('Bruta '+n,()=>a.clientesRecurrentes(ventas)):null,set:medir('Set '+n,()=>a.clientesRecurrentesSet(ventas)),map:medir('Map '+n,()=>a.clientesRecurrentesMap(ventas))});
  if(n>=10000) evidencia.reportes.push({n,v01:medir('v0.1 '+n,()=>sinSalida(()=>reporteV01(ventas))),v10:medir('v1.0 '+n,()=>sinSalida(()=>reporteV10(ventas)))});
}

console.table(evidencia.recurrentes); console.table(evidencia.reportes);

const ventas=generarVentas(10000);
const dias=Array.from({length:100000},()=>enteroAzar(1000));
for (const [nombre,fn] of Object.entries(a)) {
  // Prepara argumentos según la responsabilidad de cada función.
  const args = nombre==='valorVenta'?[ventas[0]]:nombre==='normalizarCiudad'?[' Cali ']:nombre.startsWith('comboRegalo')?[catalogo,87000]:nombre==='parMasCercano'?[catalogo,100000]:nombre.startsWith('mejorSemana')?[dias.slice(0,10000),7]:nombre==='topProductosPorValor'?[ventas,3]:nombre==='ventasDelDia'?[ventas,'2026-09-01']:['ventasPorCiudad','ventasPorCiudadM','totalCiudadCadena','totalCiudadUnaPasada'].includes(nombre)?[ventas,'Cali']:[ventas];
  evidencia.funciones.push({nombre,ms:medir(nombre,()=>fn(...args))});
}

evidencia.ventana={bruta:medir('Ventana bruta 100000',()=>a.mejorSemanaBruta(dias,7)),optimizada:medir('Ventana rápida 100000',()=>a.mejorSemana(dias,7))};
fs.writeFileSync(path.join(__dirname,'../mediciones.json'),JSON.stringify(evidencia,null,2)); // Guarda resultados reales de esta ejecución.
