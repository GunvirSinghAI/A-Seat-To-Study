export type SeatCondition = 'available' | 'occupied' | 'unknown' | 'out_of_service';

export type StudyType = 'individual' | 'group';

export type EnvironmentType = 'quiet' | 'collaborative';

export type LayoutStyle =
  | 'carrels'
  | 'reading_tables'
  | 'discussion_pod'
  | 'booths'
  | 'clusters';

export interface Facilities {
  charging: boolean;
  wifi: boolean;
  whiteboard: boolean;
  screen: boolean;
  deskLamp: boolean;
  acousticZone: boolean;
  accessible: boolean;
}

export interface Floor {
  id: string;
  number: number;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
}

export interface StudyZoneGroup {
  id: string;
  name: string;
  seatIds: string[];
}

export interface StudyArea {
  id: string;
  floorId: string;
  name: string;
  category: string;
  studyType: StudyType;
  environment: EnvironmentType;
  noiseLevelLabel: string;
  description: string;
  suitabilityNote: string;
  facilities: Facilities;
  recommendedGroupSize?: { min: number; max: number };
  layoutStyle: LayoutStyle;
  zones: StudyZoneGroup[];
}

export interface SeatRecord {
  id: string;
  label: string;
  sensorId: string;
  floorId: string;
  areaId: string;
  zoneName: string;
  hasPower: boolean;
  /** Simulated physical occupancy from under-seat pressure sensor */
  occupied: boolean;
  /** Simulated ESP32 microcontroller network connectivity */
  connected: boolean;
  /** Administrative override for maintenance or temporary restriction */
  outOfService: boolean;
  lastUpdated: string;
  warningMessage?: string;
}

export type SensorEventType =
  | 'occupied'
  | 'available'
  | 'disconnected'
  | 'reconnected'
  | 'out_of_service'
  | 'restored'
  | 'simulation'
  | 'announcement';

export interface SensorEvent {
  id: string;
  timestamp: string;
  type: SensorEventType;
  seatId?: string;
  seatLabel?: string;
  sensorId?: string;
  floorId?: string;
  areaId?: string;
  areaName?: string;
  message: string;
}

export type AnnouncementCategory =
  | 'closure'
  | 'maintenance'
  | 'event'
  | 'hours'
  | 'notice';

export type AnnouncementSeverity = 'info' | 'warning' | 'alert';

export interface LibraryAnnouncement {
  id: string;
  title: string;
  category: AnnouncementCategory;
  severity: AnnouncementSeverity;
  affectedFloorId?: string;
  affectedAreaId?: string;
  message: string;
  createdAt: string;
  active: boolean;
}

export interface StudyPreferences {
  studyType: 'any' | StudyType;
  environment: 'any' | EnvironmentType;
  requireCharging: boolean;
  requireWifi: boolean;
  preferredFloorId: string;
  groupSize: number;
  searchQuery: string;
}

export interface AvailabilityStats {
  total: number;
  available: number;
  occupied: number;
  unknown: number;
  outOfService: number;
  occupancyRate: number;
  confirmedAvailabilityRate: number;
}

export interface LibraryPersistedState {
  version: number;
  lastSyncAt: string;
  seats: SeatRecord[];
  events: SensorEvent[];
  announcements: LibraryAnnouncement[];
  savedAreaIds: string[];
}
