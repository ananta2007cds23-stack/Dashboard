const isDark = matchMedia('(prefers-color-scheme: dark)').matches;

const palette = {
  accent:   '#4a8cf7',
  accent2:  '#93b8fc',
  accent3:  '#b8cffe',
  accent4:  isDark ? '#1e2e4a' : '#dce9ff',
  grid:     isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
  tick:     isDark ? '#555452' : '#c0bdb8',
  surface:  isDark ? '#1a1a18' : '#ffffff',
};

const DATA = {
  '7': {
    labels: ['18','19','20','21','22','23','24'],
    users:  [2490, 2710, 2870, 3050, 2960, 3150, 3204],
    target: [2600, 2700, 2800, 2900, 3000, 3100, 3200],
    kpis: { users:'22,140', active:'3,204', session:'4m 12s', conv:'6.2%' },
    deltas: ['↑ 8.1%','↑ 3.2%','↓ 0.1%','↑ 0.4 pts'],
  },
  '30': {
    labels: ['11','12','13','14','15','16','17','18','19','20','21','22','23','24'],
    users:  [1820,2100,1950,2400,2280,2650,2490,2870,2710,3050,2960,3200,3080,3204],
    target: [2000,2100,2200,2300,2400,2500,2600,2700,2750,2800,2900,3000,3100,3200],
    kpis: { users:'24,810', active:'3,204', session:'4m 38s', conv:'6.7%' },
    deltas: ['↑ 12.4%','↑ 5.1%','↓ 0.3%','↑ 0.8 pts'],
  },
  '90': {
    labels: ['Oct','Nov','Dec','Jan','Feb','Mar'],
    users:  [18400,20100,21500,22800,24100,24810],
    target: [19000,20500,21500,22500,23500,24500],
    kpis: { users:'24,810', active:'3,204', session:'5m 02s', conv:'7.1%' },
    deltas: ['↑ 34.8%','↑ 14.2%','↑ 1.9%','↑ 2.1 pts'],
  },
};

const DELTA_DIRS = ['up','up','dn','up'];

let lineChart, donutChart, deviceChart;

function buildLineChart(data) {
  const ctx = document.getElementById('lineChart').getContext('2d');
  if (lineChart) lineChart.destroy();
  lineChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [
        {
          label: 'Users',
          data: data.users,
          borderColor: palette.accent,
          borderWidth: 1.5,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: palette.accent,
          tension: 0.4,
          fill: true,
          backgroundColor: isDark ? 'rgba(74,140,247,0.08)' : 'rgba(74,140,247,0.06)',
        },
        {
          label: 'Target',
          data: data.target,
          borderColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)',
          borderWidth: 1,
          borderDash: [4,3],
          pointRadius: 0,
          tension: 0.4,
          fill: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: palette.surface,
          borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
          borderWidth: 1,
          titleColor: isDark ? '#eeede9' : '#111110',
          bodyColor: isDark ? '#888784' : '#888784',
          padding: 10,
          callbacks: {
            label: ctx => ' ' + ctx.dataset.label + ': ' + ctx.raw.toLocaleString(),
          },
        },
      },
      scales: {
        x: {
          grid: { color: palette.grid },
          ticks: { color: palette.tick, font: { size: 10, family: "'Geist', sans-serif" }, maxRotation: 0, autoSkip: true },
        },
        y: {
          grid: { color: palette.grid },
          ticks: {
            color: palette.tick,
            font: { size: 10, family: "'Geist', sans-serif" },
            callback: v => v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v,
          },
        },
      },
    },
  });
}

function buildDonutChart() {
  const ctx = document.getElementById('donutChart').getContext('2d');
  if (donutChart) donutChart.destroy();
  donutChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [72, 14, 9, 5],
        backgroundColor: [palette.accent, palette.accent2, palette.accent3, palette.accent4],
        borderWidth: 0,
        hoverOffset: 4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => ' ' + ctx.raw + '%' } },
      },
    },
  });
}

function buildDeviceChart() {
  const ctx = document.getElementById('deviceChart').getContext('2d');
  if (deviceChart) deviceChart.destroy();
  deviceChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [58, 35, 7],
        backgroundColor: [palette.accent, palette.accent2, palette.accent4],
        borderWidth: 0,
        hoverOffset: 4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => ' ' + ctx.raw + '%' } },
      },
    },
  });
}

function updateKPIs(data) {
  document.getElementById('kv-users').textContent   = data.kpis.users;
  document.getElementById('kv-active').textContent  = data.kpis.active;
  document.getElementById('kv-session').textContent = data.kpis.session;
  document.getElementById('kv-conv').textContent    = data.kpis.conv;

  const deltas = document.querySelectorAll('.kpi-delta');
  deltas.forEach((el, i) => {
    el.textContent = data.deltas[i] + (i === 0 ? ' vs prior period' : '');
    el.className = 'kpi-delta ' + DELTA_DIRS[i];
  });
}

function handleRangeChange(e) {
  const val = e.target.value;
  const key = val.includes('7') ? '7' : val.includes('90') ? '90' : '30';
  const data = DATA[key];
  buildLineChart(data);
  updateKPIs(data);
}

document.getElementById('rangeSelect').addEventListener('change', handleRangeChange);

document.getElementById('exportBtn').addEventListener('click', () => {
  const rows = [
    ['Metric', 'Value'],
    ['Total users', document.getElementById('kv-users').textContent],
    ['Active today', document.getElementById('kv-active').textContent],
    ['Avg. session', document.getElementById('kv-session').textContent],
    ['Conversion', document.getElementById('kv-conv').textContent],
  ];
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dashboard-stats.csv';
  a.click();
  URL.revokeObjectURL(url);
});

buildLineChart(DATA['30']);
buildDonutChart();
buildDeviceChart();
