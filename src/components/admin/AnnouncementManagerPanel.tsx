import React, { useState } from 'react';
import { Bell, Eye, EyeOff, PlusCircle, Trash2 } from 'lucide-react';
import {
  AnnouncementCategory,
  AnnouncementSeverity,
  Floor,
  LibraryAnnouncement,
  StudyArea,
} from '../../types/library';
import { formatRelativeTime } from '../../utils/libraryMetrics';

interface AnnouncementManagerPanelProps {
  announcements: LibraryAnnouncement[];
  floors: Floor[];
  areas: StudyArea[];
  onAddAnnouncement: (input: {
    title: string;
    category: AnnouncementCategory;
    severity: AnnouncementSeverity;
    affectedFloorId?: string;
    affectedAreaId?: string;
    message: string;
  }) => void;
  onToggleActive: (id: string) => void;
  onDelete: (id: string) => void;
  onFeedback: (msg: string) => void;
}

export const AnnouncementManagerPanel: React.FC<AnnouncementManagerPanelProps> = ({
  announcements,
  floors,
  areas,
  onAddAnnouncement,
  onToggleActive,
  onDelete,
  onFeedback,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AnnouncementCategory>('notice');
  const [severity, setSeverity] = useState<AnnouncementSeverity>('info');
  const [affectedFloorId, setAffectedFloorId] = useState('');
  const [affectedAreaId, setAffectedAreaId] = useState('');
  const [message, setMessage] = useState('');

  const filteredAreas = affectedFloorId
    ? areas.filter((a) => a.floorId === affectedFloorId)
    : areas;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    onAddAnnouncement({
      title,
      category,
      severity,
      affectedFloorId: affectedFloorId || undefined,
      affectedAreaId: affectedAreaId || undefined,
      message,
    });
    onFeedback(`Published library update "${title.trim()}" to Student View.`);
    setTitle('');
    setMessage('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Create Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
      >
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-teal-600" />
            Publish Library Update
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Announcements appear immediately in the Student Application.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Floor 2 Electrical Inspection"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as AnnouncementCategory)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option value="notice">Notice</option>
              <option value="maintenance">Maintenance</option>
              <option value="closure">Temporary Closure</option>
              <option value="event">Event</option>
              <option value="hours">Hours / Schedule</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Severity</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as AnnouncementSeverity)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="alert">Urgent Alert</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Floor (Optional)
            </label>
            <select
              value={affectedFloorId}
              onChange={(e) => {
                setAffectedFloorId(e.target.value);
                setAffectedAreaId('');
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option value="">All Floors</option>
              {floors.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.shortName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Area (Optional)
            </label>
            <select
              value={affectedAreaId}
              onChange={(e) => setAffectedAreaId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option value="">All Areas</option>
              {filteredAreas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
          <textarea
            required
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe what students should expect and any alternative areas..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors"
        >
          Publish Announcement
        </button>
      </form>

      {/* Existing List */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-teal-600" />
            Manage Announcements ({announcements.length})
          </h2>
          <span className="text-xs text-slate-500">
            {announcements.filter((a) => a.active).length} active in Student View
          </span>
        </div>

        <div className="space-y-3">
          {announcements.map((ann) => (
            <div
              key={ann.id}
              className={`p-4 rounded-xl border transition-opacity ${
                ann.active
                  ? 'bg-slate-50/70 border-slate-200'
                  : 'bg-slate-100/60 border-slate-200 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{ann.title}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-slate-200 text-slate-700">
                      {ann.category}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatRelativeTime(ann.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{ann.message}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleActive(ann.id)}
                    title={ann.active ? 'Hide from students' : 'Show to students'}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    {ann.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(ann.id);
                      onFeedback(`Removed announcement "${ann.title}".`);
                    }}
                    title="Delete announcement"
                    className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
