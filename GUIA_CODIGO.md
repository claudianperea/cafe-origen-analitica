# GUÍA PARA ENTENDER CADA ARCHIVO Y CADA INSTRUCCIÓN

> Esta guía es complementaria a los comentarios en español que están **dentro de cada archivo `.js`**. El propósito es que puedas estudiar el código por partes incluso si tienes poco tiempo. Lee cada función con sus **entradas → proceso → salida**.

# 0. Antes de leer una función

- **`const`**: crea un nombre que no se puede reasignar; un objeto o arreglo declarado con `const` sí puede modificar sus propiedades/elementos.
- **`let`**: crea una variable que puedes reasignar; la utilizamos para totales o índices que cambian.
- **`[]`**: crea un arreglo; `[0]` accede al elemento de índice cero; `at(-1)` accede al último elemento.
- **`{}`**: crea un objeto o delimita un bloque según el contexto.
- **`.`**: accede a propiedades, como `venta.precio`.
- **`===`**: comparación estricta; devuelve `true` o `false`.
- **`>`, `<`, `>=`, `<=`**: comparaciones que devuelven booleanos.
- **`&&`**: ambas condiciones deben ser verdaderas; **`||`**: al menos una; **`!`**: niega.
- **`??`**: usa el valor de la derecha solo si el de la izquierda es `null` o `undefined`.
- **`+=`**: `total += x` significa `total = total + x`.
- **`++`**: aumenta un contador en una unidad.
- **`return`**: entrega un resultado y termina una función. Sin `return`, una función suele devolver `undefined`.
- **`console.log`**: imprime en consola; **no es sinónimo de `return`**.
- **`console.table`**: presenta arreglos/objetos en una tabla de consola.
- **`module.exports`**: determina qué entrega un archivo a los demás.
- **`require('./nombre')`**: importa las exportaciones de otro archivo local.

# 1. src/datos.js — ¿De dónde sale la información?

```js
const ventas = [
  {id:1, fecha:'2026-09-01', cliente:'C01', producto:'Origen Huila 500 g', ciudad:'Medellín', cantidad:2, precio:42000},
  // ... once objetos más
];
module.exports = ventas;
```

**Línea del arreglo:** cada `{...}` representa una venta concreta; `id` identifica el registro; `fecha` usa texto para mantener el formato `AAAA-MM-DD`; `cliente` es una etiqueta; `producto`, `ciudad` son textos; `cantidad` y `precio` son números. La venta 8 tiene `cantidad:0`: **no la corrijas cambiando el archivo** porque el reto pide conservar los casos borde del origen.

**`module.exports = ventas`** exporta el arreglo *directamente*, por eso los demás archivos lo importan así:

```js
const ventas = require('./datos');
```

Si hubieras escrito `module.exports = { ventas }`, tendrías que importar usando `const { ventas } = require('./datos')`. No mezcles esos estilos porque puedes terminar pasando un objeto en lugar de un arreglo y recibir el error `ventas is not iterable`.

# 2. src/explorar.js — ¿Cómo investigo un arreglo?

- `require('./datos')`: recibe los datos originales.
- `console.table(ventas)`: muestra todas las propiedades, fila por fila.
- `ventas.length`: cantidad de registros, no índice final (en la muestra vale 12).
- `ventas[0]`: primera venta; `ventas.at(-1)`: última.
- `ventas[4]?.producto`: producto del registro con **índice 4** (quinta venta, ID 5). El operador `?.` evita un error si el elemento no existiera.
- `ventas.map(v => v.ciudad)`: crea un arreglo que contiene solo ciudades; `new Set(...)` elimina las repeticiones exactas, de modo que aún puede mostrar `medellín` y `Medellín` como distintos si no normalizas.
- `ventas.filter(v => v.cantidad === 0)`: produce un arreglo con las ventas de cantidad cero.

# 3. src/analitica.js — Día 1: funciones básicas

## valorVenta(venta)

```js
function valorVenta(venta) {
  return venta.cantidad * venta.precio;
}
```

- `function`: declara una función reutilizable.
- `valorVenta`: su nombre explica el propósito.
- `(venta)`: parámetro que recibirá un objeto.
- `venta.cantidad`: número de unidades del objeto recibido.
- `venta.precio`: precio por unidad del mismo objeto.
- `*`: multiplicación.
- `return`: devuelve **un número**, no una cadena ni un objeto.

Ejemplo: para la venta 1, `2 * 42000 = 84000`.

