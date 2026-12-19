import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Activity,
  AlertTriangle,
  AlertCircle,
  Battery,
  CheckCircle2,
  Clock,
  Cpu,
  Flame,
  Gauge,
  Heart,
  Navigation,
  Pause,
  Play,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Thermometer,
  Truck,
  Wind,
  Wrench,
  Zap,
  ChevronRight,
  Award,
  Layers,
  TrendingDown,
  Building2,
  BarChart3,
  RotateCcw,
  Sparkles,
  Check,
  X,
  Volume2,
  VolumeX,
  Terminal,
  Download,
  FileText,
  Send,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  Trash2,
  Shield,
  Bot,
} from 'lucide-react';

// ============================================================================
// CONSTANTS & INITIAL DATA MODELS
// ============================================================================

/**
 * 4-Stage Digital Twin State Machine Progression
 * Maps directly to the project methodology: Normal -> Warning -> Critical -> Failed
 */
const STATE_LEVELS = ['Normal', 'Warning', 'Critical', 'Failed'];

const STATE_STYLES = {
  Normal: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-500/40',
    dot: 'bg-emerald-400',
    hex: '#10B981',
  },
  Warning: {
    text: 'text-amber-400',
    bg: 'bg-amber-500/15',
    border: 'border-amber-500/40',
    dot: 'bg-amber-400',
    hex: '#F59E0B',
  },
  Critical: {
    text: 'text-rose-400',
    bg: 'bg-rose-500/15',
    border: 'border-rose-500/50',
    dot: 'bg-rose-500',
    hex: '#EF4444',
  },
  Failed: {
    text: 'text-red-500',
    bg: 'bg-red-600/20',
    border: 'border-red-500/70',
    dot: 'bg-red-500',
    hex: '#DC2626',
  },
};

/**
 * Initial Fleet Data for the 4 Digital Twin Ambulance Units
 */
const INITIAL_FLEET = {
  'AMB-104': {
    id: 'AMB-104',
    callsign: 'Medic-104 (ALS)',
    missionStatus: 'Active Cardiac Mission',
    availability: 'On Mission',
    location: '5th Ave & Oak Corridor',
    vehicleHealth: 94,
    medicalReadiness: 96,
    alertsCount: 0,
    telemetry: {
      engineTemp: 89,
      rpm: 2450,
      oilPressure: 44,
      vibration: 1.8,
      obdCode: 'NONE',
      fuelLevel: 78,
      fuelRange: 342,
      fuelRate: 13.4,
      batteryVoltage: 13.9,
      batteryCurrent: 24.5,
      batteryHealth: 95,
      tires: {
        fl: { psi: 64, temp: 38 },
        fr: { psi: 65, temp: 39 },
        rl: { psi: 70, temp: 41 },
        rr: { psi: 70, temp: 40 },
      },
      brakeWear: 22,
      brakeTemp: 118,
      cabinTemp: 21.5,
      cabinHumidity: 46,
      cabinAqi: 24,
      cabinPm25: 6.2,
      oxygenPressure: 82,
      oxygenFlow: 4.0,
      oxygenLeak: false,
      defibBattery: 94,
      defibSelfTest: 'PASSED',
      defibMode: 'Monitor / Ready',
      ventBattery: 91,
      ventMode: 'Standby (AC/VC)',
      ventAlarm: 'None',
      suctionStatus: 'Ready',
      suctionBattery: 96,
      speed: 68,
    },
    vitals: {
      hr: 88,
      spo2: 97,
      bpSys: 128,
      bpDia: 82,
      rr: 16,
      temp: 36.8,
      rhythm: 'Normal Sinus',
    },
  },
  'AMB-208': {
    id: 'AMB-208',
    callsign: 'Medic-208 (ALS)',
    missionStatus: 'Standby Ready — Station 4',
    availability: 'Available',
    location: 'Central Station 4 Bay B',
    vehicleHealth: 99,
    medicalReadiness: 100,
    alertsCount: 0,
    telemetry: {
      engineTemp: 62,
      rpm: 750,
      oilPressure: 48,
      vibration: 0.7,
      obdCode: 'NONE',
      fuelLevel: 96,
      fuelRange: 430,
      fuelRate: 0.0,
      batteryVoltage: 14.1,
      batteryCurrent: 8.2,
      batteryHealth: 98,
      tires: {
        fl: { psi: 65, temp: 26 },
        fr: { psi: 65, temp: 26 },
        rl: { psi: 70, temp: 27 },
        rr: { psi: 70, temp: 27 },
      },
      brakeWear: 14,
      brakeTemp: 42,
      cabinTemp: 21.0,
      cabinHumidity: 44,
      cabinAqi: 18,
      cabinPm25: 4.1,
      oxygenPressure: 98,
      oxygenFlow: 0.0,
      oxygenLeak: false,
      defibBattery: 100,
      defibSelfTest: 'PASSED',
      defibMode: 'Docked / Charged',
      ventBattery: 100,
      ventMode: 'Standby',
      ventAlarm: 'None',
      suctionStatus: 'Docked',
      suctionBattery: 100,
      speed: 0,
    },
    vitals: {
      hr: 72,
      spo2: 99,
      bpSys: 118,
      bpDia: 76,
      rr: 14,
      temp: 36.6,
      rhythm: 'Simulated Test',
    },
  },
  'AMB-309': {
    id: 'AMB-309',
    callsign: 'Medic-309 (BLS)',
    missionStatus: 'Maintenance Warning',
    availability: 'Maintenance',
    location: 'North Depot Service Bay',
    vehicleHealth: 61,
    medicalReadiness: 76,
    alertsCount: 3,
    telemetry: {
      engineTemp: 97,
      rpm: 1600,
      oilPressure: 31,
      vibration: 4.4,
      obdCode: 'P0302 (Cyl Misfire)',
      fuelLevel: 44,
      fuelRange: 185,
      fuelRate: 16.8,
      batteryVoltage: 12.1,
      batteryCurrent: 31.2,
      batteryHealth: 58,
      tires: {
        fl: { psi: 52, temp: 46 },
        fr: { psi: 64, temp: 38 },
        rl: { psi: 69, temp: 40 },
        rr: { psi: 68, temp: 40 },
      },
      brakeWear: 82,
      brakeTemp: 164,
      cabinTemp: 25.4,
      cabinHumidity: 58,
      cabinAqi: 62,
      cabinPm25: 19.8,
      oxygenPressure: 28,
      oxygenFlow: 0.0,
      oxygenLeak: false,
      defibBattery: 62,
      defibSelfTest: 'WARN: Battery Low',
      defibMode: 'Service Needed',
      ventBattery: 74,
      ventMode: 'Off',
      ventAlarm: 'Calib Due',
      suctionStatus: 'Ready',
      suctionBattery: 81,
      speed: 12,
    },
    vitals: {
      hr: 76,
      spo2: 98,
      bpSys: 120,
      bpDia: 78,
      rr: 15,
      temp: 36.7,
      rhythm: 'No Patient',
    },
  },
  'AMB-412': {
    id: 'AMB-412',
    callsign: 'Medic-412 (Trauma)',
    missionStatus: 'Trauma En Route',
    availability: 'On Mission',
    location: 'Ring Road Southbound',
    vehicleHealth: 89,
    medicalReadiness: 91,
    alertsCount: 1,
    telemetry: {
      engineTemp: 94,
      rpm: 3100,
      oilPressure: 42,
      vibration: 2.3,
      obdCode: 'NONE',
      fuelLevel: 64,
      fuelRange: 278,
      fuelRate: 15.1,
      batteryVoltage: 13.7,
      batteryCurrent: 34.0,
      batteryHealth: 88,
      tires: {
        fl: { psi: 64, temp: 43 },
        fr: { psi: 65, temp: 44 },
        rl: { psi: 71, temp: 45 },
        rr: { psi: 70, temp: 45 },
      },
      brakeWear: 38,
      brakeTemp: 145,
      cabinTemp: 22.1,
      cabinHumidity: 49,
      cabinAqi: 31,
      cabinPm25: 8.5,
      oxygenPressure: 61,
      oxygenFlow: 8.5,
      oxygenLeak: false,
      defibBattery: 88,
      defibSelfTest: 'PASSED',
      defibMode: 'Pads Attached',
      ventBattery: 79,
      ventMode: 'ACTIVE (AC/VC 14/min)',
      ventAlarm: 'None',
      suctionStatus: 'Active',
      suctionBattery: 84,
      speed: 86,
    },
    vitals: {
      hr: 114,
      spo2: 94,
      bpSys: 98,
      bpDia: 62,
      rr: 22,
      temp: 37.1,
      rhythm: 'Sinus Tachycardia',
    },
  },
};

/**
 * Hospital Network Data for Route & HL7 FHIR Handover
 */
const HOSPITALS = [
  {
    id: 'st-jude-trauma',
    name: 'St. Jude Level-1 Trauma Center',
    specialty: 'Level-1 Trauma • Cardiac Cath Lab 24/7',
    erBeds: 4,
    baseHandoverMin: 6.5,
    x: 690,
    y: 95,
    baseTransportMin: 8.5,
    distanceKm: 7.4,
    bay: 'Trauma Bay 2',
  },
  {
    id: 'city-cardiac',
    name: 'City General Cardiac Center',
    specialty: 'PCI Cath Lab • Stroke Unit',
    erBeds: 3,
    baseHandoverMin: 7.0,
    x: 680,
    y: 255,
    baseTransportMin: 10.2,
    distanceKm: 9.1,
    bay: 'Cath Suite A',
  },
  {
    id: 'metro-general',
    name: 'Metro General ER',
    specialty: 'General ER • Low Wait',
    erBeds: 9,
    baseHandoverMin: 5.5,
    x: 470,
    y: 335,
    baseTransportMin: 7.1,
    distanceKm: 5.8,
    bay: 'ER Bay 5',
  },
];

/**
 * Post-Mission Replay Timeline Data (00:00 to 38:00)
 */
const MISSION_EVENTS = [
  { min: 0, phase: 'Dispatch', hr: 0, spo2: 0, speed: 0, o2: 88, title: 'Emergency 911 Call Received', detail: 'Code-3 Chest Pain reported at Sector 7 Plaza. Twin readiness verified 96%.' },
  { min: 4.5, phase: 'On Scene', hr: 108, spo2: 91, speed: 0, o2: 88, title: 'Arrived on Scene', detail: 'Response Time: 4m 30s. Crew deployed with Defibrillator & portable O2.' },
  { min: 7.0, phase: 'On Scene', hr: 114, spo2: 93, speed: 0, o2: 84, title: 'Oxygen Administered (6 L/min)', detail: 'Initial SpO2 91%. Non-rebreather mask applied; SpO2 trending upward.' },
  { min: 11.5, phase: 'On Scene', hr: 120, spo2: 95, speed: 0, o2: 80, title: '12-Lead ECG Transmitted (HL7 FHIR)', detail: 'ST-elevation detected. Digital Twin streamed live FHIR bundle to St. Jude Trauma.' },
  { min: 14.0, phase: 'Transport', hr: 124, spo2: 95, speed: 74, o2: 78, title: 'Departed Scene → St. Jude Level-1', detail: 'AI Route Engine selected Bypass Corridor to avoid Oak St jam (+4.2 min saved).' },
  { min: 21.0, phase: 'Transport', hr: 142, spo2: 93, speed: 82, o2: 72, title: 'Defibrillator Charged / Standby', detail: 'Transient SVT spike (HR 142 bpm). IV Aspirin & Nitroglycerin logged.' },
  { min: 28.5, phase: 'Transport', hr: 98, spo2: 97, speed: 68, o2: 67, title: 'Vitals Stabilized En Route', detail: 'HR returned to 98 bpm, SpO2 97%. Hospital Trauma Bay 2 confirmed prepped.' },
  { min: 34.0, phase: 'Handover', hr: 92, spo2: 98, speed: 0, o2: 64, title: 'Arrived at St. Jude ER', detail: 'Direct-to-Cath-Lab transfer initiated with full Digital Twin black-box dossier.' },
  { min: 38.0, phase: 'Complete', hr: 90, spo2: 98, speed: 0, o2: 63, title: 'Handover Complete & Twin Synced', detail: 'Handover completed in 2.0 mins (-4.5 min saved via FHIR pre-alert). O2 swap queued.' },
];

/**
 * 3 Realistic Crew Training Scenarios for Tab 4
 */
const TRAINING_SCENARIOS = [
  {
    id: 1,
    title: 'Critical Oxygen Cylinder Leak En Route',
    context: '6 mins from St. Jude Level-1 Trauma. Patient SpO2 drops to 88% while Digital Twin alerts Main M-Tank at 11% (Leak Detected).',
    vitalsTag: 'HR 122 bpm • SpO2 88% • O2 11% (LEAK)',
    options: [
      {
        id: 'a',
        text: 'A) Increase flow to 15 L/min on Main Tank and drive faster.',
        correct: false,
        feedback: 'Incorrect: High flow accelerates tank depletion during a leak, risking total O2 loss before arrival.',
      },
      {
        id: 'b',
        text: 'B) Close Main M-Tank valve, switch patient to Backup D-Cylinder, and notify ER.',
        correct: true,
        feedback: 'Optimal Protocol! Isolating the leak protects cabin safety while Backup D-Tank guarantees 25+ mins of O2.',
      },
      {
        id: 'c',
        text: 'C) Reroute to closer community clinic without Cath Lab.',
        correct: false,
        feedback: 'Suboptimal: Patient has STEMI indicators and backup oxygen is available onboard to reach Level-1 Trauma.',
      },
    ],
  },
  {
    id: 2,
    title: 'Powertrain Overheat During Code-3 Transport',
    context: 'Digital Twin triggers OBD-II P0217 (Coolant 115°C) and bearing vibration 7.8 mm/s with RUL < 20 mins. You are 4.5 km from ER.',
    vitalsTag: 'Engine 115°C • Vib 7.8 mm/s • Patient Stable',
    options: [
      {
        id: 'a',
        text: 'A) Maintain max throttle to reach hospital before engine seizes.',
        correct: false,
        feedback: 'Risky: High RPM under overheat risks sudden powertrain failure and stranding the patient mid-route.',
      },
      {
        id: 'b',
        text: 'B) Reduce throttle load, activate aux cooling, and alert dispatch for intercept unit.',
        correct: true,
        feedback: 'Correct! Load reduction extends RUL safely while fleet dispatch prepares an intercept backup if needed.',
      },
      {
        id: 'c',
        text: 'C) Ignore alert until dashboard warning lamp turns solid red.',
        correct: false,
        feedback: 'Incorrect: Digital Twin predictive alerts give early warning specifically to avoid reactive breakdowns.',
      },
    ],
  },
  {
    id: 3,
    title: 'Infectious Aerosol Exposure & STEMI Routing',
    context: 'Patient exhibits acute respiratory distress with suspected airborne pathogen + ST-elevation on 12-lead ECG.',
    vitalsTag: 'HR 138 bpm • SpO2 90% • Airborne Precaution',
    options: [
      {
        id: 'a',
        text: 'A) Engage Negative-Pressure Isolation (-15 Pa), stream HL7 FHIR ECG, route to Level-1 ER.',
        correct: true,
        feedback: 'Textbook Response! Negative pressure protects crew via HEPA-14 while FHIR pre-alert preps an isolation Cath Bay.',
      },
      {
        id: 'b',
        text: 'B) Open rear cabin vents to outside air and delay hospital notification until arrival.',
        correct: false,
        feedback: 'Incorrect: Unfiltered venting compromises containment and skipping FHIR pre-alert adds 4.5+ mins to handover.',
      },
      {
        id: 'c',
        text: 'C) Turn off HVAC completely to prevent airflow.',
        correct: false,
        feedback: 'Incorrect: Turning off HVAC stops HEPA-14 filtration and causes cabin CO2/temp buildup.',
      },
    ],
  },
];

/**
 * Helper: Evaluate 4-level state for each subsystem
 */
