# Easy2Go · Centro de Operaciones

Aplicación web para administrar la operación de **Easy2Go – Estudios en el exterior** (Bogotá, desde 2009):
ventas de programas internacionales (cursos de idiomas, pregrados, posgrados, college, work & study, vacacionales),
abonos y cartera, giros a instituciones aliadas, comisiones de asesores, gastos operativos, temporadas de viaje y analítica.

## Módulos
- **Panel**: globo 3D con destinos activos, KPIs del periodo, flujo mensual, cobros urgentes, próximos viajes, temporada.
- **Estudiantes**: cada venta como pasabordo (BOG → destino), etapa del proceso, % pagado, detalle con plan de cuotas.
- **Pagos y cartera**: cuotas vencidas/próximas, saldos por girar a instituciones, comisiones exigibles, todos los movimientos.
- **Viajes y temporadas**: línea de tiempo (inicio → regreso), salidas por mes, próximos regresos.
- **Productos e instituciones**: precio, moneda, duración, % de ganancia de Easy2Go como intermediario.
- **Asesores**: % de comisión sobre utilidad o sobre venta; comisión causada según lo cobrado.
- **Gastos**: costos operativos por categoría.
- **Informes**: estado de resultados, márgenes, días promedio en pagar, anticipación de compra, rentabilidad por programa,
  producto, país, canal, asesor e institución, hallazgos automáticos, exportación CSV.
- **Ajustes**: TRM por moneda, respaldo JSON (descargar/restaurar), datos de ejemplo.

## Lógica de negocio
- `Total COP = precio × TRM` (TRM propia de la venta o la de Ajustes).
- `Ganancia Easy2Go = Total × % ganancia`; `Para la institución = Total − Ganancia`.
- `Comisión asesor = % × (Ganancia o Total)`; se causa en proporción a lo que el estudiante ha pagado.
- `Utilidad neta = Ganancia − Comisión` (y en informes, menos gastos operativos).
- Regreso estimado = fecha de inicio + semanas de duración. "En el exterior" y "Finalizado" se calculan por fechas.

## Datos
Los datos se guardan en el navegador (localStorage). Usa **Ajustes → Descargar respaldo** con frecuencia y
**Restaurar desde respaldo** para pasarlos a otro equipo.

## Despliegue
Sitio estático sin compilación: `index.html`, `styles.css`, `app.js`. En Vercel: importar el repositorio,
framework "Other", sin comando de build.
