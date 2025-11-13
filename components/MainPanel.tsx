'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { ProcessedData } from '@/lib/sensorSimulator';
import { format } from 'date-fns';

interface MainPanelProps {
  data: ProcessedData[];
  forecast: any[];
  currentData?: ProcessedData;
}

export default function MainPanel({ data, forecast, currentData }: MainPanelProps) {
  // Prepare chart data (last 60 minutes)
  const chartData = data.slice(-60).map((d) => ({
    time: format(new Date(d.timestamp), 'HH:mm:ss'),
    timestamp: d.timestamp,
    glucose: d.glucoseFused,
    lactate: d.lactateFused,
    glucoseRaw: d.glucose,
    lactateRaw: d.lactate,
  }));

  // Combine historical and forecast data
  const combinedData = [
    ...chartData.map((d) => ({
      ...d,
      type: 'historical',
      glucoseForecast: null,
      lactateForecast: null,
      glucoseCI: null,
      lactateCI: null,
    })),
    ...forecast.map((f) => ({
      time: format(new Date(f.time), 'HH:mm:ss'),
      timestamp: f.time,
      glucose: null,
      lactate: null,
      glucoseRaw: null,
      lactateRaw: null,
      type: 'forecast',
      glucoseForecast: f.glucose,
      lactateForecast: f.lactate,
      glucoseCI: f.glucoseCI,
      lactateCI: f.lactateCI,
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Real-time Values */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-glucose-green">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 uppercase tracking-wide">Glucose</p>
              <p className="text-4xl font-bold text-glucose-green mt-2">
                {currentData?.glucoseFused.toFixed(1) || '--'}
              </p>
              <p className="text-sm text-gray-500 mt-1">mg/dL</p>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">Fused</div>
              <div className="text-lg font-semibold text-gray-700">
                {currentData?.glucoseFused.toFixed(1) || '--'}
              </div>
              <div className="text-xs text-gray-400 mt-1">Raw: {currentData?.glucose.toFixed(1) || '--'}</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-lactate-purple">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 uppercase tracking-wide">Lactate</p>
              <p className="text-4xl font-bold text-lactate-purple mt-2">
                {currentData?.lactateFused.toFixed(2) || '--'}
              </p>
              <p className="text-sm text-gray-500 mt-1">mmol/L</p>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">Fused</div>
              <div className="text-lg font-semibold text-gray-700">
                {currentData?.lactateFused.toFixed(2) || '--'}
              </div>
              <div className="text-xs text-gray-400 mt-1">Raw: {currentData?.lactate.toFixed(2) || '--'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Glucose Chart */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Glucose Trend (Last 60 min)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis
              dataKey="time"
              stroke="#666"
              fontSize={12}
              tick={{ fill: '#666' }}
              interval={Math.floor(chartData.length / 6)}
            />
            <YAxis
              stroke="#666"
              fontSize={12}
              tick={{ fill: '#666' }}
              label={{ value: 'mg/dL', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #ccc',
                borderRadius: '4px',
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="glucose"
              stroke="#4CAF50"
              strokeWidth={2}
              dot={false}
              name="Fused Glucose"
            />
            <Line
              type="monotone"
              dataKey="glucoseRaw"
              stroke="#81C784"
              strokeWidth={1}
              strokeDasharray="5 5"
              dot={false}
              name="Raw Glucose"
              opacity={0.6}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Lactate Chart */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Lactate Trend (Last 60 min)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis
              dataKey="time"
              stroke="#666"
              fontSize={12}
              tick={{ fill: '#666' }}
              interval={Math.floor(chartData.length / 6)}
            />
            <YAxis
              stroke="#666"
              fontSize={12}
              tick={{ fill: '#666' }}
              label={{ value: 'mmol/L', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #ccc',
                borderRadius: '4px',
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="lactate"
              stroke="#9C27B0"
              strokeWidth={2}
              dot={false}
              name="Fused Lactate"
            />
            <Line
              type="monotone"
              dataKey="lactateRaw"
              stroke="#BA68C8"
              strokeWidth={1}
              strokeDasharray="5 5"
              dot={false}
              name="Raw Lactate"
              opacity={0.6}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Forecast Chart */}
      {forecast.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Bi-LSTM Forecast (Next 30 min)
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={combinedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis
                dataKey="time"
                stroke="#666"
                fontSize={12}
                tick={{ fill: '#666' }}
              />
              <YAxis
                stroke="#666"
                fontSize={12}
                tick={{ fill: '#666' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="glucose"
                stroke="#4CAF50"
                fill="#4CAF50"
                fillOpacity={0.3}
                name="Glucose (Historical)"
              />
              <Area
                type="monotone"
                dataKey="glucoseForecast"
                stroke="#4CAF50"
                strokeWidth={2}
                strokeDasharray="5 5"
                fill="none"
                name="Glucose (Forecast)"
              />
              <Area
                type="monotone"
                dataKey="lactate"
                stroke="#9C27B0"
                fill="#9C27B0"
                fillOpacity={0.3}
                name="Lactate (Historical)"
              />
              <Area
                type="monotone"
                dataKey="lactateForecast"
                stroke="#9C27B0"
                strokeWidth={2}
                strokeDasharray="5 5"
                fill="none"
                name="Lactate (Forecast)"
              />
            </AreaChart>
          </ResponsiveContainer>
          <p className="text-xs text-gray-500 mt-2">
            Confidence intervals shown as shaded areas. Forecast updated every 5 seconds.
          </p>
        </div>
      )}
    </div>
  );
}

