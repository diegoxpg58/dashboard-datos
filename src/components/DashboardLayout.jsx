import './DashboardLayout.css'
import GraficoTendencia from './charts/GraficoTendencia'
import GraficoComparativo from './charts/GraficoComparativo'

function DashboardLayout({ encabezado, barraLateral, children, metricas, graficos, tabla }) {
  return (
    <div className="dashboard">
      <header className="dashboard-encabezado">{encabezado}</header>

      <aside className="dashboard-lateral">
        <nav className="dashboard-menu">
          <a href="#metricas">📊 Métricas</a>
          <a href="#graficos">📈 Gráficos</a>
          <a href="#detalle">📋 Detalle diario</a>
        </nav>
        {barraLateral}
      </aside>

      <main className="dashboard-principal">
        {children}

        {/* Zona superior: métricas */}
        {metricas && (
          <section id="metricas" className="zona-metricas">
            {metricas}
          </section>
        )}

        {/* Zona central: gráficos con D3 */}
        {graficos && (
          <section id="graficos" className="zona-graficos">
            <GraficoTendencia {...graficos.tendencia} />
            <GraficoComparativo {...graficos.comparativo} />
          </section>
        )}

        {/* Zona inferior: tabla */}
        {tabla && (
          <section id="detalle">
            <h3 className="seccion-subtitulo">Detalle diario</h3>
            {tabla}
          </section>
        )}
      </main>
    </div>
  )
}

export default DashboardLayout