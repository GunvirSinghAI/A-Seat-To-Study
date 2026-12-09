import {
  AvailabilityStats,
  Floor,
  SeatCondition,
  SeatRecord,
  StudyArea,
  StudyPreferences,
} from '../types/library';

export function getSeatCondition(seat: SeatRecord): SeatCondition {
  if (seat.outOfService) return 'out_of_service';
  if (!seat.connected) return 'unknown';
  if (seat.occupied) return 'occupied';
  return 'available';
}

export function computeAvailabilityStats(seats: SeatRecord[]): AvailabilityStats {
  const total = seats.length;
  let occupied = 0;
  let unknown = 0;
  let outOfService = 0;

  for (const seat of seats) {
    const cond = getSeatCondition(seat);
    if (cond === 'occupied') occupied += 1;
    else if (cond === 'unknown') unknown += 1;
    else if (cond === 'out_of_service') outOfService += 1;
  }

  // Strictly derived: Available = Total - Occupied - Unknown - Out of Service
  const available = Math.max(0, total - occupied - unknown - outOfService);

  return {
    total,
    available,
    occupied,
    unknown,
    outOfService,
    occupancyRate: total > 0 ? Math.round((occupied / total) * 100) : 0,
    confirmedAvailabilityRate: total > 0 ? Math.round((available / total) * 100) : 0,
  };
}

export function getAreaSeats(areaId: string, seats: SeatRecord[]): SeatRecord[] {
  return seats.filter((s) => s.areaId === areaId);
}

export function getFloorSeats(floorId: string, seats: SeatRecord[]): SeatRecord[] {
  return seats.filter((s) => s.floorId === floorId);
}

export function getAreaStats(areaId: string, seats: SeatRecord[]): AvailabilityStats {
  return computeAvailabilityStats(getAreaSeats(areaId, seats));
}

export function getFloorStats(floorId: string, seats: SeatRecord[]): AvailabilityStats {
  return computeAvailabilityStats(getFloorSeats(floorId, seats));
}

export interface AreaMatchResult {
  area: StudyArea;
  floor: Floor;
  stats: AvailabilityStats;
  score: number;
  matchesAllCriteria: boolean;
  reasons: string[];
  mismatches: string[];
  hasSufficientConfirmedSeats: boolean;
}

export function evaluateAreaForPreferences(
  area: StudyArea,
  floor: Floor,
  seats: SeatRecord[],
  prefs: StudyPreferences
): AreaMatchResult {
  const stats = getAreaStats(area.id, seats);
  const minNeeded = prefs.studyType === 'group' ? Math.max(2, prefs.groupSize) : 1;
  const hasSufficientConfirmedSeats = stats.available >= minNeeded;

  let score = 0;
  const reasons: string[] = [];
  const mismatches: string[] = [];

  if (prefs.studyType !== 'any') {
    if (area.studyType === prefs.studyType) {
      score += 35;
      reasons.push(
        area.studyType === 'individual' ? 'Individual study setup' : 'Group discussion space'
      );
    } else {
      mismatches.push(
        `Designed for ${area.studyType === 'individual' ? 'individual' : 'group'} study`
      );
    }
  } else {
    score += 15;
  }

  if (prefs.environment !== 'any') {
    if (area.environment === prefs.environment) {
      score += 30;
      reasons.push(
        area.environment === 'quiet' ? 'Quiet acoustic environment' : 'Collaborative environment'
      );
    } else {
      mismatches.push(
        `${area.environment === 'quiet' ? 'Quiet' : 'Collaborative'} atmosphere`
      );
    }
  } else {
    score += 10;
  }

  if (prefs.requireCharging) {
    if (area.facilities.charging) {
      score += 20;
      reasons.push('Charging points available');
    } else {
      mismatches.push('Limited/no desk charging');
    }
  }

  if (prefs.requireWifi) {
    if (area.facilities.wifi) {
      score += 10;
      reasons.push('Campus Wi-Fi coverage');
    } else {
      mismatches.push('No Wi-Fi listed');
    }
  }

  if (prefs.preferredFloorId !== 'any') {
    if (area.floorId === prefs.preferredFloorId) {
      score += 15;
      reasons.push(`On preferred ${floor.shortName}`);
    } else {
      mismatches.push(`Located on ${floor.shortName}`);
    }
  }

  if (prefs.studyType === 'group') {
    if (stats.total >= prefs.groupSize) {
      score += 10;
      if (hasSufficientConfirmedSeats) {
        reasons.push(`${stats.available} confirmed seats for group of ${prefs.groupSize}`);
      } else {
        mismatches.push(
          `Only ${stats.available} confirmed seat${stats.available === 1 ? '' : 's'} left (need ${prefs.groupSize})`
        );
      }
    } else {
      mismatches.push(`Room capacity (${stats.total}) smaller than group (${prefs.groupSize})`);
    }
  } else if (hasSufficientConfirmedSeats) {
    reasons.push(`${stats.available} confirmed available seat${stats.available === 1 ? '' : 's'}`);
  } else {
    mismatches.push('No confirmed available seats right now');
  }

  // Bonus for higher confirmed availability so spacious areas rank cleanly
  if (hasSufficientConfirmedSeats) {
    score += Math.min(20, stats.available);
  }

  const matchesAllCriteria = mismatches.length === 0;

  return {
    area,
    floor,
    stats,
    score,
    matchesAllCriteria,
    reasons,
    mismatches,
    hasSufficientConfirmedSeats,
  };
}