## normalizarCiudad(ciudad)

Primero `ciudad.trim()` elimina espacios **al inicio y al final**; después `.toLowerCase()` transforma a minúsculas; finalmente `charAt(0).toUpperCase()` devuelve la primera letra en mayúscula y `.slice(1)` conserva el resto. Así se unifican Medellín / medellín / espacios sin modificar la propiedad en el registro original.

## totalVendido(ventas, contador)

```js
let total = 0;
for (const venta of ventas) {
  if (contador) contador.ops++;
  total += valorVenta(venta);
}
return total;
```

- `let total = 0`: crea un **acumulador numérico** antes del recorrido.
- `for (const venta of ventas)`: recorre objetos uno por uno; `venta` es el objeto actual, **no** el arreglo completo.
- `if (contador)`: pregunta si enviaron un objeto contador; si no lo envían, esta línea se omite.
- `contador.ops++`: aumenta una propiedad del objeto contador en uno, para contabilizar visitas.
- `total += valorVenta(venta)`: ejecuta la función del importe y lo suma al total previo.
- `return total`: devuelve el acumulado **después** de visitar todas las ventas.

Si escribes `return` dentro del ciclo, la función terminaría demasiado pronto. Si declaras `let total=0` dentro del ciclo, lo reinicias en cada iteración.

## unidadesVendidas(ventas)

Se parece a `totalVendido`, pero suma `venta.cantidad` sin multiplicar. **Pregunta de negocio distinta**: cuántas unidades salieron en lugar de cuánto dinero se vendió.

## ventaMayor(ventas, contador)

- `let mayor = null`: indica que aún no hay objeto máximo.
- En la primera venta `mayor === null`, guardamos **el objeto**.
- En las demás ventas `valorVenta(venta) > valorVenta(mayor)` compara importes, no solo precios unitarios.
- Si el valor actual supera al máximo, `mayor = venta` actualiza la referencia.
- `return mayor`: devuelve todo el registro, y devuelve `null` para arreglo vacío.

El contador cuenta cada visita y, a partir de la segunda venta, también una comparación de importes: para n>0, `n + (n-1) = 2n-1`.

## ventasValidas(ventas) y ticketPromedio(ventas)

`ventasValidas` utiliza un **contador**, aumentado solo cuando `venta.cantidad > 0`. `ticketPromedio` utiliza ese número como divisor. `if (validas===0) return 0` impide dividir 0 entre 0; luego `totalVendido(ventas) / validas`. La venta 8 con cantidad cero aporta 0 y no se cuenta como válida.

## ventasPorCiudad(ventas, ciudad)

Delega la suma a `totalCiudadUnaPasada(ventas, ciudad)`, que normaliza las ciudades y conserva un acumulador. Ejemplo: `ventasPorCiudad(ventas,' medellín ')` devuelve `356000`.

# 4. src/analitica.js — Día 1: map, filter, reduce y sort

## totalVendidoM(ventas)

```js
return ventas.map(valorVenta).reduce((total, valor) => total + valor, 0);
```

- `ventas.map(valorVenta)`: llama a `valorVenta` por cada objeto y construye un nuevo arreglo de números. **Se pasa la función sin paréntesis** para que `map` pueda ejecutarla en cada elemento.
- `.reduce(...)`: recorre esos importes y los suma.
- `(total, valor) => total + valor`: función flecha; `total` es el acumulador y `valor` el importe actual; el resultado de la suma pasa a la siguiente vuelta.
- `0`: valor inicial de la suma, que permite también manejar arreglos vacíos.
- `return`: entrega el resultado al archivo que llamó la función.

## unidadesVendidasM(ventas)

`map(v => v.cantidad)` transforma cada objeto en un número de unidades. Después `reduce((total,cantidad)=>total+cantidad,0)` suma esos números.

## ventasPorCiudadM(ventas, ciudad)

`filter` conserva solamente las ventas cuya ciudad normalizada coincide con la consulta; `map(valorVenta)` transforma esas ventas en números; `reduce` suma. Cada etapa produce un resultado que utiliza la siguiente.

## totalPorCiudad(ventas, contador)

`reduce` empieza con un objeto-diccionario vacío (`Object.create(null)`). La clave es el nombre de ciudad normalizado. La expresión `acc[ciudad] ?? 0` significa: toma el total previo o usa cero si la clave aún no existe. Después se suma `valorVenta(venta)`. **La instrucción `return acc` dentro del callback de reduce es necesaria**: es distinta de poner el `return` final dentro de un `for`.

