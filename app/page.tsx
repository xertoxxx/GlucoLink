'use client';

import { useEffect, useState, useRef } from 'react';
import SensorSimulator, { ProcessedData } from '@/lib/sensorSimulator';
import MainPanel from '@/components/MainPanel';
import DiagnosticMetrics from '@/components/DiagnosticMetrics';
import AlertCards from '@/components/AlertCards';
import EventTimeline from '@/components/EventTimeline';

export default function Dashboard() {
  const [data, setData] = useState<ProcessedData[]>([]);
  const [forecast, setForecast] = useState<any[]>([]);
  const simulatorRef = useRef<SensorSimulator | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Initialize simulator
    simulatorRef.current = new SensorSimulator();

    // Generate initial data point
    const initialReading = simulatorRef.current.generateReading();
    const denoised = simulatorRef.current.denoise(initialReading);
    const fused = simulatorRef.current.fuse(initialReading, denoised);
    const glucoseRate = 0;
    const lactateRate = 0;
    const gldi = simulatorRef.current.calculateGLDI(fused.glucose, fused.lactate, glucoseRate, lactateRate);
    const sepsisRisk = simulatorRef.current.calculateSepsisRisk(
      fused.glucose,
      fused.lactate,
      initialReading.temperature,
      initialReading.pH,
      gldi
    );
    const alert = simulatorRef.current.determineAlertLevel(
      fused.glucose,
      fused.lactate,
      initialReading.temperature,
      initialReading.pH,
      gldi,
      sepsisRisk
    );

    const initialData: ProcessedData = {
      ...initialReading,
      glucoseDenoised: denoised.glucose,
      lactateDenoised: denoised.lactate,
      glucoseFused: fused.glucose,
      lactateFused: fused.lactate,
      gldi,
      sepsisRisk,
      alertLevel: alert.level,
      alertReason: alert.reason,
    };

    setData([initialData]);

    // Update every 5 seconds (simulating real sensor)
    intervalRef.current = setInterval(() => {
      if (!simulatorRef.current) return;

      setData((prev) => {
        const reading = simulatorRef.current!.generateReading();
        const denoised = simulatorRef.current!.denoise(reading);
        const fused = simulatorRef.current!.fuse(reading, denoised);

        // Calculate rates of change
        const recent = prev.slice(-5);
        const glucoseRate = recent.length > 0
          ? (fused.glucose - recent[0].glucoseFused) / (recent.length * 5 / 60) // mg/dL per hour
          : 0;
        const lactateRate = recent.length > 0
          ? (fused.lactate - recent[0].lactateFused) / (recent.length * 5 / 60) // mmol/L per hour
          : 0;

        const gldi = simulatorRef.current!.calculateGLDI(fused.glucose, fused.lactate, glucoseRate, lactateRate);
        const sepsisRisk = simulatorRef.current!.calculateSepsisRisk(
          fused.glucose,
          fused.lactate,
          reading.temperature,
          reading.pH,
          gldi
        );
        const alert = simulatorRef.current!.determineAlertLevel(
          fused.glucose,
          fused.lactate,
          reading.temperature,
          reading.pH,
          gldi,
          sepsisRisk
        );

        const newData: ProcessedData = {
          ...reading,
          glucoseDenoised: denoised.glucose,
          lactateDenoised: denoised.lactate,
          glucoseFused: fused.glucose,
          lactateFused: fused.lactate,
          gldi,
          sepsisRisk,
          alertLevel: alert.level,
          alertReason: alert.reason,
        };

        const updated = [...prev, newData];
        // Keep only last 60 minutes of data (12 readings per minute * 60 = 720)
        return updated.slice(-720);
      });
    }, 5000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Update forecast when data changes
  useEffect(() => {
    if (data.length > 0 && simulatorRef.current) {
      const forecastData = simulatorRef.current.generateForecast(data, 30);
      setForecast(forecastData);
    }
  }, [data]);

  const currentData = data[data.length - 1];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-icu-blue text-white shadow-lg">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">GlucoLink</h1>
              <p className="text-blue-200 text-sm mt-1">
                AI-Powered Continuous Glucose + Lactate Monitoring
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-blue-200">ICU Patient Monitoring</div>
              <div className="text-lg font-semibold">
                {currentData ? new Date(currentData.timestamp).toLocaleTimeString() : '--:--:--'}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Panel */}
          <div className="lg:col-span-2 space-y-6">
            <MainPanel data={data} forecast={forecast} currentData={currentData} />
          </div>

          {/* Right Column - Metrics and Alerts */}
          <div className="space-y-6">
            <DiagnosticMetrics currentData={currentData} />
            <AlertCards currentData={currentData} />
            <EventTimeline data={data} />
          </div>
        </div>
      </main>
    </div>
  );
}

