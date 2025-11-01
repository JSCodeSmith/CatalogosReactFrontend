import React, { useState, useEffect } from "react";
import axios from "axios";
import { Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement,
  Filler,
} from "chart.js";

ChartJS.register(
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

export default function Dashboard() {
  const [resumen, setResumen] = useState(null);
  const [pedidos, setPedidos] = useState([]);
  const anio = new Date().getFullYear();

  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        // Llamadas en paralelo
        const [resResumen, resResumenVentas, resPedidos] = await Promise.all([
          axios.get("http://localhost:3005/api/users/dashboard/resumen"),
          axios.get(
            `http://localhost:3005/api/users/dashboard/resumenVentas/${anio}`
          ),
          axios.get("http://localhost:3005/api/users/listarPedidos"),
        ]);

        // Combinar datos de resumen y resumenVentas si es necesario
        const datosResumen = {
          ...resResumen.data,
          grafico: resResumenVentas.data.grafico || resResumen.data.grafico,
          totalAnual:
            resResumenVentas.data.totalAnual || resResumen.data.totalAnual,
          promedioMensual:
            resResumenVentas.data.promedioMensual ||
            resResumen.data.promedioMensual,
          mesMax: resResumenVentas.data.mesMax || resResumen.data.mesMax,
          mesMin: resResumenVentas.data.mesMin || resResumen.data.mesMin,
        };

        setResumen(datosResumen);
        setPedidos(resPedidos.data.pedidos || []);
      } catch (error) {
        console.error("❌ Error al cargar datos del dashboard:", error);
      }
    };

    obtenerDatos();
  }, [anio]);

  // === Validaciones ===
  if (!resumen || !resumen.grafico || !resumen.pedidosEstado) {
    return <p className="p-4 text-gray-600">Cargando datos...</p>;
  }

  // === Gráficos y tarjetas ===
  const lineData = {
    labels: resumen.grafico.labels || [],
    datasets: [
      {
        label: "Ventas mensuales (S/)",
        data: resumen.grafico.data || [],
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59,130,246,0.2)",
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    plugins: {
      legend: { display: true, position: "bottom" },
      tooltip: {
        backgroundColor: "#1e293b",
        titleColor: "#fff",
        bodyColor: "#e2e8f0",
        borderColor: "#3b82f6",
        borderWidth: 1,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { color: "#475569" },
        grid: { color: "rgba(148,163,184,0.1)" },
      },
      x: { ticks: { color: "#475569" }, grid: { display: false } },
    },
    animation: { duration: 1200, easing: "easeOutQuart" },
  };

  const donutData = {
    labels: ["Entregados", "Pendientes", "Cancelados"],
    datasets: [
      {
        data: [
          resumen.pedidosEstado?.entregados || 0,
          resumen.pedidosEstado?.pendientes || 0,
          resumen.pedidosEstado?.cancelados || 0,
        ],
        backgroundColor: ["#22c55e", "#facc15", "#e72424ff"],
        borderWidth: 1,
      },
    ],
  };

  const donutOptions = {
    plugins: { legend: { position: "bottom" } },
    cutout: "70%",
    animation: { animateScale: true, animateRotate: true },
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-gray-600">
          Resumen general del sistema y estadísticas recientes.
        </p>
      </div>

      {/* Tarjetas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Ventas anuales"
          value={resumen.totalAnual || 0}
          change={`Mes más alto: ${resumen.mesMax || "-"}`}
          color="green"
          icon="💰"
        />
        <MetricCard
          title="Promedio mensual"
          value={`S/ ${Number(resumen.promedioMensual || 0).toFixed(2)}`}
          change={`Mes más bajo: ${resumen.mesMin || "-"}`}
          color="blue"
          icon="📊"
        />
        <MetricCard
          title="Electrónica total"
          value={resumen.electronicaTotal || 0}
          change="Ventas por categoría"
          color="yellow"
          icon="⚡"
        />
        <MetricCard
          title="Última venta"
          value={`S/ ${
            resumen.ultimaVenta?.monto?.toLocaleString("es-PE") || 0
          }`}
          change={resumen.ultimaVenta?.categoria || "-"}
          color="red"
          icon="🕒"
        />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg p-6 shadow-sm border lg:col-span-2">
          <h2 className="text-lg font-semibold mb-3">Ventas mensuales</h2>
          <Line data={lineData} options={lineOptions} height={100} />
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border flex flex-col justify-center items-center">
          <h2 className="text-lg font-semibold mb-3">Estado de pedidos</h2>
          <div className="w-56">
            <Doughnut data={donutData} options={donutOptions} />
          </div>
        </div>
      </div>

      {/* Tabla de pedidos */}
      <div className="bg-white rounded-lg shadow-sm border overflow-x-auto">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold">Últimos pedidos</h3>
        </div>
        <table className="min-w-full divide-y text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3 text-left">ID Pedido</th>
              <th className="px-4 py-3 text-left">Cliente</th>
              <th className="px-4 py-3 text-left">Monto</th>
              <th className="px-4 py-3 text-left">Estado</th>
              <th className="px-4 py-3 text-left">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-4 py-6 text-center text-gray-500">
                  No hay pedidos registrados.
                </td>
              </tr>
            ) : (
              pedidos.map((p) => {
                const colorClass =
                  {
                    entregado: "bg-green-100 text-green-800",
                    pendiente: "bg-yellow-100 text-yellow-800",
                    cancelado: "bg-red-100 text-red-800",
                  }[p.estado?.toLowerCase()] || "bg-gray-100 text-gray-800";

                return (
                  <tr key={p._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{p._id}</td>
                    <td className="px-4 py-3">
                      {p.cliente?.nombre}
                      <br />
                      <span className="text-xs text-gray-400">
                        {p.cliente?.correo}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      S/ {p.total?.toLocaleString("es-PE") || 0}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-1 text-xs rounded ${colorClass}`}
                      >
                        {p.estado || "-"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {p.createdAt
                        ? new Date(p.createdAt).toLocaleDateString("es-PE")
                        : "-"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const colorMap = {
  green: {
    text: "text-green-500",
    bg: "bg-green-50",
    icon: "text-green-600",
  },
  blue: { text: "text-blue-500", bg: "bg-blue-50", icon: "text-blue-600" },
  yellow: {
    text: "text-yellow-500",
    bg: "bg-yellow-50",
    icon: "text-yellow-600",
  },
  red: { text: "text-red-500", bg: "bg-red-50", icon: "text-red-600" },
};

// Componente de tarjetas
function MetricCard({ title, value, change, color, icon }) {
  return (
    <div className="p-4 bg-white rounded-lg shadow-sm border transition hover:shadow-md hover:-translate-y-0.5 duration-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500">{title}</p>
          <p className="text-2xl font-semibold">{value}</p>
          <p className={`text-sm ${colorMap[color].text}`}>{change}</p>
        </div>
        <div
          className={`p-3 ${colorMap[color].bg} rounded-lg ${colorMap[color].icon} text-xl`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
