// Sensor Data Simulator for GlucoLink MVP
// Simulates glucose, lactate, temperature, and pH readings with realistic noise

export interface SensorReading {
  timestamp: number;
  glucose: number; // mg/dL
  lactate: number; // mmol/L
  temperature: number; // °C
  pH: number;
  glucoseRaw: number; // nA (raw electrochemical signal)
  lactateRaw: number; // nA (raw electrochemical signal)
}

export interface ProcessedData extends SensorReading {
  glucoseDenoised: number;
  lactateDenoised: number;
  glucoseFused: number;
  lactateFused: number;
  gldi: number; // Glucose-Lactate Dysregulation Index
  sepsisRisk: number; // 0-100
  alertLevel: 'green' | 'yellow' | 'orange' | 'red';
  alertReason?: string;
}

class SensorSimulator {
  private startTime: number;
  private baseline: {
    glucose: number;
    lactate: number;
    temperature: number;
    pH: number;
  };
  private phase: number = 0; // 0-4 for demo scenario phases
  private phaseStartTime: number = 0;

  constructor() {
    this.startTime = Date.now();
    this.phaseStartTime = this.startTime;
    // Baseline stable patient
    this.baseline = {
      glucose: 110,
      lactate: 1.6,
      temperature: 36.5,
      pH: 7.4,
    };
  }

  // Generate realistic noise
  private addNoise(value: number, noiseLevel: number = 0.02): number {
    return value * (1 + (Math.random() - 0.5) * noiseLevel);
  }

  // Simulate enzyme decay over time
  private getEnzymeDecay(elapsedMinutes: number): number {
    return 1 - (elapsedMinutes / 1000) * 0.001; // Very slow decay
  }

  // Calculate current phase based on elapsed time
  private getPhase(elapsedMinutes: number): number {
    if (elapsedMinutes < 1) return 0; // Baseline
    if (elapsedMinutes < 2) return 1; // Glucose rising
    if (elapsedMinutes < 3) return 2; // Lactate uptick
    if (elapsedMinutes < 4) return 3; // Lactate spike
    return 4; // Sepsis alert
  }

  // Generate sensor reading based on demo scenario
  generateReading(): SensorReading {
    const elapsed = (Date.now() - this.startTime) / 1000 / 60; // minutes
    const currentPhase = this.getPhase(elapsed);
    
    if (currentPhase !== this.phase) {
      this.phase = currentPhase;
      this.phaseStartTime = Date.now();
    }

    const phaseElapsed = (Date.now() - this.phaseStartTime) / 1000 / 60;
    const enzymeDecay = this.getEnzymeDecay(elapsed);

    let glucose = this.baseline.glucose;
    let lactate = this.baseline.lactate;
    let temperature = this.baseline.temperature;
    let pH = this.baseline.pH;

    // Phase 0: Baseline stable (0-1 min)
    if (this.phase >= 1) {
      // Phase 1: Glucose gradually rising (1-2 min)
      const glucoseRise = phaseElapsed * 15; // 15 mg/dL per minute
      glucose = this.baseline.glucose + Math.min(glucoseRise, 15);
    }

    if (this.phase >= 2) {
      // Phase 2: Lactate uptick begins (2-3 min)
      const lactateRise = (phaseElapsed - 1) * 0.3; // 0.3 mmol/L per minute
      lactate = this.baseline.lactate + Math.min(lactateRise, 0.3);
    }

    if (this.phase >= 3) {
      // Phase 3: Lactate spike (3-4 min)
      const lactateSpike = (phaseElapsed - 2) * 1.5; // 1.5 mmol/L per minute
      lactate = this.baseline.lactate + 0.3 + Math.min(lactateSpike, 1.5);
      glucose += 10; // Additional glucose rise
      temperature += phaseElapsed * 0.3; // Temperature rising
      pH -= phaseElapsed * 0.05; // pH dropping
    }

    if (this.phase >= 4) {
      // Phase 4: Full sepsis signal (4+ min)
      lactate = this.baseline.lactate + 0.3 + 1.5 + (phaseElapsed - 3) * 0.5;
      glucose += 20;
      temperature += 0.9 + (phaseElapsed - 3) * 0.2;
      pH -= 0.15 + (phaseElapsed - 3) * 0.03;
    }

    // Add realistic noise
    glucose = this.addNoise(glucose, 0.03) * enzymeDecay;
    lactate = this.addNoise(lactate, 0.05) * enzymeDecay;
    temperature = this.addNoise(temperature, 0.01);
    pH = this.addNoise(pH, 0.005);

    // Generate raw electrochemical signals (nA)
    // Typical glucose oxidase: ~1-10 nA per mg/dL
    // Typical lactate oxidase: ~0.5-5 nA per mmol/L
    const glucoseRaw = glucose * (8 + Math.random() * 2);
    const lactateRaw = lactate * (3 + Math.random() * 1);

    return {
      timestamp: Date.now(),
      glucose: Math.round(glucose * 10) / 10,
      lactate: Math.round(lactate * 100) / 100,
      temperature: Math.round(temperature * 10) / 10,
      pH: Math.round(pH * 100) / 100,
      glucoseRaw: Math.round(glucoseRaw * 10) / 10,
      lactateRaw: Math.round(lactateRaw * 10) / 10,
    };
  }

