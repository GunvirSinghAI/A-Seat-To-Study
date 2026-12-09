import React, { useMemo, useState } from 'react';
import {
  Activity,
  Bell,
  CheckCircle2,
  Cpu,
  ExternalLink,
  History,
  Layers,
  Table2,
  WifiOff,
} from 'lucide-react';
import {
  AnnouncementCategory,
  AnnouncementSeverity,
  Floor,
  LibraryPersistedState,
  StudyArea,
} from '../../types/library';
import {
  computeAvailabilityStats,
  getAreaStats,
  getFloorStats,
} from '../../utils/libraryMetrics';
import { AvailabilityBar } from '../shared/StatusPrimitives';
import { AnnouncementManagerPanel } from './AnnouncementManagerPanel';
import { EventLogPanel } from './EventLogPanel';
import { SensorMonitoringTable } from './SensorMonitoringTable';
import { SensorSimulatorPanel } from './SensorSimulatorPanel';

interface AdminDashboardProps {
  floors: Floor[];
  areas: StudyArea[];
  state: LibraryPersistedState;
  actions: {
    simulateSit: (seatId: string) => void;
    simulateLeave: (seatId: string) => void;
    disconnectSensor: (seatId: string) => void;
    reconnectSensor: (seatId: string) => void;
    markOutOfService: (seatId: string) => void;
    restoreToService: (seatId: string) => void;
    triggerRandomChanges: (count?: number) => void;
    simulateTrafficWave: (arrivals: number, departures: number, label?: string) => void;
    fillArea: (areaId: string) => void;
    clearArea: (areaId: string) => void;
    reconnectAllSensors: () => void;
    resetSimulation: () => void;
    addAnnouncement: (input: {
      title: string;
      category: AnnouncementCategory;
      severity: AnnouncementSeverity;
      affectedFloorId?: string;
      affectedAreaId?: string;
      message: string;
    }) => void;
    toggleAnnouncementActive: (id: string) => void;
    deleteAnnouncement: (id: string) => void;
  };
}

