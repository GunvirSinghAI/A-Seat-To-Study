import React, { useEffect, useState } from 'react';
import {
  Bell,
  Bookmark,
  BookOpen,
  Building2,
  Cpu,
  ExternalLink,
  Home,
  Menu,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { FLOORS, STUDY_AREAS } from './data/seedLibrary';
import { useLibraryStore } from './state/useLibraryStore';
import { StudyPreferences } from './types/library';
import { ArchitectureModal } from './components/shared/StatusPrimitives';
import { HomeDashboard } from './components/student/HomeDashboard';
import {
  DEFAULT_PREFERENCES,
  StudyFinderView,
} from './components/student/StudyFinderView';
import { FloorExplorerView } from './components/student/FloorExplorerView';
import { StudyAreaDetailView } from './components/student/StudyAreaDetailView';
import { GroupSpacesView } from './components/student/GroupSpacesView';
import { SavedSpacesView } from './components/student/SavedSpacesView';
import { UpdatesView } from './components/student/UpdatesView';
import { AdminDashboard } from './components/admin/AdminDashboard';

type AppMode = 'student' | 'admin';
type StudentTab = 'home' | 'finder' | 'floors' | 'group' | 'saved' | 'updates';

function getInitialMode(): AppMode {
  const params = new URLSearchParams(window.location.search);
  return params.get('mode') === 'admin' ? 'admin' : 'student';
}

export function App() {
  const { state, recentlyChangedSeatIds, actions } = useLibraryStore();

  const [mode, setMode] = useState<AppMode>(getInitialMode);
  const [studentTab, setStudentTab] = useState<StudentTab>('home');
  const [selectedFloorId, setSelectedFloorId] = useState<string>('floor-1');
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<StudyPreferences>(DEFAULT_PREFERENCES);
  const [archModalOpen, setArchModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync URL query param when mode switches cleanly
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', mode);
    window.history.replaceState({}, '', url.toString());
  }, [mode]);

  const activeAnnouncementsCount = state.announcements.filter((a) => a.active).length;

  const openArea = (areaId: string) => {
    setSelectedAreaId(areaId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectFloorFromHome = (floorId: string) => {
    setSelectedFloorId(floorId);
    setSelectedAreaId(null);
    setStudentTab('floors');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyQuickPreferences = (partial: Partial<StudyPreferences>) => {
    setPreferences({ ...DEFAULT_PREFERENCES, ...partial });
    setSelectedAreaId(null);
    setStudentTab('finder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateStudentTab = (tab: string) => {
    setSelectedAreaId(null);
    setStudentTab(tab as StudentTab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedArea = selectedAreaId
    ? STUDY_AREAS.find((a) => a.id === selectedAreaId) ?? null
    : null;
  const selectedAreaFloor = selectedArea
    ? FLOORS.find((f) => f.id === selectedArea.floorId) ?? FLOORS[0]
    : FLOORS[0];

  const studentNavItems: Array<{
    id: StudentTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: 'home', label: 'Dashboard', icon: <Home className="w-4 h-4" /> },
    { id: 'finder', label: 'Find a Space', icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'floors', label: 'Floors', icon: <Building2 className="w-4 h-4" /> },
    { id: 'group', label: 'Group Spaces', icon: <Users className="w-4 h-4" /> },
    {
      id: 'saved',
      label: 'Saved',
      icon: <Bookmark className="w-4 h-4" />,
      badge: state.savedAreaIds.length > 0 ? state.savedAreaIds.length : undefined,
    },
    {
      id: 'updates',
      label: 'Updates',
      icon: <Bell className="w-4 h-4" />,
      badge: activeAnnouncementsCount > 0 ? activeAnnouncementsCount : undefined,
    },
  ];

  const oppositeModeUrl = `${window.location.pathname}?mode=${
    mode === 'student' ? 'admin' : 'student'
  }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Prototype Disclosure Strip */}
      <div className="bg-slate-950 text-slate-300 text-[11px] py-1.5 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
            <span>
              <strong className="text-white">Simulated Prototype Data</strong> — Illustrative LPU
              Central Library model (proposed under-seat pressure sensors & ESP32 telemetry; not
              live university infrastructure).
            </span>
          </span>
          <button
            type="button"
            onClick={() => setArchModalOpen(true)}
            className="text-teal-300 hover:text-teal-200 underline underline-offset-2 font-medium cursor-pointer"
          >
            How the sensor system works
          </button>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setMode('student');
                setSelectedAreaId(null);
                setStudentTab('home');
              }}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-teal-400 flex items-center justify-center shadow-xs">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight leading-none">
                  A Seat to Study
                </div>
                <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                  LPU Central Library • Stage 2 Prototype
                </div>
              </div>
            </button>
          </div>

          {/* Desktop Student Navigation */}
          {mode === 'student' && (
            <nav className="hidden lg:flex items-center gap-1" aria-label="Student navigation">
              {studentNavItems.map((item) => {
                const isActive = !selectedArea && studentTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigateStudentTab(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {item.icon}
                    {item.label}
                    {item.badge !== undefined && (
                      <span
                        className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                          isActive
                            ? 'bg-teal-400 text-slate-950'
                            : 'bg-teal-100 text-teal-800'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Prototype Mode Switcher + New Tab Link */}
          <div className="flex items-center gap-2">
            <div
              className="hidden sm:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200"
              title="Prototype demo mechanism to switch between Student and Admin simulation views"
            >
              <button
                type="button"
                onClick={() => setMode('student')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'student'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Student App
              </button>
              <button
                type="button"
                onClick={() => setMode('admin')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'admin'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Cpu className="w-3.5 h-3.5 text-teal-500" />
                Admin Simulation
              </button>
            </div>

            <a
              href={oppositeModeUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={
                mode === 'student'
                  ? 'Open Admin Sensor Simulator in a second tab for live cross-tab testing'
                  : 'Open Student App in a second tab'
              }
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-teal-600" />
              {mode === 'student' ? 'Admin Tab' : 'Student Tab'}
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('student');
                  setMobileMenuOpen(false);
                }}
                className={`py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  mode === 'student'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                Student App
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('admin');
                  setMobileMenuOpen(false);
                }}
                className={`py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  mode === 'admin'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                Admin Simulation
              </button>
            </div>

            {mode === 'student' && (
              <div className="grid grid-cols-2 gap-1.5">
                {studentNavItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigateStudentTab(item.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      !selectedArea && studentTab === item.id
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-50 text-slate-700'
                    }`}
                  >
                    {item.icon}
                    {item.label}
                    {item.badge !== undefined && (
                      <span className="ml-auto text-[10px] font-bold">({item.badge})</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {mode === 'admin' ? (
          <AdminDashboard
            floors={FLOORS}
            areas={STUDY_AREAS}
            state={state}
            actions={actions}
          />
        ) : selectedArea ? (
          <StudyAreaDetailView
            area={selectedArea}
            floor={selectedAreaFloor}
            allFloors={FLOORS}
            allAreas={STUDY_AREAS}
            allSeats={state.seats}
            announcements={state.announcements}
            isSaved={state.savedAreaIds.includes(selectedArea.id)}
            savedAreaIds={state.savedAreaIds}
            recentlyChangedSeatIds={recentlyChangedSeatIds}
            onBack={() => setSelectedAreaId(null)}
            onToggleSave={actions.toggleSavedArea}
            onOpenArea={openArea}
          />
        ) : (
          <>
            {studentTab === 'home' && (
              <HomeDashboard
                floors={FLOORS}
                areas={STUDY_AREAS}
                seats={state.seats}
                announcements={state.announcements}
                savedCount={state.savedAreaIds.length}
                onNavigateTab={handleNavigateStudentTab}
                onSelectFloor={handleSelectFloorFromHome}
                onApplyQuickPreferences={handleApplyQuickPreferences}
                onOpenArchitecture={() => setArchModalOpen(true)}
              />
            )}

            {studentTab === 'finder' && (
              <StudyFinderView
                floors={FLOORS}
                areas={STUDY_AREAS}
                seats={state.seats}
                preferences={preferences}
                savedAreaIds={state.savedAreaIds}
                onChangePreferences={setPreferences}
                onToggleSave={actions.toggleSavedArea}
                onOpenArea={openArea}
              />
            )}

            {studentTab === 'floors' && (
              <FloorExplorerView
                floors={FLOORS}
                areas={STUDY_AREAS}
                seats={state.seats}
                selectedFloorId={selectedFloorId}
                savedAreaIds={state.savedAreaIds}
                onSelectFloor={setSelectedFloorId}
                onToggleSave={actions.toggleSavedArea}
                onOpenArea={openArea}
              />
            )}

            {studentTab === 'group' && (
              <GroupSpacesView
                floors={FLOORS}
                areas={STUDY_AREAS}
                seats={state.seats}
                savedAreaIds={state.savedAreaIds}
                onToggleSave={actions.toggleSavedArea}
                onOpenArea={openArea}
              />
            )}

            {studentTab === 'saved' && (
              <SavedSpacesView
                floors={FLOORS}
                areas={STUDY_AREAS}
                seats={state.seats}
                savedAreaIds={state.savedAreaIds}
                onToggleSave={actions.toggleSavedArea}
                onOpenArea={openArea}
                onExploreFloors={() => handleNavigateStudentTab('floors')}
              />
            )}

            {studentTab === 'updates' && (
              <UpdatesView
                announcements={state.announcements}
                floors={FLOORS}
                areas={STUDY_AREAS}
                onOpenArea={openArea}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-5 px-4 mt-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            <strong className="text-slate-800">A Seat to Study</strong> — Design Thinking Stage 2
            Functional Prototype for Central Library, Lovely Professional University (LPU).
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span>Simulated telemetry • No cameras or tracking • No seat reservations</span>
            <button
              type="button"
              onClick={() => setArchModalOpen(true)}
              className="text-teal-700 font-semibold hover:underline cursor-pointer"
            >
              System Architecture
            </button>
          </div>
        </div>
      </footer>

      <ArchitectureModal open={archModalOpen} onClose={() => setArchModalOpen(false)} />
    </div>
  );
}

export default App;