function evaluateSubsystemState(key, t, v) {
  switch (key) {
    case 'engine':
      if (t.engineTemp >= 112 || t.vibration >= 7.0) return 'Critical';
      if (t.engineTemp >= 98 || t.vibration >= 4.0 || t.obdCode !== 'NONE') return 'Warning';
      return 'Normal';
    case 'battery':
      if (t.batteryHealth < 40 || t.batteryVoltage < 11.5) return 'Critical';
      if (t.batteryHealth < 70 || t.batteryVoltage < 12.4) return 'Warning';
      return 'Normal';
    case 'tires': {
      const minPsi = Math.min(t.tires.fl.psi, t.tires.fr.psi, t.tires.rl.psi, t.tires.rr.psi);
      if (minPsi < 45) return 'Critical';
      if (minPsi < 56) return 'Warning';
      return 'Normal';
    }
    case 'brakes':
      if (t.brakeWear >= 90 || t.brakeTemp >= 220) return 'Critical';
      if (t.brakeWear >= 70 || t.brakeTemp >= 160) return 'Warning';
      return 'Normal';
    case 'cabin':
      if (t.cabinAqi > 120 || t.cabinTemp > 30) return 'Critical';
      if (t.cabinAqi > 55 || t.cabinTemp > 25) return 'Warning';
      return 'Normal';
    case 'oxygen':
      if (t.oxygenLeak || t.oxygenPressure <= 15) return 'Critical';
      if (t.oxygenPressure <= 35) return 'Warning';
      return 'Normal';
    case 'ventilator':
      if (t.ventAlarm !== 'None' && t.ventAlarm !== 'Calib Due') return 'Critical';
      if (t.ventBattery < 40 || t.ventAlarm === 'Calib Due') return 'Warning';
      return 'Normal';
    case 'defib':
      if (t.defibBattery < 25) return 'Critical';
      if (t.defibBattery < 65 || t.defibSelfTest !== 'PASSED') return 'Warning';
      return 'Normal';
    case 'monitor':
      if (v.hr >= 135 || v.spo2 <= 90) return 'Critical';
      if (v.hr >= 110 || v.spo2 <= 94) return 'Warning';
      return 'Normal';
    default:
      return 'Normal';
  }
}

// ============================================================================
// SUB-COMPONENT: LIVE 60FPS ECG + PLETH HTML5 CANVAS MONITOR
// ============================================================================

