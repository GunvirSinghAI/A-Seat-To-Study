import React, { useState } from 'react';
import {
  Activity,
  Bell,
  History,
  Power,
  UserCheck,
  UserMinus,
  Wifi,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { SensorEvent, SensorEventType } from '../../types/library';
import { formatClockTime, formatRelativeTime } from '../../utils/libraryMetrics';

interface EventLogPanelProps {
  events: SensorEvent[];
}

const EVENT_STYLE: Record<
  SensorEventType,
  { badge: string; label: string; icon: React.ReactNode }
> = {
  occupied: {
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    label: 'Occupied',
    icon: <UserCheck className="w-3.5 h-3.5" />,
  },
  available: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    label: 'Available',
    icon: <UserMinus className="w-3.5 h-3.5" />,
  },
  disconnected: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    label: 'Disconnected',
    icon: <WifiOff className="w-3.5 h-3.5" />,
  },
  reconnected: {
    badge: 'bg-teal-100 text-teal-800 border-teal-200',
    label: 'Reconnected',
    icon: <Wifi className="w-3.5 h-3.5" />,
  },
  out_of_service: {
    badge: 'bg-slate-200 text-slate-800 border-slate-300',
    label: 'Out of Service',
    icon: <Wrench className="w-3.5 h-3.5" />,
  },
  restored: {
    badge: 'bg-sky-100 text-sky-800 border-sky-200',
    label: 'Restored',
    icon: <Power className="w-3.5 h-3.5" />,
  },
  simulation: {
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    label: 'Simulation',
    icon: <Activity className="w-3.5 h-3.5" />,
  },
  announcement: {
    badge: 'bg-violet-100 text-violet-800 border-violet-200',
    label: 'Announcement',
    icon: <Bell className="w-3.5 h-3.5" />,
  },
};

export const EventLogPanel: React.FC<EventLogPanelProps> = ({ events }) => {
  const [filterType, setFilterType] = useState<'all' | SensorEventType>('all');

  const filtered = events.filter(
    (e) => filterType === 'all' || e.type === filterType
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <History className="w-4 h-4 text-teal-600" />
            Live Sensor & System Event Log
          </h2>
          <p className="text-xs text-slate-500">
            Chronological log of simulated physical occupancy transitions, sensor drops, and
            maintenance actions.
          </p>
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as 'all' | SensorEventType)}
          className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700"
        >
          <option value="all">All Event Types ({events.length})</option>
          <option value="occupied">Seat Occupied</option>
          <option value="available">Seat Available</option>
          <option value="disconnected">Sensor Disconnected</option>
          <option value="reconnected">Sensor Reconnected</option>
          <option value="out_of_service">Out of Service</option>
          <option value="restored">Restored to Service</option>
          <option value="simulation">Batch Simulations</option>
        </select>
      </div>

      <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">No events recorded yet.</div>
        ) : (
          filtered.map((evt) => {
            const meta = EVENT_STYLE[evt.type];
            return (
              <div
                key={evt.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${meta.badge}`}
                  >
                    {meta.icon}
                    {meta.label}
                  </span>
                  <div>
                    <p className="text-xs font-medium text-slate-900">{evt.message}</p>
                    {(evt.areaName || evt.sensorId) && (
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {evt.areaName && <span>{evt.areaName}</span>}
                        {evt.sensorId && (
                          <span className="font-mono-code ml-2">({evt.sensorId})</span>
                        )}
                      </p>
                    )}
                  </div>
                </div>
                <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                  {formatRelativeTime(evt.timestamp)} • {formatClockTime(evt.timestamp)}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
