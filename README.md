# MedTwin OS — Digital Twin-Based Smart Ambulance & M.E.D.I.C. AI Copilot

**MedTwin OS** is a real-time **Software-in-the-Loop (SIL) Digital Twin** dashboard designed to turn conventional ambulances into proactive, connected mobile ICUs. By monitoring vehicle diagnostics, medical life-support readiness, cabin isolation, and patient vitals simultaneously—and transmitting data ahead of arrival—MedTwin OS helps reduce preventable **5–10 minute delays** in emergency care.

> **Live Demo:** `https://medtwin-os.vercel.app` *(update this URL after deploying to Vercel)*

---

## Core Features

* **Interactive Ambulance Digital Twin (Tab 1):** Clickable 2D cutaway schematic mapping vehicle systems (engine, battery, tires) and medical gear (oxygen, ventilator, defibrillator) across a 4-level Finite State Machine: `Normal → Warning → Critical → Failed`.
* **60fps Live Patient Monitor:** Procedural P-QRS-T ECG and SpO2 waveforms rendered on HTML5 `<canvas>`, paired with Web Audio API priority alarms that react dynamically to injected emergencies (e.g., *Cardiac Spike*, *O2 Leak*).
* **Cabin Climate & Isolation Control:** Manages interior HVAC temperature and toggles **Negative-Pressure Isolation Mode (`-15.0 Pa` + HEPA-14 filtration)** to help contain airborne infections.
* **Pre-Arrival ER Handover (HL7 FHIR R4):** Packages live patient vitals into a standardized `HL7 FHIR` JSON bundle and sends it to the receiving hospital ahead of arrival, cutting handover time by ~4.5 minutes.
* **M.E.D.I.C. Autonomous AI Copilot:** Deterministic, offline-first edge-AI agent (*Mobile Emergency Decision & Intervention Copilot*) running an **Observe → Decide → Act** loop with *Manual Approval* (human-in-the-loop) and *Full Autopilot* modes.
* **Predictive Maintenance & Fleet Readiness (Tab 2):** Projects **Remaining Useful Life (RUL)** degradation curves and tracks fleet-wide readiness so managers avoid dispatching compromised vehicles.
* **AI Route & Time-to-Treatment Optimization (Tab 3):** Detects traffic blockages, switches to faster bypass routes, and calculates:
  `Time to Treatment = Response Time + Scene Time + Transport Time + Hospital Handover Time`
* **Post-Mission Black-Box & Crew Training (Tab 4):** Rewinds past missions along a synchronized timeline scrubber, exports auditable **CSV/HTML** after-action reports, and runs timed emergency training drills.
* **Simulated MQTT Telemetry Console:** Streams raw JSON sensor packets (`OBD-II`, `MEDICAL`, `CABIN`, `FHIR`) in real time.

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **UI & State** | React (JSX), Vite | Real-time telemetry updates with zero page reloads |
| **Styling** | Tailwind CSS | Responsive dark-mode medical command-center UI |
| **Live Waveforms** | HTML5 `<canvas>` | Smooth 60fps ECG & SpO2 rendering |
| **Schematics & Maps** | Inline SVG | Offline-capable ambulance cutaway, RUL charts & routing |
| **Alarms** | Web Audio API | Procedural QRS beeps and priority medical alerts |
| **Telemetry & Interop** | Simulated MQTT & HL7 FHIR R4 | Lightweight IoT streaming & hospital handover payloads |

---

## Running Locally

```bash
# 1. Clone the repository
git clone [https://github.com/YOUR-USERNAME/medtwin-os.git](https://github.com/YOUR-USERNAME/medtwin-os.git)
cd medtwin-os

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev