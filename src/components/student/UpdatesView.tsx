import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  Clock,
  Info,
  Wrench,
} from 'lucide-react';
import {
  AnnouncementCategory,
  Floor,
  LibraryAnnouncement,
  StudyArea,
} from '../../types/library';
import { formatClockTime, formatRelativeTime } from '../../utils/libraryMetrics';

interface UpdatesViewProps {
  announcements: LibraryAnnouncement[];
  floors: Floor[];
  areas: StudyArea[];
  onOpenArea: (areaId: string) => void;
}

const CATEGORY_META: Record<
  AnnouncementCategory,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  closure: {
    label: 'Temporary Closure',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    icon: <AlertTriangle className="w-3.5 h-3.5" />,
  },
  maintenance: {
    label: 'Maintenance',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    icon: <Wrench className="w-3.5 h-3.5" />,
  },
  event: {
    label: 'Library Event',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    icon: <Calendar className="w-3.5 h-3.5" />,
  },
  hours: {
    label: 'Hours & Schedule',
    badgeClass: 'bg-teal-100 text-teal-800 border-teal-200',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  notice: {
    label: 'Important Notice',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
    icon: <Info className="w-3.5 h-3.5" />,
  },
};

export const UpdatesView: React.FC<UpdatesViewProps> = ({
  announcements,
  floors,
  areas,
  onOpenArea,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | AnnouncementCategory>('all');
  const floorMap = new Map(floors.map((f) => [f.id, f]));
  const areaMap = new Map(areas.map((a) => [a.id, a]));

  const visible = announcements
    .filter((a) => a.active)
    .filter((a) => selectedCategory === 'all' || a.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Bell className="w-6 h-6 text-teal-600" />
          Library Updates & Announcements
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Maintenance notices, temporary closures, operating hours, and floor advisories managed by
          library administrators.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          All Updates ({announcements.filter((a) => a.active).length})
        </button>
        {(Object.keys(CATEGORY_META) as AnnouncementCategory[]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              selectedCategory === cat
                ? 'bg-teal-600 text-white border-teal-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {CATEGORY_META[cat].icon}
            {CATEGORY_META[cat].label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No active announcements in this category.
        </div>
      ) : (
        <div className="space-y-3.5">
          {visible.map((ann) => {
            const catMeta = CATEGORY_META[ann.category];
            const floor = ann.affectedFloorId ? floorMap.get(ann.affectedFloorId) : undefined;
            const area = ann.affectedAreaId ? areaMap.get(ann.affectedAreaId) : undefined;

            return (
              <div
                key={ann.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs space-y-2.5 ${
                  ann.severity === 'alert'
                    ? 'border-rose-300'
                    : ann.severity === 'warning'
                      ? 'border-amber-300'
                      : 'border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${catMeta.badgeClass}`}
                    >
                      {catMeta.icon}
                      {catMeta.label}
                    </span>
                    {floor && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
                        {floor.shortName}
                      </span>
                    )}
                    {area && (
                      <button
                        type="button"
                        onClick={() => onOpenArea(area.id)}
                        className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold hover:bg-teal-100 cursor-pointer"
                      >
                        {area.name} →
                      </button>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">
                    {formatRelativeTime(ann.createdAt)} • {formatClockTime(ann.createdAt)}
                  </span>
                </div>

                <h2 className="text-base font-bold text-slate-900">{ann.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{ann.message}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
