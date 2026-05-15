const $ = (id) => document.getElementById(id);

const els = {
  platformText: $("platformText"),
  architectureText: $("architectureText"),
  modelText: $("modelText"),
  uaText: $("uaText"),
  coresText: $("coresText"),
  cpuNameText: $("cpuNameText"),
  ramTotalText: $("ramTotalText"),
  ramUsedText: $("ramUsedText"),
  ramLimitText: $("ramLimitText"),
  gpuNameText: $("gpuNameText"),
  gpuVendorText: $("gpuVendorText"),
  batteryState: $("batteryState"),
  batteryLevel: $("batteryLevel"),
  batteryCharging: $("batteryCharging"),
  apiList: $("apiList"),
  lastUpdate: $("lastUpdate"),
  refreshBtn: $("refreshBtn"),
};

let battery = null;

function formatTime() {
  return new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function bytesToGB(bytes) {
  return (bytes / (1024 ** 3)).toFixed(2) + " GB";
}

function getPlatformRaw() {
  const uaData = navigator.userAgentData;
  if (uaData?.platform) return uaData.platform;
  if (navigator.platform) return navigator.platform;
  return "Indisponível";
}

function getArchitectureRaw() {
  const uaData = navigator.userAgentData;
  if (uaData?.architecture) return uaData.architecture;
  return "Indisponível";
}

function getModelRaw() {
  const uaData = navigator.userAgentData;
  if (uaData?.model) return uaData.model;
  return "Indisponível";
}

function getGpuInfo() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) {
      return { renderer: "Indisponível", vendor: "Indisponível" };
    }

    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    if (!debugInfo) {
      return {
        renderer: String(gl.getParameter(gl.RENDERER) || "Indisponível"),
        vendor: String(gl.getParameter(gl.VENDOR) || "Indisponível"),
      };
    }

    return {
      renderer: String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "Indisponível"),
      vendor: String(gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || "Indisponível"),
    };
  } catch {
    return { renderer: "Indisponível", vendor: "Indisponível" };
  }
}

function renderApiList() {
  const items = [
    ["userAgentData", navigator.userAgentData ? "ok" : "N/D"],
    ["deviceMemory", navigator.deviceMemory ? `${navigator.deviceMemory} GB` : "N/D"],
    ["hardwareConcurrency", navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency}` : "N/D"],
    ["Battery API", "getBattery" in navigator ? "ok" : "N/D"],
    ["WebGL", getGpuInfo().renderer !== "Indisponível" ? "ok" : "N/D"],
    ["JS Memory API", performance.memory ? "ok" : "N/D"],
  ];

  els.apiList.innerHTML = items.map(([name, value]) => `
    <div class="api-item">
      <span>${name}</span>
      <strong>${value}</strong>
    </div>
  `).join("");
}

async function initBattery() {
  if (!("getBattery" in navigator)) {
    els.batteryState.textContent = "Sem API";
    els.batteryLevel.textContent = "N/D";
    els.batteryCharging.textContent = "N/D";
    return;
  }

  battery = await navigator.getBattery();

  const update = () => {
    const level = Math.round(battery.level * 100);
    els.batteryState.textContent = battery.charging ? "Carregando" : "Normal";
    els.batteryLevel.textContent = `${level}%`;
    els.batteryCharging.textContent = battery.charging ? "Sim" : "Não";
  };

  battery.addEventListener("levelchange", update);
  battery.addEventListener("chargingchange", update);
  update();
}

function refresh() {
  const gpu = getGpuInfo();

  els.platformText.textContent = getPlatformRaw();
  els.architectureText.textContent = getArchitectureRaw();
  els.modelText.textContent = getModelRaw();
  els.uaText.textContent = navigator.userAgent || "Indisponível";

  els.coresText.textContent = navigator.hardwareConcurrency
    ? String(navigator.hardwareConcurrency)
    : "Indisponível";

  els.cpuNameText.textContent = "Indisponível no navegador";

  els.ramTotalText.textContent = navigator.deviceMemory
    ? `${navigator.deviceMemory} GB`
    : "Indisponível";

  if (performance.memory) {
    els.ramUsedText.textContent = bytesToGB(performance.memory.usedJSHeapSize);
    els.ramLimitText.textContent = bytesToGB(performance.memory.jsHeapSizeLimit);
  } else {
    els.ramUsedText.textContent = "Indisponível";
    els.ramLimitText.textContent = "Indisponível";
  }

  els.gpuNameText.textContent = gpu.renderer;
  els.gpuVendorText.textContent = gpu.vendor;

  els.lastUpdate.textContent = `Última atualização: ${formatTime()}`;

  renderApiList();
}

(async function start() {
  await initBattery();
  refresh();

  els.refreshBtn.addEventListener("click", refresh);

  setInterval(() => {
    if (battery) {
      const level = Math.round(battery.level * 100);
      els.batteryState.textContent = battery.charging ? "Carregando" : "Normal";
      els.batteryLevel.textContent = `${level}%`;
      els.batteryCharging.textContent = battery.charging ? "Sim" : "Não";
    }
    els.lastUpdate.textContent = `Última atualização: ${formatTime()}`;
  }, 1000);
})();