const LiveECGMonitor = ({ hr, spo2, isPlaying, isCritical }) => {
  const canvasRef = useRef(null);
  const phaseRef = useRef(0);
  const pointsRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = 114;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;

      if (isPlaying) {
        const step = (hr / 60) * 0.042;
        phaseRef.current = (phaseRef.current + step) % 1;
        const p = phaseRef.current;

        let ecgVal = 0;
        if (p > 0.1 && p < 0.18) {
          ecgVal = Math.sin(((p - 0.1) / 0.08) * Math.PI) * 0.18;
        } else if (p >= 0.24 && p < 0.27) {
          ecgVal = -0.22;
        } else if (p >= 0.27 && p < 0.31) {
          ecgVal = Math.sin(((p - 0.27) / 0.04) * Math.PI) * 1.05;
        } else if (p >= 0.31 && p < 0.35) {
          ecgVal = -0.35;
        } else if (p >= 0.44 && p < 0.58) {
          ecgVal = Math.sin(((p - 0.44) / 0.14) * Math.PI) * (isCritical ? 0.48 : 0.28);
        }
        ecgVal += (Math.random() - 0.5) * (isCritical ? 0.065 : 0.02);

        const plethVal = Math.sin(p * Math.PI * 2) * 0.4 + Math.sin(p * Math.PI * 4 - 0.8) * 0.18;

        pointsRef.current.push({ ecg: ecgVal, pleth: plethVal });
        const maxPoints = Math.max(120, Math.floor(w / 2.2));
        if (pointsRef.current.length > maxPoints) {
          pointsRef.current.shift();
        }
      }

      ctx.fillStyle = '#060D1A';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(6, 182, 212, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 20) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 20) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const pts = pointsRef.current;
      if (pts.length > 1) {
        const dx = w / Math.max(120, Math.floor(w / 2.2));

        // Lead II ECG Trace
        ctx.beginPath();
        ctx.strokeStyle = isCritical ? '#F43F5E' : '#10B981';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 8;
        ctx.shadowColor = isCritical ? '#F43F5E' : '#10B981';
        pts.forEach((pt, idx) => {
          const x = idx * dx;
          const y = h * 0.42 - pt.ecg * (h * 0.32);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // SpO2 Plethysmograph Trace
        ctx.beginPath();
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 1.6;
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#38BDF8';
        pts.forEach((pt, idx) => {
          const x = idx * dx;
          const y = h * 0.82 - pt.pleth * (h * 0.14);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.shadowBlur = 0;

        const lastIdx = pts.length - 1;
        const lx = lastIdx * dx;
        const ly = h * 0.42 - pts[lastIdx].ecg * (h * 0.32);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(lx, ly, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = isCritical ? '#FB7185' : '#34D399';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(isCritical ? 'LEAD II — TACHYCARDIA / ST-ELEV' : 'LEAD II — 25 mm/s', 8, 14);
      ctx.fillStyle = '#38BDF8';
      ctx.fillText(`PLETH — SpO2 ${spo2}%`, 8, h - 8);

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [hr, spo2, isPlaying, isCritical]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-800 bg-[#060D1A]">
      <canvas ref={canvasRef} className="block w-full h-[114px]" />
    </div>
  );
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Core Navigation & Global Simulation State
  const [activeTab, setActiveTab] = useState('twin');
  const [fleet, setFleet] = useState(INITIAL_FLEET);
  const [selectedUnitId, setSelectedUnitId] = useState('AMB-104');
  const [activeScenario, setActiveScenario] = useState('normal');
  const [isPlaying, setIsPlaying] = useState(true);

  // Tab 1: Selected Hotspot on the SVG Ambulance Digital Twin
  const [selectedHotspot, setSelectedHotspot] = useState('oxygen');

  // UPGRADE 3: Cabin Environment & Negative-Pressure Isolation State
  const [isolationMode, setIsolationMode] = useState(false);
  const [cabinSetpoint, setCabinSetpoint] = useState(21.0);

  // UPGRADE 1: Live HL7 FHIR ER Handover State
  const [fhirExpanded, setFhirExpanded] = useState(true);
  const [fhirStatus, setFhirStatus] = useState('idle'); // 'idle' | 'sending' | 'acknowledged'
  const [fhirAckTime, setFhirAckTime] = useState(null);

  // UPGRADE 5: Realistic Audio Alarms (Web Audio API — OFF by default)
  const [audioEnabled, setAudioEnabled] = useState(false);
  const audioCtxRef = useRef(null);

  // M.E.D.I.C. AI AGENT STATE (Mobile Emergency Decision & Intervention Copilot)
  const [medicOpen, setMedicOpen] = useState(false);
  const [medicAutopilot, setMedicAutopilot] = useState(false);
  const [medicStatus, setMedicStatus] = useState('STANDBY'); // 'STANDBY' | 'ANALYZING' | 'INTERVENING'
  const [medicInput, setMedicInput] = useState('');
  const [medicFeed, setMedicFeed] = useState([
    {
      id: 'medic-init-1',
      ts: 'LIVE',
      title: 'Telemetry Watchdog Active',
      severity: 'normal',
      observe: 'Monitoring 9 vehicle & medical subsystems at 18ms MQTT latency.',
      decide: 'All parameters within baseline envelope. Standing by for anomalies.',
      actionLabel: 'Run Readiness Audit',
      actionType: 'readiness_audit',
      executed: true,
    },
  ]);
  const [medicChat, setMedicChat] = useState([
    {
      id: 'chat-init',
      role: 'agent',
      ts: 'NOW',
      text: 'M.E.D.I.C. online. I am monitoring live Digital Twin telemetry for AMB-104. Ask me about vitals, readiness, or trigger a scenario to watch my Observe → Decide → Act loop.',
    },
  ]);

  // UPGRADE 2: Live IoT / MQTT Developer Console Drawer State
  const [mqttOpen, setMqttOpen] = useState(false);
  const [mqttPaused, setMqttPaused] = useState(false);
  const [mqttFilter, setMqttFilter] = useState('ALL');
  const [totalPackets, setTotalPackets] = useState(142);
  const [mqttLogs, setMqttLogs] = useState([
    {
      id: 'pkt-init-1',
      ts: '14:32:01.112',
      category: 'OBD-II',
      topic: 'obd2/amb104/engine',
      severity: 'normal',
      payload: '{"rpm":2450,"coolant_c":89.0,"oil_psi":44,"vib_rms":1.8,"dtc":"NONE"}',
    },
    {
      id: 'pkt-init-2',
      ts: '14:32:01.348',
      category: 'MEDICAL',
      topic: 'iot/amb104/oxygen',
      severity: 'normal',
      payload: '{"tank":"M-MAIN","pct":82.0,"flow_lpm":4.0,"leak":false}',
    },
    {
      id: 'pkt-init-3',
      ts: '14:32:01.604',
      category: 'FHIR',
      topic: 'fhir/amb104/vitals',
      severity: 'normal',
      payload: '{"hr_bpm":88,"spo2_pct":97,"bp":"128/82","rr":16,"rhythm":"NSR"}',
    },
  ]);

  // Tab 2: Maintenance Alerts & RUL Curve Selector
  const [rulComponent, setRulComponent] = useState('engine');
  const [alerts, setAlerts] = useState([
    {
      id: 'ALT-01',
      unit: 'AMB-309',
      subsystem: 'Braking System',
      severity: 'Critical',
      message: 'Front brake pad wear at 82% — RUL estimated < 14 operating hours.',
      time: '4m ago',
      status: 'Open',
    },
    {
      id: 'ALT-02',
      unit: 'AMB-309',
      subsystem: 'Oxygen Cylinder',
      severity: 'Warning',
      message: 'Main M-Tank reserve at 28%. Schedule cylinder swap before dispatch.',
      time: '12m ago',
      status: 'Open',
    },
    {
      id: 'ALT-03',
      unit: 'AMB-309',
      subsystem: 'Battery System',
      severity: 'Warning',
      message: 'AGM battery health degraded to 58% with voltage sag under inverter load.',
      time: '19m ago',
      status: 'Open',
    },
    {
      id: 'ALT-04',
      unit: 'AMB-412',
      subsystem: 'Oxygen Cylinder',
      severity: 'Warning',
      message: 'High-flow trauma consumption detected (8.5 L/min). Swap cylinder post-mission.',
      time: '27m ago',
      status: 'Acknowledged',
    },
  ]);

  // Tab 3: Route & Time-to-Treatment State
  const [selectedRoute, setSelectedRoute] = useState('ai');
  const [selectedHospitalId, setSelectedHospitalId] = useState('st-jude-trauma');
  const [trafficJamActive, setTrafficJamActive] = useState(false);
  const [ambulanceProgress, setAmbulanceProgress] = useState(0.28);

  // Tab 4: Post-Mission Timeline Scrubber & 3-Scenario Training Simulator
  const [replayMinute, setReplayMinute] = useState(14.0);
  const [isReplaying, setIsReplaying] = useState(false);
  const [trainingIdx, setTrainingIdx] = useState(0);
  const [trainingChoice, setTrainingChoice] = useState(null);
  const [trainingTimer, setTrainingTimer] = useState(30);
  const [trainingScore, setTrainingScore] = useState(0);
  const [activeCycleStep, setActiveCycleStep] = useState(2);

  const currentUnit = fleet[selectedUnitId];

  // Helper: Push a structured packet into the live MQTT Console
  const pushMqttPacket = useCallback((category, topic, payloadObj, severity = 'normal') => {
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(
      now.getSeconds()
    ).padStart(2, '0')}.${String(now.getMilliseconds()).padStart(3, '0')}`;
    setTotalPackets((n) => n + 1);
    setMqttLogs((prev) => [
      {
        id: `pkt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ts,
        category,
        topic,
        severity,
        payload: JSON.stringify(payloadObj),
      },
      ...prev.slice(0, 79),
    ]);
  }, []);

  // ==========================================================================
  // SUBSYSTEM STATE EVALUATION
  // ==========================================================================
  const subsystems = useMemo(() => {
    const t = currentUnit.telemetry;
    const v = currentUnit.vitals;
    const pressurePa = isolationMode ? -15.0 : -2.5;
    const hepaEff = isolationMode ? '99.97% (HEPA-14)' : '95.0% (Standard)';
    return {
      engine: {
        name: 'Powertrain & Engine',
        category: 'Vehicle System',
        x: 132,
        y: 162,
        state: evaluateSubsystemState('engine', t, v),
        health: t.engineTemp > 105 ? 42 : t.engineTemp > 96 ? 76 : 95,
        rul: t.engineTemp > 105 ? '22 mins (Immediate Action)' : '410 hrs',
        metrics: [
          { label: 'Coolant Temp', value: `${t.engineTemp} °C` },
          { label: 'Engine RPM', value: `${t.rpm} RPM` },
          { label: 'Oil Pressure', value: `${t.oilPressure} PSI` },
          { label: 'Vibration RMS', value: `${t.vibration} mm/s` },
          { label: 'OBD-II Fault', value: t.obdCode },
          { label: 'Fuel / Range', value: `${Math.round(t.fuelLevel)}% (${t.fuelRange} km)` },
        ],
        recommendation:
          t.engineTemp > 105
            ? 'Dispatch backup ALS unit if distance > 5 km. Reduce throttle load and engage auxiliary radiator fan.'
            : 'Thermal & vibration signatures within baseline operating envelope.',
      },
      battery: {
        name: 'Dual Battery & Inverter',
        category: 'Electrical System',
        x: 196,
        y: 198,
        state: evaluateSubsystemState('battery', t, v),
        health: t.batteryHealth,
        rul: t.batteryHealth < 65 ? '18 days' : '240 days',
        metrics: [
          { label: 'Bus Voltage', value: `${t.batteryVoltage} V` },
          { label: 'Load Current', value: `${t.batteryCurrent} A` },
          { label: 'State of Health', value: `${t.batteryHealth}%` },
          { label: 'Medical Inverter', value: 'Pure Sine 1.8 kW' },
        ],
        recommendation:
          t.batteryHealth < 65
            ? 'Schedule AGM battery bank replacement at next depot cycle to prevent medical inverter brownout.'
            : 'Alternator charging nominal; medical bay inverter isolated and healthy.',
      },
      tires: {
        name: 'TPMS & Tire Assembly',
        category: 'Chassis',
        x: 130,
        y: 230,
        state: evaluateSubsystemState('tires', t, v),
        health: Math.min(t.tires.fl.psi, t.tires.fr.psi) < 56 ? 68 : 94,
        rul: '14,200 km',
        metrics: [
          { label: 'Front L / R', value: `${t.tires.fl.psi} / ${t.tires.fr.psi} PSI` },
          { label: 'Rear L / R', value: `${t.tires.rl.psi} / ${t.tires.rr.psi} PSI` },
          { label: 'Peak Tire Temp', value: `${Math.max(t.tires.fl.temp, t.tires.rl.temp)} °C` },
        ],
        recommendation:
          Math.min(t.tires.fl.psi, t.tires.fr.psi) < 56
            ? 'Front-left tire underinflated (52 PSI). Inspect valve stem & tread before highway dispatch.'
            : 'All 4 tires balanced with uniform thermal dissipation.',
      },
      brakes: {
        name: 'Hydraulic Braking System',
        category: 'Safety Critical',
        x: 432,
        y: 230,
        state: evaluateSubsystemState('brakes', t, v),
        health: Math.max(10, 100 - t.brakeWear),
        rul: t.brakeWear > 75 ? '14 hrs (Service Due)' : '320 hrs',
        metrics: [
          { label: 'Pad Wear Index', value: `${t.brakeWear}% worn` },
          { label: 'Rotor Temp', value: `${t.brakeTemp} °C` },
          { label: 'ABS / EBD Status', value: 'Active / Nominal' },
        ],
        recommendation:
          t.brakeWear > 75
            ? 'Brake pad thickness approaching minimum threshold. Flag unit for depot brake service.'
            : 'Braking deceleration profile and rotor temps within safe range.',
      },
      cabin: {
        name: 'Cabin HVAC & Isolation',
        category: 'Interior Environment',
        x: 345,
        y: 86,
        state: evaluateSubsystemState('cabin', t, v),
        health: t.cabinAqi > 55 ? 74 : 98,
        rul: 'HEPA-14 Filter: 64 days',
        metrics: [
          { label: 'Cabin Temp', value: `${t.cabinTemp} °C (Set ${cabinSetpoint.toFixed(1)}°)` },
          { label: 'Humidity', value: `${t.cabinHumidity}%` },
          { label: 'Air Quality', value: `AQI ${t.cabinAqi} (PM2.5 ${t.cabinPm25})` },
          { label: 'Pressure Diff', value: `${pressurePa.toFixed(1)} Pa • ${hepaEff}` },
        ],
        recommendation: isolationMode
          ? 'Negative-Pressure Isolation ACTIVE (-15.0 Pa). Airborne pathogens contained via HEPA-14 exhaust.'
          : 'HEPA filtration and thermal stabilization optimal for patient transport.',
      },
      oxygen: {
        name: 'Main Oxygen Cylinder (M-Tank)',
        category: 'Life Support',
        x: 278,
        y: 158,
        state: evaluateSubsystemState('oxygen', t, v),
        health: Math.round(t.oxygenPressure),
        rul: t.oxygenFlow > 0 ? `${Math.max(4, Math.round((t.oxygenPressure * 1.4) / Math.max(1, t.oxygenFlow / 2)))} mins @ ${t.oxygenFlow} L/m` : 'Full Reserve',
        metrics: [
          { label: 'Cylinder Pressure', value: `${t.oxygenPressure}% (${Math.round(t.oxygenPressure * 22)} PSI)` },
          { label: 'Flow Rate', value: `${t.oxygenFlow} L/min` },
          { label: 'Leak Sensor', value: t.oxygenLeak ? 'LEAK DETECTED!' : 'Sealed / Normal' },
          { label: 'Est. Remaining', value: t.oxygenLeak ? '6 mins (CRITICAL)' : `${Math.round(t.oxygenPressure * 1.1)} mins` },
        ],
        recommendation: t.oxygenLeak
          ? 'CLOSE MAIN VALVE! Switch patient regulator to Backup Portable D-Cylinder immediately.'
          : t.oxygenPressure <= 35
          ? 'Cylinder below 35% threshold. Auto-queued for swap at hospital bay.'
          : 'Main M-Tank pressure stable; backup D-cylinders at 100%.',
      },
      ventilator: {
        name: 'Transport Ventilator',
        category: 'Medical Equipment',
        x: 342,
        y: 138,
        state: evaluateSubsystemState('ventilator', t, v),
        health: t.ventBattery,
        rul: 'Next PM: 45 days',
        metrics: [
          { label: 'Operating Mode', value: t.ventMode },
          { label: 'Internal Battery', value: `${t.ventBattery}%` },
          { label: 'Alarm Status', value: t.ventAlarm },
        ],
        recommendation:
          t.ventAlarm === 'Calib Due'
            ? 'Schedule flow-sensor calibration at biomedical workshop.'
            : 'Ventilator self-check passed; circuit pressure nominal.',
      },
      defib: {
        name: 'Defibrillator / AED Unit',
        category: 'Cardiac Care',
        x: 416,
        y: 134,
        state: evaluateSubsystemState('defib', t, v),
        health: t.defibBattery,
        rul: 'Pads Exp: 11 mos',
        metrics: [
          { label: 'Battery Level', value: `${t.defibBattery}%` },
          { label: 'Daily Self-Test', value: t.defibSelfTest },
          { label: 'Operational Mode', value: t.defibMode },
        ],
        recommendation:
          t.defibBattery < 65
            ? 'Swap lithium battery pack before next ALS dispatch.'
            : 'Capacitor charge test verified; 200J biphasic shock ready.',
      },
      monitor: {
        name: 'Multiparameter Patient Monitor',
        category: 'Telemetry & FHIR',
        x: 478,
        y: 158,
        state: evaluateSubsystemState('monitor', t, v),
        health: v.hr >= 135 || v.spo2 <= 90 ? 52 : 98,
        rul: 'Cloud Sync: 18ms',
        metrics: [
          { label: 'Heart Rate', value: `${v.hr} bpm` },
          { label: 'SpO2 Saturation', value: `${v.spo2}%` },
          { label: 'Blood Pressure', value: `${v.bpSys}/${v.bpDia} mmHg` },
          { label: 'Resp. Rate', value: `${v.rr} /min` },
          { label: 'Body Temp', value: `${v.temp} °C` },
          { label: 'ECG Rhythm', value: v.rhythm },
        ],
        recommendation:
          v.hr >= 135
            ? 'Cardiac distress detected. Transmit HL7 FHIR Bundle to prep Level-1 Cath Bay immediately.'
            : 'Continuous HL7 FHIR telemetry streaming to receiving ER with zero packet loss.',
      },
    };
  }, [currentUnit, isolationMode, cabinSetpoint]);

  const activeSub = subsystems[selectedHotspot] || subsystems.oxygen;
  const hasCriticalFault = useMemo(
    () => Object.values(subsystems).some((s) => s.state === 'Critical' || s.state === 'Failed'),
    [subsystems]
  );

  // ==========================================================================
  // UPGRADE 5: REALISTIC AUDIO ALARMS ENGINE (WEB AUDIO API)
  // ==========================================================================
  const toggleAudio = () => {
    if (!audioEnabled) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx && !audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      setAudioEnabled(true);
    } else {
      setAudioEnabled(false);
    }
  };

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Cardiac QRS Beep Interval paced to Heart Rate
  useEffect(() => {
    if (!audioEnabled || !isPlaying) return;
    const hr = Math.max(45, currentUnit.vitals.hr || 75);
    const intervalMs = Math.max(330, Math.round(60000 / hr));

    const playQrsBeep = () => {
      const ctx = audioCtxRef.current;
      if (!ctx || ctx.state !== 'running') return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const now = ctx.currentTime;
        osc.type = 'sine';
        // Pitch subtly reflects SpO2/tachycardia like real Philips/GE ICU monitors
        osc.frequency.setValueAtTime(hr >= 135 ? 1046 : 840, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.042, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
      } catch {
        // Ignore audio scheduling errors
      }
    };

    const timer = setInterval(playQrsBeep, intervalMs);
    return () => clearInterval(timer);
  }, [audioEnabled, isPlaying, currentUnit.vitals.hr]);

  // Dual-Tone Critical Alarm Chime whenever any subsystem is Critical/Failed
  useEffect(() => {
    if (!audioEnabled || !isPlaying || !hasCriticalFault) return;

    const playCriticalChime = () => {
      const ctx = audioCtxRef.current;
      if (!ctx || ctx.state !== 'running') return;
      try {
        const now = ctx.currentTime;
        [784, 659].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = now + idx * 0.16;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.exponentialRampToValueAtTime(0.065, start + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.15);
        });
      } catch {
        // Ignore audio scheduling errors
      }
    };

    playCriticalChime();
    const timer = setInterval(playCriticalChime, 2400);
    return () => clearInterval(timer);
  }, [audioEnabled, isPlaying, hasCriticalFault]);

  // ==========================================================================
  // LIVE TELEMETRY TICK ENGINE + MQTT PACKET STREAMING
  // ==========================================================================
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      let latestUnitSnapshot = null;

      setFleet((prev) => {
        const unit = prev[selectedUnitId];
        const t = { ...unit.telemetry, tires: { ...unit.telemetry.tires } };
        const v = { ...unit.vitals };
        const jitter = (range) => (Math.random() - 0.5) * range;

        // Drift cabin temperature smoothly toward setpoint
        const tempDelta = cabinSetpoint - t.cabinTemp;
        if (Math.abs(tempDelta) > 0.1) {
          t.cabinTemp = +(t.cabinTemp + Math.sign(tempDelta) * 0.15).toFixed(1);
        }
        // Improve AQI & PM2.5 when Isolation Mode HEPA-14 is active
        if (isolationMode) {
          t.cabinAqi = Math.max(9, Math.round(t.cabinAqi - (t.cabinAqi > 12 ? 1 : 0)));
          t.cabinPm25 = Math.max(1.8, +(t.cabinPm25 - (t.cabinPm25 > 2.2 ? 0.3 : 0)).toFixed(1));
        }

        if (activeScenario === 'o2_leak') {
          t.oxygenPressure = Math.max(7, +(t.oxygenPressure - 1.2).toFixed(1));
          t.oxygenFlow = +(14.2 + jitter(0.8)).toFixed(1);
          t.oxygenLeak = true;
          v.spo2 = Math.max(86, Math.round(v.spo2 - (v.spo2 > 88 ? 1 : 0) + jitter(1)));
          v.hr = Math.min(128, Math.round(v.hr + jitter(3)));
        } else if (activeScenario === 'engine_overheat') {
          t.engineTemp = Math.min(121, +(t.engineTemp + 0.8 + jitter(0.6)).toFixed(1));
          t.vibration = Math.min(8.6, +(7.4 + jitter(0.7)).toFixed(1));
          t.oilPressure = Math.max(18, Math.round(24 + jitter(3)));
          t.rpm = Math.round(3350 + jitter(180));
          t.obdCode = 'P0217 (Overtemp)';
        } else if (activeScenario === 'cardiac_spike') {
          v.hr = Math.round(150 + jitter(8));
          v.bpSys = Math.round(168 + jitter(6));
          v.bpDia = Math.round(104 + jitter(4));
          v.spo2 = Math.round(87 + jitter(2));
          v.rr = Math.round(26 + jitter(2));
          v.rhythm = 'SVT / ST-Elevation';
          t.defibMode = 'CHARGED 200J — STANDBY';
        } else {
          if (unit.availability === 'On Mission') {
            t.engineTemp = +(Math.max(84, Math.min(96, t.engineTemp + jitter(0.8)))).toFixed(1);
            t.rpm = Math.round(Math.max(1800, Math.min(3400, t.rpm + jitter(140))));
            t.vibration = +(Math.max(1.2, Math.min(2.6, t.vibration + jitter(0.2)))).toFixed(1);
            t.speed = Math.round(Math.max(38, Math.min(92, t.speed + jitter(5))));
            t.fuelLevel = Math.max(10, +(t.fuelLevel - 0.02).toFixed(2));
            t.oxygenPressure = Math.max(20, +(t.oxygenPressure - 0.04).toFixed(1));
            v.hr = Math.round(Math.max(76, Math.min(118, v.hr + jitter(3))));
            v.spo2 = Math.round(Math.max(94, Math.min(99, v.spo2 + jitter(1))));
          } else {
            t.batteryVoltage = +(t.batteryVoltage + jitter(0.06)).toFixed(2);
          }
        }

        let vHealth = 98;
        if (t.engineTemp > 105) vHealth -= 28;
        else if (t.engineTemp > 96) vHealth -= 10;
        if (t.vibration > 6) vHealth -= 18;
        if (t.brakeWear > 75) vHealth -= 16;
        if (t.batteryHealth < 65) vHealth -= 14;
        vHealth = Math.max(28, Math.min(100, Math.round(vHealth)));

        let mReady = 98;
        if (t.oxygenLeak || t.oxygenPressure <= 15) mReady -= 36;
        else if (t.oxygenPressure <= 35) mReady -= 15;
        if (t.defibBattery < 65) mReady -= 12;
        if (v.hr >= 135) mReady -= 6;
        mReady = Math.max(30, Math.min(100, Math.round(mReady)));

        latestUnitSnapshot = {
          ...unit,
          vehicleHealth: vHealth,
          medicalReadiness: mReady,
          telemetry: t,
          vitals: v,
        };

        return { ...prev, [selectedUnitId]: latestUnitSnapshot };
      });

      // Emit realistic live MQTT packets into Developer Console
      if (!mqttPaused) {
        const uSlug = selectedUnitId.toLowerCase().replace('-', '');
        const u = latestUnitSnapshot || fleet[selectedUnitId];
        const t = u.telemetry;
        const v = u.vitals;

        const packetPool = [
          {
            cat: 'OBD-II',
            topic: `obd2/${uSlug}/engine`,
            sev: t.engineTemp >= 108 ? 'critical' : 'normal',
            data: { rpm: t.rpm, coolant_c: t.engineTemp, oil_psi: t.oilPressure, vib_rms: t.vibration, dtc: t.obdCode },
          },
          {
            cat: 'MEDICAL',
            topic: `iot/${uSlug}/oxygen`,
            sev: t.oxygenLeak || t.oxygenPressure <= 15 ? 'critical' : t.oxygenPressure <= 35 ? 'warning' : 'normal',
            data: { pct: t.oxygenPressure, psi: Math.round(t.oxygenPressure * 22), flow_lpm: t.oxygenFlow, leak: t.oxygenLeak },
          },
          {
            cat: 'FHIR',
            topic: `fhir/${uSlug}/vitals`,
            sev: v.hr >= 135 || v.spo2 <= 90 ? 'critical' : 'normal',
            data: { hr: v.hr, spo2: v.spo2, bp: `${v.bpSys}/${v.bpDia}`, rr: v.rr, rhythm: v.rhythm },
          },
          {
            cat: 'CABIN',
            topic: `cabin/${uSlug}/hvac`,
            sev: isolationMode ? 'isolation' : 'normal',
            data: { temp_c: t.cabinTemp, aqi: t.cabinAqi, pa: isolationMode ? -15.0 : -2.5, iso_mode: isolationMode },
          },
        ];

        // Emit 2 rotating packets per tick so stream feels crisp and readable
        const idx = Math.floor(Date.now() / 950) % packetPool.length;
        const p1 = packetPool[idx];
        const p2 = packetPool[(idx + 1) % packetPool.length];
        pushMqttPacket(p1.cat, p1.topic, p1.data, p1.sev);
        pushMqttPacket(p2.cat, p2.topic, p2.data, p2.sev);
      }

      setAmbulanceProgress((p) => (p >= 0.98 ? 0.05 : +(p + 0.025).toFixed(3)));
    }, 950);

    return () => clearInterval(interval);
  }, [isPlaying, selectedUnitId, activeScenario, isolationMode, cabinSetpoint, mqttPaused, pushMqttPacket, fleet]);

  // Post-Mission Replay Auto-Scrubber
  useEffect(() => {
    if (!isReplaying) return;
    const t = setInterval(() => {
      setReplayMinute((m) => {
        if (m >= 38) {
          setIsReplaying(false);
          return 38;
        }
        return +(m + 0.5).toFixed(1);
      });
    }, 350);
    return () => clearInterval(t);
  }, [isReplaying]);

  // Crew Training Decision Countdown Timer
  useEffect(() => {
    if (activeTab !== 'postmission' || trainingChoice !== null || trainingTimer <= 0) return;
    const t = setInterval(() => {
      setTrainingTimer((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [activeTab, trainingChoice, trainingTimer]);

  // ==========================================================================
  // LIVE DEMO SCENARIO TRIGGER HANDLER
  // ==========================================================================
  const triggerScenario = (scenarioId) => {
    setActiveScenario(scenarioId);
    const uSlug = selectedUnitId.toLowerCase().replace('-', '');

    setFleet((prev) => {
      const base = INITIAL_FLEET[selectedUnitId];
      const next = JSON.parse(JSON.stringify(base));

      if (scenarioId === 'o2_leak') {
        next.telemetry.oxygenPressure = 13.5;
        next.telemetry.oxygenFlow = 14.4;
        next.telemetry.oxygenLeak = true;
        next.vitals.spo2 = 89;
        next.vitals.hr = 118;
        next.alertsCount = 2;
        setSelectedHotspot('oxygen');
      } else if (scenarioId === 'engine_overheat') {
        next.telemetry.engineTemp = 114.2;
        next.telemetry.vibration = 7.6;
        next.telemetry.oilPressure = 23;
        next.telemetry.obdCode = 'P0217 (Overtemp)';
        next.alertsCount = 2;
        setSelectedHotspot('engine');
      } else if (scenarioId === 'cardiac_spike') {
        next.vitals.hr = 152;
        next.vitals.bpSys = 168;
        next.vitals.bpDia = 104;
        next.vitals.spo2 = 87;
        next.vitals.rr = 26;
        next.vitals.rhythm = 'SVT / ST-Elevation';
        next.telemetry.defibMode = 'CHARGED 200J — STANDBY';
        next.alertsCount = 1;
        setSelectedHotspot('monitor');
      } else {
        setTrafficJamActive(false);
      }

      return { ...prev, [selectedUnitId]: next };
    });

    if (scenarioId === 'o2_leak' || scenarioId === 'engine_overheat' || scenarioId === 'cardiac_spike') {
      const alertMap = {
        o2_leak: {
          subsystem: 'Oxygen Cylinder',
          severity: 'Critical',
          message: 'CRITICAL LEAK DETECTED: Main O2 pressure dropped below 14%. Switch to portable D-tank immediately.',
          mqttCat: 'MEDICAL',
          mqttTopic: `iot/${uSlug}/oxygen/alarm`,
        },
        engine_overheat: {
          subsystem: 'Engine Thermal',
          severity: 'Critical',
          message: 'OBD-II P0217: Coolant temp 114°C & bearing vibration 7.6 mm/s. Predictive failure RUL < 22 mins.',
          mqttCat: 'OBD-II',
          mqttTopic: `obd2/${uSlug}/dtc_fault`,
        },
        cardiac_spike: {
          subsystem: 'Patient Monitor',
          severity: 'Critical',
          message: 'Tachycardia 152 bpm + SpO2 87% (ST-Elevation). Transmit HL7 FHIR Bundle to ER immediately.',
          mqttCat: 'FHIR',
          mqttTopic: `fhir/${uSlug}/cardiac_alert`,
        },
      };
      const entry = alertMap[scenarioId];
      pushMqttPacket(entry.mqttCat, entry.mqttTopic, { alarm: scenarioId.toUpperCase(), severity: 'CRITICAL' }, 'critical');
      setAlerts((prev) => [
        {
          id: `ALT-${Math.floor(100 + Math.random() * 899)}`,
          unit: selectedUnitId,
          subsystem: entry.subsystem,
          severity: entry.severity,
          message: entry.message,
          time: 'Just now',
          status: 'Open',
        },
        ...prev.slice(0, 6),
      ]);
    }
  };

  // Toggle Negative-Pressure Isolation Mode (Upgrade 3)
  const toggleIsolationMode = () => {
    const next = !isolationMode;
    setIsolationMode(next);
    const uSlug = selectedUnitId.toLowerCase().replace('-', '');
    pushMqttPacket(
      'CABIN',
      `cabin/${uSlug}/isolation_ctrl`,
      {
        mode: next ? 'NEGATIVE_PRESSURE_ON' : 'STANDARD_HVAC',
        pressure_pa: next ? -15.0 : -2.5,
        hepa_grade: next ? 'HEPA-14 (99.97%)' : 'Standard (95%)',
      },
      next ? 'isolation' : 'normal'
    );
  };

  // ==========================================================================
  // TAB 3: ROUTE & TIME-TO-TREATMENT COMPUTATIONS
  // ==========================================================================
  const selectedHospital = HOSPITALS.find((h) => h.id === selectedHospitalId) || HOSPITALS[0];
  const responseTime = 4.5;
  const sceneTime = 8.0;
  const routeMultiplier =
    selectedRoute === 'ai'
      ? trafficJamActive
        ? 1.04
        : 0.92
      : selectedRoute === 'shortest'
      ? trafficJamActive
        ? 1.65
        : 1.08
      : trafficJamActive
      ? 1.25
      : 1.0;
  const transportTime = +(selectedHospital.baseTransportMin * routeMultiplier).toFixed(1);
  // UPGRADE 1 Integration: Transmitting HL7 FHIR bundle reduces ER Handover Time by 4.5 mins!
  const handoverReduction = fhirStatus === 'acknowledged' ? 4.5 : 0;
  const handoverTime = +(Math.max(1.5, selectedHospital.baseHandoverMin - handoverReduction)).toFixed(1);
  const totalTimeToTreatment = +(responseTime + sceneTime + transportTime + handoverTime).toFixed(1);

  // ==========================================================================
  // UPGRADE 1: DYNAMIC HL7 FHIR R4 PAYLOAD & TRANSMIT HANDLER
  // ==========================================================================
  const fhirPayload = useMemo(
    () => ({
      resourceType: 'Bundle',
      type: 'message',
      id: `medtwin-er-${selectedUnitId.toLowerCase()}`,
      timestamp: new Date().toISOString(),
      destination: selectedHospital.name,
      ambulanceUnit: selectedUnitId,
      etaMinutes: transportTime,
      isolationPrecaution: isolationMode ? 'NEGATIVE_PRESSURE_HEPA14 (-15 Pa)' : 'STANDARD',
      observations: {
        heartRate_bpm: currentUnit.vitals.hr,
        spo2_percent: currentUnit.vitals.spo2,
        bloodPressure_mmHg: `${currentUnit.vitals.bpSys}/${currentUnit.vitals.bpDia}`,
        respiratoryRate_min: currentUnit.vitals.rr,
        ecgRhythm: currentUnit.vitals.rhythm,
        oxygenFlow_lpm: currentUnit.telemetry.oxygenFlow,
      },
    }),
    [selectedUnitId, selectedHospital.name, transportTime, isolationMode, currentUnit.vitals, currentUnit.telemetry.oxygenFlow]
  );

  const transmitFhirBundle = () => {
    setFhirStatus('sending');
    const uSlug = selectedUnitId.toLowerCase().replace('-', '');
    pushMqttPacket(
      'FHIR',
      `fhir/${uSlug}/er_handover_tx`,
      { dest: selectedHospital.name, hr: currentUnit.vitals.hr, spo2: currentUnit.vitals.spo2, eta_min: transportTime },
      'normal'
    );
    setTimeout(() => {
      const now = new Date();
      setFhirAckTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setFhirStatus('acknowledged');
      pushMqttPacket(
        'FHIR',
        `fhir/hospital/ack_200`,
        { status: '200 OK', bay: selectedHospital.bay, handover_saved_min: -4.5 },
        'normal'
      );
    }, 750);
  };

  // ==========================================================================
  // M.E.D.I.C. AUTONOMOUS ACTION EXECUTOR & REASONING ENGINE
  // ==========================================================================
  const executeMedicAction = (cardId, actionType) => {
    const uSlug = selectedUnitId.toLowerCase().replace('-', '');
    setMedicStatus('INTERVENING');

    if (actionType === 'transmit_fhir_and_reroute') {
      transmitFhirBundle();
      setSelectedRoute('ai');
      pushMqttPacket('FHIR', `medic/${uSlug}/auto_intervene`, { action: 'FHIR_TX_AND_AI_ROUTE', hospital: selectedHospital.name }, 'normal');
    } else if (actionType === 'switch_o2_backup') {
      setActiveScenario('normal');
      setFleet((prev) => {
        const u = JSON.parse(JSON.stringify(prev[selectedUnitId]));
        u.telemetry.oxygenLeak = false;
        u.telemetry.oxygenPressure = 92;
        u.telemetry.oxygenFlow = 6.0;
        u.vitals.spo2 = 96;
        u.vitals.hr = 94;
        return { ...prev, [selectedUnitId]: u };
      });
      pushMqttPacket('MEDICAL', `medic/${uSlug}/o2_failover`, { valve: 'BACKUP_D_CYLINDER', pressure_pct: 92, leak_isolated: true }, 'normal');
    } else if (actionType === 'engine_load_limit') {
      setActiveScenario('normal');
      setFleet((prev) => {
        const u = JSON.parse(JSON.stringify(prev[selectedUnitId]));
        u.telemetry.engineTemp = 93.5;
        u.telemetry.vibration = 2.4;
        u.telemetry.rpm = 2100;
        u.telemetry.obdCode = 'DERATED_SAFE';
        return { ...prev, [selectedUnitId]: u };
      });
      pushMqttPacket('OBD-II', `medic/${uSlug}/powertrain_derate`, { aux_fan: 'MAX', intercept_unit: 'AMB-208_STANDBY' }, 'warning');
    } else if (actionType === 'ai_reroute') {
      setSelectedRoute('ai');
      pushMqttPacket('OBD-II', `medic/${uSlug}/reroute_exec`, { route: 'AI_BYPASS', eta_min: transportTime }, 'normal');
    }

    setMedicFeed((prev) => prev.map((c) => (c.id === cardId ? { ...c, executed: true } : c)));
    setTimeout(() => setMedicStatus('STANDBY'), 1800);
  };

  // Trigger M.E.D.I.C. Observe -> Decide -> Act Card on Emergency Scenarios
  const dispatchMedicReasoning = (triggerType) => {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const cardId = `medic-${Date.now()}`;
    let card = null;

    if (triggerType === 'cardiac_spike') {
      card = {
        id: cardId,
        ts: nowStr,
        title: 'Acute Cardiac Arrhythmia Detected',
        severity: 'critical',
        observe: 'HR spiked to 152 bpm, SpO2 dropped to 87%, ECG shows SVT / ST-Elevation.',
        decide: `Transmit HL7 FHIR Bundle to ${selectedHospital.name} to prep ${selectedHospital.bay} (-4.5m handover) & lock AI Bypass route.`,
        actionLabel: 'Transmit FHIR & Lock AI Route',
        actionType: 'transmit_fhir_and_reroute',
        executed: false,
      };
    } else if (triggerType === 'o2_leak') {
      card = {
        id: cardId,
        ts: nowStr,
        title: 'Critical Main Oxygen Tank Leak',
        severity: 'critical',
        observe: 'Main M-Tank pressure plummeted to 13.5% with abnormal 14.4 L/min flow & leak flag.',
        decide: 'Isolate Main M-Tank valve immediately and fail over patient regulator to Backup Portable D-Cylinder (92%).',
        actionLabel: 'Isolate Leak & Switch to Backup O2',
        actionType: 'switch_o2_backup',
        executed: false,
      };
    } else if (triggerType === 'engine_overheat') {
      card = {
        id: cardId,
        ts: nowStr,
        title: 'Powertrain Thermal Fault (OBD-II P0217)',
        severity: 'warning',
        observe: 'Coolant temp 114.2°C, bearing vibration 7.6 mm/s, oil pressure dropping to 23 PSI.',
        decide: 'Engage limp-safe throttle derate, max auxiliary cooling fan, and alert AMB-208 for intercept standby.',
        actionLabel: 'Engage Safe Derate & Alert Intercept',
        actionType: 'engine_load_limit',
        executed: false,
      };
    } else if (triggerType === 'traffic_jam') {
      card = {
        id: cardId,
        ts: nowStr,
        title: 'Dynamic Road Closure Ahead',
        severity: 'warning',
        observe: 'Primary Arterial blocked (+6.0 min delay) threatening Time-to-Treatment target.',
        decide: 'Switch GPS navigation to AI-Optimized Bypass corridor to recover 4.2 minutes.',
        actionLabel: 'Apply AI Bypass Route',
        actionType: 'ai_reroute',
        executed: false,
      };
    }

    if (!card) return;
    setMedicStatus('ANALYZING');
    setMedicFeed((prev) => [card, ...prev.slice(0, 8)]);

    if (medicAutopilot) {
      setTimeout(() => {
        executeMedicAction(card.id, card.actionType);
      }, 950);
    } else {
      setTimeout(() => setMedicStatus('INTERVENING'), 600);
    }
  };

  // Interactive Telemetry-Aware Command Chat
  const handleMedicChat = (rawText) => {
    const query = (rawText || medicInput).trim();
    if (!query) return;
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const q = query.toLowerCase();
    const t = currentUnit.telemetry;
    const v = currentUnit.vitals;

    let reply = '';
    if (q.includes('readiness') || q.includes('ready') || q.includes('check')) {
      reply = `${currentUnit.id} Readiness Report: Vehicle Health ${currentUnit.vehicleHealth}%, Medical Readiness ${currentUnit.medicalReadiness}%. Main O2 is at ${t.oxygenPressure}% (${t.oxygenLeak ? 'LEAK!' : 'sealed'}), Engine ${t.engineTemp}°C, Defib Battery ${t.defibBattery}%, AGM Battery ${t.batteryHealth}%.`;
    } else if (q.includes('vital') || q.includes('patient') || q.includes('risk') || q.includes('hr')) {
      const risk = v.hr >= 135 || v.spo2 <= 90 ? 'HIGH / CRITICAL' : v.hr >= 110 ? 'ELEVATED' : 'STABLE';
      reply = `Live Patient Vitals (${risk}): HR ${v.hr} bpm, SpO2 ${v.spo2}%, BP ${v.bpSys}/${v.bpDia} mmHg, RR ${v.rr}/min, Rhythm: ${v.rhythm}. ${risk === 'HIGH / CRITICAL' ? 'Recommend immediate HL7 FHIR transmission to ER.' : 'Continuing real-time ECG & SpO2 surveillance.'}`;
    } else if (q.includes('fhir') || q.includes('er') || q.includes('hospital') || q.includes('prep')) {
      transmitFhirBundle();
      reply = `HL7 FHIR R4 Bundle transmitted to ${selectedHospital.name} (ETA ${transportTime} min). ${selectedHospital.bay} is being prepped—Hospital Handover Time cut by 4.5 mins.`;
    } else if (q.includes('route') || q.includes('traffic') || q.includes('eta')) {
      setSelectedRoute('ai');
      reply = `AI-Optimized Bypass locked for ${selectedHospital.name}. Current Transport Time: ${transportTime} min | Total Time-to-Treatment: ${totalTimeToTreatment} min.`;
    } else if (q.includes('isolation') || q.includes('cabin') || q.includes('hepa')) {
      if (!isolationMode) toggleIsolationMode();
      reply = `Negative-Pressure Isolation Mode ENGAGED (-15.0 Pa). HEPA-14 filtration (99.97%) active; cabin temp ${t.cabinTemp}°C, AQI ${t.cabinAqi}.`;
    } else {
      reply = `Live Snapshot (${currentUnit.id}): HR ${v.hr} bpm | SpO2 ${v.spo2}% | O2 ${t.oxygenPressure}% | Engine ${t.engineTemp}°C | Time-to-Treatment ${totalTimeToTreatment} min. Try asking me to "Prep ER & transmit FHIR" or "Switch to Isolation Mode".`;
    }

    setMedicChat((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', ts: nowStr, text: query },
      { id: `a-${Date.now() + 1}`, role: 'agent', ts: nowStr, text: reply },
    ]);
    setMedicInput('');
  };

  // ==========================================================================
  const downloadCSV = () => {
    const headers = ['Timestamp_Min', 'Phase', 'Heart_Rate_BPM', 'SpO2_Pct', 'Speed_KMH', 'O2_Cylinder_Pct', 'Event_Title', 'Details'];
    const rows = MISSION_EVENTS.map((ev) => [
      `${String(Math.floor(ev.min)).padStart(2, '0')}:${ev.min % 1 ? '30' : '00'}`,
      ev.phase,
      ev.hr,
      ev.spo2,
      ev.speed,
      ev.o2,
      `"${ev.title.replace(/"/g, '""')}"`,
      `"${ev.detail.replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MedTwin_Mission_${selectedUnitId.replace('-', '')}_BlackBox.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadHTMLReport = () => {
    const rowsHtml = MISSION_EVENTS.map(
      (ev) => `
      <tr>
        <td style="font-family:monospace;font-weight:bold;">${String(Math.floor(ev.min)).padStart(2, '0')}:${ev.min % 1 ? '30' : '00'}</td>
        <td>${ev.phase}</td>
        <td>${ev.hr > 0 ? ev.hr + ' bpm' : '--'} / ${ev.spo2 > 0 ? ev.spo2 + '%' : '--'}</td>
        <td>${ev.o2}%</td>
        <td><strong>${ev.title}</strong><br/><span style="color:#475569;font-size:12px;">${ev.detail}</span></td>
      </tr>`
    ).join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>MedTwin OS — After-Action Mission Report (${selectedUnitId})</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0F172A; max-width: 900px; margin: 32px auto; padding: 0 20px; line-height: 1.5; }
  .header { border-bottom: 3px solid #06B6D4; padding-bottom: 14px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; }
  .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
  .kpi { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 10px; padding: 12px; }
  .kpi-val { font-size: 22px; font-weight: 800; color: #0284C7; font-family: monospace; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
  th, td { border: 1px solid #CBD5E1; padding: 10px; text-align: left; vertical-align: top; }
  th { background: #0F172A; color: #FFFFFF; }
  .footer { margin-top: 28px; font-size: 12px; color: #64748B; border-top: 1px solid #E2E8F0; padding-top: 12px; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <h1 style="margin:0;font-size:24px;">MedTwin OS — Digital Twin After-Action Report</h1>
      <p style="margin:4px 0 0;color:#475569;">Mission ID: MSN-2026-884 • Ambulance Unit: <strong>${selectedUnitId}</strong> • Destination: ${selectedHospital.name}</p>
    </div>
    <div style="font-family:monospace;font-size:12px;color:#0284C7;">Generated: ${new Date().toLocaleString()}</div>
  </div>
  <div class="kpi-grid">
    <div class="kpi"><div>Route Efficiency</div><div class="kpi-val">94%</div><small>4.2m saved via AI Bypass</small></div>
    <div class="kpi"><div>Intervention Speed</div><div class="kpi-val">91%</div><small>12-Lead ECG @ 11:30</small></div>
    <div class="kpi"><div>Equipment Readiness</div><div class="kpi-val">98%</div><small>All ALS gear verified</small></div>
    <div class="kpi"><div>ER Handover Saved</div><div class="kpi-val">-4.5m</div><small>HL7 FHIR Pre-Alert</small></div>
  </div>
  <h2>Synchronized Digital Twin Mission Timeline</h2>
  <table>
    <thead><tr><th>Time</th><th>Phase</th><th>Vitals (HR / SpO2)</th><th>O2 Tank</th><th>Event & Clinical Notes</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="footer">
    <strong>Continuous Improvement Recommendation:</strong> Pre-notify high-rise building security via CAD integration to eliminate the +1.8 min scene egress delay observed during elevator lock. Schedule O2 M-Tank refill before next ALS dispatch.
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MedTwin_AfterAction_Report_${selectedUnitId.replace('-', '')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Compute Overall Health Score Pill
  const overallHealth = Math.round((currentUnit.vehicleHealth + currentUnit.medicalReadiness) / 2);
  const overallState = overallHealth >= 85 ? 'Normal' : overallHealth >= 65 ? 'Warning' : 'Critical';

  // Route Waypoints & Animated GPS Marker
  const routeWaypoints = {
    ai: [
      { x: 90, y: 270 },
      { x: 220, y: 270 },
      { x: 220, y: 120 },
      { x: 470, y: 120 },
      { x: selectedHospital.x, y: selectedHospital.y },
    ],
    shortest: [
      { x: 90, y: 270 },
      { x: 350, y: 270 },
      { x: 470, y: 200 },
      { x: selectedHospital.x, y: selectedHospital.y },
    ],
    highway: [
      { x: 90, y: 270 },
      { x: 90, y: 65 },
      { x: 610, y: 65 },
      { x: selectedHospital.x, y: selectedHospital.y },
    ],
  };

  const getPointOnPolyline = (pts, progress) => {
    const segs = [];
    let totalLen = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1].x - pts[i].x;
      const dy = pts[i + 1].y - pts[i].y;
      const len = Math.hypot(dx, dy);
      segs.push({ len, start: pts[i], end: pts[i + 1] });
      totalLen += len;
    }
    let target = progress * totalLen;
    for (const seg of segs) {
      if (target <= seg.len) {
        const ratio = seg.len === 0 ? 0 : target / seg.len;
        return {
          x: seg.start.x + (seg.end.x - seg.start.x) * ratio,
          y: seg.start.y + (seg.end.y - seg.start.y) * ratio,
        };
      }
      target -= seg.len;
    }
    return pts[pts.length - 1];
  };

  const ambCoords = getPointOnPolyline(routeWaypoints[selectedRoute], ambulanceProgress);

  // Tab 4: Computed Replay Vitals at Scrubbed Minute
  const replayVitals = useMemo(() => {
    const m = replayMinute;
    let hr = 92;
    let spo2 = 96;
    let speed = 0;
    let o2 = 76;
    let phase = 'Dispatch';
    if (m < 4.5) {
      phase = 'Dispatch & En Route';
      hr = 0;
      spo2 = 0;
      speed = 72;
      o2 = 88;
    } else if (m < 14) {
      phase = 'On Scene Assessment';
      hr = Math.round(108 + (m - 4.5) * 1.8);
      spo2 = Math.round(91 + (m - 4.5) * 0.45);
      speed = 0;
      o2 = Math.round(88 - (m - 4.5) * 1.0);
    } else if (m < 24) {
      phase = 'Emergency Transport';
      hr = Math.round(122 + Math.sin((m - 14) * 0.45) * 20);
      spo2 = Math.round(95 - (m > 19 && m < 23 ? 2 : 0));
      speed = 78;
      o2 = Math.round(78 - (m - 14) * 0.8);
    } else if (m < 34) {
      phase = 'Stabilized Transport';
      hr = Math.round(112 - (m - 24) * 2.0);
      spo2 = Math.min(98, Math.round(95 + (m - 24) * 0.3));
      speed = 66;
      o2 = Math.round(70 - (m - 24) * 0.6);
    } else {
      phase = 'ER Handover Complete';
      hr = 90;
      spo2 = 98;
      speed = 0;
      o2 = 63;
    }
    return { hr, spo2, speed, o2, phase };
  }, [replayMinute]);

  // Filtered MQTT logs for bottom drawer
  const filteredMqttLogs = useMemo(() => {
    if (mqttFilter === 'ALL') return mqttLogs;
    return mqttLogs.filter((l) => l.category === mqttFilter);
  }, [mqttLogs, mqttFilter]);

  const currentTraining = TRAINING_SCENARIOS[trainingIdx];

  // ==========================================================================
  // RENDER
  // ==========================================================================
  return (
    <div className={`min-h-screen bg-[#0B1120] text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200 ${mqttOpen ? 'pb-80' : 'pb-16'}`}>
      <style>{`
        .bg-grid-pattern {
          background-image: linear-gradient(to right, rgba(148, 163, 184, 0.05) 1px, transparent 1px),
                            linear-gradient(to bottom, rgba(148, 163, 184, 0.05) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        @keyframes dash-flow {
          to { stroke-dashoffset: -28; }
        }
        .animate-dash-flow {
          animation: dash-flow 1.2s linear infinite;
        }
      `}</style>

      {/* ==================================================================== */}
      {/* TOP COMMAND BAR                                                      */}
      {/* ==================================================================== */}
      <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#0B1120]/90 backdrop-blur-xl">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand & Live Sync Pill */}
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25">
              <Activity className="h-5 w-5 text-white" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  MedTwin <span className="text-cyan-400">OS</span>
                </h1>
                <span
                  className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-mono font-semibold border ${
                    isPlaying
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                  {isPlaying ? 'TWIN SYNCED (18ms)' : 'STREAM PAUSED'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Digital Twin Ambulance Command Center</p>
            </div>
          </div>

          {/* Right Controls: Unit Selector, Audio Toggle, MQTT Toggle, Play/Pause, Health */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Ambulance Unit Selector */}
            <div className="relative">
              <select
                value={selectedUnitId}
                onChange={(e) => {
                  setSelectedUnitId(e.target.value);
                  setActiveScenario('normal');
                }}
                aria-label="Select Ambulance Digital Twin"
                className="appearance-none rounded-xl border border-slate-700/80 bg-slate-900/90 pl-3 pr-8 py-2 text-xs font-medium text-slate-100 focus:border-cyan-500 focus:outline-none cursor-pointer"
              >
                {Object.values(fleet).map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.id} — {u.missionStatus}
                  </option>
                ))}
              </select>
              <ChevronRight className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 rotate-90 text-slate-400" />
            </div>

            {/* UPGRADE 5: Web Audio API Alarm Toggle (Muted by default) */}
            <button
              onClick={toggleAudio}
              title="Toggle realistic cardiac monitor QRS beep & critical alarms"
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition cursor-pointer ${
                audioEnabled
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              {audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>Audio: {audioEnabled ? 'ON' : 'OFF'}</span>
            </button>

            {/* UPGRADE 2: MQTT Stream Drawer Toggle */}
            <button
              onClick={() => setMqttOpen((o) => !o)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition cursor-pointer ${
                mqttOpen
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:border-cyan-500/50'
              }`}
            >
              <Terminal className="h-3.5 w-3.5 text-cyan-400" />
              <span>MQTT Stream</span>
              <span className="rounded-md bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300 tabular-nums">
                {totalPackets}
              </span>
            </button>

            {/* M.E.D.I.C. AI COPILOT LAUNCHER BUTTON */}
            <button
              onClick={() => setMedicOpen((o) => !o)}
              className={`relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold border transition cursor-pointer shadow-lg ${
                medicOpen
                  ? 'bg-gradient-to-r from-cyan-500/30 to-violet-600/30 border-cyan-400 text-white shadow-cyan-500/25'
                  : 'bg-gradient-to-r from-cyan-500/15 to-violet-600/15 border-cyan-500/50 text-cyan-200 hover:border-cyan-400 shadow-cyan-500/15'
              }`}
            >
              <Bot className="h-4 w-4 text-cyan-300" />
              <span>M.E.D.I.C.</span>
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                  medicStatus === 'INTERVENING'
                    ? 'bg-rose-500/30 text-rose-200 animate-pulse'
                    : medicStatus === 'ANALYZING'
                    ? 'bg-amber-500/30 text-amber-200 animate-pulse'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {medicStatus}
              </span>
            </button>

            {/* Play/Pause Simulation */}
            <button
              onClick={() => setIsPlaying((p) => !p)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition cursor-pointer ${
                isPlaying
                  ? 'bg-slate-800/90 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/30'
              }`}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span className="hidden xl:inline">{isPlaying ? 'Pause' : 'Resume'}</span>
            </button>

            {/* Overall Health Pill */}
            <div
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 border font-mono text-xs font-bold tabular-nums ${STATE_STYLES[overallState].bg} ${STATE_STYLES[overallState].border} ${STATE_STYLES[overallState].text}`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{overallHealth}%</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs + Live Scenario Triggers */}
        <div className="border-t border-slate-800/70 bg-slate-950/60">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
            <nav className="flex items-center gap-1 overflow-x-auto">
              {[
                { id: 'twin', label: 'Live Digital Twin', icon: Cpu },
                { id: 'maintenance', label: 'Predictive Maintenance & Fleet', icon: Wrench },
                { id: 'route', label: 'Route & Time-to-Treatment', icon: Navigation },
                { id: 'postmission', label: 'Post-Mission & Training', icon: BarChart3 },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition cursor-pointer ${
                      active
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-inner shadow-cyan-500/10'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {/* Live Scenario Simulator Buttons */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mr-1 flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                Live Sim:
              </span>
              {[
                { id: 'normal', label: 'Normal Ops', tone: 'emerald' },
                { id: 'o2_leak', label: 'O2 Leak Critical', tone: 'rose' },
                { id: 'engine_overheat', label: 'Engine Overheat', tone: 'amber' },
                { id: 'cardiac_spike', label: 'Cardiac Spike', tone: 'rose' },
              ].map((sc) => {
                const isSelected = activeScenario === sc.id;
                const toneClasses = {
                  emerald: isSelected
                    ? 'bg-emerald-500/25 text-emerald-300 border-emerald-400'
                    : 'bg-slate-900/80 text-slate-300 border-slate-700/80 hover:border-emerald-500/50',
                  rose: isSelected
                    ? 'bg-rose-500/25 text-rose-300 border-rose-400 shadow-sm shadow-rose-500/30'
                    : 'bg-slate-900/80 text-slate-300 border-slate-700/80 hover:border-rose-500/50',
                  amber: isSelected
                    ? 'bg-amber-500/25 text-amber-300 border-amber-400'
                    : 'bg-slate-900/80 text-slate-300 border-slate-700/80 hover:border-amber-500/50',
                }[sc.tone];

                return (
                  <button
                    key={sc.id}
                    onClick={() => {
                      triggerScenario(sc.id);
                      if (sc.id !== 'normal') dispatchMedicReasoning(sc.id);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold border transition cursor-pointer ${toneClasses}`}
                  >
                    {sc.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* MAIN DASHBOARD CONTENT CONTAINER                                     */}
      {/* ==================================================================== */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 pt-5 bg-grid-pattern">
        {/* Active Emergency Banner */}
        {activeScenario !== 'normal' && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-rose-400 animate-bounce shrink-0" />
              <div className="text-xs sm:text-sm">
                <span className="font-bold text-rose-300 uppercase tracking-wide mr-2">
                  Simulated Fault Active:
                </span>
                <span className="text-slate-200">
                  {activeScenario === 'o2_leak' &&
                    'Critical Oxygen Cylinder pressure drop & leak detected! Medical bay reserve < 6 mins.'}
                  {activeScenario === 'engine_overheat' &&
                    'Engine Coolant Overheat (OBD-II P0217) & abnormal bearing vibration detected!'}
                  {activeScenario === 'cardiac_spike' &&
                    'Patient SVT / ST-Elevation Cardiac Spike (152 bpm, SpO2 87%)! Transmit HL7 FHIR Bundle to ER.'}
                </span>
              </div>
            </div>
            <button
              onClick={() => triggerScenario('normal')}
              className="flex items-center gap-1.5 rounded-lg bg-slate-900/90 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset to Normal Ops
            </button>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 1: LIVE DIGITAL TWIN                                           */}
        {/* ================================================================== */}
        {activeTab === 'twin' && (
          <div className="space-y-5">
            {/* Row 1: Interactive SVG Ambulance Schematic + Subsystem Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Interactive SVG Ambulance Schematic (7 cols) */}
              <div className="lg:col-span-7 rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Layers className="h-4 w-4 text-cyan-400" />
                      Interactive Ambulance Digital Twin Schematic
                    </h2>
                    <p className="text-xs text-slate-400">
                      Click any glowing subsystem node to inspect live sensors & 4-stage state machine
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-mono">
                    {isolationMode && (
                      <span className="flex items-center gap-1 text-violet-300 bg-violet-500/20 border border-violet-500/40 px-2 py-0.5 rounded-full">
                        <Shield className="h-3 w-3" /> ISO -15 Pa
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" /> Normal
                    </span>
                    <span className="flex items-center gap-1 text-amber-400">
                      <span className="h-2 w-2 rounded-full bg-amber-400" /> Warn
                    </span>
                    <span className="flex items-center gap-1 text-rose-400">
                      <span className="h-2 w-2 rounded-full bg-rose-500" /> Crit
                    </span>
                  </div>
                </div>

                {/* Vector Cutaway Diagram */}
                <div className="relative w-full rounded-xl bg-[#070E1D] border border-slate-800/80 p-3 overflow-hidden">
                  <svg viewBox="0 0 600 280" className="w-full h-auto select-none">
                    <defs>
                      <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1E293B" />
                        <stop offset="100%" stopColor="#0F172A" />
                      </linearGradient>
                      <linearGradient id="bayGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#0E2238" />
                        <stop offset="100%" stopColor="#091426" />
                      </linearGradient>
                      <linearGradient id="isoGlow" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.22" />
                      </linearGradient>
                      <filter id="glowCyan">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    <line x1="20" y1="252" x2="580" y2="252" stroke="#1E293B" strokeWidth="2" strokeDasharray="6 6" />
                    <text x="28" y="268" fill="#475569" fontSize="10" fontFamily="monospace">
                      DIGITAL TWIN MIRROR • {currentUnit.id} • SPEED: {currentUnit.telemetry.speed} KM/H
                    </text>

                    {/* Emergency Lightbar */}
                    <rect x="200" y="54" width="38" height="10" rx="4" fill="#EF4444" opacity="0.9" filter="url(#glowCyan)" />
                    <rect x="238" y="54" width="38" height="10" rx="4" fill="#06B6D4" opacity="0.9" filter="url(#glowCyan)" />

                    {/* Rear Medical Module */}
                    <path
                      d="M 230 66 L 538 66 Q 552 66 552 80 L 552 214 Q 552 222 542 222 L 230 222 Z"
                      fill="url(#bodyGrad)"
                      stroke={isolationMode ? '#A78BFA' : '#38BDF8'}
                      strokeOpacity={isolationMode ? '0.85' : '0.45'}
                      strokeWidth="1.8"
                    />
                    {/* Interior Medical Bay Cutaway */}
                    <rect
                      x="244"
                      y="80"
                      width="294"
                      height="126"
                      rx="8"
                      fill={isolationMode ? 'url(#isoGlow)' : 'url(#bayGrad)'}
                      stroke={isolationMode ? '#A78BFA' : '#06B6D4'}
                      strokeOpacity={isolationMode ? '0.75' : '0.3'}
                      strokeWidth={isolationMode ? '1.8' : '1.2'}
                    />

                    {/* Sterile Negative-Pressure Airflow Lines when Isolation Mode ON */}
                    {isolationMode && (
                      <g opacity="0.75">
                        <path d="M 255 110 Q 380 95 525 110" fill="none" stroke="#C4B5FD" strokeWidth="1.2" strokeDasharray="6 6" className="animate-dash-flow" />
                        <path d="M 255 170 Q 380 155 525 170" fill="none" stroke="#67E8F9" strokeWidth="1.2" strokeDasharray="6 6" className="animate-dash-flow" />
                        <text x="415" y="95" fill="#DDD6FE" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                          HEPA-14 NEG-PRESSURE (-15 Pa)
                        </text>
                      </g>
                    )}

                    {/* Front Cab Chassis */}
                    <path
                      d="M 230 82 L 154 82 Q 134 82 118 112 L 94 146 L 62 156 Q 50 162 50 176 L 50 214 Q 50 222 60 222 L 230 222 Z"
                      fill="url(#bodyGrad)"
                      stroke="#38BDF8"
                      strokeOpacity="0.5"
                      strokeWidth="1.8"
                    />
                    <path d="M 158 92 L 218 92 L 218 142 L 122 142 Z" fill="#0C1B33" stroke="#38BDF8" strokeOpacity="0.35" />
                    <rect x="74" y="152" width="90" height="44" rx="6" fill="#0A1424" stroke="#475569" strokeDasharray="3 3" />
                    <rect x="310" y="182" width="195" height="14" rx="4" fill="#1E293B" stroke="#38BDF8" strokeOpacity="0.35" />
                    <line x1="335" y1="196" x2="325" y2="206" stroke="#475569" strokeWidth="2.5" />
                    <line x1="475" y1="196" x2="485" y2="206" stroke="#475569" strokeWidth="2.5" />
                    <rect x="266" y="116" width="24" height="72" rx="10" fill="#0F2942" stroke="#22D3EE" strokeOpacity="0.5" />
                    <g opacity="0.22" transform="translate(502, 92)">
                      <rect x="8" y="0" width="8" height="24" rx="2" fill="#06B6D4" />
                      <rect x="0" y="8" width="24" height="8" rx="2" fill="#06B6D4" />
                    </g>

                    {/* Wheels */}
                    {[130, 432].map((cx) => (
                      <g key={cx}>
                        <circle cx={cx} cy="224" r="28" fill="#090F1E" stroke="#475569" strokeWidth="4" />
                        <circle cx={cx} cy="224" r="15" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
                        <circle cx={cx} cy="224" r="5" fill="#06B6D4" />
                      </g>
                    ))}

                    {/* Interactive Glowing Subsystem Hotspots */}
                    {Object.entries(subsystems).map(([key, sub]) => {
                      const st = STATE_STYLES[sub.state];
                      const isSel = selectedHotspot === key;
                      const nodeColor = key === 'cabin' && isolationMode ? '#8B5CF6' : st.hex;
                      return (
                        <g key={key} onClick={() => setSelectedHotspot(key)} className="cursor-pointer">
                          <circle
                            cx={sub.x}
                            cy={sub.y}
                            r={isSel ? 16 : 12}
                            fill={nodeColor}
                            fillOpacity={isSel ? 0.3 : 0.16}
                            stroke={nodeColor}
                            strokeWidth={isSel ? 2 : 1}
                          />
                          <circle cx={sub.x} cy={sub.y} r={isSel ? 7.5 : 5.5} fill={nodeColor} stroke="#FFFFFF" strokeWidth={isSel ? 2 : 1} />
                          <g transform={`translate(${sub.x}, ${sub.y - 16})`}>
                            <rect
                              x="-34"
                              y="-11"
                              width="68"
                              height="15"
                              rx="4"
                              fill="#0B1120"
                              fillOpacity="0.9"
                              stroke={isSel ? '#06B6D4' : nodeColor}
                              strokeOpacity={isSel ? 1 : 0.5}
                              strokeWidth="0.9"
                            />
                            <text x="0" y="-1" textAnchor="middle" fill={isSel ? '#FFFFFF' : '#CBD5E1'} fontSize="8.5" fontWeight="600" fontFamily="monospace">
                              {key.toUpperCase()}
                            </text>
                          </g>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Quick Hotspot Selector Pills */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {Object.entries(subsystems).map(([key, sub]) => {
                    const st = STATE_STYLES[sub.state];
                    const isSel = selectedHotspot === key;
                    return (
                      <button
                        key={key}
                        onClick={() => setSelectedHotspot(key)}
                        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium border transition cursor-pointer ${
                          isSel
                            ? 'bg-cyan-500/20 border-cyan-400 text-white'
                            : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${key === 'cabin' && isolationMode ? 'bg-violet-400' : st.dot}`} />
                        {sub.name.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Component Deep-Dive Inspector Panel (5 cols) */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
                        Component Deep-Dive Inspector • {activeSub.category}
                      </span>
                      <h3 className="text-lg font-bold text-white mt-0.5">{activeSub.name}</h3>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-mono font-bold border ${STATE_STYLES[activeSub.state].bg} ${STATE_STYLES[activeSub.state].border} ${STATE_STYLES[activeSub.state].text}`}
                    >
                      {activeSub.state.toUpperCase()}
                    </span>
                  </div>

                  {/* 4-Stage State Machine Progression */}
                  <div className="mb-4 rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
                      <span>Component State Model</span>
                      <span className="font-mono text-cyan-400">RUL: {activeSub.rul}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {STATE_LEVELS.map((lvl) => {
                        const isActive = activeSub.state === lvl;
                        const st = STATE_STYLES[lvl];
                        return (
                          <div
                            key={lvl}
                            className={`rounded-lg py-1.5 text-center text-[11px] font-mono font-semibold border transition ${
                              isActive
                                ? `${st.bg} ${st.border} ${st.text} shadow-sm`
                                : 'bg-slate-900/50 border-slate-800/80 text-slate-600'
                            }`}
                          >
                            {lvl}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Live Sensor Metrics List */}
                  <div className="grid grid-cols-2 gap-2.5 mb-4">
                    {activeSub.metrics.map((m) => (
                      <div key={m.label} className="rounded-xl bg-slate-950/60 border border-slate-800/80 px-3 py-2.5">
                        <div className="text-[11px] text-slate-400">{m.label}</div>
                        <div className="text-xs sm:text-sm font-mono font-bold text-slate-100 mt-0.5 tabular-nums">
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Twin Decision Support */}
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-300 mb-1">
                    <Cpu className="h-4 w-4" /> Digital Twin Decision Support
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{activeSub.recommendation}</p>
                </div>
              </div>
            </div>

            {/* Row 2: Live 60fps Patient Monitor & UPGRADE 3 Cabin Isolation Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Live 60fps Patient Monitor (7 cols) */}
              <div className="lg:col-span-7 rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Heart className={`h-5 w-5 ${currentUnit.vitals.hr >= 135 ? 'text-rose-500 animate-ping' : 'text-emerald-400'}`} />
                    <h3 className="text-sm sm:text-base font-bold text-white">Real-Time 60fps Patient Monitor</h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-500/40 px-2.5 py-1 text-[11px] font-mono text-cyan-300">
                    <Radio className="h-3 w-3 animate-pulse" />
                    {currentUnit.vitals.rhythm}
                  </span>
                </div>

                <LiveECGMonitor
                  hr={currentUnit.vitals.hr}
                  spo2={currentUnit.vitals.spo2}
                  isPlaying={isPlaying}
                  isCritical={currentUnit.vitals.hr >= 135}
                />

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-4">
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-2.5">
                    <div className="text-[10px] text-slate-400">Heart Rate</div>
                    <div className={`text-xl font-mono font-bold tabular-nums mt-0.5 ${currentUnit.vitals.hr >= 135 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {currentUnit.vitals.hr}
                      <span className="text-[10px] font-normal text-slate-500 ml-1">bpm</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-2.5">
                    <div className="text-[10px] text-slate-400">SpO2</div>
                    <div className={`text-xl font-mono font-bold tabular-nums mt-0.5 ${currentUnit.vitals.spo2 <= 90 ? 'text-rose-400' : 'text-sky-400'}`}>
                      {currentUnit.vitals.spo2}
                      <span className="text-[10px] font-normal text-slate-500 ml-1">%</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-2.5">
                    <div className="text-[10px] text-slate-400">Blood Press.</div>
                    <div className="text-lg font-mono font-bold tabular-nums text-amber-300 mt-1">
                      {currentUnit.vitals.bpSys}/{currentUnit.vitals.bpDia}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-2.5">
                    <div className="text-[10px] text-slate-400">Resp. Rate</div>
                    <div className="text-xl font-mono font-bold tabular-nums text-indigo-300 mt-0.5">
                      {currentUnit.vitals.rr}
                      <span className="text-[10px] font-normal text-slate-500 ml-1">/m</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-2.5">
                    <div className="text-[10px] text-slate-400">Body Temp</div>
                    <div className="text-xl font-mono font-bold tabular-nums text-cyan-300 mt-0.5">
                      {currentUnit.vitals.temp}
                      <span className="text-[10px] font-normal text-slate-500 ml-0.5">°C</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* UPGRADE 3: Cabin Environment & Negative-Pressure Isolation Controls (5 cols) */}
              <div
                className={`lg:col-span-5 rounded-2xl border backdrop-blur-md p-5 shadow-xl transition ${
                  isolationMode
                    ? 'border-violet-500/60 bg-gradient-to-br from-slate-900/90 to-violet-950/40'
                    : 'border-slate-800/90 bg-slate-900/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                      <Shield className={`h-5 w-5 ${isolationMode ? 'text-violet-400' : 'text-cyan-400'}`} />
                      Cabin Environment & Isolation
                    </h3>
                    <p className="text-[11px] text-slate-400">HVAC thermal control & HEPA-14 negative-pressure bay</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-mono font-bold border ${
                      isolationMode
                        ? 'bg-violet-500/25 border-violet-400 text-violet-200 animate-pulse'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    {isolationMode ? 'ISOLATION ACTIVE' : 'STANDARD HVAC'}
                  </span>
                </div>

                {/* Negative-Pressure Toggle Switch Card */}
                <div className="flex items-center justify-between rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 mb-3">
                  <div>
                    <div className="text-xs font-bold text-white">Negative-Pressure Isolation Mode</div>
                    <div className="text-[11px] text-slate-400">
                      {isolationMode ? 'Pressure -15.0 Pa • HEPA-14 (99.97%)' : 'Click to engage infectious-disease containment'}
                    </div>
                  </div>
                  <button
                    onClick={toggleIsolationMode}
                    aria-label="Toggle Negative-Pressure Isolation Mode"
                    className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border transition cursor-pointer ${
                      isolationMode
                        ? 'bg-violet-600 border-violet-400'
                        : 'bg-slate-800 border-slate-600'
                    }`}
                    style={{ width: '52px' }}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                        isolationMode ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Cabin Telemetry + Temp Setpoint Controls */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">Cabin Temp</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setCabinSetpoint((s) => Math.max(17, +(s - 0.5).toFixed(1)))}
                          className="rounded bg-slate-800 hover:bg-slate-700 p-1 text-slate-200 cursor-pointer"
                          title="Decrease setpoint"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => setCabinSetpoint((s) => Math.min(26, +(s + 0.5).toFixed(1)))}
                          className="rounded bg-slate-800 hover:bg-slate-700 p-1 text-slate-200 cursor-pointer"
                          title="Increase setpoint"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="text-xl font-mono font-bold text-white tabular-nums mt-1">
                      {currentUnit.telemetry.cabinTemp}°C
                    </div>
                    <div className="text-[10px] font-mono text-cyan-400">Target: {cabinSetpoint.toFixed(1)}°C</div>
                  </div>

                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3">
                    <div className="text-[11px] text-slate-400">Pressure Differential</div>
                    <div className={`text-xl font-mono font-bold tabular-nums mt-1 ${isolationMode ? 'text-violet-300' : 'text-emerald-400'}`}>
                      {isolationMode ? '-15.0' : '-2.5'} <span className="text-xs font-normal">Pa</span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">
                      {isolationMode ? 'HEPA-14 • 99.97%' : 'Standard • 95.0%'}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3">
                    <div className="text-[11px] text-slate-400">HEPA Air Quality</div>
                    <div className="text-lg font-mono font-bold text-emerald-400 tabular-nums mt-0.5">
                      AQI {currentUnit.telemetry.cabinAqi}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">PM2.5: {currentUnit.telemetry.cabinPm25} µg/m³</div>
                  </div>

                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3">
                    <div className="text-[11px] text-slate-400">Relative Humidity</div>
                    <div className="text-lg font-mono font-bold text-cyan-300 tabular-nums mt-0.5">
                      {currentUnit.telemetry.cabinHumidity}%
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">Optimal 40–55%</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Row 3: UPGRADE 1 — Live ER Hospital Handover (HL7 FHIR R4) + Medical Bay Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Live HL7 FHIR R4 Handover Panel (7 cols) */}
              <div className="lg:col-span-7 rounded-2xl border border-cyan-500/35 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                      <Radio className="h-5 w-5 text-cyan-400" />
                      ER Pre-Arrival Handover (HL7 FHIR R4)
                    </h3>
                    <p className="text-xs text-slate-400">
                      Destination: <strong className="text-slate-200">{selectedHospital.name}</strong> • ETA{' '}
                      <span className="font-mono text-cyan-300">{transportTime} min</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setFhirExpanded((e) => !e)}
                      className="rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-[11px] font-mono text-slate-300 hover:text-white cursor-pointer"
                    >
                      {fhirExpanded ? 'Hide JSON' : 'Show JSON'}
                    </button>
                    <button
                      onClick={transmitFhirBundle}
                      disabled={fhirStatus === 'sending'}
                      className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 transition cursor-pointer disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {fhirStatus === 'sending'
                        ? 'Transmitting...'
                        : fhirStatus === 'acknowledged'
                        ? 'Re-Transmit FHIR Bundle'
                        : 'Transmit HL7 FHIR Bundle to ER'}
                    </button>
                  </div>
                </div>

                {/* Hospital Acknowledgement Banner */}
                {fhirStatus === 'acknowledged' && (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2 text-emerald-300 font-semibold">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        ACK 200 OK • {selectedHospital.bay} Prepped • Cardiology Team Notified • Handover Time Reduced (-4.5 min)
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-emerald-400">{fhirAckTime}</span>
                  </div>
                )}

                {/* Collapsible Syntax-Highlighted JSON Preview */}
                {fhirExpanded && (
                  <pre className="rounded-xl bg-[#060D1A] border border-slate-800 p-3.5 text-[11px] font-mono text-cyan-200 overflow-x-auto max-h-48 leading-relaxed">
                    {JSON.stringify(fhirPayload, null, 2)}
                  </pre>
                )}
              </div>

              {/* Connected Medical Equipment Quick Cards (5 cols) */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    <Stethoscope className="h-5 w-5 text-cyan-400" />
                    Connected Medical Bay
                  </h3>
                  <span className="text-xs font-mono text-emerald-400">Readiness: {currentUnit.medicalReadiness}%</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div
                    className={`rounded-xl p-3 border ${
                      currentUnit.telemetry.oxygenLeak || currentUnit.telemetry.oxygenPressure <= 15
                        ? 'bg-rose-500/15 border-rose-500/50'
                        : 'bg-slate-950/75 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                      <span className="flex items-center gap-1"><Wind className="h-3.5 w-3.5 text-cyan-400" /> O2 Tank</span>
                      <span className={`text-[9px] font-mono ${currentUnit.telemetry.oxygenLeak ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`}>
                        {currentUnit.telemetry.oxygenLeak ? 'LEAK!' : 'OK'}
                      </span>
                    </div>
                    <div className="text-xl font-mono font-bold text-white tabular-nums mt-1">
                      {currentUnit.telemetry.oxygenPressure}%
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">Flow: {currentUnit.telemetry.oxygenFlow} L/m</div>
                  </div>

                  <div className="rounded-xl p-3 bg-slate-950/75 border border-slate-800">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                      <span className="flex items-center gap-1"><Zap className="h-3.5 w-3.5 text-amber-400" /> Defib</span>
                      <span className="text-[9px] font-mono text-emerald-400">{currentUnit.telemetry.defibSelfTest}</span>
                    </div>
                    <div className="text-xl font-mono font-bold text-white tabular-nums mt-1">
                      {currentUnit.telemetry.defibBattery}%
                    </div>
                    <div className="text-[10px] text-cyan-300 truncate">{currentUnit.telemetry.defibMode}</div>
                  </div>

                  <div className="rounded-xl p-3 bg-slate-950/75 border border-slate-800">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                      <span className="flex items-center gap-1"><Activity className="h-3.5 w-3.5 text-indigo-400" /> Vent</span>
                      <span className="text-[9px] font-mono text-slate-400">{currentUnit.telemetry.ventAlarm}</span>
                    </div>
                    <div className="text-xl font-mono font-bold text-white tabular-nums mt-1">
                      {currentUnit.telemetry.ventBattery}%
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{currentUnit.telemetry.ventMode}</div>
                  </div>

                  <div className="rounded-xl p-3 bg-slate-950/75 border border-slate-800">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                      <span className="flex items-center gap-1"><Flame className="h-3.5 w-3.5 text-amber-400" /> Engine</span>
                      <span className="text-[9px] font-mono text-slate-400">{currentUnit.telemetry.obdCode}</span>
                    </div>
                    <div className={`text-xl font-mono font-bold tabular-nums mt-1 ${currentUnit.telemetry.engineTemp >= 105 ? 'text-rose-400' : 'text-white'}`}>
                      {currentUnit.telemetry.engineTemp}°C
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">{currentUnit.telemetry.rpm} RPM</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 2: PREDICTIVE MAINTENANCE & FLEET MANAGEMENT                   */}
        {/* ================================================================== */}
        {activeTab === 'maintenance' && (
          <div className="space-y-5">
            {/* Central Fleet Management Dashboard Table */}
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Truck className="h-5 w-5 text-cyan-400" />
                    Central Fleet Digital Twin Management
                  </h2>
                  <p className="text-xs text-slate-400">
                    Real-time readiness matrix across all connected ambulance Digital Twins
                  </p>
                </div>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 rounded-full">
                  4 / 4 Twins Connected
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                      <th className="py-3 px-3">Ambulance ID</th>
                      <th className="py-3 px-3">Location</th>
                      <th className="py-3 px-3">Availability</th>
                      <th className="py-3 px-3">Vehicle Health</th>
                      <th className="py-3 px-3">Medical Status</th>
                      <th className="py-3 px-3">Alerts</th>
                      <th className="py-3 px-3">Mission Status</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-xs">
                    {Object.values(fleet).map((u) => {
                      const isCurrent = u.id === selectedUnitId;
                      return (
                        <tr key={u.id} className={`transition ${isCurrent ? 'bg-cyan-500/10' : 'hover:bg-slate-800/40'}`}>
                          <td className="py-3.5 px-3 font-mono font-bold text-white">
                            {u.id}
                            {isCurrent && (
                              <span className="ml-2 text-[10px] text-cyan-400 bg-cyan-500/20 px-1.5 py-0.5 rounded">
                                ACTIVE
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-3 text-slate-300">{u.location}</td>
                          <td className="py-3.5 px-3">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                u.availability === 'Available'
                                  ? 'bg-emerald-500/15 text-emerald-400'
                                  : u.availability === 'On Mission'
                                  ? 'bg-cyan-500/15 text-cyan-300'
                                  : 'bg-amber-500/15 text-amber-400'
                              }`}
                            >
                              {u.availability}
                            </span>
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className={`h-full ${
                                    u.vehicleHealth >= 85 ? 'bg-emerald-400' : u.vehicleHealth >= 65 ? 'bg-amber-400' : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${u.vehicleHealth}%` }}
                                />
                              </div>
                              <span className="font-mono text-slate-200 tabular-nums">{u.vehicleHealth}%</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className={`h-full ${
                                    u.medicalReadiness >= 85 ? 'bg-cyan-400' : u.medicalReadiness >= 65 ? 'bg-amber-400' : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${u.medicalReadiness}%` }}
                                />
                              </div>
                              <span className="font-mono text-slate-200 tabular-nums">{u.medicalReadiness}%</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 font-mono">
                            {u.alertsCount > 0 ? (
                              <span className="text-rose-400 font-bold">{u.alertsCount} Active</span>
                            ) : (
                              <span className="text-emerald-400">0 Clear</span>
                            )}
                          </td>
                          <td className="py-3.5 px-3 text-slate-300">{u.missionStatus}</td>
                          <td className="py-3.5 px-3 text-right">
                            <button
                              onClick={() => {
                                setSelectedUnitId(u.id);
                                setActiveTab('twin');
                              }}
                              className="rounded-lg bg-cyan-500/20 border border-cyan-500/40 px-3 py-1.5 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/30 transition cursor-pointer"
                            >
                              Load Twin
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Row 2: RUL Engine + Predictive Alert Queue */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* RUL Degradation Chart (7 cols) */}
              <div className="lg:col-span-7 rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <TrendingDown className="h-5 w-5 text-cyan-400" />
                      Remaining Useful Life (RUL) Degradation Engine
                    </h3>
                    <p className="text-xs text-slate-400">
                      Historical sensor drift + AI-predicted trajectory vs. 20% failure threshold
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {[
                      { id: 'engine', label: 'Engine Bearings' },
                      { id: 'brakes', label: 'Brake Pads' },
                      { id: 'battery', label: 'Main Battery' },
                      { id: 'oxygen', label: 'O2 Regulator' },
                      { id: 'defib', label: 'Defib Capacitor' },
                    ].map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setRulComponent(c.id)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border cursor-pointer ${
                          rulComponent === c.id
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* KPI Badges */}
                <div className="grid grid-cols-3 gap-2.5 mb-3">
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-2.5">
                    <div className="text-[10px] text-slate-400">Estimated RUL</div>
                    <div className="text-sm sm:text-base font-mono font-bold text-cyan-300">
                      {rulComponent === 'brakes' ? '14 hrs' : rulComponent === 'battery' ? '18 days' : rulComponent === 'oxygen' ? '68 cycles' : '410 hrs'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-2.5">
                    <div className="text-[10px] text-slate-400">AI Confidence</div>
                    <div className="text-sm sm:text-base font-mono font-bold text-emerald-400">94.8%</div>
                  </div>
                  <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-2.5">
                    <div className="text-[10px] text-slate-400">Service Window</div>
                    <div className="text-sm sm:text-base font-mono font-bold text-amber-300">
                      {rulComponent === 'brakes' ? 'Immediate' : 'Next 72 hrs'}
                    </div>
                  </div>
                </div>

                {/* SVG Degradation Chart */}
                <div className="rounded-xl bg-[#070E1D] border border-slate-800 p-3">
                  <svg viewBox="0 0 560 175" className="w-full h-auto">
                    {[30, 70, 110, 145].map((y) => (
                      <line key={y} x1="40" y1={y} x2="540" y2={y} stroke="#1E293B" strokeWidth="1" />
                    ))}
                    <line x1="40" y1="138" x2="540" y2="138" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="5 5" />
                    <text x="390" y="131" fill="#F87171" fontSize="10" fontFamily="monospace">
                      FAILURE THRESHOLD (20%)
                    </text>

                    {/* Historical Health Curve (drops downward toward 20% threshold) */}
                    <path
                      d={
                        rulComponent === 'brakes'
                          ? 'M 40 28 Q 160 44 260 82 T 345 112'
                          : rulComponent === 'battery'
                          ? 'M 40 26 Q 160 36 260 66 T 345 94'
                          : 'M 40 24 Q 160 30 260 48 T 345 70'
                      }
                      fill="none"
                      stroke="#06B6D4"
                      strokeWidth="3"
                    />
                    {/* AI Predicted Trajectory (Dashed) */}
                    <path
                      d={
                        rulComponent === 'brakes'
                          ? 'M 345 112 Q 390 128 425 138'
                          : rulComponent === 'battery'
                          ? 'M 345 94 Q 420 120 475 138'
                          : 'M 345 70 Q 445 104 522 138'
                      }
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2.5"
                      strokeDasharray="6 4"
                    />
                    <circle
                      cx="345"
                      cy={rulComponent === 'brakes' ? 112 : rulComponent === 'battery' ? 94 : 70}
                      r="5.5"
                      fill="#06B6D4"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text x="320" y="164" fill="#22D3EE" fontSize="10" fontFamily="monospace">NOW (LIVE)</text>
                    <text x="42" y="164" fill="#64748B" fontSize="10" fontFamily="monospace">100% HEALTH</text>
                    <text x="455" y="164" fill="#F59E0B" fontSize="10" fontFamily="monospace">PREDICTED RUL</text>
                  </svg>
                </div>
              </div>

              {/* Predictive Alert Queue (5 cols) */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 text-amber-400" />
                    Predictive Maintenance Alerts
                  </h3>
                  <span className="text-xs font-mono text-slate-400">{alerts.length} Events</span>
                </div>

                <div className="space-y-3 overflow-y-auto pr-1">
                  {alerts.map((al) => {
                    const st = STATE_STYLES[al.severity] || STATE_STYLES.Normal;
                    return (
                      <div key={al.id} className="rounded-xl bg-slate-950/75 border border-slate-800 p-3.5">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`rounded-md px-2 py-0.5 text-[10px] font-mono font-bold border ${st.bg} ${st.border} ${st.text}`}>
                              {al.severity.toUpperCase()}
                            </span>
                            <span className="text-xs font-mono font-bold text-cyan-300">{al.unit}</span>
                            <span className="text-xs text-slate-400">• {al.subsystem}</span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-500">{al.time}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed mb-3">{al.message}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-mono text-slate-400">
                            Status: <strong className="text-slate-200">{al.status}</strong>
                          </span>
                          <div className="flex gap-2">
                            {al.status === 'Open' && (
                              <button
                                onClick={() => setAlerts((prev) => prev.map((x) => (x.id === al.id ? { ...x, status: 'Acknowledged' } : x)))}
                                className="rounded-lg bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200 cursor-pointer"
                              >
                                Acknowledge
                              </button>
                            )}
                            {al.status !== 'Scheduled' && (
                              <button
                                onClick={() => setAlerts((prev) => prev.map((x) => (x.id === al.id ? { ...x, status: 'Scheduled' } : x)))}
                                className="rounded-lg bg-cyan-500/20 border border-cyan-500/40 hover:bg-cyan-500/30 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 cursor-pointer"
                              >
                                Schedule Service
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 3: ROUTE & TIME-TO-TREATMENT OPTIMIZATION                      */}
        {/* ================================================================== */}
        {activeTab === 'route' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Interactive Animated City Map (7 cols) */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Navigation className="h-5 w-5 text-cyan-400" />
                    AI Route & Dynamic Congestion Map
                  </h2>
                  <p className="text-xs text-slate-400">
                    Click any hospital node or trigger congestion to watch AI auto-rerouting
                  </p>
                </div>
                <button
                  onClick={() => {
                    const nextJam = !trafficJamActive;
                    setTrafficJamActive(nextJam);
                    if (nextJam) {
                      setSelectedRoute('ai');
                      dispatchMedicReasoning('traffic_jam');
                      pushMqttPacket('OBD-II', `gps/${selectedUnitId.toLowerCase()}/reroute`, { event: 'TRAFFIC_JAM', action: 'AI_BYPASS', saved_min: 4.2 }, 'warning');
                    }
                  }}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border transition cursor-pointer ${
                    trafficJamActive
                      ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                      : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/30'
                  }`}
                >
                  <AlertCircle className="h-4 w-4" />
                  {trafficJamActive ? 'Clear Traffic Jam' : 'Simulate Traffic Jam & Auto-Reroute'}
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                {[
                  { id: 'ai', label: 'AI-Optimized Bypass', badge: 'RECOMMENDED' },
                  { id: 'shortest', label: 'Primary Arterial (Main St)', badge: trafficJamActive ? 'JAMMED' : 'MODERATE' },
                  { id: 'highway', label: 'Ring Highway', badge: 'CLEAR' },
                ].map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelectedRoute(r.id)}
                    className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                      selectedRoute === r.id
                        ? 'bg-cyan-500/20 border-cyan-400 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{r.label}</span>
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                        r.badge === 'JAMMED'
                          ? 'bg-rose-500/25 text-rose-300'
                          : r.badge === 'RECOMMENDED'
                          ? 'bg-emerald-500/25 text-emerald-300'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {r.badge}
                    </span>
                  </button>
                ))}
              </div>

              <div className="relative rounded-xl bg-[#070E1D] border border-slate-800 overflow-hidden">
                <svg viewBox="0 0 760 390" className="w-full h-auto select-none">
                  {[80, 180, 280, 380, 480, 580, 680].map((x) => (
                    <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="390" stroke="#111C33" strokeWidth="1.5" />
                  ))}
                  {[65, 130, 200, 270, 340].map((y) => (
                    <line key={`h-${y}`} x1="0" y1={y} x2="760" y2={y} stroke="#111C33" strokeWidth="1.5" />
                  ))}
                  <path d="M 0 365 Q 200 320 380 355 T 760 330" fill="none" stroke="#0C2A4D" strokeWidth="26" opacity="0.6" />

                  <polyline
                    points={routeWaypoints.highway.map((p) => `${p.x},${p.y}`).join(' ')}
                    fill="none"
                    stroke={selectedRoute === 'highway' ? '#38BDF8' : '#334155'}
                    strokeWidth={selectedRoute === 'highway' ? 5 : 2.5}
                    strokeDasharray={selectedRoute === 'highway' ? '10 6' : 'none'}
                    className={selectedRoute === 'highway' ? 'animate-dash-flow' : ''}
                  />
                  <polyline
                    points={routeWaypoints.shortest.map((p) => `${p.x},${p.y}`).join(' ')}
                    fill="none"
                    stroke={trafficJamActive ? '#EF4444' : selectedRoute === 'shortest' ? '#F59E0B' : '#334155'}
                    strokeWidth={selectedRoute === 'shortest' || trafficJamActive ? 5 : 2.5}
                  />
                  <polyline
                    points={routeWaypoints.ai.map((p) => `${p.x},${p.y}`).join(' ')}
                    fill="none"
                    stroke={selectedRoute === 'ai' ? '#10B981' : '#334155'}
                    strokeWidth={selectedRoute === 'ai' ? 5.5 : 2.5}
                    strokeDasharray={selectedRoute === 'ai' ? '10 6' : 'none'}
                    className={selectedRoute === 'ai' ? 'animate-dash-flow' : ''}
                  />

                  {trafficJamActive && (
                    <g transform="translate(360, 265)">
                      <circle r="18" fill="#EF4444" fillOpacity="0.22" />
                      <circle r="10" fill="#EF4444" stroke="#FFF" strokeWidth="1.5" />
                      <text x="0" y="4" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="bold">!</text>
                      <rect x="-58" y="-34" width="116" height="18" rx="4" fill="#450A0A" stroke="#EF4444" />
                      <text x="0" y="-22" textAnchor="middle" fill="#FCA5A5" fontSize="9.5" fontFamily="monospace">
                        ROAD CLOSURE (+6m)
                      </text>
                    </g>
                  )}

                  <g transform="translate(90, 270)">
                    <circle r="14" fill="#F59E0B" fillOpacity="0.25" />
                    <circle r="7" fill="#F59E0B" stroke="#FFF" strokeWidth="2" />
                    <text x="0" y="26" textAnchor="middle" fill="#FCD34D" fontSize="10" fontFamily="monospace" fontWeight="bold">
                      INCIDENT SCENE
                    </text>
                  </g>

                  {HOSPITALS.map((h) => {
                    const isSel = h.id === selectedHospitalId;
                    return (
                      <g key={h.id} transform={`translate(${h.x}, ${h.y})`} onClick={() => setSelectedHospitalId(h.id)} className="cursor-pointer">
                        <circle
                          r={isSel ? 20 : 14}
                          fill={isSel ? '#06B6D4' : '#1E293B'}
                          fillOpacity={isSel ? 0.25 : 0.7}
                          stroke={isSel ? '#22D3EE' : '#64748B'}
                          strokeWidth="2"
                        />
                        <text x="0" y="4" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">H</text>
                        <rect x="-82" y="20" width="164" height="30" rx="6" fill="#0B1120" fillOpacity="0.92" stroke={isSel ? '#06B6D4' : '#334155'} />
                        <text x="0" y="33" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="bold">{h.name}</text>
                        <text x="0" y="44" textAnchor="middle" fill="#34D399" fontSize="8.5" fontFamily="monospace">
                          {h.erBeds} ER BEDS • {h.distanceKm} KM
                        </text>
                      </g>
                    );
                  })}

                  <g transform={`translate(${ambCoords.x}, ${ambCoords.y})`}>
                    <circle r="15" fill="#06B6D4" fillOpacity="0.3" />
                    <circle r="8.5" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="-32" y="-27" width="64" height="16" rx="4" fill="#083344" stroke="#22D3EE" />
                    <text x="0" y="-16" textAnchor="middle" fill="#CFFAFE" fontSize="9" fontFamily="monospace" fontWeight="bold">
                      {currentUnit.id}
                    </text>
                  </g>
                </svg>
              </div>
            </div>

            {/* Right Column: Time-to-Treatment Equation & HL7 Handover Savings (5 cols) */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Clock className="h-5 w-5 text-cyan-400" />
                    Time-to-Treatment Model
                  </h3>
                  <span className="text-xl font-mono font-bold text-cyan-300 tabular-nums">{totalTimeToTreatment} min</span>
                </div>

                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 mb-4 text-[11px] font-mono text-slate-300">
                  Time to Treatment = <span className="text-indigo-400">Response</span> +{' '}
                  <span className="text-amber-400">Scene</span> + <span className="text-cyan-400">Transport</span> +{' '}
                  <span className="text-emerald-400">Handover</span>
                </div>

                <div className="w-full h-4 rounded-full overflow-hidden flex bg-slate-800 mb-4">
                  <div className="bg-indigo-500 h-full" style={{ width: `${(responseTime / totalTimeToTreatment) * 100}%` }} />
                  <div className="bg-amber-500 h-full" style={{ width: `${(sceneTime / totalTimeToTreatment) * 100}%` }} />
                  <div className="bg-cyan-500 h-full transition-all duration-500" style={{ width: `${(transportTime / totalTimeToTreatment) * 100}%` }} />
                  <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${(handoverTime / totalTimeToTreatment) * 100}%` }} />
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs mb-4">
                  <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                    <span className="text-indigo-400 font-semibold">1. Response Time</span>
                    <div className="text-lg font-mono font-bold text-white mt-0.5 tabular-nums">{responseTime} min</div>
                  </div>
                  <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                    <span className="text-amber-400 font-semibold">2. Scene Time</span>
                    <div className="text-lg font-mono font-bold text-white mt-0.5 tabular-nums">{sceneTime} min</div>
                  </div>
                  <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                    <span className="text-cyan-400 font-semibold">3. Transport Time</span>
                    <div className="text-lg font-mono font-bold text-white mt-0.5 tabular-nums">{transportTime} min</div>
                  </div>
                  <div
                    className={`rounded-xl border p-3 ${
                      fhirStatus === 'acknowledged'
                        ? 'bg-emerald-500/15 border-emerald-500/40'
                        : 'bg-slate-950/70 border-slate-800'
                    }`}
                  >
                    <span className="text-emerald-400 font-semibold">4. ER Handover</span>
                    <div className="text-lg font-mono font-bold text-white mt-0.5 tabular-nums">
                      {handoverTime} min
                      {fhirStatus === 'acknowledged' && (
                        <span className="ml-1.5 text-[10px] text-emerald-300">(-4.5m FHIR)</span>
                      )}
                    </div>
                  </div>
                </div>

                {fhirStatus !== 'acknowledged' ? (
                  <button
                    onClick={transmitFhirBundle}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-cyan-500/20 border border-cyan-500/50 hover:bg-cyan-500/30 py-2.5 text-xs font-bold text-cyan-200 transition cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" /> Send ER Pre-Alert (HL7 FHIR) to Cut Handover by 4.5 min
                  </button>
                ) : (
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-3 py-2 text-xs text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>HL7 FHIR Pre-Alert Confirmed — {selectedHospital.bay} standing by!</span>
                  </div>
                )}
              </div>

              {/* Hospital Capability List */}
              <div className="rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl">
                <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2 mb-3">
                  <Building2 className="h-4 w-4" /> Receiving Hospital Network
                </h3>
                <div className="space-y-2">
                  {HOSPITALS.map((h) => (
                    <button
                      key={h.id}
                      onClick={() => setSelectedHospitalId(h.id)}
                      className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs border transition cursor-pointer ${
                        selectedHospitalId === h.id
                          ? 'bg-cyan-500/15 border-cyan-400 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div>
                        <div className="font-bold">{h.name}</div>
                        <div className="text-[11px] text-slate-400">{h.specialty}</div>
                      </div>
                      <span className="font-mono text-emerald-400">{h.erBeds} Beds</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 4: POST-MISSION ANALYSIS & CREW TRAINING                       */}
        {/* ================================================================== */}
        {activeTab === 'postmission' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Timeline Scrubber + UPGRADE 4 Export Buttons (7 cols) */}
              <div className="lg:col-span-7 rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Clock className="h-5 w-5 text-cyan-400" />
                      Mission Black-Box Replay — MSN-2026-884
                    </h2>
                    <p className="text-xs text-slate-400">Scrub synchronized telemetry & export auditable mission files</p>
                  </div>

                  {/* UPGRADE 4: One-Click CSV & Printable HTML Export */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={downloadCSV}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 hover:bg-emerald-500/30 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" /> Black-Box CSV
                    </button>
                    <button
                      onClick={downloadHTMLReport}
                      className="flex items-center gap-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 hover:bg-cyan-500/30 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" /> After-Action HTML
                    </button>
                  </div>
                </div>

                {/* Interactive Scrubber */}
                <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 mb-4">
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <span className="text-cyan-400 font-bold tabular-nums">
                      T+ {String(Math.floor(replayMinute)).padStart(2, '0')}:{replayMinute % 1 >= 0.5 ? '30' : '00'} / 38:00
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-400">{replayVitals.phase}</span>
                      <button
                        onClick={() => {
                          if (replayMinute >= 38) setReplayMinute(0);
                          setIsReplaying((r) => !r);
                        }}
                        className="flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        {isReplaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                        {isReplaying ? 'Pause' : 'Play'}
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="38"
                    step="0.5"
                    value={replayMinute}
                    onChange={(e) => setReplayMinute(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                  <div className="grid grid-cols-4 gap-2.5 mt-3 text-center">
                    <div className="rounded-lg bg-slate-900 border border-slate-800 py-2">
                      <div className="text-[10px] text-slate-400">Replay HR</div>
                      <div className="text-sm font-mono font-bold text-emerald-400 tabular-nums">
                        {replayVitals.hr > 0 ? `${replayVitals.hr} bpm` : '--'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900 border border-slate-800 py-2">
                      <div className="text-[10px] text-slate-400">Replay SpO2</div>
                      <div className="text-sm font-mono font-bold text-sky-400 tabular-nums">
                        {replayVitals.spo2 > 0 ? `${replayVitals.spo2}%` : '--'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900 border border-slate-800 py-2">
                      <div className="text-[10px] text-slate-400">Vehicle Speed</div>
                      <div className="text-sm font-mono font-bold text-amber-300 tabular-nums">{replayVitals.speed} km/h</div>
                    </div>
                    <div className="rounded-lg bg-slate-900 border border-slate-800 py-2">
                      <div className="text-[10px] text-slate-400">O2 Reserve</div>
                      <div className="text-sm font-mono font-bold text-cyan-300 tabular-nums">{replayVitals.o2}%</div>
                    </div>
                  </div>
                </div>

                {/* Synchronized Event Log */}
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {MISSION_EVENTS.map((ev) => {
                    const reached = replayMinute >= ev.min;
                    return (
                      <div
                        key={ev.min}
                        onClick={() => setReplayMinute(ev.min)}
                        className={`flex items-start gap-3 rounded-xl px-3 py-2 border transition cursor-pointer ${
                          reached
                            ? 'bg-slate-950/80 border-slate-700/80 text-slate-200'
                            : 'bg-slate-950/30 border-slate-800/40 text-slate-500'
                        }`}
                      >
                        <span className="font-mono text-[11px] font-bold text-cyan-400 shrink-0 mt-0.5 tabular-nums">
                          {String(Math.floor(ev.min)).padStart(2, '0')}:{ev.min % 1 ? '30' : '00'}
                        </span>
                        <div className="text-xs">
                          <div className="font-bold">{ev.title}</div>
                          <div className="text-[11px] text-slate-400">{ev.detail}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: AAR Scorecard + 3-Scenario Crew Training Simulator (5 cols) */}
              <div className="lg:col-span-5 space-y-5">
                <div className="rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl">
                  <h3 className="text-base font-bold text-white flex items-center gap-2 mb-3">
                    <Award className="h-5 w-5 text-emerald-400" />
                    After-Action Review (AAR) Scorecard
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Route Efficiency', score: '94%', note: '4.2m saved via AI bypass' },
                      { label: 'Intervention Speed', score: '91%', note: 'ECG sent in 7m 00s' },
                      { label: 'Equipment Readiness', score: '98%', note: 'All ALS gear verified' },
                      { label: 'ER Handover Saved', score: '-4.5m', note: 'HL7 FHIR Pre-Alert' },
                    ].map((k) => (
                      <div key={k.label} className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                        <div className="text-[11px] text-slate-400">{k.label}</div>
                        <div className="text-xl font-mono font-bold text-emerald-400 mt-0.5">{k.score}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{k.note}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3-Scenario Crew Training Simulator */}
                <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      Crew Training Simulator ({trainingIdx + 1}/{TRAINING_SCENARIOS.length})
                    </h3>
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="text-emerald-400">Score: {trainingScore}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-amber-400 tabular-nums">
                        00:{String(trainingTimer).padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-2.5 py-1 mb-2">
                    {currentTraining.vitalsTag}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">
                    <strong className="text-white">{currentTraining.title}:</strong> {currentTraining.context}
                  </p>

                  <div className="space-y-2">
                    {currentTraining.options.map((opt) => {
                      const picked = trainingChoice === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => {
                            if (trainingChoice === null) {
                              setTrainingChoice(opt.id);
                              if (opt.correct) setTrainingScore((s) => s + 100);
                            }
                          }}
                          className={`w-full text-left rounded-xl p-2.5 text-xs border transition cursor-pointer ${
                            picked
                              ? opt.correct
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                                : 'bg-rose-500/20 border-rose-400 text-rose-200'
                              : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-cyan-500/50'
                          }`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>

                  {trainingChoice && (
                    <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-slate-950/90 border border-slate-700 p-3 text-xs">
                      <span className="text-slate-200">
                        {currentTraining.options.find((o) => o.id === trainingChoice)?.correct ? (
                          <Check className="inline h-4 w-4 text-emerald-400 mr-1" />
                        ) : (
                          <X className="inline h-4 w-4 text-rose-400 mr-1" />
                        )}
                        {currentTraining.options.find((o) => o.id === trainingChoice)?.feedback}
                      </span>
                      <button
                        onClick={() => {
                          setTrainingIdx((i) => (i + 1) % TRAINING_SCENARIOS.length);
                          setTrainingChoice(null);
                          setTrainingTimer(30);
                        }}
                        className="shrink-0 rounded-lg bg-cyan-500/20 border border-cyan-500/40 px-2.5 py-1 text-cyan-300 font-semibold hover:bg-cyan-500/30 cursor-pointer"
                      >
                        Next Scenario
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Continuous Improvement Cycle */}
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/80 backdrop-blur-md p-5 shadow-xl">
              <h3 className="text-base font-bold text-white flex items-center gap-2 mb-3">
                <RefreshCw className="h-5 w-5 text-cyan-400" />
                Continuous Improvement Cycle (Digital Twin Closed Loop)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { title: '1. Mission', desc: 'Live emergency dispatch & patient care', kpi: '100% Telemetry Logged' },
                  { title: '2. Data Collection', desc: 'OBD-II, IoT sensors & HL7 FHIR synced', kpi: '18ms Broker Latency' },
                  { title: '3. Twin Analysis', desc: 'RUL drift, route delta & vital correlation', kpi: '-34% Unplanned Downtime' },
                  { title: '4. Crew Training', desc: 'Anonymized missions converted to drills', kpi: '+28% Protocol Accuracy' },
                  { title: '5. Protocol Upgrade', desc: 'Refined dispatch, gear layout & checklists', kpi: '-4.5m ER Handover' },
                  { title: '6. Future Missions', desc: 'Faster Time-to-Treatment & higher uptime', kpi: '98.4% Fleet Readiness' },
                ].map((step, idx) => (
                  <button
                    key={step.title}
                    onClick={() => setActiveCycleStep(idx)}
                    className={`rounded-xl p-3.5 text-left border transition cursor-pointer ${
                      activeCycleStep === idx
                        ? 'bg-cyan-500/20 border-cyan-400 shadow-lg shadow-cyan-500/10'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold text-cyan-300 mb-1">{step.title}</div>
                    <div className="text-[11px] text-slate-300 leading-snug mb-2">{step.desc}</div>
                    <div className="text-[10px] font-mono text-emerald-400">{step.kpi}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ==================================================================== */}
      {/* M.E.D.I.C. AUTONOMOUS AI COPILOT SLIDE-OVER PANEL                    */}
      {/* ==================================================================== */}
      {medicOpen && (
        <aside className="fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[430px] border-l border-cyan-500/40 bg-[#080F1E]/95 backdrop-blur-2xl shadow-2xl shadow-cyan-950/80 flex flex-col">
          {/* Copilot Header */}
          <div className="border-b border-slate-800 px-4 py-3.5 bg-gradient-to-r from-cyan-950/60 to-violet-950/40">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 shadow-lg shadow-cyan-500/30">
                  <Bot className="h-5 w-5 text-white" />
                  <span
                    className={`absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-[#080F1E] ${
                      medicStatus === 'INTERVENING'
                        ? 'bg-rose-500 animate-ping'
                        : medicStatus === 'ANALYZING'
                        ? 'bg-amber-400 animate-pulse'
                        : 'bg-emerald-400'
                    }`}
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-extrabold tracking-wide text-white">M.E.D.I.C.</h2>
                    <span className="rounded-full bg-cyan-500/20 border border-cyan-500/40 px-2 py-0.5 font-mono text-[9px] font-bold text-cyan-300">
                      {medicStatus}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">Mobile Emergency Decision & Intervention Copilot</p>
                </div>
              </div>
              <button
                onClick={() => setMedicOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                aria-label="Close M.E.D.I.C. Copilot"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Toggle: Manual Approval vs Full Autopilot */}
            <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-2">
              <div>
                <div className="text-[11px] font-bold text-white">
                  {medicAutopilot ? 'Full Autopilot (Hands-Free)' : 'Manual Approval (Human-in-Loop)'}
                </div>
                <div className="text-[10px] text-slate-400">
                  {medicAutopilot
                    ? 'Auto-executes FHIR, rerouting & safety failovers'
                    : 'Paramedic approves each intervention with 1 tap'}
                </div>
              </div>
              <button
                onClick={() => setMedicAutopilot((a) => !a)}
                className={`relative inline-flex h-6 shrink-0 items-center rounded-full border transition cursor-pointer ${
                  medicAutopilot ? 'bg-cyan-500 border-cyan-300' : 'bg-slate-800 border-slate-600'
                }`}
                style={{ width: '46px' }}
                aria-label="Toggle Autopilot Mode"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                    medicAutopilot ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Live Observe -> Decide -> Act Reasoning Feed */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                  Observe → Decide → Act Reasoning Feed
                </span>
                <span className="text-[10px] font-mono text-slate-500">{medicFeed.length} events</span>
              </div>

              <div className="space-y-2.5">
                {medicFeed.map((card) => (
                  <div
                    key={card.id}
                    className={`rounded-xl border p-3 text-xs ${
                      card.severity === 'critical'
                        ? 'border-rose-500/50 bg-rose-950/20'
                        : card.severity === 'warning'
                        ? 'border-amber-500/40 bg-amber-950/15'
                        : 'border-slate-800 bg-slate-900/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-bold text-white">{card.title}</span>
                      <span className="font-mono text-[10px] text-slate-400">{card.ts}</span>
                    </div>
                    <div className="space-y-1 text-[11px] leading-relaxed">
                      <div>
                        <span className="font-mono font-bold text-sky-400 mr-1.5">OBSERVE:</span>
                        <span className="text-slate-300">{card.observe}</span>
                      </div>
                      <div>
                        <span className="font-mono font-bold text-amber-300 mr-1.5">DECIDE:</span>
                        <span className="text-slate-300">{card.decide}</span>
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-slate-800/80">
                      <span className="font-mono text-[10px] font-bold text-emerald-400">ACT:</span>
                      {card.executed ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" /> EXECUTED
                        </span>
                      ) : (
                        <button
                          onClick={() => executeMedicAction(card.id, card.actionType)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 px-3 py-1 text-[11px] font-bold text-slate-950 transition cursor-pointer"
                        >
                          <Zap className="h-3 w-3" /> Approve & {card.actionLabel}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Telemetry-Aware Command Chat */}
            <div className="border-t border-slate-800 pt-3">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-violet-300 mb-2">
                Live Telemetry Command Chat
              </div>

              <div className="space-y-2 mb-3">
                {medicChat.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'ml-8 bg-cyan-500/20 border border-cyan-500/40 text-cyan-100'
                        : 'mr-4 bg-slate-900/90 border border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mb-0.5">
                      <span>{m.role === 'user' ? 'PARAMEDIC' : 'M.E.D.I.C.'}</span>
                      <span>{m.ts}</span>
                    </div>
                    {m.text}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Prompt Chips & Chat Input */}
          <div className="border-t border-slate-800 bg-slate-950/90 p-3 space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {[
                'Ambulance readiness check',
                'Patient vitals & risk',
                'Prep ER & transmit FHIR',
                'Optimize route now',
                'Switch to Isolation Mode',
              ].map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleMedicChat(chip)}
                  className="rounded-lg bg-slate-900 border border-slate-700/80 hover:border-cyan-400 px-2 py-1 text-[10px] font-medium text-slate-300 hover:text-cyan-200 transition cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleMedicChat();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={medicInput}
                onChange={(e) => setMedicInput(e.target.value)}
                placeholder="Ask M.E.D.I.C. (e.g. Check vitals or prep ER)..."
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 p-2 text-white hover:opacity-90 transition cursor-pointer"
                aria-label="Send command to M.E.D.I.C."
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </aside>
      )}

      {/* ==================================================================== */}
      {/* UPGRADE 2: COLLAPSIBLE BOTTOM IoT / MQTT DATA STREAM INSPECTOR       */}
      {/* ==================================================================== */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-700/80 bg-[#060C18]/95 backdrop-blur-xl shadow-2xl">
        {/* Persistent Status Strip */}
        <div
          onClick={() => setMqttOpen((o) => !o)}
          className="max-w-[1600px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 cursor-pointer hover:bg-slate-900/60 transition"
        >
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              MQTT Broker: Connected
            </span>
            <span className="text-slate-500 hidden sm:inline">•</span>
            <span className="text-cyan-300 hidden sm:inline">18ms Latency</span>
            <span className="text-slate-500 hidden md:inline">•</span>
            <span className="text-slate-400 hidden md:inline">TLS 1.3 • QoS 1</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-300 tabular-nums">{isPlaying && !mqttPaused ? '2.1 pkt/s' : '0.0 pkt/s'}</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
            <Terminal className="h-3.5 w-3.5" />
            <span>{mqttOpen ? 'Collapse IoT/MQTT Console' : 'Open IoT/MQTT Developer Console'}</span>
            {mqttOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </div>
        </div>

        {/* Expanded Terminal Drawer */}
        {mqttOpen && (
          <div className="border-t border-slate-800 max-w-[1600px] mx-auto px-4 sm:px-6 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              {/* Topic Filters */}
              <div className="flex flex-wrap items-center gap-1.5">
                {['ALL', 'OBD-II', 'MEDICAL', 'FHIR', 'CABIN'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setMqttFilter(f)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-mono font-semibold border cursor-pointer ${
                      mqttFilter === f
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {/* Stream Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMqttPaused((p) => !p)}
                  className="flex items-center gap-1 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1 text-[11px] font-mono text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  {mqttPaused ? <Play className="h-3 w-3 text-emerald-400" /> : <Pause className="h-3 w-3 text-amber-400" />}
                  {mqttPaused ? 'Resume Stream' : 'Pause Stream'}
                </button>
                <button
                  onClick={() => setMqttLogs([])}
                  className="flex items-center gap-1 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1 text-[11px] font-mono text-slate-300 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" /> Clear
                </button>
              </div>
            </div>

            {/* Live Packet Stream Terminal */}
            <div className="h-48 overflow-y-auto rounded-xl bg-[#030712] border border-slate-800 p-3 font-mono text-[11px] space-y-1">
              {filteredMqttLogs.length === 0 ? (
                <div className="text-slate-600 text-center py-8">No packets matching filter — waiting for telemetry...</div>
              ) : (
                filteredMqttLogs.map((pkt) => (
                  <div key={pkt.id} className="flex flex-wrap items-baseline gap-2 border-b border-slate-900/80 pb-1">
                    <span className="text-slate-500 shrink-0">{pkt.ts}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                        pkt.severity === 'critical'
                          ? 'bg-rose-500/25 text-rose-300'
                          : pkt.severity === 'isolation'
                          ? 'bg-violet-500/25 text-violet-300'
                          : pkt.severity === 'warning'
                          ? 'bg-amber-500/25 text-amber-300'
                          : 'bg-cyan-500/15 text-cyan-300'
                      }`}
                    >
                      {pkt.category}
                    </span>
                    <span className="text-emerald-400 shrink-0">{pkt.topic}</span>
                    <span className="text-slate-300 break-all">{pkt.payload}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}