import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  PlugZap,
  Power,
  RefreshCw,
  Shuffle,
  UserCheck,
  UserMinus,
  Wifi,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { Floor, SeatRecord, StudyArea } from '../../types/library';
import {
  CONDITION_META,
  computeAvailabilityStats,
  formatClockTime,
  formatRelativeTime,
  getSeatCondition,
} from '../../utils/libraryMetrics';
import { AvailabilityBar, ConditionBadge } from '../shared/StatusPrimitives';

interface SensorSimulatorPanelProps {
  floors: Floor[];
  areas: StudyArea[];
  seats: SeatRecord[];
  onSimulateSit: (seatId: string) => void;
  onSimulateLeave: (seatId: string) => void;
  onDisconnectSensor: (seatId: string) => void;
  onReconnectSensor: (seatId: string) => void;
  onMarkOutOfService: (seatId: string) => void;
  onRestoreToService: (seatId: string) => void;
  onFillArea: (areaId: string) => void;
  onClearArea: (areaId: string) => void;
  onTriggerRandom: () => void;
  onSimulateWave: (arrivals: number, departures: number, label: string) => void;
  onReconnectAll: () => void;
  onResetSimulation: () => void;
  onFeedback: (msg: string) => void;
}

export const SensorSimulatorPanel: React.FC<SensorSimulatorPanelProps> = ({
  floors,
  areas,
  seats,
  onSimulateSit,
  onSimulateLeave,
  onDisconnectSensor,
  onReconnectSensor,
  onMarkOutOfService,
  onRestoreToService,
  onFillArea,
  onClearArea,
  onTriggerRandom,
  onSimulateWave,
  onReconnectAll,
  onResetSimulation,
  onFeedback,
}) => {
  // Default to Floor 2 -> Silent Carrel Wing (North) -> 2N-18 so demo Steps 6-9 are immediately accessible
  const [selectedFloorId, setSelectedFloorId] = useState<string>('floor-2');
  const [selectedAreaId, setSelectedAreaId] = useState<string>('f2-silent-carrels');
  const [selectedSeatId, setSelectedSeatId] = useState<string>('f2-silent-carrels__2N-18');

  const floorAreas = useMemo(
    () => areas.filter((a) => a.floorId === selectedFloorId),
    [areas, selectedFloorId]
  );

  const activeArea =
    floorAreas.find((a) => a.id === selectedAreaId) ?? floorAreas[0] ?? areas[0];

  const areaSeats = useMemo(
    () => seats.filter((s) => s.areaId === activeArea.id),
    [seats, activeArea.id]
  );

  const selectedSeat =
    areaSeats.find((s) => s.id === selectedSeatId) ?? areaSeats[0] ?? seats[0];

  const areaStats = useMemo(() => computeAvailabilityStats(areaSeats), [areaSeats]);

  const handleFloorChange = (floorId: string) => {
    setSelectedFloorId(floorId);
    const firstArea = areas.find((a) => a.floorId === floorId);
    if (firstArea) {
      setSelectedAreaId(firstArea.id);
      const firstSeat = seats.find((s) => s.areaId === firstArea.id);
      if (firstSeat) setSelectedSeatId(firstSeat.id);
    }
  };

  const handleAreaChange = (areaId: string) => {
    setSelectedAreaId(areaId);
    const firstSeat = seats.find((s) => s.areaId === areaId);
    if (firstSeat) setSelectedSeatId(firstSeat.id);
  };

  const selectedCondition = getSeatCondition(selectedSeat);

  return (
    <div className="space-y-6">
      {/* Global Simulation Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-600" />
              Library-Wide Simulation Controls
            </h2>
            <p className="text-xs text-slate-500">
              Trigger realistic multi-seat occupancy waves or reset the prototype library to its
              baseline state.
            </p>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 w-fit">
            Changes sync immediately to open Student tabs
          </span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              onTriggerRandom();
              onFeedback('Triggered random occupancy changes across 8 connected seats.');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5 text-teal-300" />
            Trigger Random Changes (8)
          </button>

          <button
            type="button"
            onClick={() => {
              onSimulateWave(10, 2, 'Peak Arrival Wave');
              onFeedback('Simulated 10 arrivals and 2 departures across the library.');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-semibold cursor-pointer transition-colors"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Simulate Arrivals (+10 / -2)
          </button>

          <button
            type="button"
            onClick={() => {
              onSimulateWave(2, 10, 'Class Break Departure Wave');
              onFeedback('Simulated 10 departures and 2 arrivals across the library.');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold cursor-pointer transition-colors"
          >
            <UserMinus className="w-3.5 h-3.5" />
            Simulate Departures (+2 / -10)
          </button>

          <button
            type="button"
            onClick={() => {
              onReconnectAll();
              onFeedback('Reconnected all offline ESP32 sensor nodes.');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Wifi className="w-3.5 h-3.5" />
            Reconnect All Sensors
          </button>

          <button
            type="button"
            onClick={() => {
              onResetSimulation();
              onFeedback('Simulation reset to baseline LPU Central Library state.');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold cursor-pointer transition-colors ml-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Simulation
          </button>
        </div>
      </div>

      {/* Floor -> Area -> Seat Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Area Selector & Interactive Seat Matrix */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                1. Select Floor
              </label>
              <select
                value={selectedFloorId}
                onChange={(e) => handleFloorChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {floors.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                2. Select Study Area
              </label>
              <select
                value={activeArea.id}
                onChange={(e) => handleAreaChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {floorAreas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Area Quick Summary & Bulk Buttons */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-800">
                {activeArea.name} — {areaStats.available} / {areaStats.total} Available
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onFillArea(activeArea.id);
                    onFeedback(`Occupied all remaining available seats in ${activeArea.name}.`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 text-[11px] font-semibold cursor-pointer transition-colors"
                >
                  Fill Area
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearArea(activeArea.id);
                    onFeedback(`Cleared occupancy in ${activeArea.name}.`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[11px] font-semibold cursor-pointer transition-colors"
                >
                  Clear Area
                </button>
              </div>
            </div>
            <AvailabilityBar stats={areaStats} showCounts />
          </div>

          {/* Seat Picker Grid */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-semibold text-slate-700">
                3. Select Individual Seat to Simulate ({areaSeats.length} sensors)
              </label>
              <span className="text-[11px] text-slate-500">Click any seat tile</span>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {areaSeats.map((seat) => {
                const cond = getSeatCondition(seat);
                const meta = CONDITION_META[cond];
                const isSelected = seat.id === selectedSeat.id;

                return (
                  <button
                    key={seat.id}
                    type="button"
                    onClick={() => setSelectedSeatId(seat.id)}
                    className={`p-2 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      meta.bgClass
                    } ${meta.borderClass} ${
                      isSelected ? 'ring-2 ring-slate-900 ring-offset-1 shadow-sm' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-mono-code text-xs font-bold ${meta.textClass}`}>
                        {seat.label}
                      </span>
                      <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                    </div>
                    <div className="text-[10px] font-mono-code text-slate-500 mt-0.5 truncate">
                      {seat.sensorId}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Individual Sensor Simulation Controls */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                Individual Sensor Simulator
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 font-mono-code mt-0.5">
                Seat {selectedSeat.label}
              </h3>
              <p className="text-xs text-slate-500">
                {activeArea.name} • Sensor{' '}
                <span className="font-mono-code font-semibold text-slate-800">
                  {selectedSeat.sensorId}
                </span>
              </p>
            </div>
            <ConditionBadge condition={selectedCondition} />
          </div>

          {/* Sensor State Breakdown */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5" /> Pressure Pad
              </div>
              <div className="font-bold text-slate-900 mt-1">
                {selectedSeat.occupied ? 'Occupant Sitting' : 'No Pressure (Empty)'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 flex items-center gap-1">
                <Wifi className="w-3.5 h-3.5" /> ESP32 Link
              </div>
              <div
                className={`font-bold mt-1 ${
                  selectedSeat.connected ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {selectedSeat.connected ? 'Connected' : 'Disconnected'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 flex items-center gap-1">
                <Wrench className="w-3.5 h-3.5" /> Service State
              </div>
              <div
                className={`font-bold mt-1 ${
                  selectedSeat.outOfService ? 'text-slate-700' : 'text-emerald-700'
                }`}
              >
                {selectedSeat.outOfService ? 'Out of Service' : 'In Service'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 flex items-center gap-1">
                <PlugZap className="w-3.5 h-3.5" /> Last Telemetry
              </div>
              <div className="font-bold text-slate-900 mt-1">
                {formatRelativeTime(selectedSeat.lastUpdated)} (
                {formatClockTime(selectedSeat.lastUpdated)})
              </div>
            </div>
          </div>

          {!selectedSeat.connected && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Sensor is disconnected, so Student View displays <strong>Unknown</strong> and
                excludes this seat from availability. Reconnecting will reveal its underlying
                simulated state ({selectedSeat.occupied ? 'Occupied' : 'Available'}).
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3 pt-1">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Physical Occupancy Simulation
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={selectedSeat.occupied}
                  onClick={() => {
                    onSimulateSit(selectedSeat.id);
                    onFeedback(
                      `Simulated student sitting on ${selectedSeat.label} (${selectedSeat.sensorId}).`
                    );
                  }}
                  className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <UserCheck className="w-4 h-4" />
                  Student Sits Down
                </button>
                <button
                  type="button"
                  disabled={!selectedSeat.occupied}
                  onClick={() => {
                    onSimulateLeave(selectedSeat.id);
                    onFeedback(
                      `Simulated student leaving ${selectedSeat.label} (${selectedSeat.sensorId}).`
                    );
                  }}
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <UserMinus className="w-4 h-4" />
                  Student Leaves
                </button>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                ESP32 Sensor Connection Simulation
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!selectedSeat.connected}
                  onClick={() => {
                    onDisconnectSensor(selectedSeat.id);
                    onFeedback(
                      `Disconnected sensor ${selectedSeat.sensorId} (${selectedSeat.label} → Unknown).`
                    );
                  }}
                  className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <WifiOff className="w-4 h-4" />
                  Disconnect Sensor
                </button>
                <button
                  type="button"
                  disabled={selectedSeat.connected}
                  onClick={() => {
                    onReconnectSensor(selectedSeat.id);
                    onFeedback(
                      `Reconnected sensor ${selectedSeat.sensorId} (${selectedSeat.label}).`
                    );
                  }}
                  className="py-2.5 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Wifi className="w-4 h-4" />
                  Reconnect Sensor
                </button>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Administrative Seat Maintenance
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={selectedSeat.outOfService}
                  onClick={() => {
                    onMarkOutOfService(selectedSeat.id);
                    onFeedback(`Marked ${selectedSeat.label} Out of Service.`);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-slate-700 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Wrench className="w-4 h-4" />
                  Mark Out of Service
                </button>
                <button
                  type="button"
                  disabled={!selectedSeat.outOfService}
                  onClick={() => {
                    onRestoreToService(selectedSeat.id);
                    onFeedback(`Restored ${selectedSeat.label} to active service.`);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Power className="w-4 h-4" />
                  Restore to Service
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            Every simulated change updates area, floor, and library roll-ups in real time.
          </div>
        </div>
      </div>
    </div>
  );
};
