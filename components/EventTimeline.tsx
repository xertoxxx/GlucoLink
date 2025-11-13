'use client';

import { ProcessedData } from '@/lib/sensorSimulator';
import { format } from 'date-fns';

interface EventTimelineProps {
  data: ProcessedData[];
}

export default function EventTimeline({ data }: EventTimelineProps) {
  // Extract significant events
  const events: Array<{
    timestamp: number;
    type: string;
    description: string;
    icon: string;
  }> = [];

  // Track alert level changes
  let lastAlertLevel: 'green' | 'yellow' | 'orange' | 'red' = 'green';
  data.forEach((d, index) => {
    if (d.alertLevel !== lastAlertLevel) {
      events.push({
        timestamp: d.timestamp,
        type: d.alertLevel,
        description: `Alert level changed to ${d.alertLevel.toUpperCase()}`,
        icon: d.alertLevel === 'red' ? '🚨' : d.alertLevel === 'orange' ? '⚠️' : d.alertLevel === 'yellow' ? '⚠' : '✓',
      });
      lastAlertLevel = d.alertLevel;
    }

    // Denoising events (every 10th reading)
    if (index % 10 === 0 && index > 0) {
      events.push({
        timestamp: d.timestamp,
        type: 'processing',
        description: 'CNN denoising applied',
        icon: '🔧',
      });
    }

    // Kalman fusion events (every 5th reading)
    if (index % 5 === 0 && index > 0) {
      events.push({
        timestamp: d.timestamp,
        type: 'processing',
        description: 'Kalman fusion correction',
        icon: '📊',
      });
    }

    // Forecast updates (every 12th reading = 1 minute)
    if (index % 12 === 0 && index > 0) {
      events.push({
        timestamp: d.timestamp,
        type: 'forecast',
        description: 'Bi-LSTM forecast updated',
        icon: '🔮',
      });
    }
  });

  // Get recent events (last 10)
  const recentEvents = events.slice(-10).reverse();

  const getEventColor = (type: string) => {
    switch (type) {
      case 'red':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'orange':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'yellow':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'green':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'processing':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'forecast':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Event Timeline</h3>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {recentEvents.length === 0 ? (
          <p className="text-sm text-gray-500">No events yet</p>
        ) : (
          recentEvents.map((event, index) => (
            <div
              key={`${event.timestamp}-${index}`}
              className={`flex items-start p-3 rounded-lg border-l-4 ${getEventColor(event.type)}`}
            >
              <div className="text-xl mr-3">{event.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{event.description}</p>
                <p className="text-xs opacity-70 mt-1">
                  {format(new Date(event.timestamp), 'HH:mm:ss')}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