/**
 * Recommends alternative study areas with confirmed available seats.
 * Never counts unknown or out-of-service seats as available.
 */
export function findAlternativeAreas(
  excludeAreaId: string | null,
  prefs: StudyPreferences,
  areas: StudyArea[],
  floors: Floor[],
  seats: SeatRecord[],
  limit = 4
): AreaMatchResult[] {
  const floorMap = new Map(floors.map((f) => [f.id, f]));
  const minNeeded = prefs.studyType === 'group' ? Math.max(2, prefs.groupSize) : 1;

  const candidates = areas
    .filter((a) => a.id !== excludeAreaId)
    .map((area) => {
      const floor = floorMap.get(area.floorId)!;
      // Evaluate alternatives without strictly penalizing floor mismatch so cross-floor suggestions shine
      const relaxedPrefs: StudyPreferences = {
        ...prefs,
        preferredFloorId: 'any',
      };
      const evaluated = evaluateAreaForPreferences(area, floor, seats, relaxedPrefs);
      // Slight preference boost if it happens to be on the user's preferred floor
      const floorBonus =
        prefs.preferredFloorId !== 'any' && area.floorId === prefs.preferredFloorId ? 8 : 0;
      return {
        ...evaluated,
        score: evaluated.score + floorBonus,
      };
    })
    .filter((res) => {
      if (res.stats.available < minNeeded) return false;
      // Ensure studyType aligns if specified
      if (prefs.studyType !== 'any' && res.area.studyType !== prefs.studyType) return false;
      // Ensure environment aligns if specified
      if (prefs.environment !== 'any' && res.area.environment !== prefs.environment) return false;
      // Ensure charging aligns if required
      if (prefs.requireCharging && !res.area.facilities.charging) return false;
      return true;
    })
    .sort((a, b) => b.score - a.score || b.stats.available - a.stats.available);

  // If strict matching yielded fewer than 2 alternatives, widen environment/charging while still requiring confirmed seats and matching studyType
  if (candidates.length === 0) {
    return areas
      .filter((a) => a.id !== excludeAreaId)
      .map((area) => {
        const floor = floorMap.get(area.floorId)!;
        return evaluateAreaForPreferences(area, floor, seats, {
          ...prefs,
          preferredFloorId: 'any',
          environment: 'any',
          requireCharging: false,
        });
      })
      .filter((res) => res.stats.available >= minNeeded)
      .sort((a, b) => b.score - a.score || b.stats.available - a.stats.available)
      .slice(0, limit);
  }

  return candidates.slice(0, limit);
}

export const CONDITION_META: Record<
  SeatCondition,
  {
    label: string;
    shortLabel: string;
    description: string;
    bgClass: string;
    borderClass: string;
    textClass: string;
    dotClass: string;
    pillClass: string;
  }
> = {
  available: {
    label: 'Available',
    shortLabel: 'Avail',
    description: 'Sensor online — no occupant detected',
    bgClass: 'bg-emerald-50 hover:bg-emerald-100',
    borderClass: 'border-emerald-400',
    textClass: 'text-emerald-800',
    dotClass: 'bg-emerald-500',
    pillClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  occupied: {
    label: 'Occupied',
    shortLabel: 'Occ',
    description: 'Sensor online — seat physically occupied',
    bgClass: 'bg-rose-50 hover:bg-rose-100',
    borderClass: 'border-rose-300',
    textClass: 'text-rose-800',
    dotClass: 'bg-rose-500',
    pillClass: 'bg-rose-100 text-rose-800 border-rose-200',
  },
  unknown: {
    label: 'Unknown Status',
    shortLabel: 'Unknown',
    description: 'Sensor disconnected or stale — excluded from availability',
    bgClass: 'bg-amber-50 hover:bg-amber-100',
    borderClass: 'border-amber-400 border-dashed',
    textClass: 'text-amber-800',
    dotClass: 'bg-amber-500',
    pillClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  out_of_service: {
    label: 'Out of Service',
    shortLabel: 'Maint',
    description: 'Administratively disabled or under maintenance',
    bgClass: 'bg-slate-100 hover:bg-slate-200',
    borderClass: 'border-slate-300',
    textClass: 'text-slate-600',
    dotClass: 'bg-slate-400',
    pillClass: 'bg-slate-200 text-slate-700 border-slate-300',
  },
};

export function formatRelativeTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const secs = Math.max(0, Math.floor(diffMs / 1000));
  if (secs < 5) return 'Just now';
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(isoString).toLocaleDateString();
}

export function formatClockTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
