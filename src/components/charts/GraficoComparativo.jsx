import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import './Graficos.css'

const ANCHO = 600
const ALTO = 320
const MARGEN = { arriba: 30, derecha: 20, abajo: 40, izquierda: 45 }
const COLORES = ['#facc15', '#60a5fa', '#2563eb', '#1e3a8a']

function GraficoComparativo({ titulo, labels, values, unidad = '' }) {
  const contenedorRef = useRef(null)
  const svgRef = useRef(null)
  const tooltipRef = useRef(null)

  const total = d3.sum(values)
  const hayDatos = labels.length > 0 && total > 0

  useEffect(() => {
    if (!svgRef.current) return

    const svg = d3.select(svgRef.current)

    // 1. Limpiar el lienzo antes de volver a dibujar
    svg.selectAll('*').remove()

    if (!hayDatos) return

    const ancho = ANCHO - MARGEN.izquierda - MARGEN.derecha
    const alto = ALTO - MARGEN.arriba - MARGEN.abajo
    const datos = labels.map((label, i) => ({ label, value: values[i] }))
    const maximo = d3.max(values)

    const grupo = svg
      .append('g')
      .attr('transform', `translate(${MARGEN.izquierda},${MARGEN.arriba})`)

    // 2. Escalas: X por categorías, Y lineal desde 0, y un color por categoría
    const x = d3.scaleBand().domain(labels).range([0, ancho]).padding(0.3)
    const y = d3.scaleLinear().domain([0, maximo]).nice().range([alto, 0])
    const colorPorCategoria = d3.scaleOrdinal().domain(labels).range(COLORES)

    // 3. Cuadrícula horizontal de fondo
    grupo
      .append('g')
      .attr('class', 'grafico-cuadricula')
      .call(d3.axisLeft(y).ticks(Math.min(5, maximo)).tickSize(-ancho).tickFormat(''))

    // 4. Ejes
    grupo.append('g').attr('transform', `translate(0,${alto})`).call(d3.axisBottom(x))
    grupo
      .append('g')
      .call(d3.axisLeft(y).ticks(Math.min(5, maximo)).tickFormat(d3.format('d')))

    // 5. Tooltip
    const tooltip = d3.select(tooltipRef.current)

    function moverTooltip(evento) {
      const [px, py] = d3.pointer(evento, contenedorRef.current)
      const anchoContenedor = contenedorRef.current.clientWidth
      const izquierda = px + 170 > anchoContenedor ? px - 170 : px + 15
      tooltip.style('left', `${izquierda}px`).style('top', `${py - 15}px`)
    }

    // 6. Barras que crecen desde abajo
    grupo
      .selectAll('rect')
      .data(datos)
      .join('rect')
      .attr('x', (d) => x(d.label))
      .attr('width', x.bandwidth())
      .attr('y', alto)
      .attr('height', 0)
      .attr('rx', 6)
      .attr('fill', (d) => colorPorCategoria(d.label))
      .style('cursor', 'pointer')
      .on('mouseover', function (evento, d) {
        d3.select(this).attr('opacity', 0.8)
        const porcentaje = ((d.value / total) * 100).toFixed(1)
        tooltip
          .style('opacity', 1)
          .html(`<strong>${d.label}</strong><br/>${d.value} ${unidad} (${porcentaje} %)`)
        moverTooltip(evento)
      })
      .on('mousemove', moverTooltip)
      .on('mouseout', function () {
        d3.select(this).attr('opacity', 1)
        tooltip.style('opacity', 0)
      })
      .transition()
      .duration(800)
      .delay((_, i) => i * 100)
      .attr('y', (d) => y(d.value))
      .attr('height', (d) => alto - y(d.value))

    // 7. Valor encima de cada barra
    grupo
      .selectAll('.grafico-etiqueta')
      .data(datos)
      .join('text')
      .attr('class', 'grafico-etiqueta')
      .attr('x', (d) => x(d.label) + x.bandwidth() / 2)
      .attr('y', alto - 6)
      .attr('text-anchor', 'middle')
      .text((d) => d.value)
      .transition()
      .duration(800)
      .delay((_, i) => i * 100)
      .attr('y', (d) => y(d.value) - 6)
  }, [labels, values, unidad, total, hayDatos])

  return (
    <div className="tarjeta-grafico">
      <h3 className="tarjeta-grafico-titulo">{titulo}</h3>

      {hayDatos ? (
        <div className="grafico-d3" ref={contenedorRef}>
          <svg
            ref={svgRef}
            className="grafico-svg"
            viewBox={`0 0 ${ANCHO} ${ALTO}`}
            preserveAspectRatio="xMidYMid meet"
          />
          <div ref={tooltipRef} className="grafico-tooltip"></div>
        </div>
      ) : (
        <p className="grafico-vacio">No hay datos para mostrar con los filtros seleccionados.</p>
      )}
    </div>
  )
}

export default GraficoComparativo