## unidadesPorProducto(ventas)

Mismo patrón de diccionario, pero la clave es `v.producto` y el número sumado es `v.cantidad`.

## topProductosPorValor(ventas, k)

1. `reduce` crea grupos por nombre con ingresos acumulados.
2. `Object.entries(grupos)` transforma el objeto en pares `[nombre, total]`.
3. `.map(([producto,total]) => ({producto,total}))` transforma cada par en un objeto. Los paréntesis alrededor de `{producto,total}` permiten **devolver un objeto literal** de forma implícita.
4. `.sort((a,b) => b.total-a.total)` ordena de mayor a menor. `sort` **modifica el arreglo de grupos nuevo**, no el arreglo original `ventas`.
5. `.slice(0,k)` devuelve los k primeros elementos de forma no mutante.

## ventasDelDia(ventas,fecha)

`filter(v => v.fecha === fecha)` devuelve las ventas de ese día; si no existen, devuelve `[]`. No produce un error por no encontrar registros.

# 5. src/analitica.js — Día 2: complejidad temporal y memoria

## primeraVenta(ventas,contador)

`ventas[0] ?? null` devuelve el primer objeto o null si no existe. No requiere ciclo. El incremento de contador ocurre una vez. Por tanto, tiempo O(1) y espacio O(1).

## clientesRecurrentes(ventas) — FUERZA BRUTA

`for (let i=0; i<ventas.length; i++)` elige una venta. `for (let j=i+1; j<ventas.length; j++)` elige cada venta posterior: cada pareja de índices se compara una sola vez. La condición `ventas[i].cliente === ventas[j].cliente` detecta mismo comprador. `!recurrentes.includes(...)` impide repetir el nombre en el resultado, pero requiere una búsqueda en el arreglo de recurrentes. Si la condición completa se cumple, `recurrentes.push(...)` agrega el cliente. Se devuelven identificadores, no registros de venta.

Para cinco ventas hay 10 comparaciones de parejas. Para n ventas hay `n(n-1)/2`. El costo de parejas es O(n²); debido al `includes`, el **peor caso completo** puede alcanzar O(n³). No la utilices con 100.000 ventas en el reporte final.

## totalCiudadCadena(ventas, ciudad)

`map` crea un arreglo de objetos con nombre de ciudad normalizado, `filter` crea otro arreglo de coincidencias, segundo `map` genera importes, `reduce` suma. Son **tres arreglos intermedios**. Tiempo O(n), espacio O(n).

## totalCiudadUnaPasada(ventas, ciudad)

Crea una clave normalizada y un acumulador. Visita cada venta con `for...of`, compara la ciudad y suma si coincide. No crea arreglos intermedios. Tiempo O(n), espacio O(1), suponiendo longitud acotada de cadenas.

# 6. src/analitica.js — Día 3: estructuras eficientes

## clientesRecurrentesSet(ventas)

`new Set()` crea un conjunto sin duplicados. `vistos.has(cliente)` consulta si ya se encontró; `vistos.add(cliente)` guarda primera aparición; `recurrentes.add(cliente)` guarda el nombre cuando reaparece. `[...recurrentes]` convierte Set en arreglo. Tiempo O(n) esperado, espacio O(c) por clientes distintos.

## comprasPorCliente(ventas)

`new Map()` crea un diccionario de clave–valor. `compras.get(v.cliente)` obtiene frecuencia anterior, `?? 0` sirve para una primera compra, `+1` aumenta el conteo y `compras.set(cliente, cantidad)` lo guarda. Devuelve el Map, que puede recorrerse con `for...of` como pares `[clave,valor]`.

## clientesRecurrentesMap(ventas)

Utiliza el Map de frecuencias y conserva solamente clientes cuya cantidad es mayor que uno. Devuelve un arreglo de identificadores.

## comboRegaloBruto(catalogo,valor)

Dos ciclos prueban cada par de índices distintos; si la suma es exactamente igual a `valor`, devuelve `[producto1,producto2]`. Si no aparece combinación, devuelve `null`. Peor caso O(p²).

## comboRegalo(catalogo,valor)

`const vistos = new Map()` guarda productos por precio. `falta = valor-p.precio` calcula cuánto dinero falta para completar el presupuesto exacto. `vistos.has(falta)` consulta sin recorrer todo el catálogo. Si aparece, devuelve el producto anterior y el actual; si no, guarda el actual con `vistos.set(p.precio,p)`. Guardar **después de consultar** evita utilizar el mismo objeto dos veces. Si no aparece pareja, `null`. Tiempo O(p) esperado, espacio O(p).

