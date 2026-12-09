import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Compass,
  Cpu,
  Info,
  MapPin,
  PlugZap,
  Radio,
  Users,
  User,
  Wrench,
} from 'lucide-react';
import {
  Floor,
  LibraryAnnouncement,
  SeatRecord,
  StudyArea,
  StudyPreferences,
} from '../../types/library';
import {
  CONDITION_META,
  computeAvailabilityStats,
  findAlternativeAreas,
  formatClockTime,
  formatRelativeTime,
  getSeatCondition,
} from '../../utils/libraryMetrics';
import {
  AvailabilityBar,
  ConditionBadge,
  FacilityBadges,
} from '../shared/StatusPrimitives';
import { StudyAreaCard } from './StudyAreaCard';

interface StudyAreaDetailViewProps {
  area: StudyArea;
  floor: Floor;
  allFloors: Floor[];
  allAreas: StudyArea[];
  allSeats: SeatRecord[];
  announcements: LibraryAnnouncement[];
  isSaved: boolean;
  savedAreaIds: string[];
  recentlyChangedSeatIds: Record<string, number>;
  onBack: () => void;
  onToggleSave: (areaId: string) => void;
  onOpenArea: (areaId: string) => void;
}

export const StudyAreaDetailView: React.FC<StudyAreaDetailViewProps> = ({
  area,
  floor,
  allFloors,
  allAreas,
  allSeats,
  announcements,
  isSaved,
  savedAreaIds,
  recentlyChangedSeatIds,
  onBack,
  onToggleSave,
  onOpenArea,
}) => {
  const areaSeats = useMemo(
    () => allSeats.filter((s) => s.areaId === area.id),
    [allSeats, area.id]
  );
  const seatById = useMemo(
    () => new Map(areaSeats.map((s) => [s.id, s])),
    [areaSeats]
  );
  const stats = useMemo(() => computeAvailabilityStats(areaSeats), [areaSeats]);

  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(
    () => areaSeats[0]?.id ?? null
  );

  const selectedSeat =
    (selectedSeatId ? seatById.get(selectedSeatId) : undefined) ?? areaSeats[0] ?? null;

  const relevantAnnouncements = announcements.filter(
    (a) =>
      a.active &&
      (a.affectedAreaId === area.id ||
        (a.affectedFloorId === floor.id && !a.affectedAreaId))
  );

  const matchingPrefs: StudyPreferences = {
    studyType: area.studyType,
    environment: area.environment,
    requireCharging: area.facilities.charging,
    requireWifi: area.facilities.wifi,
    preferredFloorId: floor.id,
    groupSize: area.studyType === 'group' ? 3 : 1,
    searchQuery: '',
  };

  const alternatives = useMemo(
    () => findAlternativeAreas(area.id, matchingPrefs, allAreas, allFloors, allSeats, 3),
    [area.id, allAreas, allFloors, allSeats]
  );

  const showAlternativesProminent = stats.available === 0;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Spaces
        </button>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Sync Active (Simulated)
          </span>
          <button
            type="button"
            onClick={() => onToggleSave(area.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              isSaved
                ? 'bg-teal-600 text-white border-teal-600'
                : 'bg-white text-slate-800 border-slate-200 hover:border-teal-400'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
            {isSaved ? 'Saved Space' : 'Save Space'}
          </button>
        </div>
      </div>

      {/* Area Overview Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-900 text-white text-xs font-bold">
                <MapPin className="w-3.5 h-3.5 text-teal-300" />
                {floor.shortName} (Level {floor.number})
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center gap-1">
                {area.studyType === 'individual' ? (
                  <User className="w-3.5 h-3.5" />
                ) : (
                  <Users className="w-3.5 h-3.5" />
                )}
                {area.studyType === 'individual' ? 'Individual Study' : 'Group Discussion'}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
                {area.noiseLevelLabel}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900">{area.name}</h1>
            <p className="text-sm text-slate-600 leading-relaxed">{area.description}</p>
            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 inline-block">
              <strong className="text-slate-700">Best suited for:</strong> {area.suitabilityNote}
            </p>
            <div className="pt-1">
              <FacilityBadges facilities={area.facilities} />
            </div>
          </div>

          {/* Live Roll-up Stats */}
          <div className="lg:w-96 shrink-0 bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Real-Time Seat Summary
              </span>
              <span className="text-xs font-medium text-slate-500">
                Capacity: {stats.total} seats
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2">
                <div className="text-xl font-extrabold text-emerald-700">{stats.available}</div>
                <div className="text-[11px] font-medium text-emerald-800">Available</div>
              </div>
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-2">
                <div className="text-xl font-extrabold text-rose-700">{stats.occupied}</div>
                <div className="text-[11px] font-medium text-rose-800">Occupied</div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-2">
                <div className="text-xl font-extrabold text-amber-700">{stats.unknown}</div>
                <div className="text-[11px] font-medium text-amber-800">Unknown</div>
              </div>
              <div className="bg-slate-200/70 border border-slate-300 rounded-xl p-2">
                <div className="text-xl font-extrabold text-slate-700">{stats.outOfService}</div>
                <div className="text-[11px] font-medium text-slate-700">Maint.</div>
              </div>
            </div>

            <AvailabilityBar stats={stats} heightClass="h-2.5" />

            <p className="text-[11px] text-slate-500">
              Formula: {stats.total} total − {stats.occupied} occupied − {stats.unknown} unknown −{' '}
              {stats.outOfService} out of service ={' '}
              <strong className="text-emerald-700">{stats.available} available</strong>.
            </p>
          </div>
        </div>

        {/* Relevant Area Announcements */}
        {relevantAnnouncements.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            {relevantAnnouncements.map((ann) => (
              <div
                key={ann.id}
                className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 flex items-start gap-2.5 text-xs text-amber-900"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>{ann.title}:</strong> {ann.message}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Prominent Alternative Discovery Alert when 0 confirmed seats are available */}
      {showAlternativesProminent && (
        <section className="rounded-2xl bg-rose-50 border-2 border-rose-300 p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-rose-600 text-white shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-rose-950">
                No Confirmed Available Seats Right Now in {area.name}
              </h2>
              <p className="text-xs text-rose-900 mt-1">
                All sensors here report Occupied, Out of Service, or Unknown ({stats.unknown}{' '}
                unknown sensor{stats.unknown === 1 ? '' : 's'} excluded from availability). Consider
                these matching alternatives with <strong>confirmed open seats</strong>:
              </p>
            </div>
          </div>

          {alternatives.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {alternatives.map((alt) => (
                <StudyAreaCard
                  key={alt.area.id}
                  area={alt.area}
                  floor={alt.floor}
                  seats={allSeats}
                  isSaved={savedAreaIds.includes(alt.area.id)}
                  onToggleSave={onToggleSave}
                  onOpenArea={onOpenArea}
                  highlightBadge="Confirmed Alternative"
                  matchReasons={alt.reasons}
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-rose-900">
              No matching alternatives currently have confirmed availability across the library.
            </p>
          )}
        </section>
      )}

      {/* Visual Seat Layout + Seat Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 space-y-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Individual Seat Layout & Live Sensor Map
              </h2>
              <p className="text-xs text-slate-500">
                Click any seat to inspect its simulated ESP32 sensor state. Discovery only—seats
                cannot be reserved.
              </p>
            </div>
            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {(['available', 'occupied', 'unknown', 'out_of_service'] as const).map((cond) => (
                <span key={cond} className="inline-flex items-center gap-1.5 text-slate-700">
                  <span className={`w-2.5 h-2.5 rounded-full ${CONDITION_META[cond].dotClass}`} />
                  {CONDITION_META[cond].label}
                </span>
              ))}
            </div>
          </div>

          {/* Zone Groups */}
          <div className="space-y-5">
            {area.zones.map((zone) => {
              const zoneSeats = zone.seatIds
                .map((id) => seatById.get(id))
                .filter((s): s is SeatRecord => Boolean(s));

              return (
                <div
                  key={zone.id}
                  className="rounded-2xl bg-slate-50/80 border border-slate-200/90 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      {zone.name}
                    </h3>
                    <span className="text-[11px] font-medium text-slate-500">
                      {zoneSeats.filter((s) => getSeatCondition(s) === 'available').length} /{' '}
                      {zoneSeats.length} available
                    </span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                    {zoneSeats.map((seat) => {
                      const cond = getSeatCondition(seat);
                      const meta = CONDITION_META[cond];
                      const isSelected = selectedSeat?.id === seat.id;
                      const justChanged = Boolean(recentlyChangedSeatIds[seat.id]);

                      return (
                        <button
                          key={seat.id}
                          type="button"
                          onClick={() => setSelectedSeatId(seat.id)}
                          className={`relative p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                            meta.bgClass
                          } ${meta.borderClass} ${
                            isSelected ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                          } ${justChanged ? 'animate-seat-changed' : ''}`}
                          aria-label={`Seat ${seat.label}, ${meta.label}`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className={`font-mono-code text-xs font-bold ${meta.textClass}`}>
                              {seat.label}
                            </span>
                            <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                          </div>

                          <div className="mt-1.5 flex items-center justify-between">
                            <span className={`text-[10px] font-semibold ${meta.textClass}`}>
                              {meta.shortLabel}
                            </span>
                            {seat.hasPower && (
                              <PlugZap
                                className="w-3 h-3 text-slate-500"
                                aria-label="Power outlet at seat"
                              />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Seat Telemetry Inspector */}
        <div className="lg:col-span-4 space-y-4">
          {selectedSeat && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Selected Seat Telemetry
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 font-mono-code mt-0.5">
                    Seat {selectedSeat.label}
                  </h3>
                  <p className="text-xs text-slate-500">{selectedSeat.zoneName}</p>
                </div>
                <ConditionBadge condition={getSeatCondition(selectedSeat)} />
              </div>

              <div className="space-y-2.5 text-xs border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5" /> Sensor Node ID
                  </span>
                  <span className="font-mono-code font-semibold text-slate-900">
                    {selectedSeat.sensorId}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5" /> ESP32 Connection
                  </span>
                  <span
                    className={`font-semibold ${
                      selectedSeat.connected ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {selectedSeat.connected ? 'Online & Reporting' : 'Disconnected / Stale'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <PlugZap className="w-3.5 h-3.5" /> Desk Power Socket
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedSeat.hasPower ? 'Yes (At Seat)' : 'Perimeter Only'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-500">Last Sensor Update</span>
                  <span className="font-medium text-slate-700">
                    {formatRelativeTime(selectedSeat.lastUpdated)} (
                    {formatClockTime(selectedSeat.lastUpdated)})
                  </span>
                </div>
              </div>

              {getSeatCondition(selectedSeat) === 'unknown' && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Sensor <strong>{selectedSeat.sensorId}</strong> is currently offline. To avoid
                    false positives, this seat is excluded from confirmed available counts.
                  </span>
                </div>
              )}

              {getSeatCondition(selectedSeat) === 'out_of_service' && (
                <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 flex gap-2">
                  <Wrench className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <span>
                    Marked Out of Service by library administration and excluded from student
                    availability.
                  </span>
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 flex gap-2">
                <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>
                  Simulated prototype reading. In production, the pressure pad updates this status
                  automatically with zero student check-in.
                </span>
              </div>
            </div>
          )}

          {/* Soft Alternative Hint when low (1–2 seats) */}
          {!showAlternativesProminent && stats.available <= 2 && alternatives.length > 0 && (
            <div className="bg-teal-50/80 rounded-2xl border border-teal-200 p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-teal-950">
                <Compass className="w-4 h-4 text-teal-700" />
                Limited Seats Left Here ({stats.available})
              </div>
              <p className="text-xs text-teal-900">
                If this space fills before you arrive, these nearby alternatives have confirmed
                capacity:
              </p>
              <div className="space-y-2">
                {alternatives.slice(0, 2).map((alt) => (
                  <button
                    key={alt.area.id}
                    type="button"
                    onClick={() => onOpenArea(alt.area.id)}
                    className="w-full text-left p-3 rounded-xl bg-white border border-teal-200 hover:border-teal-400 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                      <span>{alt.area.name}</span>
                      <span className="text-emerald-700">{alt.stats.available} free</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{alt.floor.shortName}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
