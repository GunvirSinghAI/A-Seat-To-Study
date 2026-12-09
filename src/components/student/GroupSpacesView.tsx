import React, { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Compass,
  Info,
  MapPin,
  Users,
} from 'lucide-react';
import { Floor, SeatRecord, StudyArea } from '../../types/library';
import { getAreaStats } from '../../utils/libraryMetrics';
import { AvailabilityBar, FacilityBadges } from '../shared/StatusPrimitives';

interface GroupSpacesViewProps {
  floors: Floor[];
  areas: StudyArea[];
  seats: SeatRecord[];
  savedAreaIds: string[];
  onToggleSave: (areaId: string) => void;
  onOpenArea: (areaId: string) => void;
}

export const GroupSpacesView: React.FC<GroupSpacesViewProps> = ({
  floors,
  areas,
  seats,
  savedAreaIds,
  onToggleSave,
  onOpenArea,
}) => {
  const [groupSizeNeeded, setGroupSizeNeeded] = useState<number>(2);
  const floorMap = new Map(floors.map((f) => [f.id, f]));

  const groupAreas = areas.filter((a) => a.studyType === 'group');
  const sorted = [...groupAreas].sort((a, b) => {
    const sa = getAreaStats(a.id, seats).available;
    const sb = getAreaStats(b.id, seats).available;
    return sb - sa;
  });

  const qualifying = sorted.filter(
    (a) => getAreaStats(a.id, seats).available >= groupSizeNeeded
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" />
            Group Discussion Rooms & Collaborative Spaces
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Explore real-time occupancy and confirmed remaining capacity across discussion pods,
            booths, and collaborative tables.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 shrink-0">
          <Info className="w-4 h-4 text-teal-600 shrink-0" />
          Discovery only — rooms are walk-in and cannot be reserved.
        </div>
      </div>

      {/* Group Size Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs text-slate-700">
          <span className="font-bold text-slate-900">Filter by minimum seats needed:</span>{' '}
          Showing suitability for a team of <strong>{groupSizeNeeded}</strong> (unknown sensor
          seats excluded from remaining capacity).
        </div>

        <div className="flex items-center gap-1.5">
          {[2, 3, 4, 5, 6, 8].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setGroupSizeNeeded(n)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                groupSizeNeeded === n
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {n}+ seats
            </button>
          ))}
        </div>
      </div>

      {qualifying.length === 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs text-amber-900">
          <Compass className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>No single discussion space currently has {groupSizeNeeded}+ confirmed seats.</strong>{' '}
            Try reducing the group size filter or splitting across adjacent tables shown below.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {sorted.map((area) => {
          const floor = floorMap.get(area.floorId)!;
          const stats = getAreaStats(area.id, seats);
          const fitsGroup = stats.available >= groupSizeNeeded;
          const isSaved = savedAreaIds.includes(area.id);

          return (
            <div
              key={area.id}
              className={`bg-white rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                fitsGroup
                  ? 'border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-md'
                  : 'border-slate-200/80 opacity-85'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 text-white text-xs font-semibold">
                        <MapPin className="w-3 h-3 text-teal-300" />
                        {floor.shortName}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-semibold">
                        {area.category}
                      </span>
                      {fitsGroup ? (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-xs font-semibold">
                          Fits {groupSizeNeeded}+ people
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 text-xs font-semibold">
                          Below {groupSizeNeeded} seats free
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">{area.name}</h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSave(area.id)}
                    className={`p-2 rounded-xl border cursor-pointer transition-colors ${
                      isSaved
                        ? 'bg-teal-50 border-teal-300 text-teal-700'
                        : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                    }`}
                    aria-label={isSaved ? 'Remove from saved' : 'Save group space'}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-teal-600' : ''}`} />
                  </button>
                </div>

                {/* Group Capacity Grid */}
                <div className="grid grid-cols-3 gap-2.5 bg-slate-50 rounded-xl p-3 border border-slate-200/80 text-center">
                  <div>
                    <div className="text-lg font-extrabold text-slate-900">{stats.total}</div>
                    <div className="text-[11px] text-slate-500">Total Capacity</div>
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-rose-700">{stats.occupied}</div>
                    <div className="text-[11px] text-slate-500">Current Occupancy</div>
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-emerald-700">
                      {stats.available}
                    </div>
                    <div className="text-[11px] text-slate-500">Confirmed Remaining</div>
                  </div>
                </div>

                <AvailabilityBar stats={stats} showCounts />

                <p className="text-xs text-slate-600 leading-relaxed">{area.suitabilityNote}</p>

                <FacilityBadges facilities={area.facilities} />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Ideal group size:{' '}
                  <strong>
                    {area.recommendedGroupSize?.min ?? 2}–{area.recommendedGroupSize?.max ?? stats.total}{' '}
                    students
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => onOpenArea(area.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Inspect Seats
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
