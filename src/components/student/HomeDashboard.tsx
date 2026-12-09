import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Building2,
  Cpu,
  Layers,
  PlugZap,
  Search,
  SlidersHorizontal,
  Sparkles,
  Users,
  VolumeX,
} from 'lucide-react';
import {
  Floor,
  LibraryAnnouncement,
  SeatRecord,
  StudyArea,
  StudyPreferences,
} from '../../types/library';
import {
  computeAvailabilityStats,
  formatRelativeTime,
  getFloorStats,
} from '../../utils/libraryMetrics';
import { AvailabilityBar } from '../shared/StatusPrimitives';

interface HomeDashboardProps {
  floors: Floor[];
  areas: StudyArea[];
  seats: SeatRecord[];
  announcements: LibraryAnnouncement[];
  savedCount: number;
  onNavigateTab: (tab: string) => void;
  onSelectFloor: (floorId: string) => void;
  onApplyQuickPreferences: (partial: Partial<StudyPreferences>) => void;
  onOpenArchitecture: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  floors,
  areas,
  seats,
  announcements,
  savedCount,
  onNavigateTab,
  onSelectFloor,
  onApplyQuickPreferences,
  onOpenArchitecture,
}) => {
  const [quickSearch, setQuickSearch] = useState('');
  const overall = computeAvailabilityStats(seats);
  const activeAnnouncements = announcements.filter((a) => a.active);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyQuickPreferences({ searchQuery: quickSearch.trim() });
  };

  return (
    <div className="space-y-8">
      {/* Hero & Live Status Summary */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-[#142d4c] to-[#0f3d44] text-white p-6 sm:p-8 shadow-lg border border-slate-800 relative overflow-hidden">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-teal-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Simulated Sensor Feed • Central Library, LPU (Prototype Data)
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              Find an available study seat before you walk up four floors.
            </h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
              Check live confirmed seat availability, quiet vs. collaborative zones, charging
              access, and group discussion rooms—updated automatically via proposed under-seat
              occupancy sensors.
            </p>

            {/* Quick Search Bar */}
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Search study area, floor, or feature (e.g. silent, carrel, pod)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Find Suitable Space
              </button>
            </form>
          </div>

          {/* Right Live Library Snapshot Card */}
          <div className="lg:col-span-5 bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-teal-200">
                  Overall Library Status
                </p>
                <p className="text-3xl font-extrabold mt-0.5">
                  {overall.available}{' '}
                  <span className="text-sm font-normal text-slate-200">
                    confirmed seats free
                  </span>
                </p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-white">{overall.occupancyRate}%</span>
                <p className="text-[11px] text-slate-300">Occupied</p>
              </div>
            </div>

            <AvailabilityBar stats={overall} heightClass="h-3" />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <div className="bg-slate-950/35 rounded-xl p-2.5 border border-white/10">
                <p className="text-[11px] text-slate-300">Total Seats</p>
                <p className="text-lg font-bold text-white">{overall.total}</p>
              </div>
              <div className="bg-emerald-500/20 rounded-xl p-2.5 border border-emerald-400/30">
                <p className="text-[11px] text-emerald-200">Available</p>
                <p className="text-lg font-bold text-emerald-300">{overall.available}</p>
              </div>
              <div className="bg-rose-500/20 rounded-xl p-2.5 border border-rose-400/30">
                <p className="text-[11px] text-rose-200">Occupied</p>
                <p className="text-lg font-bold text-rose-300">{overall.occupied}</p>
              </div>
              <div className="bg-amber-500/20 rounded-xl p-2.5 border border-amber-400/30">
                <p className="text-[11px] text-amber-200">Unknown</p>
                <p className="text-lg font-bold text-amber-300">{overall.unknown}</p>
              </div>
            </div>

            <p className="text-[11px] text-slate-300 flex items-center justify-between">
              <span>
                {overall.outOfService} seat{overall.outOfService === 1 ? '' : 's'} out of service •
                Unknown excluded from availability
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Quick Access Journeys */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() =>
            onApplyQuickPreferences({
              studyType: 'individual',
              environment: 'quiet',
              requireCharging: true,
              preferredFloorId: 'any',
              searchQuery: '',
            })
          }
          className="text-left p-5 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-3 group-hover:bg-teal-600 group-hover:text-white transition-colors">
            <VolumeX className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">Quiet Individual + Charging</h3>
          <p className="text-xs text-slate-500 mt-1">
            Find silent carrels and reading desks with power outlets.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 mt-3">
            Filter spaces <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('group')}
          className="text-left p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-3 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">Group Discussion Spaces</h3>
          <p className="text-xs text-slate-500 mt-1">
            Explore team rooms, pods, and collaborative tables with whiteboards.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 mt-3">
            Explore {areas.filter((a) => a.studyType === 'group').length} group spaces{' '}
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('floors')}
          className="text-left p-5 rounded-2xl bg-white border border-slate-200 hover:border-sky-400 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-3 group-hover:bg-sky-600 group-hover:text-white transition-colors">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">Floor-by-Floor Explorer</h3>
          <p className="text-xs text-slate-500 mt-1">
            Compare occupancy across all 4 floors and inspect live seat maps.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 mt-3">
            Compare 4 floors <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('saved')}
          className="text-left p-5 rounded-2xl bg-white border border-slate-200 hover:border-amber-400 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-3 group-hover:bg-amber-600 group-hover:text-white transition-colors">
            <Bookmark className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">Saved Study Spaces</h3>
          <p className="text-xs text-slate-500 mt-1">
            Quickly check availability in your {savedCount} shortlisted study{' '}
            {savedCount === 1 ? 'area' : 'areas'}.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 mt-3">
            Open shortlist <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      </section>

      {/* Floor-wise Availability */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-teal-600" />
              Floor-Wise Availability
            </h2>
            <p className="text-xs text-slate-500">
              All counts are rolled up dynamically from individual simulated seat sensors.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('floors')}
            className="text-xs font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1 cursor-pointer"
          >
            Compare all floors <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {floors.map((floor) => {
            const fStats = getFloorStats(floor.id, seats);
            const floorAreas = areas.filter((a) => a.floorId === floor.id);
            const hasCharging = floorAreas.some((a) => a.facilities.charging);
            const isBusy = fStats.occupancyRate >= 75;

            return (
              <div
                key={floor.id}
                onClick={() => onSelectFloor(floor.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectFloor(floor.id);
                  }
                }}
                className="bg-white rounded-2xl border border-slate-200 hover:border-teal-400 p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white text-xs font-bold">
                        {floor.shortName}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          isBusy
                            ? 'bg-rose-100 text-rose-800'
                            : fStats.occupancyRate >= 50
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isBusy
                          ? 'High Demand'
                          : fStats.occupancyRate >= 50
                            ? 'Moderate Traffic'
                            : 'Plenty of Space'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-2">
                      {floor.name.replace(`${floor.shortName} — `, '')}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{floor.subtitle}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-2xl font-extrabold text-emerald-700">
                      {fStats.available}
                    </span>
                    <p className="text-[11px] text-slate-500">of {fStats.total} free</p>
                  </div>
                </div>

                <AvailabilityBar stats={fStats} showCounts />

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-2">
                    <span>{floorAreas.length} study areas</span>
                    {hasCharging && (
                      <span className="inline-flex items-center gap-1 text-teal-700 font-medium">
                        <PlugZap className="w-3.5 h-3.5" /> Charging zones
                      </span>
                    )}
                  </span>
                  <span className="font-semibold text-teal-700 inline-flex items-center gap-1">
                    Explore floor <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Grid: Announcements + How Sensor System Works */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-teal-600" />
              Recent Library Updates
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('updates')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
            >
              View all ({activeAnnouncements.length})
            </button>
          </div>

          {activeAnnouncements.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No active library announcements.</p>
          ) : (
            <div className="space-y-3">
              {activeAnnouncements.slice(0, 3).map((ann) => (
                <div
                  key={ann.id}
                  className={`p-3.5 rounded-xl border ${
                    ann.severity === 'alert'
                      ? 'bg-rose-50/70 border-rose-200'
                      : ann.severity === 'warning'
                        ? 'bg-amber-50/70 border-amber-200'
                        : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-900">{ann.title}</span>
                    <span className="text-[11px] text-slate-500 shrink-0">
                      {formatRelativeTime(ann.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{ann.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-gradient-to-br from-teal-50 to-sky-50 rounded-2xl border border-teal-200 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-teal-200 text-xs font-semibold text-teal-800">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              Zero Manual Check-In Needed
            </div>
            <h2 className="text-base font-bold text-slate-900">
              How Does the Library Know Which Seats Are Occupied?
            </h2>
            <p className="text-xs text-slate-700 leading-relaxed">
              In the proposed LPU Central Library deployment, thin pressure sensors under each chair
              report seat occupancy via ESP32 nodes—automatically freeing the seat when a student
              leaves, with zero cameras or student tracking.
            </p>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={onOpenArchitecture}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Cpu className="w-4 h-4 text-teal-300" />
              Inspect Proposed Sensor Flow
            </button>
            <p className="text-[11px] text-slate-600 text-center">
              Open the <strong>Admin Simulation</strong> in another browser tab to test live sensor
              updates.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
