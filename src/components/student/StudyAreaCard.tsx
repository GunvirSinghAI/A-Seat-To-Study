import React from 'react';
import {
  ArrowRight,
  Bookmark,
  MapPin,
  Users,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Floor, SeatRecord, StudyArea } from '../../types/library';
import { getAreaStats } from '../../utils/libraryMetrics';
import { AvailabilityBar, FacilityBadges } from '../shared/StatusPrimitives';

interface StudyAreaCardProps {
  area: StudyArea;
  floor: Floor;
  seats: SeatRecord[];
  isSaved: boolean;
  onToggleSave: (areaId: string) => void;
  onOpenArea: (areaId: string) => void;
  highlightBadge?: string;
  matchReasons?: string[];
}

export const StudyAreaCard: React.FC<StudyAreaCardProps> = ({
  area,
  floor,
  seats,
  isSaved,
  onToggleSave,
  onOpenArea,
  highlightBadge,
  matchReasons,
}) => {
  const stats = getAreaStats(area.id, seats);
  const isFull = stats.available === 0;

  return (
    <div
      className={`group bg-white rounded-2xl border transition-all duration-200 flex flex-col justify-between shadow-xs hover:shadow-md ${
        isFull ? 'border-rose-200/80' : 'border-slate-200 hover:border-teal-300'
      }`}
    >
      <div className="p-5 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-900 text-white">
                <MapPin className="w-3 h-3 text-teal-300" />
                {floor.shortName}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${
                  area.studyType === 'individual'
                    ? 'bg-sky-50 text-sky-800 border border-sky-200'
                    : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                }`}
              >
                {area.studyType === 'individual' ? (
                  <User className="w-3 h-3" />
                ) : (
                  <Users className="w-3 h-3" />
                )}
                {area.studyType === 'individual' ? 'Individual' : 'Group'}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${
                  area.environment === 'quiet'
                    ? 'bg-teal-50 text-teal-800 border border-teal-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {area.environment === 'quiet' ? (
                  <VolumeX className="w-3 h-3" />
                ) : (
                  <Volume2 className="w-3 h-3" />
                )}
                {area.environment === 'quiet' ? 'Quiet' : 'Collaborative'}
              </span>
              {highlightBadge && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {highlightBadge}
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
              {area.name}
            </h3>
            <p className="text-xs text-slate-500">{area.category}</p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(area.id);
            }}
            className={`p-2 rounded-xl border transition-colors cursor-pointer shrink-0 ${
              isSaved
                ? 'bg-teal-50 border-teal-300 text-teal-700'
                : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700 hover:border-slate-300'
            }`}
            title={isSaved ? 'Remove from Saved Spaces' : 'Save study space'}
            aria-label={isSaved ? 'Remove from Saved Spaces' : 'Save study space'}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-teal-600' : ''}`} />
          </button>
        </div>

        {/* Confirmed Availability Callout */}
        <div
          className={`rounded-xl p-3 border ${
            stats.available > 0
              ? 'bg-emerald-50/70 border-emerald-200/80'
              : 'bg-rose-50/70 border-rose-200/80'
          }`}
        >
          <div className="flex items-baseline justify-between mb-2">
            <div>
              <span
                className={`text-2xl font-extrabold tracking-tight ${
                  stats.available > 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {stats.available}
              </span>
              <span className="ml-1.5 text-xs font-medium text-slate-600">
                confirmed available of {stats.total} seats
              </span>
            </div>
            {stats.unknown > 0 && (
              <span className="text-[11px] font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                {stats.unknown} unknown
              </span>
            )}
          </div>
          <AvailabilityBar stats={stats} showCounts />
        </div>

        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
          {area.description}
        </p>

        {matchReasons && matchReasons.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {matchReasons.slice(0, 3).map((r) => (
              <span
                key={r}
                className="text-[11px] font-medium text-teal-800 bg-teal-50 border border-teal-200/70 px-2 py-0.5 rounded-md"
              >
                ✓ {r}
              </span>
            ))}
          </div>
        )}

        <FacilityBadges facilities={area.facilities} compact />
      </div>

      <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 rounded-b-2xl flex items-center justify-between">
        <span className="text-xs text-slate-500">
          {area.zones.length} {area.zones.length === 1 ? 'zone' : 'zones'} • {area.noiseLevelLabel}
        </span>
        <button
          type="button"
          onClick={() => onOpenArea(area.id)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
        >
          View Seat Layout
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
};
