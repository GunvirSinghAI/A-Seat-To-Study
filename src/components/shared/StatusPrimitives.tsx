import React from 'react';
import {
  Accessibility,
  AlertTriangle,
  Cpu,
  LampDesk,
  Monitor,
  PlugZap,
  Presentation,
  Radio,
  ShieldCheck,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import { AvailabilityStats, Facilities, SeatCondition } from '../../types/library';
import { CONDITION_META } from '../../utils/libraryMetrics';

export const AvailabilityBar: React.FC<{
  stats: AvailabilityStats;
  heightClass?: string;
  showCounts?: boolean;
}> = ({ stats, heightClass = 'h-2.5', showCounts = false }) => {
  const safeTotal = Math.max(1, stats.total);
  const availPct = (stats.available / safeTotal) * 100;
  const occPct = (stats.occupied / safeTotal) * 100;
  const unkPct = (stats.unknown / safeTotal) * 100;
  const oosPct = (stats.outOfService / safeTotal) * 100;

  return (
    <div className="w-full">
      <div
        className={`w-full ${heightClass} bg-slate-100 rounded-full overflow-hidden flex border border-slate-200/70`}
        role="img"
        aria-label={`${stats.available} available, ${stats.occupied} occupied, ${stats.unknown} unknown, ${stats.outOfService} out of service out of ${stats.total} seats`}
      >
        {availPct > 0 && (
          <div
            style={{ width: `${availPct}%` }}
            className="bg-emerald-500 transition-all duration-300"
            title={`Available: ${stats.available}`}
          />
        )}
        {occPct > 0 && (
          <div
            style={{ width: `${occPct}%` }}
            className="bg-rose-500 transition-all duration-300"
            title={`Occupied: ${stats.occupied}`}
          />
        )}
        {unkPct > 0 && (
          <div
            style={{ width: `${unkPct}%` }}
            className="bg-amber-400 transition-all duration-300"
            title={`Unknown sensor: ${stats.unknown}`}
          />
        )}
        {oosPct > 0 && (
          <div
            style={{ width: `${oosPct}%` }}
            className="bg-slate-400 transition-all duration-300"
            title={`Out of service: ${stats.outOfService}`}
          />
        )}
      </div>

      {showCounts && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <strong className="text-emerald-700">{stats.available}</strong> Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            <strong className="text-rose-700">{stats.occupied}</strong> Occupied
          </span>
          {stats.unknown > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <strong className="text-amber-700">{stats.unknown}</strong> Unknown
            </span>
          )}
          {stats.outOfService > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              <strong className="text-slate-700">{stats.outOfService}</strong> Out of service
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export const ConditionBadge: React.FC<{
  condition: SeatCondition;
  compact?: boolean;
}> = ({ condition, compact = false }) => {
  const meta = CONDITION_META[condition];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.pillClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
};

export const FacilityBadges: React.FC<{
  facilities: Facilities;
  compact?: boolean;
}> = ({ facilities, compact = false }) => {
  const items: Array<{ key: keyof Facilities; label: string; icon: React.ReactNode }> = [];

  if (facilities.charging) {
    items.push({
      key: 'charging',
      label: 'Charging',
      icon: <PlugZap className="w-3.5 h-3.5 text-teal-600" />,
    });
  }
  if (facilities.wifi) {
    items.push({
      key: 'wifi',
      label: 'Wi-Fi',
      icon: <Wifi className="w-3.5 h-3.5 text-sky-600" />,
    });
  }
  if (facilities.whiteboard) {
    items.push({
      key: 'whiteboard',
      label: 'Whiteboard',
      icon: <Presentation className="w-3.5 h-3.5 text-indigo-600" />,
    });
  }
  if (facilities.screen) {
    items.push({
      key: 'screen',
      label: 'Display Screen',
      icon: <Monitor className="w-3.5 h-3.5 text-violet-600" />,
    });
  }
  if (facilities.acousticZone && !compact) {
    items.push({
      key: 'acousticZone',
      label: 'Acoustic Zone',
      icon: <VolumeX className="w-3.5 h-3.5 text-slate-600" />,
    });
  }
  if (facilities.deskLamp && !compact) {
    items.push({
      key: 'deskLamp',
      label: 'Task Lamps',
      icon: <LampDesk className="w-3.5 h-3.5 text-amber-600" />,
    });
  }
  if (facilities.accessible && !compact) {
    items.push({
      key: 'accessible',
      label: 'Accessible',
      icon: <Accessibility className="w-3.5 h-3.5 text-emerald-600" />,
    });
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span
          key={item.key}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200/80"
        >
          {item.icon}
          {item.label}
        </span>
      ))}
    </div>
  );
};

export const ArchitectureModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  if (!open) return null;

  const steps = [
    {
      num: '01',
      title: 'Student Takes a Seat',
      desc: 'No QR scan, app check-in, or manual button press is needed from the student.',
    },
    {
      num: '02',
      title: 'Under-Seat Pressure Sensor',
      desc: 'A low-profile pressure pad beneath the seat detects physical occupancy reliably.',
    },
    {
      num: '03',
      title: 'ESP32 Microcontroller Node',
      desc: 'Each zone’s ESP32 board reads seat sensor signals and sends lightweight state updates.',
    },
    {
      num: '04',
      title: 'Central Availability Engine',
      desc: 'Updates the seat record. Disconnected sensors are marked Unknown—never falsely Available.',
    },
    {
      num: '05',
      title: 'Instant Student Discovery',
      desc: 'Area, floor, and library totals update automatically so students walk straight to open seats.',
    },
    {
      num: '06',
      title: 'Automatic Release on Departure',
      desc: 'When the student leaves, the pressure sensor clears and the seat becomes available again.',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="How the Proposed Sensor System Works"
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-teal-400" />
            <div>
              <h2 className="text-base font-bold">
                Proposed Automatic Occupancy Architecture (Prototype Explainer)
              </h2>
              <p className="text-xs text-slate-300">
                Design Thinking Stage 2 Prototype • Central Library, LPU (Simulated Data)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-900">
              <strong className="font-semibold">Honest Prototype Boundary:</strong> Physical
              under-seat pressure sensors, ESP32 hardware, and live LPU library infrastructure are{' '}
              <strong>not yet installed</strong>. This application uses a realistic cross-tab
              sensor simulation so faculty and students can test real-time availability workflows.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {steps.map((s) => (
              <div
                key={s.num}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col gap-1.5"
              >
                <span className="font-mono-code text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded w-fit">
                  STEP {s.num}
                </span>
                <h3 className="text-sm font-bold text-slate-900">{s.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/60">
              <div className="flex items-center gap-2 text-emerald-900 font-semibold text-sm mb-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Privacy-First by Design
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Uses anonymous seat-level binary pressure telemetry only—zero cameras, zero facial
                recognition, and zero student identity tracking.
              </p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm mb-1.5">
                <Radio className="w-4 h-4 text-teal-600" />
                Discovery Only (No Reservations)
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Focuses on transparent real-time availability discovery and cross-floor
                alternatives rather than seat booking or locking.
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
