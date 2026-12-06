// DÍA 1: indicadores básicos. Las funciones no modifican las ventas originales.
function valorVenta(venta) {
  return venta.cantidad * venta.precio; // Multiplica unidades por precio unitario.
}
function normalizarCiudad(ciudad) {
  const texto = ciudad.trim().toLowerCase(); // Elimina espacios externos y diferencias de mayúsculas.
  return texto.charAt(0).toUpperCase() + texto.slice(1); // Presentación uniforme.
}
function totalVendido(ventas, contador) {
  let total = 0; // Acumulador monetario.
  for (const venta of ventas) { // Visita cada objeto una vez.
    if (contador) contador.ops++; // Instrumentación opcional: cuenta una visita.
    total += valorVenta(venta); // Conserva la suma anterior y agrega la venta.
  }
  return total; // Devuelve el acumulado después del ciclo.
}
function unidadesVendidas(ventas) {
  let total = 0; // Acumulador de unidades.
  for (const venta of ventas) total += venta.cantidad; // Suma cantidades.
  return total;
}
function ventaMayor(ventas, contador) {
  let mayor = null; // No existe una venta mayor al comenzar.
  for (const venta of ventas) {
    if (contador) contador.ops++; // Cuenta la visita.
    if (mayor === null) mayor = venta; // La primera venta se convierte en referencia.
    else {
      if (contador) contador.ops++; // Cuenta la comparación de importes.
      if (valorVenta(venta) > valorVenta(mayor)) mayor = venta; // Actualiza solo si supera el máximo.
    }
  }
  return mayor; // Devuelve el objeto completo o null si no hay ventas.
}
function ventasValidas(ventas) {
  let validas = 0; // Contador de registros con unidades positivas.
  for (const venta of ventas) if (venta.cantidad > 0) validas++;
  return validas;
}
function ticketPromedio(ventas) {
  const validas = ventasValidas(ventas); // Denominador: registros válidos, no unidades.
  if (validas === 0) return 0; // Evita dividir cero entre cero.
  return totalVendido(ventas) / validas;
}
function ventasPorCiudad(ventas, ciudad) {
  return totalCiudadUnaPasada(ventas, ciudad); // Reutiliza la solución sin arreglos temporales.
}
function totalVendidoM(ventas) {
  return ventas.map(valorVenta).reduce((total, valor) => total + valor, 0); // Transforma y suma.
}
function unidadesVendidasM(ventas) {
  return ventas.map(v => v.cantidad).reduce((total, cantidad) => total + cantidad, 0);
}
function ventasPorCiudadM(ventas, ciudad) {
  const clave = normalizarCiudad(ciudad); // Normaliza la consulta una sola vez.
  return ventas.filter(v => normalizarCiudad(v.ciudad) === clave) // Selecciona coincidencias.
    .map(valorVenta) // Convierte cada objeto en su importe.
    .reduce((total, valor) => total + valor, 0); // Suma desde cero.
}
function totalPorCiudad(ventas, contador) {
  return ventas.reduce((acc, venta) => { // El acumulador es un objeto de grupos.
    if (contador) contador.ops++; // Cuenta una visita.
    const ciudad = normalizarCiudad(venta.ciudad); // Evita grupos duplicados por escritura.
    acc[ciudad] = (acc[ciudad] ?? 0) + valorVenta(venta); // Si no existe, empieza en cero.
    return acc; // Entrega el objeto a la siguiente iteración.
  }, Object.create(null)); // Diccionario sin propiedades heredadas.
}
function unidadesPorProducto(ventas) {
  return ventas.reduce((acc, v) => {
    acc[v.producto] = (acc[v.producto] ?? 0) + v.cantidad; // Agrupa unidades por nombre.
    return acc;
  }, Object.create(null));
}
function topProductosPorValor(ventas, k) {
  const grupos = ventas.reduce((acc, v) => {
    acc[v.producto] = (acc[v.producto] ?? 0) + valorVenta(v); // Acumula ingresos por producto.
    return acc;
  }, Object.create(null));
  const filas = Object.entries(grupos).map(([producto, total]) => ({producto, total})); // Convierte pares en objetos.
  return filas.sort((a,b) => b.total - a.total).slice(0, Math.max(0,k)); // Ordena solo el arreglo nuevo y toma k.
}
function ventasDelDia(ventas, fecha) {
  return ventas.filter(v => v.fecha === fecha); // Conserva las ventas de la fecha exacta.
}
// DÍA 2: medición y comparación de estrategias.
function primeraVenta(ventas, contador) {
  if (contador) contador.ops++; // Un acceso, independientemente del tamaño.
  return ventas[0] ?? null;
}
function clientesRecurrentes(ventas) {
  const recurrentes = []; // Guarda clientes sin repetir.
  for (let i = 0; i < ventas.length; i++) { // Selecciona una venta.
    for (let j = i + 1; j < ventas.length; j++) { // Compara con las ventas posteriores.
      if (ventas[i].cliente === ventas[j].cliente && !recurrentes.includes(ventas[i].cliente)) {
        recurrentes.push(ventas[i].cliente); // Agrega solo si coincide y no estaba registrado.
      }
    }
  }
  return recurrentes;
}
function totalCiudadCadena(ventas, ciudad) {
  const clave = normalizarCiudad(ciudad);
  return ventas.map(v => ({...v, ciudad: normalizarCiudad(v.ciudad)})) // Copia y normaliza.
    .filter(v => v.ciudad === clave) // Crea un arreglo de coincidencias.
    .map(valorVenta) // Crea otro arreglo de importes.
    .reduce((a,b) => a+b, 0); // Suma sin crear otro arreglo.
}
function totalCiudadUnaPasada(ventas, ciudad) {
  const clave = normalizarCiudad(ciudad);
  let total = 0; // Solo guarda el acumulador.
  for (const v of ventas) if (normalizarCiudad(v.ciudad) === clave) total += valorVenta(v);
  return total;
}
// DÍA 3: estructuras de búsqueda y técnicas de recorrido.
function clientesRecurrentesSet(ventas) {
  const vistos = new Set(); // Guarda clientes encontrados anteriormente.
  const recurrentes = new Set(); // Evita duplicados automáticamente.
  for (const v of ventas) {
    if (vistos.has(v.cliente)) recurrentes.add(v.cliente); // Segunda aparición o posterior.
    else vistos.add(v.cliente); // Primera aparición.
  }
  return [...recurrentes]; // Convierte el conjunto en arreglo.
}
function comprasPorCliente(ventas) {
  const compras = new Map(); // Clave: cliente; valor: número de registros.
  for (const v of ventas) compras.set(v.cliente, (compras.get(v.cliente) ?? 0) + 1);
  return compras;
}
function clientesRecurrentesMap(ventas) {
  const resultado = []; // Guarda clientes con más de una compra registrada.
  for (const [cliente, cantidad] of comprasPorCliente(ventas)) {
    if (cantidad > 1) resultado.push(cliente);
  }
  return resultado;
}
function comboRegaloBruto(catalogo, valor) {
  for (let i=0; i<catalogo.length; i++) {
    for (let j=i+1; j<catalogo.length; j++) { // No reutiliza el mismo producto.
      if (catalogo[i].precio + catalogo[j].precio === valor) return [catalogo[i], catalogo[j]];
    }
  }
  return null; // No existe un par.
}
function comboRegalo(catalogo, valor) {
  const vistos = new Map(); // Clave: precio; valor: producto ya visitado.
  for (const p of catalogo) {
    const falta = valor - p.precio; // Calcula el complemento necesario.
    if (vistos.has(falta)) return [vistos.get(falta), p]; // Encuentra el par sin buscar en todo el catálogo.
    vistos.set(p.precio, p); // Guarda el producto después de consultar para no usarlo dos veces.
  }
  return null;
}
function productoEstrellaPorCiudad(ventas) {
  const ciudades = new Map(); // Cada ciudad contiene su propio Map de frecuencias.
  for (const v of ventas) {
    const ciudad = normalizarCiudad(v.ciudad);
    if (!ciudades.has(ciudad)) ciudades.set(ciudad, new Map()); // Crea el grupo si falta.
    const productos = ciudades.get(ciudad); // Recupera el Map interno.
    productos.set(v.producto, (productos.get(v.producto) ?? 0) + 1); // Cuenta apariciones, no unidades.
  }
  const resultado = [];
  for (const [ciudad, productos] of ciudades) {
    let estrella = null; // Todavía no hay máximo.
    let frecuencia = 0;
    for (const [producto, veces] of productos) {
      if (veces > frecuencia) { // En empate conserva el primero registrado.
        estrella = producto;
        frecuencia = veces;
      }
    }
    resultado.push({ciudad, producto: estrella, frecuencia});
  }
  return resultado;
}
function primerClienteUnico(ventas) {
  const compras = comprasPorCliente(ventas); // Primer recorrido: cuenta apariciones.
  for (const v of ventas) if (compras.get(v.cliente) === 1) return v.cliente; // Segundo recorrido: respeta orden original.
  return null;
}
function mejorSemanaBruta(dias, k) {
  if (!Number.isInteger(k) || k < 1 || k > dias.length) return null; // Valida tamaño de ventana.
  let mejor = {total: -Infinity, inicio: 1}; // Inicio expresado como día, no índice.
  for (let i=0; i<=dias.length-k; i++) {
    let suma = 0; // Reinicia la suma para cada bloque.
    for (let j=i; j<i+k; j++) suma += dias[j]; // Recalcula los k días.
    if (suma > mejor.total) mejor = {total:suma, inicio:i+1};
  }
  return mejor;
}
function mejorSemana(dias, k) {
  if (!Number.isInteger(k) || k < 1 || k > dias.length) return null;
  let suma = 0; // Total de la ventana actual.
  for (let i=0; i<k; i++) suma += dias[i]; // Construye la primera ventana.
  let mejor = {total:suma, inicio:1};
  for (let i=k; i<dias.length; i++) {
    suma += dias[i] - dias[i-k]; // Entra un día y sale el más antiguo.
    if (suma > mejor.total) mejor = {total:suma, inicio:i-k+2}; // Convierte índice a día.
  }
  return mejor;
}
function parMasCercano(precios, presupuesto) {
  const ordenados = [...precios].sort((a,b) => a.precio-b.precio); // Copia antes de ordenar.
  let izq = 0; // Producto más barato disponible.
  let der = ordenados.length-1; // Producto más caro disponible.
  let mejor = null; // No existe un par válido todavía.
  let maximo = -Infinity;
  while (izq < der) { // Los productos deben ocupar posiciones distintas.
    const suma = ordenados[izq].precio + ordenados[der].precio;
    if (suma > presupuesto) der--; // Reduce el precio si supera el presupuesto.
    else {
      if (suma > maximo) { // Guarda la mejor combinación válida.
        maximo = suma;
        mejor = [ordenados[izq], ordenados[der]];
      }
      izq++; // Intenta acercarse más al presupuesto.
    }
  }
  return mejor;
}
// Exportamos las funciones para que otros archivos puedan utilizarlas con require.
module.exports = {valorVenta,normalizarCiudad,totalVendido,unidadesVendidas,ventaMayor,ventasValidas,ticketPromedio,ventasPorCiudad,totalVendidoM,unidadesVendidasM,ventasPorCiudadM,totalPorCiudad,unidadesPorProducto,topProductosPorValor,ventasDelDia,primeraVenta,clientesRecurrentes,totalCiudadCadena,totalCiudadUnaPasada,clientesRecurrentesSet,comprasPorCliente,clientesRecurrentesMap,comboRegaloBruto,comboRegalo,productoEstrellaPorCiudad,primerClienteUnico,mejorSemanaBruta,mejorSemana,parMasCercano};
