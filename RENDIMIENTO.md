# RENDIMIENTO — Café Origen v0.2 → v1.0

## Propósito y metodología

Este informe explica tiempo (trabajo al aumentar entradas) y espacio (memoria adicional), utilizando `n` para número de ventas, `p` para productos, `c` para clientes distintos, `r` para recurrentes, `q` para combinaciones ciudad-producto y `L` para longitud de una cadena. Las estructuras `Map`/`Set` se consideran de acceso de costo constante **esperado**, no garantía absoluta de cada operación. Los tiempos marcados como *medidos* vienen del archivo `mediciones.json`, que registra una ejecución de Node.js en un entorno de prueba; no son mediciones del computador del estudiante.

El generador y la entrada de 10.000 ventas son aleatorios. Un único resultado cronometrado es evidencia ilustrativa y puede fluctuar; para un informe más estable se recomienda repetición y mediana. Los conteos son deliberados: `totalVendido` y `totalPorCiudad` cuentan una visita por venta, `ventaMayor` cuenta además cada comparación del máximo y `primeraVenta` cuenta un acceso. Los tiempos de funciones corresponden a una ejecución dentro de una batería y no incluyen el costo de generar 10.000 registros.

## Tabla de funciones

| Función | Qué hace | Tiempo | Espacio adicional | Justificación | Tiempo medido (10.000 ventas o entrada propia) |
|---|---|---|---|---|---|
| `valorVenta` | Importe de un registro | O(1) | O(1) | Una multiplicación | 0.0242 ms (1 venta) |
| `normalizarCiudad` | Limpia un nombre de ciudad | O(L) | O(L) | Copia/cambia cadena de L caracteres; L acotada en pruebas | 0.0032 ms (1 ciudad) |
| `totalVendido` | Suma ingresos | O(n) | O(1) | Una pasada y acumulador | 0.3204 ms |
| `unidadesVendidas` | Suma unidades | O(n) | O(1) | Una pasada y acumulador | 0.0239 ms |
| `ventaMayor` | Busca el mayor importe | O(n) | O(1) | Mantiene referencia al máximo | 0.0327 ms |
| `ventasValidas` | Cuenta cantidades positivas | O(n) | O(1) | Una pasada y contador | 0.0753 ms |
| `ticketPromedio` | Total / registros válidos | O(n) | O(1) | Dos recorridos lineales, sin arreglos | 0.0987 ms |
| `ventasPorCiudad` | Total monetario de ciudad | O(n) | O(1) | Delega en la versión de una pasada | 1.1283 ms |
| `totalVendidoM` | Suma importes con métodos | O(n) | O(n) | Map crea arreglo temporal; reduce suma | 0.9361 ms |
| `unidadesVendidasM` | Suma unidades con métodos | O(n) | O(n) | Map crea arreglo temporal | 0.7485 ms |
| `ventasPorCiudadM` | Suma ventas filtradas | O(n) | O(n) | Filter y map crean arreglos | 1.2396 ms |
| `totalPorCiudad` | Agrupa ingresos por ciudad | O(n) | O(c) | Diccionario de c ciudades; c acotado en generador | 1.0909 ms |
| `unidadesPorProducto` | Agrupa unidades por producto | O(n) | O(p) | Diccionario de p productos | 0.2936 ms |
| `topProductosPorValor` | Ranking por importe | O(n + p log p) | O(p) | Agrupa n; ordena p grupos; p <= n | 0.3113 ms |
| `ventasDelDia` | Filtra por fecha | O(n) | O(n) | Filter crea nuevo arreglo | 0.1805 ms |
| `primeraVenta` | Accede a la posición 0 | O(1) | O(1) | No recorre el arreglo | 0.0007 ms |
| `clientesRecurrentes` | Recurrentes con parejas | O(n³) peor caso; O(n²) comparaciones | O(r) | Pares n(n-1)/2; includes puede recorrer hasta r | 368.7740 ms |
| `totalCiudadCadena` | Map-filter-map-reduce | O(n) | O(n) | Crea tres arreglos intermedios | 2.2339 ms |
| `totalCiudadUnaPasada` | Total con for...of | O(n) | O(1) | Recorre una vez y acumula número | 0.9191 ms |
| `clientesRecurrentesSet` | Recurrentes con Set | O(n) esperado | O(c) | Dos Set de clientes (c distintos) | 0.8166 ms |
| `comprasPorCliente` | Cuenta compras con Map | O(n) esperado | O(c) | Map de frecuencia por cliente | 0.5493 ms |
| `clientesRecurrentesMap` | Devuelve recurrentes desde Map | O(n) esperado | O(c) | Cuenta y recorre clientes distintos | 0.5585 ms |
| `comboRegaloBruto` | Prueba pares de productos | O(p²) | O(1) | Dos ciclos anidados, retorno temprano posible | 0.0575 ms (8 productos) |
| `comboRegalo` | Complementos mediante Map | O(p) esperado | O(p) | Una pasada y mapa de precios vistos | 0.0059 ms (8 productos) |
| `productoEstrellaPorCiudad` | Frecuencia de producto por ciudad | O(n) esperado | O(q) | Map anidado; q parejas ciudad-producto | 3.4271 ms |
| `primerClienteUnico` | Primer cliente de frecuencia 1 | O(n) esperado | O(c) | Cuenta con Map y repasa historial | 0.7767 ms |
| `mejorSemanaBruta` | Recalcula ventanas de k días | O(nk) | O(1) | Dos ciclos, cada inicio suma k días | 1.8721 ms (10.000 días) |
| `mejorSemana` | Ventana deslizante | O(n) | O(1) | Suma inicial y luego actualizaciones constantes | 0.5393 ms (10.000 días) |
| `parMasCercano` | Ordena catálogo y usa dos punteros | O(p log p) | O(p) | Copia + sort y luego recorrido lineal | 0.0148 ms (8 productos) |

> Nota: la tabla anterior muestra los **costos de las funciones como están escritas**. En cadenas de texto de longitud acotada, `normalizarCiudad` se trata como O(1) respecto de n. En este catálogo fijo, c y p también están acotados; en un catálogo abierto podrían aumentar hasta n. La clasificación O(n³) de `clientesRecurrentes` es una cota de **peor caso** derivada de las búsquedas de `includes`; el conteo de parejas sigue siendo cuadrático.

## Día 2 — MiniReto 5: conteos de operaciones

| n | Total vendido | Venta mayor | Total por ciudad | Primera venta |
|---:|---:|---:|---:|---:|
| 100 | 100 | 199 | 100 | 1 |
| 1,000 | 1,000 | 1,999 | 1,000 | 1 |
| 10,000 | 10,000 | 19,999 | 10,000 | 1 |
| 100,000 | 100,000 | 199,999 | 100,000 | 1 |

**Predicción previa al experimento:** las primeras tres funciones crecerán aproximadamente 10× si n crece 10×, mientras que `primeraVenta` permanecerá igual. **Comparación:** se observa ese comportamiento. Bajo esta convención de conteo, `totalPorCiudad` suma 1 por elemento visitado; si contamos también consulta del diccionario, tendríamos 2n, que sigue siendo O(n).

## Día 2 — MiniReto 6: función lenta

La función de fuerza bruta examina cada pareja de ventas una sola vez: `n(n-1)/2` comparaciones de ID de cliente. Después puede ejecutar `recurrentes.includes()` en las coincidencias, cuyo costo depende de cuántos recurrentes existen.

| n | Comparaciones de parejas | Tiempo medido (ms) |
|---:|---:|---:|
| 1,000 | 499,500 | 4.8606 |
| 2,000 | 1,999,000 | 12.6183 |
| 4,000 | 7,998,000 | 53.5857 |
| 8,000 | 31,996,000 | 206.8264 |
| 16,000 | 127,992,000 | 959.0598 |

### Proyección de la función lenta (modelo cuadrático)

Usamos la última muestra de 16.000 ventas y `T(N) = T(16000) × (N/16000)²`. Esta es una **aproximación**, no una cota segura si `includes()` empeora el costo o cambia la distribución de clientes.

| Volumen | Tiempo estimado (ms) | Tiempo aproximado (s) |
|---:|---:|---:|
| 100,000 | 37,463.27 | 37.46 |
| 1,000,000 | 3,746,327.34 | 3,746.33 |

No se ejecutó la fuerza bruta con 100.000 ventas. El modelo calculó un tiempo menor de dos minutos, pero se optó por no ejecutar esa medición adicional para evitar una corrida potencialmente costosa por `includes()`. **No afirmar que se midió.**

## Día 2 — MiniReto 7: cadenas de métodos frente a una pasada

- `totalCiudadCadena`: primer `map` sobre n, `filter` sobre n, segundo `map` sobre m coincidencias, `reduce` sobre m; son 4 etapas y `2n + 2m` visitas a elementos; crea tres arreglos nuevos. Tiempo O(n), espacio O(n).
- `totalCiudadUnaPasada`: un `for...of` sobre n, ningún arreglo intermedio; tiempo O(n), espacio O(1).
- Decisión: usar **una pasada** en el motor final por menores necesidades de memoria y menor trabajo de recorrido. La versión encadenada se conserva como evidencia de comparación.

