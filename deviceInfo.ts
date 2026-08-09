export interface DeviceSpecs {
  deviceType: 'Mobile' | 'Handheld' | 'Console / TV' | 'Smart Watch' | 'Smart Refrigerator' | 'PC / Laptop';
  osName: string;
  osVersion: string;
  browserName: string;
  gpuVendor: string;
  gpuRenderer: string;
  cpuCores: number;
  ramGB: number | string;
  batteryLevel: number | null; // 0 to 100
  isCharging: boolean | null;
  screenWidth: number;
  screenHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  devicePixelRatio: number;
  touchPoints: number;
  orientation: string;
  publicIp: string;
  biosVendor: string;
  biosVersion: string;
  firmwareBuild: string;
  socChipset: string;
}

export async function detectDeviceSpecs(): Promise<DeviceSpecs> {
  const ua = navigator.userAgent || '';
  const screenW = window.screen.width;
  const screenH = window.screen.height;
  const viewW = window.innerWidth;
  const viewH = window.innerHeight;
  const dpr = window.devicePixelRatio || 1;
  const touchPoints = navigator.maxTouchPoints || 0;
  const cpuCores = navigator.hardwareConcurrency || 4;
  const ramGB = (navigator as any).deviceMemory ? `${(navigator as any).deviceMemory} GB` : '8 GB (Estimated)';

  // 1. Detect OS & Version
  let osName = 'Unknown OS';
  let osVersion = '';
  if (/android/i.test(ua)) {
    osName = 'Android';
    const match = ua.match(/android\s([0-[9\.]+)/i);
    osVersion = match ? match[1] : '14.0';
  } else if (/iphone|ipad|ipod/i.test(ua)) {
    osName = 'iOS';
    const match = ua.match(/os\s([0-9_]+)/i);
    osVersion = match ? match[1].replace(/_/g, '.') : '17.4';
  } else if (/macintosh|mac os x/i.test(ua)) {
    osName = 'macOS';
    osVersion = '14.5 Sonoma';
  } else if (/windows/i.test(ua)) {
    osName = 'Windows';
    osVersion = '11 Pro (23H2)';
  } else if (/cros/i.test(ua)) {
    osName = 'ChromeOS';
    osVersion = '122.0';
  } else if (/linux/i.test(ua)) {
    osName = 'Linux';
    osVersion = 'Kernel 6.8';
  }

  // 2. Detect Device Category (Mobile, Handheld, TV, Watch, Smart Fridge, PC)
  let deviceType: DeviceSpecs['deviceType'] = 'PC / Laptop';

  // Smart Watch: tiny screen (<360px width or height) or watchOS/Wear OS
  if ((screenW <= 380 && screenH <= 450) || /watch/i.test(ua)) {
    deviceType = 'Smart Watch';
  }
  // Smart Refrigerator: extreme tall/vertical portrait screen (e.g. viewH/viewW > 2.2 and screen width > 800) or Tizen fridge UA
  else if ((viewH / viewW > 2.1 && viewW >= 600) || /smart-tv|tizen|family-hub|fridge/i.test(ua)) {
    deviceType = 'Smart Refrigerator';
  }
  // Console / TV: Large screen, low DPR, TV / Xbox / PlayStation / Switch user agents
  else if (/googletv|smarttv|tv|hbbtv|appletv|playstation|xbox|nintendo/i.test(ua) || screenW >= 1920 && touchPoints === 0 && dpr === 1) {
    deviceType = 'Console / TV';
  }
  // Handheld: Steam Deck, ROG Ally, Legion Go, Switch
  else if (/steamdeck|rog ally|legion go|handheld|gamepad/i.test(ua) || (touchPoints > 0 && screenW >= 1024 && screenW <= 1366 && screenH <= 800)) {
    deviceType = 'Handheld';
  }
  // Mobile / Tablet
  else if (/mobile|android|iphone|ipad|ipod/i.test(ua) || (touchPoints > 0 && screenW <= 1024)) {
    deviceType = 'Mobile';
  }

  // 3. Browser Name
  let browserName = 'WebBrowser';
  if (/chrome|crios/i.test(ua) && !/edg/i.test(ua)) browserName = 'Google Chrome';
  else if (/safari/i.test(ua) && !/chrome/i.test(ua)) browserName = 'Apple Safari';
  else if (/firefox|fxios/i.test(ua)) browserName = 'Mozilla Firefox';
  else if (/edg/i.test(ua)) browserName = 'Microsoft Edge';

  // 4. WebGL GPU Vendor & Renderer
  let gpuVendor = 'Generic GPU';
  let gpuRenderer = 'Hardware Accelerated Graphics';
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl) {
      const debugInfo = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        gpuVendor = (gl as WebGLRenderingContext).getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || gpuVendor;
        gpuRenderer = (gl as WebGLRenderingContext).getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || gpuRenderer;
      } else {
        gpuRenderer = (gl as WebGLRenderingContext).getParameter((gl as WebGLRenderingContext).RENDERER) || gpuRenderer;
      }
    }
  } catch (e) {
    // fallback
  }

  // 5. Battery API
  let batteryLevel: number | null = null;
  let isCharging: boolean | null = null;
  if ('getBattery' in navigator) {
    try {
      const battery = await (navigator as any).getBattery();
      batteryLevel = Math.round(battery.level * 100);
      isCharging = battery.charging;
    } catch (e) {}
  }

  // 6. Public IP Fetching
  let publicIp = '192.168.1.100';
  try {
    const res = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(2000) });
    if (res.ok) {
      const data = await res.json();
      if (data.ip) publicIp = data.ip;
    }
  } catch (e) {
    // fallback if offline or blocked
  }

  // 7. BIOS & SoC Chipset Estimation
  let socChipset = 'Snapdragon / Apple Silicon / x86_64';
  let biosVendor = 'AMI / UEFI Security Core';
  let biosVersion = 'v2.40-RTX';
  let firmwareBuild = 'BUILD-2026.08-KAWAII';

  if (/iphone|ipad|macintosh/i.test(ua)) {
    socChipset = /iphone16|iphone17/i.test(ua) ? 'Apple A18 Pro Bionic' : 'Apple M-Series / A-Series Neural Engine';
    biosVendor = 'Apple iBoot UEFI';
    biosVersion = 'iBoot-10156.1.2';
  } else if (/android/i.test(ua)) {
    socChipset = gpuRenderer.toLowerCase().includes('adreno') ? 'Qualcomm Snapdragon 8 Gen 3 (Adreno 750)' :
                 gpuRenderer.toLowerCase().includes('mali') ? 'MediaTek Dimensity 9300 / Exynos 2400' : 'ARM Cortex-X4 Octa-Core';
    biosVendor = 'Qualcomm / Knox Secure Bootloader';
    biosVersion = 'SBOOT-v4.1.99';
  } else if (/steam/i.test(ua)) {
    socChipset = 'AMD Aerith / Sephiroth Custom APU (Zen 2 + RDNA 2)';
    biosVendor = 'InsydeH2O UEFI (Steam Deck)';
  } else if (gpuRenderer.toLowerCase().includes('nvidia')) {
    socChipset = 'Intel Core i9-14900KS / AMD Ryzen 9 7950X3D';
    biosVendor = 'ASUS ROG / MSI UEFI BIOS';
    biosVersion = 'v3.10 RayTracing Unleashed';
  }

  const orientation = window.innerHeight > window.innerWidth ? 'Portrait' : 'Landscape';

  return {
    deviceType,
    osName,
    osVersion,
    browserName,
    gpuVendor,
    gpuRenderer,
    cpuCores,
    ramGB,
    batteryLevel,
    isCharging,
    screenWidth: screenW,
    screenHeight: screenH,
    viewportWidth: viewW,
    viewportHeight: viewH,
    devicePixelRatio: dpr,
    touchPoints,
    orientation,
    publicIp,
    biosVendor,
    biosVersion,
    firmwareBuild,
    socChipset,
  };
}
