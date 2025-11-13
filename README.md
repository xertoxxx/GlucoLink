# GlucoLink Dashboard

AI-Powered Continuous Glucose + Lactate Monitoring Dashboard for ICU Patients

## Overview

This is the MVP demonstration dashboard for GlucoLink, showcasing a real-time ICU monitoring system that uses AI to detect early signs of sepsis hours before traditional methods.

## Features

- **Real-time Dual-Biomarker Monitoring**: Continuous glucose and lactate readings every 5 seconds
- **AI Pipeline Visualization**: 
  - CNN Denoising
  - Kalman Fusion
  - Bi-LSTM Forecasting (15-30 min ahead)
  - RL-based Alert Engine
- **Diagnostic Metrics**:
  - GLDI (Glucose-Lactate Dysregulation Index)
  - Sepsis Risk Score (0-100)
  - Temperature & pH monitoring
  - Rate-of-change indicators
- **Alert System**: Yellow → Orange → Red escalation with detailed reasoning
- **Event Timeline**: Real-time tracking of processing events and alerts

## Demo Scenario

The dashboard simulates a 4-5 minute scenario:

1. **Minute 0-1**: Baseline stable patient (G=110 mg/dL, L=1.6 mmol/L) → Green zone
2. **Minute 1-2**: Glucose gradually rises → Yellow alert
3. **Minute 2-3**: Lactate uptick begins → Orange alert
4. **Minute 3-4**: Lactate spike (2 → 3.5 mmol/L) → Forecast shows deterioration
5. **Minute 4-5**: GLDI > 2.5 threshold → **RED ALERT - Early Sepsis Signal**

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd glucolink-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
glucolink-dashboard/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main dashboard page
│   └── globals.css         # Global styles
├── components/
│   ├── MainPanel.tsx       # Main charts and real-time values
│   ├── DiagnosticMetrics.tsx # GLDI, Sepsis Risk, Temperature, pH
│   ├── AlertCards.tsx      # Alert system with reasoning
│   └── EventTimeline.tsx   # Processing events timeline
├── lib/
│   └── sensorSimulator.ts  # Sensor data generator and AI pipeline simulation
└── package.json
```

## Technology Stack

- **Next.js 14**: React framework
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **Recharts**: Data visualization
- **date-fns**: Date formatting

## Key Components

### Sensor Simulator
- Generates realistic glucose/lactate signals with noise
- Simulates enzyme decay, motion artifacts, pH drift
- Implements 5-stage AI pipeline:
  1. CNN Denoising
  2. Kalman Fusion
  3. Personalization (simulated)
  4. Bi-LSTM Forecasting
  5. RL Alert Engine

### Dashboard Components
- **MainPanel**: Real-time glucose/lactate charts with forecast
- **DiagnosticMetrics**: GLDI, Sepsis Risk Score, Temperature, pH
- **AlertCards**: Color-coded alerts with clinical reasoning
- **EventTimeline**: Real-time processing events

## Notes

This is an MVP demonstration. The physical microneedle hardware, enzyme layers, and clinical-grade EHR integration are simulated for the hackathon presentation.

## License

MIT