## productoEstrellaPorCiudad(ventas)

Crea un `Map` para ciudades. Cada ciudad tiene otro `Map` donde la clave es producto y el valor es número de registros donde aparece. Después recorre esas frecuencias y escoge el producto de mayor cantidad por ciudad; si hay empate, conserva el primero porque compara con `>` y no con `>=`. **No confundir frecuencia de compras con unidades vendidas**.

## primerClienteUnico(ventas)

Primero cuenta todas las compras con `comprasPorCliente`. Luego vuelve a recorrer las ventas **en orden original** y devuelve el primer cliente cuya frecuencia sea 1; para la muestra devuelve `C04`. Si no existe ninguno, devuelve `null`.

## mejorSemanaBruta(dias,k)

Revisa cada bloque posible de k días, pero recalcula su suma completa con un ciclo interior. `-Infinity` permite que cualquier total inicial sea mejor. `inicio:i+1` devuelve día humano, no índice de arreglo. Para k inválido devuelve `null`. Tiempo O(nk).

## mejorSemana(dias,k)

Primero suma los días 0 a k−1. Luego, al avanzar un día, **suma el valor que entra y resta el que sale**: `suma += dias[i] - dias[i-k]`. Conserva máximo e inicio mediante un `if`. Tiempo O(n) y espacio O(1). `inicio:i-k+2` convierte el inicio de la ventana desde índice 0 hasta día 1.

## parMasCercano(precios,presupuesto)

`[...precios]` copia el arreglo de objetos para no ordenar el original. `.sort((a,b)=>a.precio-b.precio)` lo ordena de menor a mayor. `izq=0` y `der=length-1` son dos índices (punteros); mientras `izq < der` no se usa dos veces la misma posición. Si la suma supera el presupuesto, baja `der`; si cabe, guarda el mejor valor y aumenta `izq`. Devuelve dos productos o `null`. El recorrido cuesta O(p), pero ordenar cuesta O(p log p), por tanto la función completa cuesta O(p log p).

# 7. src/catalogo.js

El catálogo es un arreglo de objetos `{producto,precio}` con ocho productos. Mantiene el vínculo correcto entre nombre y precio. Se exporta directamente mediante `module.exports = catalogo`, así que se importa con `const catalogo = require('./catalogo')`.

# 8. src/generador.js — crear n ventas

```js
function enteroAzar(max) {
  return Math.floor(Math.random() * max);
}
```

`Math.random()` produce un decimal desde 0 hasta menos de 1; multiplicar por max da un valor menor que max; `Math.floor` obtiene un entero desde 0 hasta max−1, que es un **índice válido** de un arreglo de longitud max. Si deseas números entre 1 y 5, utiliza `enteroAzar(5) + 1`.

`generarVentas(n)` valida el tamaño con `Number.isSafeInteger(n)` y comprueba que no sea negativo. Crea `ventas=[]`, calcula la cantidad de posibles clientes y repite n veces con `for (let i=0; i<n; i++)`. Cada vuelta escoge un producto y su precio desde el catálogo, una ciudad, un cliente y una cantidad, construye un objeto `{...}` y lo agrega con `ventas.push(...)`. Al final **devuelve el arreglo completo** mediante `return ventas`.

- `String(i%30+1).padStart(2,'0')`: genera días `01`, `02`, ..., `30`, distribuidos cíclicamente.
- `String(enteroAzar(clientes)+1).padStart(2,'0')`: genera etiquetas `C01`, `C02`, etc.
- `Math.max(1,Math.floor(n/3))`: asegura al menos un identificador de cliente para n pequeño.
- `cantidad: enteroAzar(5)+1`: genera 1 a 5 unidades.

# 9. src/verificar.js — comprobar resultados

`const assert=require('node:assert/strict')` importa la biblioteca incorporada de pruebas. `assert.deepEqual(actual,esperado)` compara valores y estructuras; si no coinciden, se produce una excepción y se indica qué falló. `verificar(nombre,actual,esperado)` solo imprime OK **después** de pasar la prueba. `JSON.stringify(ventas)` permite comprobar que el historial no fue modificado accidentalmente.

Para recurrentes, ordenamos **arreglos nuevos devueltos por las funciones**, no el historial original, porque distintas estrategias pueden producir el mismo conjunto en un orden diferente.