  // Simulate CNN denoising (simplified)
  denoise(reading: SensorReading): { glucose: number; lactate: number } {
    // Simulate denoising by smoothing
    return {
      glucose: reading.glucose * 0.95 + reading.glucoseRaw / 10 * 0.05,
      lactate: reading.lactate * 0.93 + reading.lactateRaw / 3 * 0.07,
    };
  }

  // Simulate Kalman fusion
  fuse(reading: SensorReading, denoised: { glucose: number; lactate: number }): {
    glucose: number;
    lactate: number;
  } {
    // Simple weighted fusion
    const tempCorrection = (reading.temperature - 36.5) * 0.5;
    const pHCorrection = (reading.pH - 7.4) * 10;

    return {
      glucose: denoised.glucose + tempCorrection,
      lactate: denoised.lactate + pHCorrection * 0.1,
    };
  }

  // Calculate GLDI (Glucose-Lactate Dysregulation Index)
  calculateGLDI(glucose: number, lactate: number, glucoseRate: number, lactateRate: number): number {
    const glucoseDeviation = Math.abs(glucose - 100) / 100;
    const lactateDeviation = Math.abs(lactate - 1.5) / 1.5;
    const coupling = Math.abs(glucoseRate * lactateRate) * 100;
    
    return Math.sqrt(glucoseDeviation ** 2 + lactateDeviation ** 2 + coupling);
  }

  // Calculate Sepsis Risk Score
  calculateSepsisRisk(
    glucose: number,
    lactate: number,
    temperature: number,
    pH: number,
    gldi: number
  ): number {
    let risk = 0;

    // Glucose component (0-25)
    if (glucose > 140) risk += 15;
    if (glucose > 180) risk += 10;

    // Lactate component (0-30)
    if (lactate > 2.0) risk += 15;
    if (lactate > 4.0) risk += 15;

    // Temperature component (0-15)
    if (temperature > 37.5) risk += 10;
    if (temperature > 38.5) risk += 5;

    // pH component (0-15)
    if (pH < 7.35) risk += 10;
    if (pH < 7.25) risk += 5;

    // GLDI component (0-15)
    if (gldi > 1.5) risk += 10;
    if (gldi > 2.5) risk += 5;

    return Math.min(100, risk);
  }

  // Determine alert level
  determineAlertLevel(
    glucose: number,
    lactate: number,
    temperature: number,
    pH: number,
    gldi: number,
    sepsisRisk: number
  ): { level: 'green' | 'yellow' | 'orange' | 'red'; reason?: string } {
    if (sepsisRisk >= 70 || gldi > 2.5 || (lactate > 3.5 && glucose > 150)) {
      return {
        level: 'red',
        reason: `Glucose ↑ (${glucose.toFixed(1)} mg/dL) + Lactate ↑ (${lactate.toFixed(2)} mmol/L) + Temp ↑ (${temperature.toFixed(1)}°C) + pH ↓ (${pH.toFixed(2)}) (coupled rise)`,
      };
    }

    if (sepsisRisk >= 40 || (lactate > 2.5 && pH < 7.35)) {
      return {
        level: 'orange',
        reason: `Lactate rising (${lactate.toFixed(2)} mmol/L) + pH drop (${pH.toFixed(2)})`,
      };
    }

    if (glucose > 140 || sepsisRisk >= 20) {
      return {
        level: 'yellow',
        reason: `Glucose rising faster than normal (${glucose.toFixed(1)} mg/dL)`,
      };
    }

    return { level: 'green' };
  }

  // Generate forecast (simplified Bi-LSTM simulation)
  generateForecast(
    history: ProcessedData[],
    minutes: number = 30
  ): Array<{ time: number; glucose: number; lactate: number; glucoseCI: [number, number]; lactateCI: [number, number] }> {
    if (history.length < 2) return [];

    const recent = history.slice(-10);
    const glucoseTrend = recent[recent.length - 1].glucoseFused - recent[0].glucoseFused;
    const lactateTrend = recent[recent.length - 1].lactateFused - recent[0].lactateFused;

    const forecast = [];
    for (let i = 1; i <= minutes; i += 5) {
      const glucose = recent[recent.length - 1].glucoseFused + (glucoseTrend / 10) * i;
      const lactate = recent[recent.length - 1].lactateFused + (lactateTrend / 10) * i;
      const uncertainty = i * 0.1;

      forecast.push({
        time: Date.now() + i * 60 * 1000,
        glucose: Math.max(0, glucose),
        lactate: Math.max(0, lactate),
        glucoseCI: [glucose - uncertainty * 10, glucose + uncertainty * 10],
        lactateCI: [lactate - uncertainty * 0.5, lactate + uncertainty * 0.5],
      });
    }

    return forecast;
  }
}

export default SensorSimulator;

