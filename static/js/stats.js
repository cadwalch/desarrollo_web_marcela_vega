Highcharts.setOptions({
  chart: {
    backgroundColor: "#000000", // negro
    style: { color: "#FFFFFF" }, // texto blanco
  },
  title: {
    style: { color: "#FFFFFF" },
  },
  subtitle: {
    style: { color: "#FFFFFF" },
  },
  xAxis: {
    labels: { style: { color: "#FFFFFF" } },
    title: { style: { color: "#FFFFFF" } },
    lineColor: "#FFFFFF",
    tickColor: "#FFFFFF",
  },
  yAxis: {
    labels: { style: { color: "#FFFFFF" } },
    title: { style: { color: "#FFFFFF" } },
    gridLineColor: "#333333", // gris tenue para rejilla
    lineColor: "#FFFFFF",
    tickColor: "#FFFFFF",
  },
  legend: {
    itemStyle: { color: "#FFFFFF" },
    itemHoverStyle: { color: "#ff85beff" }, // color de hover opcional
  },
  tooltip: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    style: { color: "#FFFFFF" },
    borderColor: "#ff85beff",
  },
});




Highcharts.chart("container-line", {
  chart: { type: "line" },
  title: { text: "Número de Avisos por Día" },
  xAxis: {
    type: "datetime",
    dateTimeLabelFormats: { month: "%b %e, %Y" },
    title: { text: "Fecha" },
  },
  yAxis: { title: { text: "Cantidad de Avisos" } },
  legend: { align: "left", verticalAlign: "top", borderWidth: 0 },
  tooltip: { shared: true, crosshairs: true },
  series: [
    {
      name: "Avisos",
      data: [],
      lineWidth: 1,
      marker: { enabled: true, radius: 4 },
      color: "#ff009dff",
    },
  ],
});




fetch("/get-stats-data")
  .then((r) => r.json())
  .then((rows) => {
    const parsed = rows.map((item) => {
      const [y, m, d] = item.date.split("-").map((p) => parseInt(p, 10));
      return [Date.UTC(y, m - 1, d), item.count];
    });
    const chart = Highcharts.charts.find(
      (c) => c && c.renderTo.id === "container-line"
    );
    chart.update({ series: [{ data: parsed }] });
  })
  .catch((e) => console.error("Error line:", e));

Highcharts.chart("container-bars", {
  chart: { type: "column" },
  title: { text: "Avisos por mes (Gatos vs Perros)" },
  xAxis: { categories: [], title: { text: "Mes" } },
  yAxis: { title: { text: "Cantidad" } },
  legend: { align: "left", verticalAlign: "top", borderWidth: 0 },
  series: [
    { name: "Gatos", data: [], color: "#ff85beff" },
    { name: "Perros", data: [], color: "#ff009dff" },
  ],
});

fetch("/get-stats-monthly")
  .then((r) => r.json())
  .then((payload) => {
    const chart = Highcharts.charts.find(
      (c) => c && c.renderTo.id === "container-bars"
    );
    chart.update({
      xAxis: { categories: payload.categories },
      series: [
        { name: "Gatos", data: payload.gatos },
        { name: "Perros", data: payload.perros },
      ],
    });
  })
  .catch((e) => console.error("Error bars:", e));


Highcharts.chart("container-pie", {
  chart: { type: "pie" },
  title: { text: "Total de avisos por tipo de Mascota" },
  colors: ["#ff85beff", "#ff009dff"],
  tooltip: { pointFormat: "{series.name}: <b>{point.y}</b>" },
  series: [{ name: "Avisos", colorByPoint: true, data: [] }],
});

fetch("/get-stats-pie")
  .then((r) => r.json())
  .then((data) => {
    const chart = Highcharts.charts.find(
      (c) => c && c.renderTo.id === "container-pie"
    );
    chart.update({ series: [{ name: "Avisos", colorByPoint: true, data }] });
  })
  .catch((e) => console.error("Error pie:", e));
