import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import './Graficos.css'

// Tamaño interno del dibujo (el SVG se escala al ancho real de la pantalla)
const ANCHO = 600
const ALTO = 320
const MARGEN = { arriba: 20, derecha: 20, abajo: 70, izquierda: 45 }

function GraficoTendencia({ titulo, labels, values, unidad = '', color = '#ef4444' }) {
  const contenedorRef = useRef(null)
  const svgRef = useRef(null)
  const tooltipRef = useRef(null)

  const hayDatos = labels.length > 0

  useEffect(() => {
    if (!svgRef.current) return

    const svg = d3.select(svgRef.current)

    // 1. Limpiar el lienzo antes de volver a dibujar
    svg.selectAll('*').remove()

    if (!hayDatos) return

    const ancho = ANCHO - MARGEN.izquierda - MARGEN.derecha
    const alto = ALTO - MARGEN.arriba - MARGEN.abajo
    const puntos = labels.map((label, i) => ({ label, value: values[i] }))

    const grupo = svg
      .append('g')
      .attr('transform', `translate(${MARGEN.izquierda},${MARGEN.arriba})`)

    // 2. Escalas: X por categorías (fechas) y Y lineal (temperaturas)
    const x = d3.scaleBand().domain(labels).range([0, ancho]).padding(0.1)
    const y = d3
      .scaleLinear()
      .domain([d3.min(values) - 2, d3.max(values) + 2])
      .nice()
      .range([alto, 0])

    const centroX = (label) => x(label) + x.bandwidth() / 2

    // 3. Cuadrícula horizontal de fondo
    grupo
      .append('g')
      .attr('class', 'grafico-cuadricula')
      .call(d3.axisLeft(y).ticks(5).tickSize(-ancho).tickFormat(''))

    // 4. Eje X (se muestran máximo 8 fechas para que no se encimen)
    const paso = Math.ceil(labels.length / 8)
    grupo
      .append('g')
      .attr('transform', `translate(0,${alto})`)
      .call(d3.axisBottom(x).tickValues(labels.filter((_, i) => i % paso === 0)))
      .selectAll('text')
      .attr('dx', '-0.6em')
      .attr('dy', '0.4em')
      .attr('transform', 'rotate(-35)')
      .style('text-anchor', 'end')

    // 5. Eje Y
    grupo.append('g').call(d3.axisLeft(y).ticks(5))

    // 6. Línea con animación de dibujo
    const generadorLinea = d3
      .line()
      .x((d) => centroX(d.label))
      .y((d) => y(d.value))
      .curve(d3.curveMonotoneX)

    const linea = grupo
      .append('path')
      .datum(puntos)
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', 3)
      .attr('d', generadorLinea)

    const longitud = linea.node().getTotalLength()
    linea
      .attr('stroke-dasharray', `${longitud} ${longitud}`)
      .attr('stroke-dashoffset', longitud)
      .transition()
      .duration(900)
      .ease(d3.easeCubicOut)
      .attr('stroke-dashoffset', 0)

    // 7. Tooltip
    const tooltip = d3.select(tooltipRef.current)

    function moverTooltip(evento) {
      const [px, py] = d3.pointer(evento, contenedorRef.current)
      const anchoContenedor = contenedorRef.current.clientWidth
      const izquierda = px + 170 > anchoContenedor ? px - 170 : px + 15
      tooltip.style('left', `${izquierda}px`).style('top', `${py - 15}px`)
    }

    // 8. Puntos interactivos
    grupo
      .selectAll('circle')
      .data(puntos)
      .join('circle')
      .attr('cx', (d) => centroX(d.label))
      .attr('cy', (d) => y(d.value))
      .attr('r', 0)
      .attr('fill', '#ffffff')
      .attr('stroke', color)
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function (evento, d) {
        d3.select(this).attr('r', 7)
        tooltip
          .style('opacity', 1)
          .html(`<strong>${d.label}</strong><br/>${d.value} ${unidad}`)
        moverTooltip(evento)
      })
      .on('mousemove', moverTooltip)
      .on('mouseout', function () {
        d3.select(this).attr('r', 5)
        tooltip.style('opacity', 0)
      })
      .transition()
      .delay((_, i) => 600 + i * 40)
      .duration(300)
      .attr('r', 5)
  }, [labels, values, unidad, color, hayDatos])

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

export default GraficoTendencia