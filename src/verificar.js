const assert = require('node:assert/strict'); // Herramienta de pruebas incluida en Node.

const a = require('../../src/analitica');

const ventas = require('../../src/datos');

const catalogo = require('./catalogo');

const {generarVentas,enteroAzar} = require('../../src/generador');

const {ventasDiarias} = require('../../src/reporte');

const original = JSON.stringify(ventas); // Guarda una copia textual para detectar modificaciones.

function verificar(nombre, actual, esperado) {
  assert.deepEqual(actual, esperado); // Detiene el programa si los resultados difieren.
  console.log('OK:',nombre);
}

verificar('Total',a.totalVendido(ventas),985000);

verificar('Unidades',a.unidadesVendidas(ventas),21);

verificar('Mayor',a.ventaMayor(ventas).id,10);

verificar('Ticket',a.ticketPromedio(ventas),985000/11);

verificar('Total métodos',a.totalVendidoM(ventas),a.totalVendido(ventas));

verificar('Unidades métodos',a.unidadesVendidasM(ventas),a.unidadesVendidas(ventas));

verificar('Ciudad métodos',a.ventasPorCiudadM(ventas,' medellín '),356000);

verificar('Ciudad normalizada',a.ventasPorCiudad(ventas,' MEDELLÍN '),356000);

verificar('Ciudades sin duplicados',Object.keys(a.totalPorCiudad(ventas)).length,4);

verificar('Bogotá normalizada',a.totalPorCiudad([{
  ...ventas[1],ciudad:' Bogotá '},{
    ...ventas[1],ciudad:'bogotá'}]).Bogotá,52000);

verificar('Ticket vacío',a.ticketPromedio([]),0);

verificar('Ticket sin unidades',a.ticketPromedio([ventas[7]]),0);

verificar('Mayor vacío',a.ventaMayor([]),null);

verificar('Una venta',a.ventaMayor([ventas[0]]),ventas[0]);

verificar('Día vacío',a.ventasDelDia(ventas,'2026-10-01'),[]);

verificar('Top 3',a.topProductosPorValor(ventas,3).map(v=>v.total),[294000,225000,190000]);

for (const conjunto of [ventas,generarVentas(5000)]) { // Compara conjuntos sin depender del orden.
  const esperado = a.clientesRecurrentes(conjunto).sort();
  verificar('Set vs original',a.clientesRecurrentesSet(conjunto).sort(),esperado);
  verificar('Map vs original',a.clientesRecurrentesMap(conjunto).sort(),esperado);
}

verificar('Recurrentes oficiales',a.clientesRecurrentesSet(ventas).sort(),['C01','C02','C03']);

const grandes = generarVentas(10000);

verificar('Cadena vs pasada',a.totalCiudadCadena(grandes,'Cali'),a.totalCiudadUnaPasada(grandes,'Cali'));

for (const monto of [87000,61000,1]) {
  const par = a.comboRegalo(catalogo,monto);
  verificar('Combo '+monto,par?par[0].precio+par[1].precio:null,monto===1?null:monto);
  verificar('Combo bruto '+monto,Boolean(a.comboRegaloBruto(catalogo,monto)),Boolean(par));
}

verificar('Cliente único',a.primerClienteUnico(ventas),'C04');

verificar('Estrellas por ciudad',a.productoEstrellaPorCiudad(ventas).length,4);

verificar('Desempate',a.productoEstrellaPorCiudad([{...ventas[0]},{...ventas[0],producto:'Otro'}])[0].producto,ventas[0].producto);

for (const dias of [ventasDiarias,Array.from({length:100000},()=>enteroAzar(1000))]) {
  verificar('Ventana vs fuerza bruta',a.mejorSemana(dias,7),a.mejorSemanaBruta(dias,7));
}

verificar('Ventana inválida',a.mejorSemana([1,2],3),null);

for (const [presupuesto,esperado] of [[100000,97000],[140000,140000],[40000,null]]) {
  const par=a.parMasCercano(catalogo,presupuesto);
  verificar('Presupuesto '+presupuesto,par?par[0].precio+par[1].precio:null,esperado);
}
verificar('Generador vacío',generarVentas(0),[]);

verificar('Generador tamaño',grandes.length,10000);

verificar('Generador válido',grandes.every(v=>v.cantidad>=1&&v.cantidad<=5&&catalogo.some(p=>p.producto===v.producto&&p.precio===v.precio)),true);

verificar('Datos sin modificaciones',JSON.stringify(ventas),original);
