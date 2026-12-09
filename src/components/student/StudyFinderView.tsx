import React from 'react';
import {
  AlertCircle,
  Compass,
  PlugZap,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
  Wifi,
} from 'lucide-react';
import { Floor, SeatRecord, StudyArea, StudyPreferences } from '../../types/library';
import {
  evaluateAreaForPreferences,
  findAlternativeAreas,
} from '../../utils/libraryMetrics';
import { StudyAreaCard } from './StudyAreaCard';

interface StudyFinderViewProps {
  floors: Floor[];
  areas: StudyArea[];
  seats: SeatRecord[];
  preferences: StudyPreferences;
  savedAreaIds: string[];
  onChangePreferences: (next: StudyPreferences) => void;
  onToggleSave: (areaId: string) => void;
  onOpenArea: (areaId: string) => void;
}

export const DEFAULT_PREFERENCES: StudyPreferences = {
  studyType: 'any',
  environment: 'any',
  requireCharging: false,
  requireWifi: false,
  preferredFloorId: 'any',
  groupSize: 4,
  searchQuery: '',
};

export const StudyFinderView: React.FC<StudyFinderViewProps> = ({
  floors,
  areas,
  seats,
  preferences,
  savedAreaIds,
  onChangePreferences,
  onToggleSave,
  onOpenArea,
}) => {
  const floorMap = new Map(floors.map((f) => [f.id, f]));
  const query = preferences.searchQuery.trim().toLowerCase();

  const evaluated = areas
    .filter((area) => {
      if (!query) return true;
      const floor = floorMap.get(area.floorId);
      const haystack = `${area.name} ${area.category} ${area.description} ${
        floor?.name ?? ''
      }`.toLowerCase();
      return haystack.includes(query);
    })
    .map((area) =>
      evaluateAreaForPreferences(area, floorMap.get(area.floorId)!, seats, preferences)
    );

  // Strict matches (satisfy selected non-'any' filters)
  const matchingResults = evaluated
    .filter((res) => {
      if (preferences.studyType !== 'any' && res.area.studyType !== preferences.studyType)
        return false;
      if (preferences.environment !== 'any' && res.area.environment !== preferences.environment)
        return false;
      if (preferences.requireCharging && !res.area.facilities.charging) return false;
      if (preferences.requireWifi && !res.area.facilities.wifi) return false;
      if (
        preferences.preferredFloorId !== 'any' &&
        res.area.floorId !== preferences.preferredFloorId
      )
        return false;
      return true;
    })
    .sort((a, b) => {
      if (a.hasSufficientConfirmedSeats !== b.hasSufficientConfirmedSeats) {
        return a.hasSufficientConfirmedSeats ? -1 : 1;
      }
      return b.score - a.score || b.stats.available - a.stats.available;
    });

  const availableMatches = matchingResults.filter((r) => r.hasSufficientConfirmedSeats);
  const fullMatches = matchingResults.filter((r) => !r.hasSufficientConfirmedSeats);

  // Determine whether we should proactively surface cross-floor / relaxed alternatives
  const needsAlternatives = availableMatches.length === 0 || fullMatches.length > 0;
  const alternatives = needsAlternatives
    ? findAlternativeAreas(null, preferences, areas, floors, seats, 4).filter(
        (alt) => !availableMatches.some((m) => m.area.id === alt.area.id)
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <SlidersHorizontal className="w-6 h-6 text-teal-600" />
            Choose Your Study Requirements
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Combine your preferences to discover confirmed available spaces—or explore automatic
            alternatives if your preferred floor is full.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChangePreferences(DEFAULT_PREFERENCES)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Filters
        </button>
      </div>

      {/* Preference Builder Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2 lg:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Search by keyword
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={preferences.searchQuery}
                onChange={(e) =>
                  onChangePreferences({ ...preferences, searchQuery: e.target.value })
                }
                placeholder="e.g., Silent Carrel, Seminar Room, Window, Floor 3..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* Study Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Study Type
            </label>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(['any', 'individual', 'group'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => onChangePreferences({ ...preferences, studyType: type })}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                    preferences.studyType === type
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {type === 'any' ? 'Any' : type === 'individual' ? 'Individual' : 'Group'}
                </button>
              ))}
            </div>
          </div>

          {/* Environment */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Environment
            </label>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(['any', 'quiet', 'collaborative'] as const).map((env) => (
                <button
                  key={env}
                  type="button"
                  onClick={() => onChangePreferences({ ...preferences, environment: env })}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                    preferences.environment === env
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {env === 'any' ? 'Any' : env === 'quiet' ? 'Quiet' : 'Collab'}
                </button>
              ))}
            </div>
          </div>

          {/* Preferred Floor */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Preferred Floor
            </label>
            <select
              value={preferences.preferredFloorId}
              onChange={(e) =>
                onChangePreferences({ ...preferences, preferredFloorId: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="any">Any Floor (1–4)</option>
              {floors.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          {/* Facilities & Group Size */}
          <div className="flex flex-col justify-between gap-2">
            <label className="block text-xs font-semibold text-slate-700">
              Facilities Needed
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangePreferences({
                    ...preferences,
                    requireCharging: !preferences.requireCharging,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  preferences.requireCharging
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <PlugZap className="w-3.5 h-3.5" />
                Charging
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangePreferences({
                    ...preferences,
                    requireWifi: !preferences.requireWifi,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  preferences.requireWifi
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <Wifi className="w-3.5 h-3.5" />
                Wi-Fi
              </button>
            </div>
          </div>
        </div>

        {/* Group Size Selector if Group selected */}
        {preferences.studyType === 'group' && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-700">
              <Users className="w-4 h-4 text-indigo-600" />
              <span className="font-semibold">Group Size:</span>
              <span>
                Only counting spaces with at least{' '}
                <strong>{preferences.groupSize} confirmed available seats</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              {[2, 3, 4, 5, 6, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onChangePreferences({ ...preferences, groupSize: n })}
                  className={`w-8 h-8 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                    preferences.groupSize === n
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Matching Spaces ({matchingResults.length})
          </h2>
          <span className="text-xs text-slate-500">
            {availableMatches.length} with confirmed availability • Unknown sensors excluded
          </span>
        </div>

        {matchingResults.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              No exact spaces match all selected filters
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Try clearing your search keyword or relaxing one filter—or review the suggested
              alternatives below.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchingResults.map((res) => (
              <StudyAreaCard
                key={res.area.id}
                area={res.area}
                floor={res.floor}
                seats={seats}
                isSaved={savedAreaIds.includes(res.area.id)}
                onToggleSave={onToggleSave}
                onOpenArea={onOpenArea}
                highlightBadge={
                  res.hasSufficientConfirmedSeats && res.stats.available >= 6
                    ? 'High Availability'
                    : !res.hasSufficientConfirmedSeats
                      ? 'No Confirmed Seats'
                      : undefined
                }
                matchReasons={res.reasons}
              />
            ))}
          </div>
        )}
      </div>

      {/* Alternative Space Discovery */}
      {alternatives.length > 0 && (
        <section className="rounded-2xl bg-teal-50/70 border border-teal-200 p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-teal-600 text-white shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Alternative Space Discovery
              </h2>
              <p className="text-xs text-slate-700 mt-0.5">
                {availableMatches.length === 0
                  ? 'No spaces in your exact selection currently have enough confirmed available seats. '
                  : 'Some matching spaces on your preferred floor are currently full. '}
                These alternative areas match your core study requirements and have{' '}
                <strong>confirmed available seats right now</strong> (unknown sensors excluded).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alternatives.map((alt) => (
              <StudyAreaCard
                key={alt.area.id}
                area={alt.area}
                floor={alt.floor}
                seats={seats}
                isSaved={savedAreaIds.includes(alt.area.id)}
                onToggleSave={onToggleSave}
                onOpenArea={onOpenArea}
                highlightBadge="Recommended Alternative"
                matchReasons={alt.reasons}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
