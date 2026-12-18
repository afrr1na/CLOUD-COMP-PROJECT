const els = {
  devices: document.getElementById("devices"),
  payload: document.getElementById("payload"),
  offload: document.getElementById("offload"),
  duration: document.getElementById("duration"),
  scenario: document.getElementById("scenario"),
  runBtn: document.getElementById("runBtn"),
  resetBtn: document.getElementById("resetBtn"),
  devicesVal: document.getElementById("devicesVal"),
  payloadVal: document.getElementById("payloadVal"),
  offloadVal: document.getElementById("offloadVal"),
  durationVal: document.getElementById("durationVal"),
  activeScenarioPill: document.getElementById("activeScenarioPill"),
  msgCountNote: document.getElementById("msgCountNote")
};

const scenarioFactors = {
  smart_city: {
    label: "Smart City",
    baseCloudMs: 145,
    baseFogMs: 28,
    msgPerMin: 6,
    powerScale: 1.0
  },
  healthcare: {
    label: "Healthcare IoT",
    baseCloudMs: 170,
    baseFogMs: 22,
    msgPerMin: 12,
    powerScale: 1.15
  },
  industrial: {
    label: "Industrial IoT",
    baseCloudMs: 155,
    baseFogMs: 25,
    msgPerMin: 10,
    powerScale: 1.1
  }
};

let leChart;
let nuChart;

function updateLabels() {
  const cfg = scenarioFactors[els.scenario.value];
  els.devicesVal.textContent = Number(els.devices.value).toLocaleString();
  els.payloadVal.textContent = `${els.payload.value} KB`;
  els.offloadVal.textContent = `${els.offload.value}%`;
  els.durationVal.textContent = `${els.duration.value} min`;
  els.activeScenarioPill.textContent = cfg.label;
}

function simulate() {
  updateLabels();

  const n = Number(els.devices.value);
  const kb = Number(els.payload.value);
  const offload = Number(els.offload.value) / 100;
  const mins = Number(els.duration.value);
  const cfg = scenarioFactors[els.scenario.value];

  const congestion = 1 + (n / 1000) * 0.65;
  const cloudLatency = +(cfg.baseCloudMs * congestion + kb * 0.08).toFixed(1);
  const fogLatency = +(
    (1 - offload) * cloudLatency +
    offload * (cfg.baseFogMs * (1 + (n / 1000) * 0.25) + kb * 0.02)
  ).toFixed(1);

  const totalMsgs = n * cfg.msgPerMin * mins;
  const cloudNetMB = +((totalMsgs * kb) / 1024).toFixed(1);
  const fogNetMB = +(((totalMsgs * ((1 - offload) + offload * 0.2)) * kb) / 1024).toFixed(1);

  const cloudUtil = +Math.min(98, 35 + (n / 1000) * 52 + (kb / 512) * 10).toFixed(1);
  const fogUtil = +Math.min(95, 28 + (n / 1000) * 44 * (0.6 + 0.4 * offload)).toFixed(1);

  const hours = mins / 60;
  const cloudEnergyWh = +(cloudNetMB * 0.045 * cfg.powerScale + (cloudUtil / 100) * 45 * hours).toFixed(2);
  const fogEnergyWh = +(fogNetMB * 0.045 * cfg.powerScale + (fogUtil / 100) * 26 * hours).toFixed(2);

  const pctSaved = (a, b) => (((a - b) / Math.max(a, 0.001)) * 100).toFixed(1);

  const latSaved = pctSaved(cloudLatency, fogLatency);
  const netSaved = pctSaved(cloudNetMB, fogNetMB);
  const energySaved = pctSaved(cloudEnergyWh, fogEnergyWh);
  const utilDiff = +(fogUtil - cloudUtil).toFixed(1);

  document.getElementById("fogLatency").textContent = fogLatency;
  document.getElementById("cloudLatency").textContent = cloudLatency;
  document.getElementById("latencyGain").textContent = `-${latSaved}% delay`;

  document.getElementById("fogNet").textContent = fogNetMB.toLocaleString();
  document.getElementById("cloudNet").textContent = cloudNetMB.toLocaleString();
  document.getElementById("netGain").textContent = `-${netSaved}% WAN`;

  document.getElementById("fogUtil").textContent = fogUtil;
  document.getElementById("cloudUtil").textContent = cloudUtil;
  document.getElementById("utilBadge").textContent = utilDiff <= 0 ? `${utilDiff} pp` : `+${utilDiff} pp`;
  document.getElementById("utilNote").textContent = "Workload shared across fog & cloud nodes";

  document.getElementById("fogEnergy").textContent = fogEnergyWh;
  document.getElementById("cloudEnergy").textContent = cloudEnergyWh;
  document.getElementById("energyGain").textContent = `-${energySaved}% energy`;

  els.msgCountNote.textContent = `Simulated volume: ${totalMsgs.toLocaleString()} IoT packets`;

  document.getElementById("summaryTableBody").innerHTML = `
    <tr>
      <td><strong>Average Latency</strong></td>
      <td>${cloudLatency} ms</td>
      <td>${fogLatency} ms</td>
      <td><span class="diff-positive">-${latSaved}% faster</span></td>
    </tr>
    <tr>
      <td><strong>WAN Network Usage</strong></td>
      <td>${cloudNetMB.toLocaleString()} MB</td>
      <td>${fogNetMB.toLocaleString()} MB</td>
      <td><span class="diff-positive">-${netSaved}% bandwidth saved</span></td>
    </tr>
    <tr>
      <td><strong>Compute Utilization</strong></td>
      <td>${cloudUtil}%</td>
      <td>${fogUtil}%</td>
      <td><span class="diff-neutral">${utilDiff > 0 ? `+${utilDiff}` : utilDiff} percentage pts</span></td>
    </tr>
    <tr>
      <td><strong>Estimated Energy</strong></td>
      <td>${cloudEnergyWh} Wh</td>
      <td>${fogEnergyWh} Wh</td>
      <td><span class="diff-positive">-${energySaved}% energy saved</span></td>
    </tr>
  `;

  renderCharts({
    cloudLatency,
    fogLatency,
    cloudEnergyWh,
    fogEnergyWh,
    cloudNetMB,
    fogNetMB,
    cloudUtil,
    fogUtil
  });
}