# 10. src/reporte.js — conectar el producto

- `require` importa datos, funciones, catálogo y generador.
- `pesos(n)` formatea cantidades con `toLocaleString('es-CO')`.
- `resumen(ventas)` llama a funciones de analítica y devuelve un objeto compacto para la tabla.
- `reporteV01(ventas)` imprime totales, ciudades, unidades, top 3 y días con/sin ventas.
- `reporteV10(ventas)` llama primero a la versión previa y luego añade Set para recurrentes, Map para productos estrella, combo, primer cliente único, ventana deslizante y par presupuestal.
- `if (require.main === module)` impide que el reporte se ejecute automáticamente cuando otro archivo lo importe para medir.
- `process.argv[2]` lee el argumento opcional de terminal: en `node src/reporte.js 100000` contiene el texto `"100000"`; `Number(argumento)` lo convierte al número de registros pedido.
- `console.time('Reporte v1.0')` inicia el cronómetro y `console.timeEnd('Reporte v1.0')` presenta la duración.
- `try/catch` captura entradas inválidas del generador y muestra un error entendible.

**Atención:** la serie `ventasDiarias` es un conjunto independiente de 30 totales en **miles de pesos** para el MiniReto 11. No debes confundir sus resultados con el resumen de las doce ventas del Día 1. El reporte multiplica por 1.000 al mostrar el mejor total semanal.

# 11. src/medir.js — entender una medición

- `performance.now()` devuelve un reloj de alta resolución, útil para calcular milisegundos transcurridos.
- `console.time(etiqueta)` y `console.timeEnd(etiqueta)` imprimen los tiempos solicitados en los enunciados.
- `for (const n of [...])` repite las pruebas con tamaños crecientes.
- `{ops:0}` crea un contador distinto para cada función, evitando que se mezclen las cifras.
- `evidencia.operaciones.push(fila)` guarda un objeto por tamaño para `console.table`.
- `n*(n-1)/2` calcula el número exacto de pares examinados por los ciclos anidados.
- `T(nuevo)=T(base)*(nuevo/base)^2` es una **proyección cuadrática**; no significa que el programa haya tardado ese tiempo realmente.
- `fs.writeFileSync(...,JSON.stringify(evidencia,null,2))` guarda los resultados en JSON legible con sangría de dos espacios.
- La generación de las ventas se realiza fuera del intervalo cronometrado para medir la función de reporte y no mezclar el trabajo del generador.
- La función `sinSalida` desactiva temporalmente impresiones mientras mide los reportes, para reducir ruido de terminal; restaura los métodos de consola en `finally` incluso ante fallos.

# 12. Errores comunes y cómo reconocerlos

| Error o síntoma | Causa probable | Qué revisar |
|---|---|---|
| `ventas is not iterable` | Recibes objeto en lugar de arreglo | Estilo de `module.exports` y `require` |
| `cantidad is not defined` | Usas un nombre inexistente | ¿Querías `venta.cantidad`? |
| `Cannot read properties of null` | Intentas leer propiedad de `null` | ¿Comprobaste `mayor === null`? |
| `NaN` | Operación con dato no numérico o 0/0 | Valores y divisor del promedio |
| `undefined` | Falta `return` o índice/propiedad no existe | ¿La función realmente devuelve algo? |
| Ciudad repetida | Diferencia en espacios o capitalización | `trim()`, `toLowerCase()` |
| Ranking modifica las ventas | `sort` se ejecuta sobre entrada original | Ordena una copia o agrupación nueva |
| Función lenta | Recorre pares o busca con `includes` dentro de ciclos | Sustituye búsquedas repetidas por Map/Set |

# 13. Orden rápido para estudiar (20–30 minutos)

1. **5 min:** `datos.js` y `explorar.js`, recuerda estructura e índices.
2. **7 min:** `valorVenta`, `totalVendido`, `ventaMayor` y `ticketPromedio`.
3. **5 min:** `map`, `filter`, `reduce` y agrupación.
4. **5 min:** fuerza bruta frente a `Set` / `Map`.
5. **5 min:** ventana deslizante y dos punteros; revisa un ejemplo de cada uno.

**Truco de lectura:** para cada función escribe en una hoja: **entrada / qué recorro / qué guardo / qué comparo / qué devuelvo / qué pasa si no hay datos**. Esa tabla te ayuda a explicar tu programa incluso si no memorizas todas las líneas.
