# ☕ Café Origen — motor de analítica v1.0

Proyecto de JavaScript para Node.js. Responde preguntas de negocio sobre ventas, clientes, ciudades y productos. Incluye funciones básicas, versiones lentas para comparar, versiones optimizadas, generador de datos, pruebas y mediciones.

## Requisitos

- Node.js LTS, versión moderna (probado con Node 22); no hay dependencias externas.
- Terminal de VS Code o similar.

## Cómo instalar y ejecutar

```bash
# Después de clonar o descomprimir, entra en la carpeta:
cd cafe-origen-analitica
node src/explorar.js       # Revisa los 12 registros originales
node src/verificar.js      # Comprueba automáticamente las funciones
node src/reporte.js        # Reporte de los 12 registros
node src/reporte.js 100000 # Reporte sobre 100.000 registros generados
node src/medir.js         # Ejecuta cronómetros, tablas y actualiza mediciones.json
```

Para clonar *tu* repositorio después de publicarlo, utiliza `git clone URL_DE_TU_REPOSITORIO`. Este ZIP no está publicado automáticamente en GitHub.

## Qué preguntas responde

- ¿Cuánto dinero se vendió? ¿Cuántas unidades? ¿Cuál fue la venta mayor?
- ¿Cuál fue el ticket promedio de las ventas válidas?
- ¿Qué ventas se registraron en cada ciudad y producto? ¿Cuáles lideran el ranking?
- ¿Quiénes compraron más de una vez? ¿Quién fue el primer cliente con una única compra?
- ¿Cuál es el producto más frecuente por ciudad?
- ¿Qué dos productos suman exactamente el valor de una tarjeta regalo?
- ¿Qué semana consecutiva tuvo mayores ventas? ¿Qué pareja se acerca más al presupuesto sin superarlo?

## Organización de archivos

| Archivo | Función |
|---|---|
| `src/datos.js` | Muestra original de 12 ventas, preservada sin limpiar |
| `src/explorar.js` | Inspección del modelo y anomalías |
| `src/analitica.js` | Algoritmos de los días 1, 2 y 3, con comentarios en español |
| `src/verificar.js` | Pruebas de los resultados, casos borde y ausencia de mutaciones |
| `src/generador.js` | Generador de ventas del tamaño solicitado |
| `src/medir.js` | Conteo y medición de tiempos en el entorno donde lo ejecutes |
| `src/catalogo.js` | Catálogo de ocho productos del Día 3 |
| `src/reporte.js` | Reportes v0.1 y v1.0, recibe `process.argv[2]` |
| `mediciones.json` | Resultado de una ejecución anterior: tiempos dependientes del equipo |
| `RENDIMIENTO.md` | Tabla Big O, evidencia, proyecciones y riesgos |
| `bitacora.md` | Trabajo organizado en 12 MiniRetos, tres días |
| `GUIA_CODIGO.md` | Explicación pedagógica, sintaxis y recorrido por archivos |

## Decisiones de datos

- Se mantienen intactos los 12 registros originales, incluida la venta 8 con cantidad cero y la variación `medellín`.
- La agrupación de ciudades normaliza mayúsculas y espacios al comparar.
- `ticketPromedio` divide entre registros con cantidad mayor a cero y devuelve 0 si no existen.
- `ventaMayor([])` y funciones de búsqueda sin coincidencias devuelven `null` según el contrato de cada una.
- Los productos del catálogo para los combos del Día 3 son ocho. El generador usa dicho catálogo.
- Para el reporte de mejor semana se usa la **serie independiente de 30 totales diarios** suministrada en el Día 3 (en miles de pesos), no los 12 registros del Día 1.
- En empates de frecuencia conserva el producto que aparece primero para esa ciudad; en empates de ventanas conserva la primera ventana.

## Resultados verificables de la muestra original

- Total vendido: **$985.000**.
- Unidades vendidas: **21**.
- Ventas con cantidad positiva: **11**.
- Ticket promedio: **$89.545,45** aproximadamente.
- Clientes recurrentes: **C01, C02 y C03**.
- Primer cliente con una sola compra: **C04**.
- Combo de $87.000: **Origen Huila 500 g + Origen Sierra 500 g**.

## Medición y reproducibilidad

La duración real depende del computador, de Node.js, de la distribución aleatoria, de la compilación JIT y del estado del sistema. `mediciones.json` conserva una muestra de ejecuciones de prueba; para medir en tu equipo ejecuta `node src/medir.js`. Las proyecciones son aproximaciones matemáticas, no promesas de latencia. Las versiones de fuerza bruta se conservan para estudiar la diferencia y **no se llaman dentro del reporte final v1.0**.

## Aprender el código

Lee `GUIA_CODIGO.md` en orden. Comienza por `datos.js` → `generador.js` → funciones simples de `analitica.js` → `verificar.js` → `reporte.js`.

## Git: 12 commits

El código descargado reúne el estado final. Si el curso exige **un commit por MiniReto**, esos commits deben realizarse en el historial real durante el desarrollo de cada reto; no es correcto afirmar que ya existen. Los comandos básicos son `git add .`, `git commit -m "mensaje"` y `git push`. Comprueba el historial con `git log --oneline`.
