'use client';

import { ProcessedData } from '@/lib/sensorSimulator';

interface AlertCardsProps {
  currentData?: ProcessedData;
}

export default function AlertCards({ currentData }: AlertCardsProps) {
  if (!currentData) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Alerts</h3>
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const alertConfig = {
    green: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-800',
      icon: '✓',
      title: 'Normal',
      message: 'All biomarkers within normal range',
    },
    yellow: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-300',
      text: 'text-yellow-800',
      icon: '⚠',
      title: 'Caution',
      message: currentData.alertReason || 'Glucose rising faster than normal',
    },
    orange: {
      bg: 'bg-orange-50',
      border: 'border-orange-400',
      text: 'text-orange-800',
      icon: '⚠',
      title: 'Warning',
      message: currentData.alertReason || 'Lactate rising + pH drop detected',
    },
    red: {
      bg: 'bg-red-50',
      border: 'border-red-500',
      text: 'text-red-800',
      icon: '🚨',
      title: 'Sepsis Signal Detected',
      message: currentData.alertReason || 'Early sepsis criteria met',
      pulse: true,
    },
  };

  const config = alertConfig[currentData.alertLevel];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">Alert Status</h3>

      {/* Main Alert Card */}
      <div
        className={`${config.bg} ${config.border} border-l-4 rounded-lg shadow-md p-5 ${
          config.pulse ? 'pulse-alert' : ''
        }`}
      >
        <div className="flex items-start">
          <div className={`text-3xl mr-3 ${config.text}`}>{config.icon}</div>
          <div className="flex-1">
            <h4 className={`font-bold text-lg mb-2 ${config.text}`}>{config.title}</h4>
            <p className={`text-sm ${config.text} opacity-90`}>{config.message}</p>
            {currentData.alertLevel === 'red' && (
              <div className="mt-4 pt-4 border-t border-red-200">
                <p className={`text-xs font-semibold ${config.text} mb-2`}>Recommended Action:</p>
                <p className={`text-xs ${config.text} opacity-90`}>
                  Confirm with POC lactate, initiate early sepsis bundle.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Alert History */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Alert History</h4>
        <div className="space-y-2">
          {currentData.alertLevel === 'red' && (
            <div className="flex items-center text-xs">
              <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
              <span className="text-gray-600">Red Alert - Sepsis Signal</span>
            </div>
          )}
          {['red', 'orange'].includes(currentData.alertLevel) && (
            <div className="flex items-center text-xs">
              <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
              <span className="text-gray-600">Orange Alert - Lactate Rising</span>
            </div>
          )}
          {['red', 'orange', 'yellow'].includes(currentData.alertLevel) && (
            <div className="flex items-center text-xs">
              <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
              <span className="text-gray-600">Yellow Alert - Glucose Rising</span>
            </div>
          )}
          <div className="flex items-center text-xs">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            <span className="text-gray-600">Baseline - Normal Range</span>
          </div>
        </div>
      </div>
    </div>
  );
}