function renderCharts(d) {
  if (leChart) leChart.destroy();
  if (nuChart) nuChart.destroy();

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: "#1e293b",
          usePointStyle: true,
          pointStyle: "circle",
          boxWidth: 8,
          font: { size: 12, weight: "600" }
        }
      }
    },
    scales: {
      x: {
        ticks: { color: "#334155", font: { size: 11 } },
        grid: { display: false }
      },
      y: {
        beginAtZero: true,
        ticks: { color: "#475569", font: { size: 11 } },
        grid: { color: "#e2e8f0" }
      }
    }
  };

  leChart = new Chart(document.getElementById("latencyEnergyChart"), {
    type: "bar",
    data: {
      labels: ["Avg Latency (ms)", "Est. Energy (Wh)"],
      datasets: [
        {
          label: "Cloud-Only",
          data: [d.cloudLatency, d.cloudEnergyWh],
          backgroundColor: "#ea580c",
          borderRadius: 6
        },
        {
          label: "Fog-Assisted",
          data: [d.fogLatency, d.fogEnergyWh],
          backgroundColor: "#16a34a",
          borderRadius: 6
        }
      ]
    },
    options: commonOptions
  });

  nuChart = new Chart(document.getElementById("netUtilChart"), {
    type: "bar",
    data: {
      labels: ["WAN Usage (MB)", "Compute Util. (%)"],
      datasets: [
        {
          label: "Cloud-Only",
          data: [d.cloudNetMB, d.cloudUtil],
          backgroundColor: "#f97316",
          borderRadius: 6
        },
        {
          label: "Fog-Assisted",
          data: [d.fogNetMB, d.fogUtil],
          backgroundColor: "#0284c7",
          borderRadius: 6
        }
      ]
    },
    options: commonOptions
  });
}

["devices", "payload", "offload", "duration", "scenario"].forEach((id) => {
  els[id].addEventListener("input", simulate);
  els[id].addEventListener("change", simulate);
});

els.runBtn.addEventListener("click", simulate);
els.resetBtn.addEventListener("click", () => {
  els.devices.value = 100;
  els.payload.value = 64;
  els.offload.value = 70;
  els.duration.value = 10;
  els.scenario.value = "smart_city";
  simulate();
});

simulate();
