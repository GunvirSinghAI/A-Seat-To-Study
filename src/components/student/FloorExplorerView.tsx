import React, { useState } from 'react';
import { ArrowUpDown, Building2, CheckCircle2, Filter, PlugZap } from 'lucide-react';
import { Floor, SeatRecord, StudyArea } from '../../types/library';
import { getAreaStats, getFloorStats } from '../../utils/libraryMetrics';
import { AvailabilityBar } from '../shared/StatusPrimitives';
import { StudyAreaCard } from './StudyAreaCard';

interface FloorExplorerViewProps {
  floors: Floor[];
  areas: StudyArea[];
  seats: SeatRecord[];
  selectedFloorId: string;
  savedAreaIds: string[];
  onSelectFloor: (floorId: string) => void;
  onToggleSave: (areaId: string) => void;
  onOpenArea: (areaId: string) => void;
}

export const FloorExplorerView: React.FC<FloorExplorerViewProps> = ({
  floors,
  areas,
  seats,
  selectedFloorId,
  savedAreaIds,
  onSelectFloor,
  onToggleSave,
  onOpenArea,
}) => {
  const [filterMode, setFilterMode] = useState<
    'all' | 'individual' | 'group' | 'quiet' | 'charging' | 'available_only'
  >('all');
  const [sortByAvailability, setSortByAvailability] = useState(true);

  const activeFloor = floors.find((f) => f.id === selectedFloorId) ?? floors[0];
  const activeFloorStats = getFloorStats(activeFloor.id, seats);

  const floorAreas = areas
    .filter((a) => a.floorId === activeFloor.id)
    .filter((a) => {
      const st = getAreaStats(a.id, seats);
      if (filterMode === 'individual') return a.studyType === 'individual';
      if (filterMode === 'group') return a.studyType === 'group';
      if (filterMode === 'quiet') return a.environment === 'quiet';
      if (filterMode === 'charging') return a.facilities.charging;
      if (filterMode === 'available_only') return st.available > 0;
      return true;
    })
    .sort((a, b) => {
      if (!sortByAvailability) return 0;
      return getAreaStats(b.id, seats).available - getAreaStats(a.id, seats).available;
    });

  const bestAreaOnFloorId = [...areas.filter((a) => a.floorId === activeFloor.id)].sort(
    (a, b) => getAreaStats(b.id, seats).available - getAreaStats(a.id, seats).available
  )[0]?.id;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Building2 className="w-6 h-6 text-teal-600" />
          Interactive Floor Explorer
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Compare live occupancy across all four library floors and open any study area to inspect
          individual seats.
        </p>
      </div>

      {/* Floor Comparison Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {floors.map((floor) => {
          const stats = getFloorStats(floor.id, seats);
          const isSelected = floor.id === activeFloor.id;

          return (
            <button
              key={floor.id}
              type="button"
              onClick={() => onSelectFloor(floor.id)}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-teal-500/40'
                  : 'bg-white text-slate-900 border-slate-200 hover:border-teal-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                    isSelected ? 'bg-teal-500 text-slate-950' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {floor.shortName}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    isSelected ? 'text-teal-300' : 'text-slate-500'
                  }`}
                >
                  {stats.occupancyRate}% full
                </span>
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <div>
                  <span
                    className={`text-2xl font-extrabold ${
                      isSelected ? 'text-emerald-300' : 'text-emerald-700'
                    }`}
                  >
                    {stats.available}
                  </span>
                  <span
                    className={`text-xs ml-1 ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    / {stats.total} free
                  </span>
                </div>
                {stats.unknown > 0 && (
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded ${
                      isSelected
                        ? 'bg-amber-400/20 text-amber-200'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {stats.unknown} unk
                  </span>
                )}
              </div>

              <div className="mt-2.5">
                <AvailabilityBar stats={stats} heightClass="h-2" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Floor Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{activeFloor.name}</h2>
            <p className="text-xs text-slate-600 mt-0.5 max-w-2xl">{activeFloor.description}</p>
          </div>
          <div className="flex items-center gap-4 shrink-0 text-xs">
            <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <div className="text-lg font-extrabold text-emerald-700">
                {activeFloorStats.available}
              </div>
              <div className="text-emerald-800 font-medium">Available</div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-center">
              <div className="text-lg font-extrabold text-rose-700">
                {activeFloorStats.occupied}
              </div>
              <div className="text-rose-800 font-medium">Occupied</div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-center">
              <div className="text-lg font-extrabold text-amber-700">
                {activeFloorStats.unknown}
              </div>
              <div className="text-amber-800 font-medium">Unknown</div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 mr-1">
              <Filter className="w-3.5 h-3.5" />
              Filter:
            </span>
            {[
              { id: 'all', label: 'All Areas' },
              { id: 'individual', label: 'Individual' },
              { id: 'group', label: 'Group' },
              { id: 'quiet', label: 'Quiet' },
              { id: 'charging', label: 'Charging', icon: <PlugZap className="w-3 h-3" /> },
              {
                id: 'available_only',
                label: 'Confirmed Open',
                icon: <CheckCircle2 className="w-3 h-3" />,
              },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilterMode(chip.id as typeof filterMode)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  filterMode === chip.id
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {chip.icon}
                {chip.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSortByAvailability((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-teal-600" />
            {sortByAvailability ? 'Sorted: Highest Availability' : 'Default Floor Order'}
          </button>
        </div>
      </div>

      {/* Areas Grid */}
      {floorAreas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <p className="text-sm font-semibold text-slate-800">
            No study areas on {activeFloor.shortName} match this filter.
          </p>
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className="mt-3 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
          >
            Show All Areas on {activeFloor.shortName}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {floorAreas.map((area) => {
            const st = getAreaStats(area.id, seats);
            return (
              <StudyAreaCard
                key={area.id}
                area={area}
                floor={activeFloor}
                seats={seats}
                isSaved={savedAreaIds.includes(area.id)}
                onToggleSave={onToggleSave}
                onOpenArea={onOpenArea}
                highlightBadge={
                  area.id === bestAreaOnFloorId && st.available > 0
                    ? 'Best Availability on Floor'
                    : undefined
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