## Día 3 — MiniRetos 9 al 11: comparación de algoritmos

| n | Original (ms) | Set (ms) | Map (ms) |
|---:|---:|---:|---:|
| 1,000 | 2.9808 | 0.2043 | 0.3032 |
| 10,000 | 382.4283 | 1.7977 | 1.7550 |
| 100,000 | — | 31.2300 | 11.8109 |

Los resultados con Set y Map son lineales en promedio respecto a las ventas, usando memoria O(c). El costo de conservar frecuencia/identificadores es la contrapartida de evitar búsquedas repetidas. El orden de los clientes puede variar, por eso se comparan las listas ordenadas en las pruebas.

La ventana deslizante es O(n) y ocupa O(1); la ventana de fuerza bruta cuesta O(nk) (para k = 7 fijo, también es O(n), pero con más sumas). El par de presupuesto usa dos punteros O(p) **después** de ordenar, y el costo total es O(p log p) por `sort`.

## MiniReto 12: comparación de reportes v0.1 y v1.0

Estas son ejecuciones observadas con salidas a consola temporalmente suprimidas, para no cronometrar la impresión masiva. **No muestran necesariamente una mejora en el tiempo total**, pues v1.0 realiza más análisis que v0.1. La optimización principal corresponde al informe de clientes recurrentes, no a todas las secciones combinadas.

| Ventas | v0.1 (ms) | v1.0 (ms) |
|---:|---:|---:|
| 10,000 | 23.9924 | 11.1574 |
| 100,000 | 30.0763 | 61.8242 |

## Proyección de reportes con 1.000.000 de ventas

Para un reporte O(n), se emplea `T(1.000.000) ≈ T(100.000) × 10`, partiendo de los tiempos realmente observados con 100.000. Es una estimación **de orden de magnitud** porque la aleatoriedad, el trabajo de formateo y los costos constantes pueden variar:

- v0.1: `30.0763 ms × 10 ≈ 300.7630 ms`.
- v1.0: `61.8242 ms × 10 ≈ 618.2420 ms`.

Para las funciones de la tabla principal, una proyección lineal preliminar desde 10.000 es `T_1M ≈ 100 × T_10k`, para O(1) `T_1M ≈ T_10k`, para O(n log n) `T_1M ≈ T_10k × [1.000.000 log(1.000.000)] / [10.000 log(10.000)]`. Los costos cuadráticos/cúbicos requieren su propio modelo y no se extrapolan de manera ingenua. Las entradas de catálogo (ocho productos) y ciudad (una cadena) no son comparables a crecer las ventas a un millón.

## Riesgos, del mayor al menor

1. **Clientes recurrentes por fuerza bruta**: combinaciones de parejas y `includes`; cuello de botella de crecimiento más peligroso, O(n²) de comparaciones y O(n³) en peor caso total.
2. **Combos por fuerza bruta** si el catálogo crece: O(p²), aunque para ocho productos es reducido.
3. **Funciones con muchos arreglos intermedios**: no son cuadráticas, pero aumentan asignaciones y presión de memoria.
4. **Ordenamiento para ranking o presupuesto**: O(p log p), depende de número de productos.
5. **Recorridos lineales, Set y Map**: O(n) esperado y adecuados para escalar.
6. **Accesos simples**: O(1).

## Plan de optimización propuesto en v0.2

La búsqueda lenta compara cada cliente con muchas ventas y vuelve a buscar recurrentes dentro de un arreglo. En vez de repetir búsquedas, guardar clientes ya vistos en un `Set` y recurrentes en otro `Set`, o guardar la cantidad de compras en un `Map`. Así se procesa cada venta una sola vez en promedio. La idea de v0.2 quedó implementada en el Día 3; ambas versiones se conservan para mostrar el antes y después.

## Revisión externa

**Pendiente de revisión real por un compañero.** No se inventan nombre, observaciones ni respuestas. Registrar aquí la observación recibida, el cambio realizado y la respuesta al revisor antes de la entrega final.

## Advertencias

- Los tiempos aquí son una muestra de una ejecución de Node `v22.16.0`, registrada en `mediciones.json`; vuelven a calcularse con `node src/medir.js`.
- El informe final no utiliza la versión de recurrentes por fuerza bruta.
- El calendario de septiembre con 30 totales es independiente de las 12 ventas originales.
- El criterio de aceptación de menos de un segundo para las funciones Set/Map se verificó en el entorno de prueba, no necesariamente en cualquier equipo.
