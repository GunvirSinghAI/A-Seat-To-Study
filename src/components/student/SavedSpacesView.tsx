import React from 'react';
import { Bookmark, Compass, Info } from 'lucide-react';
import { Floor, SeatRecord, StudyArea } from '../../types/library';
import { StudyAreaCard } from './StudyAreaCard';

interface SavedSpacesViewProps {
  floors: Floor[];
  areas: StudyArea[];
  seats: SeatRecord[];
  savedAreaIds: string[];
  onToggleSave: (areaId: string) => void;
  onOpenArea: (areaId: string) => void;
  onExploreFloors: () => void;
}

export const SavedSpacesView: React.FC<SavedSpacesViewProps> = ({
  floors,
  areas,
  seats,
  savedAreaIds,
  onToggleSave,
  onOpenArea,
  onExploreFloors,
}) => {
  const floorMap = new Map(floors.map((f) => [f.id, f]));
  const savedAreas = areas.filter((a) => savedAreaIds.includes(a.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-teal-600" />
            Saved Study Spaces
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Shortlist your favourite study zones to monitor their live availability in one place.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
          <Info className="w-4 h-4 text-teal-600 shrink-0" />
          Shortlist only — saving a space does not reserve a seat.
        </div>
      </div>

      {savedAreas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Bookmark className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">No saved study spaces yet</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Tap the bookmark icon on any study area card or inside its seat map to keep quick tabs
            on its live availability.
          </p>
          <button
            type="button"
            onClick={onExploreFloors}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            Explore Study Areas
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedAreas.map((area) => (
            <StudyAreaCard
              key={area.id}
              area={area}
              floor={floorMap.get(area.floorId)!}
              seats={seats}
              isSaved
              onToggleSave={onToggleSave}
              onOpenArea={onOpenArea}
            />
          ))}
        </div>
      )}
    </div>
  );
};
