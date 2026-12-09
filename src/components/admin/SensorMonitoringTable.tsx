import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Power,
  Search,
  UserCheck,
  UserMinus,
  Wifi,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { Floor, SeatCondition, SeatRecord, StudyArea } from '../../types/library';
import {
  formatClockTime,
  formatRelativeTime,
  getSeatCondition,
} from '../../utils/libraryMetrics';
import { ConditionBadge } from '../shared/StatusPrimitives';

interface SensorMonitoringTableProps {
  floors: Floor[];
  areas: StudyArea[];
  seats: SeatRecord[];
  onSimulateSit: (seatId: string) => void;
  onSimulateLeave: (seatId: string) => void;
  onDisconnectSensor: (seatId: string) => void;
  onReconnectSensor: (seatId: string) => void;
  onMarkOutOfService: (seatId: string) => void;
  onRestoreToService: (seatId: string) => void;
}

export const SensorMonitoringTable: React.FC<SensorMonitoringTableProps> = ({
  floors,
  areas,
  seats,
  onSimulateSit,
  onSimulateLeave,
  onDisconnectSensor,
  onReconnectSensor,
  onMarkOutOfService,
  onRestoreToService,
}) => {
  const [search, setSearch] = useState('');
  const [floorFilter, setFloorFilter] = useState('all');
  const [conditionFilter, setConditionFilter] = useState<'all' | SeatCondition>('all');
  const [warningsOnly, setWarningsOnly] = useState(false);

  const floorMap = useMemo(() => new Map(floors.map((f) => [f.id, f])), [floors]);
  const areaMap = useMemo(() => new Map(areas.map((a) => [a.id, a])), [areas]);

  const filteredSeats = useMemo(() => {
    const q = search.trim().toLowerCase();
    return seats.filter((s) => {
      const cond = getSeatCondition(s);
      if (floorFilter !== 'all' && s.floorId !== floorFilter) return false;
      if (conditionFilter !== 'all' && cond !== conditionFilter) return false;
      if (warningsOnly && !s.warningMessage && s.connected && !s.outOfService) return false;
      if (!q) return true;
      const areaName = areaMap.get(s.areaId)?.name ?? '';
      return `${s.sensorId} ${s.label} ${areaName}`.toLowerCase().includes(q);
    });
  }, [seats, floorFilter, conditionFilter, warningsOnly, search, areaMap]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="p-5 border-b border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Individual Sensor Monitoring ({filteredSeats.length} of {seats.length} sensors)
            </h2>
            <p className="text-xs text-slate-500">
              Live simulated telemetry table across all floors and study areas.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={warningsOnly}
              onChange={(e) => setWarningsOnly(e.target.checked)}
              className="rounded accent-amber-600"
            />
            Warnings / Offline Only
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Sensor ID, Seat ID, Area..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <select
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800"
          >
            <option value="all">All Floors (1–4)</option>
            {floors.map((f) => (
              <option key={f.id} value={f.id}>
                {f.shortName}
              </option>
            ))}
          </select>

          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value as 'all' | SeatCondition)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800"
          >
            <option value="all">All Statuses</option>
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
            <option value="unknown">Unknown (Disconnected)</option>
            <option value="out_of_service">Out of Service</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] sticky top-0 z-10 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-semibold">Sensor ID</th>
              <th className="py-3 px-3 font-semibold">Seat</th>
              <th className="py-3 px-3 font-semibold">Floor & Area</th>
              <th className="py-3 px-3 font-semibold">Physical</th>
              <th className="py-3 px-3 font-semibold">Connection</th>
              <th className="py-3 px-3 font-semibold">Student Status</th>
              <th className="py-3 px-3 font-semibold">Last Update</th>
              <th className="py-3 px-3 font-semibold">Warnings</th>
              <th className="py-3 px-4 font-semibold text-right">Quick Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredSeats.map((seat) => {
              const cond = getSeatCondition(seat);
              const floor = floorMap.get(seat.floorId);
              const area = areaMap.get(seat.areaId);

              return (
                <tr key={seat.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 px-4 font-mono-code font-semibold text-slate-800">
                    {seat.sensorId}
                  </td>
                  <td className="py-2.5 px-3 font-mono-code font-bold text-slate-900">
                    {seat.label}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-800">{area?.name}</div>
                    <div className="text-[11px] text-slate-500">{floor?.shortName}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`font-medium ${
                        seat.occupied ? 'text-rose-700' : 'text-slate-600'
                      }`}
                    >
                      {seat.occupied ? 'Occupied' : 'Empty'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        seat.connected ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {seat.connected ? (
                        <>
                          <Wifi className="w-3.5 h-3.5" /> Online
                        </>
                      ) : (
                        <>
                          <WifiOff className="w-3.5 h-3.5" /> Offline
                        </>
                      )}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <ConditionBadge condition={cond} />
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                    <div>{formatRelativeTime(seat.lastUpdated)}</div>
                    <div className="text-[10px]">{formatClockTime(seat.lastUpdated)}</div>
                  </td>
                  <td className="py-2.5 px-3 max-w-[200px]">
                    {seat.warningMessage ? (
                      <span className="inline-flex items-start gap-1 text-[11px] text-amber-800">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        {seat.warningMessage}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          seat.occupied ? onSimulateLeave(seat.id) : onSimulateSit(seat.id)
                        }
                        title={
                          seat.occupied
                            ? 'Simulate student leaving'
                            : 'Simulate student sitting down'
                        }
                        className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
                          seat.occupied
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                        }`}
                      >
                        {seat.occupied ? (
                          <UserMinus className="w-3.5 h-3.5" />
                        ) : (
                          <UserCheck className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          seat.connected
                            ? onDisconnectSensor(seat.id)
                            : onReconnectSensor(seat.id)
                        }
                        title={seat.connected ? 'Disconnect sensor' : 'Reconnect sensor'}
                        className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
                          seat.connected
                            ? 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                            : 'bg-teal-50 border-teal-200 text-teal-700 hover:bg-teal-100'
                        }`}
                      >
                        {seat.connected ? (
                          <WifiOff className="w-3.5 h-3.5" />
                        ) : (
                          <Wifi className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          seat.outOfService
                            ? onRestoreToService(seat.id)
                            : onMarkOutOfService(seat.id)
                        }
                        title={seat.outOfService ? 'Restore to service' : 'Mark out of service'}
                        className="p-1.5 rounded-lg border bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors"
                      >
                        {seat.outOfService ? (
                          <Power className="w-3.5 h-3.5 text-sky-600" />
                        ) : (
                          <Wrench className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