type AdminTab = 'simulator' | 'monitoring' | 'floors' | 'events' | 'announcements';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  floors,
  areas,
  state,
  actions,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('simulator');
  const [feedback, setFeedback] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const overall = useMemo(() => computeAvailabilityStats(state.seats), [state.seats]);
  const connectedCount = useMemo(
    () => state.seats.filter((s) => s.connected).length,
    [state.seats]
  );

  const studentTabUrl = `${window.location.pathname}?mode=student`;

  return (
    <div className="space-y-6">
      {/* Admin Prototype Header */}
      <div className="rounded-3xl bg-slate-900 text-white p-6 shadow-md border border-slate-800 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-200 text-[11px] font-semibold mb-2">
              <Cpu className="w-3.5 h-3.5" />
              Administrative Sensor Simulation Console (Prototype Demo Environment)
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              ESP32 Under-Seat Sensor Telemetry & Control
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Simulate physical seat occupancy, sensor disconnects, and maintenance states. Every
              change syncs instantly to open Student View tabs without page refresh.
            </p>
          </div>

          <a
            href={studentTabUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition-colors shrink-0 w-fit"
          >
            <ExternalLink className="w-4 h-4" />
            Open Student App in New Tab
          </a>
        </div>

        {/* Admin KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <div className="bg-white/5 border border-white/10 rounded-xl p-3">
            <div className="text-[11px] text-slate-300">Total Sensors</div>
            <div className="text-xl font-extrabold text-white mt-0.5">{overall.total}</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-3">
            <div className="text-[11px] text-slate-300">ESP32 Online</div>
            <div className="text-xl font-extrabold text-teal-300 mt-0.5">{connectedCount}</div>
          </div>
          <div className="bg-emerald-500/15 border border-emerald-400/25 rounded-xl p-3">
            <div className="text-[11px] text-emerald-200">Available</div>
            <div className="text-xl font-extrabold text-emerald-300 mt-0.5">
              {overall.available}
            </div>
          </div>
          <div className="bg-rose-500/15 border border-rose-400/25 rounded-xl p-3">
            <div className="text-[11px] text-rose-200">Occupied</div>
            <div className="text-xl font-extrabold text-rose-300 mt-0.5">
              {overall.occupied}
            </div>
          </div>
          <div className="bg-amber-500/15 border border-amber-400/25 rounded-xl p-3">
            <div className="text-[11px] text-amber-200 flex items-center gap-1">
              <WifiOff className="w-3 h-3" /> Unknown
            </div>
            <div className="text-xl font-extrabold text-amber-300 mt-0.5">
              {overall.unknown}
            </div>
          </div>
          <div className="bg-slate-500/20 border border-slate-400/25 rounded-xl p-3">
            <div className="text-[11px] text-slate-300">Out of Service</div>
            <div className="text-xl font-extrabold text-slate-200 mt-0.5">
              {overall.outOfService}
            </div>
          </div>
        </div>
      </div>

      {/* Action Feedback Toast */}
      {feedback && (
        <div className="rounded-xl bg-teal-50 border border-teal-300 px-4 py-2.5 text-xs font-semibold text-teal-900 flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
          {feedback}
        </div>
      )}

      {/* Admin Sub-Navigation */}
      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
        {[
          {
            id: 'simulator',
            label: 'Sensor Simulator',
            icon: <Activity className="w-4 h-4" />,
          },
          {
            id: 'monitoring',
            label: 'Sensor Table',
            icon: <Table2 className="w-4 h-4" />,
          },
          {
            id: 'floors',
            label: 'Floor & Area Roll-Ups',
            icon: <Layers className="w-4 h-4" />,
          },
          {
            id: 'events',
            label: `Event Log (${state.events.length})`,
            icon: <History className="w-4 h-4" />,
          },
          {
            id: 'announcements',
            label: 'Announcements',
            icon: <Bell className="w-4 h-4" />,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as AdminTab)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'simulator' && (
        <SensorSimulatorPanel
          floors={floors}
          areas={areas}
          seats={state.seats}
          onSimulateSit={actions.simulateSit}
          onSimulateLeave={actions.simulateLeave}
          onDisconnectSensor={actions.disconnectSensor}
          onReconnectSensor={actions.reconnectSensor}
          onMarkOutOfService={actions.markOutOfService}
          onRestoreToService={actions.restoreToService}
          onFillArea={actions.fillArea}
          onClearArea={actions.clearArea}
          onTriggerRandom={() => actions.triggerRandomChanges(8)}
          onSimulateWave={actions.simulateTrafficWave}
          onReconnectAll={actions.reconnectAllSensors}
          onResetSimulation={actions.resetSimulation}
          onFeedback={showFeedback}
        />
      )}

      {activeTab === 'monitoring' && (
        <SensorMonitoringTable
          floors={floors}
          areas={areas}
          seats={state.seats}
          onSimulateSit={actions.simulateSit}
          onSimulateLeave={actions.simulateLeave}
          onDisconnectSensor={actions.disconnectSensor}
          onReconnectSensor={actions.reconnectSensor}
          onMarkOutOfService={actions.markOutOfService}
          onRestoreToService={actions.restoreToService}
        />
      )}

      {activeTab === 'floors' && (
        <div className="space-y-5">
          {floors.map((floor) => {
            const fStats = getFloorStats(floor.id, state.seats);
            const fAreas = areas.filter((a) => a.floorId === floor.id);
            return (
              <div
                key={floor.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{floor.name}</h3>
                    <p className="text-xs text-slate-500">{floor.subtitle}</p>
                  </div>
                  <div className="w-full sm:w-72">
                    <AvailabilityBar stats={fStats} showCounts />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {fAreas.map((area) => {
                    const aStats = getAreaStats(area.id, state.seats);
                    return (
                      <div
                        key={area.id}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                      >
                        <div className="text-xs font-bold text-slate-900">{area.name}</div>
                        <AvailabilityBar stats={aStats} showCounts />
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              actions.fillArea(area.id);
                              showFeedback(`Filled remaining open seats in ${area.name}.`);
                            }}
                            className="px-2 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 text-[11px] font-semibold cursor-pointer"
                          >
                            Fill Area
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              actions.clearArea(area.id);
                              showFeedback(`Cleared occupancy in ${area.name}.`);
                            }}
                            className="px-2 py-1 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[11px] font-semibold cursor-pointer"
                          >
                            Clear Area
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'events' && <EventLogPanel events={state.events} />}

      {activeTab === 'announcements' && (
        <AnnouncementManagerPanel
          announcements={state.announcements}
          floors={floors}
          areas={areas}
          onAddAnnouncement={actions.addAnnouncement}
          onToggleActive={actions.toggleAnnouncementActive}
          onDelete={actions.deleteAnnouncement}
          onFeedback={showFeedback}
        />
      )}
    </div>
  );
};
