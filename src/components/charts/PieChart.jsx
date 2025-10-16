export default function PieChart({ data }) {
  // Prépare la config JSON pour QuickChart API
  const chartConfig = {
    type: "pie",
    data: {
      labels: data && data.length > 0
        ? data.map(d => d.label)
        : ["Technology", "E-commerce", "FinTech", "HealthTech", "AgriTech", "Other"],
      datasets: [{
        data: data && data.length > 0
          ? data.map(d => d.value)
          : [35.2, 22.8, 18.5, 12.3, 7.1, 4.1],
        backgroundColor: [
          "#2563eb", "#facc15", "#f97316", "#6366f1", "#22c55e", "#6b7280"
        ]
      }]
    },
    options: {
      plugins: {
        legend: { display: false }
      }
    }
  };

  const chartUrl = "https://quickchart.io/chart?c=" + encodeURIComponent(JSON.stringify(chartConfig));

  return (
    <div className="flex justify-center">
      <img
        src={chartUrl}
        alt="Pie Chart"
        className="w-full max-w-xs mx-auto"
      />
    </div>
  );
}
