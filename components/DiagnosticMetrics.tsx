'use client';

import { ProcessedData } from '@/lib/sensorSimulator';

interface DiagnosticMetricsProps {
  currentData?: ProcessedData;
}

export default function DiagnosticMetrics({ currentData }: DiagnosticMetricsProps) {
  if (!currentData) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Diagnostic Metrics</h3>
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  // Calculate rate of change (per hour) - simplified for display
  // In a real implementation, this would be calculated from recent data points
  const glucoseRate = currentData.glucoseFused > 110 ? 5 : 0;
  const lactateRate = currentData.lactateFused > 1.8 ? 0.3 : 0;

  // Determine GLDI status
  const gldiStatus = currentData.gldi > 2.5 ? 'high' : currentData.gldi > 1.5 ? 'moderate' : 'normal';
  const gldiColor =
    gldiStatus === 'high' ? 'text-red-600' : gldiStatus === 'moderate' ? 'text-orange-600' : 'text-green-600';

  // Determine Sepsis Risk status
  const riskStatus =
    currentData.sepsisRisk >= 70 ? 'critical' : currentData.sepsisRisk >= 40 ? 'high' : currentData.sepsisRisk >= 20 ? 'moderate' : 'low';
  const riskColor =
    riskStatus === 'critical'
      ? 'text-red-600'
      : riskStatus === 'high'
      ? 'text-orange-600'
      : riskStatus === 'moderate'
      ? 'text-yellow-600'
      : 'text-green-600';

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Diagnostic Metrics</h3>

      <div className="space-y-4">
        {/* GLDI */}
        <div className="border-b pb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">GLDI</span>
            <span className={`text-lg font-bold ${gldiColor}`}>
              {currentData.gldi.toFixed(2)}
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Glucose-Lactate Dysregulation Index
          </p>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                gldiStatus === 'high'
                  ? 'bg-red-500'
                  : gldiStatus === 'moderate'
                  ? 'bg-orange-500'
                  : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(100, (currentData.gldi / 3) * 100)}%` }}
            />
          </div>
        </div>

        {/* Sepsis Risk Score */}
        <div className="border-b pb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Sepsis Risk Score</span>
            <span className={`text-lg font-bold ${riskColor}`}>
              {currentData.sepsisRisk.toFixed(0)}/100
            </span>
          </div>
          <p className="text-xs text-gray-500">AI-calculated risk assessment</p>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                riskStatus === 'critical'
                  ? 'bg-red-500'
                  : riskStatus === 'high'
                  ? 'bg-orange-500'
                  : riskStatus === 'moderate'
                  ? 'bg-yellow-500'
                  : 'bg-green-500'
              }`}
              style={{ width: `${currentData.sepsisRisk}%` }}
            />
          </div>
        </div>

        {/* Temperature */}
        <div className="border-b pb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Temperature</span>
            <span
              className={`text-lg font-bold ${
                currentData.temperature > 38.5
                  ? 'text-red-600'
                  : currentData.temperature > 37.5
                  ? 'text-orange-600'
                  : 'text-gray-700'
              }`}
            >
              {currentData.temperature.toFixed(1)}°C
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full"
                style={{
                  width: `${Math.min(100, ((currentData.temperature - 35) / 5) * 100)}%`,
                }}
              />
            </div>
            <span className="text-xs text-gray-500">Normal: 36.5-37.5°C</span>
          </div>
        </div>

        {/* pH */}
        <div className="pb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">pH</span>
            <span
              className={`text-lg font-bold ${
                currentData.pH < 7.25
                  ? 'text-red-600'
                  : currentData.pH < 7.35
                  ? 'text-orange-600'
                  : 'text-gray-700'
              }`}
            >
              {currentData.pH.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div
                className="bg-purple-500 h-2 rounded-full"
                style={{
                  width: `${Math.min(100, ((currentData.pH - 7.0) / 0.5) * 100)}%`,
                }}
              />
            </div>
            <span className="text-xs text-gray-500">Normal: 7.35-7.45</span>
          </div>
        </div>

        {/* Rate of Change Indicators */}
        <div className="pt-4 border-t">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">Rate of Change</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">Glucose</span>
              <span className="text-xs font-medium text-gray-700">
                {glucoseRate > 0 ? '+' : ''}
                {glucoseRate.toFixed(1)} mg/dL/hr
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">Lactate</span>
              <span className="text-xs font-medium text-gray-700">
                {lactateRate > 0 ? '+' : ''}
                {lactateRate.toFixed(2)} mmol/L/hr
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

