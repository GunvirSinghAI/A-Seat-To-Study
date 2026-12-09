import { useCallback, useEffect, useRef, useState } from 'react';
import { createInitialLibraryState, STUDY_AREAS } from '../data/seedLibrary';
import {
  AnnouncementCategory,
  AnnouncementSeverity,
  LibraryAnnouncement,
  LibraryPersistedState,
  SeatRecord,
  SensorEvent,
} from '../types/library';
import { getSeatCondition } from '../utils/libraryMetrics';

const STORAGE_KEY = 'a_seat_to_study_state_v1';
const CHANNEL_NAME = 'a_seat_to_study_channel_v1';
const MAX_EVENTS = 150;

const AREA_NAME_MAP = new Map(STUDY_AREAS.map((a) => [a.id, a.name]));

function loadPersistedState(): LibraryPersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialLibraryState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as LibraryPersistedState;
    if (!parsed || !Array.isArray(parsed.seats) || parsed.seats.length === 0) {
      const initial = createInitialLibraryState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch {
    return createInitialLibraryState();
  }
}

function makeEventId(): string {
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useLibraryStore() {
  const [state, setState] = useState<LibraryPersistedState>(() => loadPersistedState());
  const [recentlyChangedSeatIds, setRecentlyChangedSeatIds] = useState<Record<string, number>>({});
  const channelRef = useRef<BroadcastChannel | null>(null);
  const prevSeatsRef = useRef<Map<string, string>>(new Map());

  // Track seat condition transitions to highlight changed seats visually
  useEffect(() => {
    const prevMap = prevSeatsRef.current;
    const changed: string[] = [];
    const nextMap = new Map<string, string>();

    for (const seat of state.seats) {
      const sig = `${getSeatCondition(seat)}|${seat.occupied}|${seat.connected}|${seat.outOfService}`;
      nextMap.set(seat.id, sig);
      const prevSig = prevMap.get(seat.id);
      if (prevSig !== undefined && prevSig !== sig) {
        changed.push(seat.id);
      }
    }

    prevSeatsRef.current = nextMap;

    if (changed.length > 0) {
      const now = Date.now();
      setRecentlyChangedSeatIds((curr) => {
        const updated = { ...curr };
        for (const id of changed) updated[id] = now;
        return updated;
      });

      const timer = window.setTimeout(() => {
        setRecentlyChangedSeatIds((curr) => {
          const cleaned = { ...curr };
          for (const id of changed) {
            if (cleaned[id] === now) delete cleaned[id];
          }
          return cleaned;
        });
      }, 2600);

      return () => window.clearTimeout(timer);
    }
  }, [state.seats]);

  // Cross-tab BroadcastChannel + localStorage event listener
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = channel;
      channel.onmessage = (event) => {
        const incoming = event.data as LibraryPersistedState | undefined;
        if (incoming && Array.isArray(incoming.seats)) {
          setState(incoming);
        }
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as LibraryPersistedState;
          if (parsed && Array.isArray(parsed.seats)) {
            setState(parsed);
          }
        } catch {
          // ignore malformed storage payload
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      if (channel) {
        channel.close();
        channelRef.current = null;
      }
    };
  }, []);

  const commitState = useCallback(
    (updater: (prev: LibraryPersistedState) => LibraryPersistedState) => {
      setState((prev) => {
        const next = updater(prev);
        const stamped: LibraryPersistedState = {
          ...next,
          lastSyncAt: new Date().toISOString(),
        };
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
        } catch {
          // ignore storage quota errors
        }
        try {
          channelRef.current?.postMessage(stamped);
        } catch {
          // ignore broadcast errors
        }
        return stamped;
      });
    },
    []
  );

  const appendEvents = (existing: SensorEvent[], added: SensorEvent[]): SensorEvent[] =>
    [...added, ...existing].slice(0, MAX_EVENTS);

  const updateSingleSeat = useCallback(
    (
      seatId: string,
      mutate: (seat: SeatRecord, nowIso: string) => {
        nextSeat: SeatRecord;
        event?: Omit<SensorEvent, 'id' | 'timestamp'>;
      }
    ) => {
      commitState((prev) => {
        const nowIso = new Date().toISOString();
        let createdEvent: SensorEvent | null = null;

        const seats = prev.seats.map((seat) => {
          if (seat.id !== seatId) return seat;
          const { nextSeat, event } = mutate(seat, nowIso);
          if (event) {
            createdEvent = {
              id: makeEventId(),
              timestamp: nowIso,
              ...event,
            };
          }
          return nextSeat;
        });

        return {
          ...prev,
          seats,
          events: createdEvent ? appendEvents(prev.events, [createdEvent]) : prev.events,
        };
      });
    },
    [commitState]
  );

  const simulateSit = useCallback(
    (seatId: string) => {
      updateSingleSeat(seatId, (seat, nowIso) => {
        const areaName = AREA_NAME_MAP.get(seat.areaId) ?? seat.areaId;
        const nextSeat: SeatRecord = {
          ...seat,
          occupied: true,
          lastUpdated: nowIso,
        };
        const msg = !seat.connected
          ? `Simulated student sat on ${seat.label}, but sensor ${seat.sensorId} is disconnected (remains Unknown)`
          : seat.outOfService
            ? `Physical pressure detected on ${seat.label}, though seat is marked Out of Service`
            : `Seat ${seat.label} became occupied (sensor ${seat.sensorId})`;

        return {
          nextSeat,
          event: {
            type: 'occupied',
            seatId: seat.id,
            seatLabel: seat.label,
            sensorId: seat.sensorId,
            floorId: seat.floorId,
            areaId: seat.areaId,
            areaName,
            message: msg,
          },
        };
      });
    },
    [updateSingleSeat]
  );

  const simulateLeave = useCallback(
    (seatId: string) => {
      updateSingleSeat(seatId, (seat, nowIso) => {
        const areaName = AREA_NAME_MAP.get(seat.areaId) ?? seat.areaId;
        const nextSeat: SeatRecord = {
          ...seat,
          occupied: false,
          lastUpdated: nowIso,
        };
        const msg = !seat.connected
          ? `Simulated occupant left ${seat.label}, but sensor ${seat.sensorId} is disconnected (remains Unknown)`
          : seat.outOfService
            ? `Seat ${seat.label} cleared physically while marked Out of Service`
            : `Seat ${seat.label} became available (sensor ${seat.sensorId})`;

        return {
          nextSeat,
          event: {
            type: 'available',
            seatId: seat.id,
            seatLabel: seat.label,
            sensorId: seat.sensorId,
            floorId: seat.floorId,
            areaId: seat.areaId,
            areaName,
            message: msg,
          },
        };
      });
    },
    [updateSingleSeat]
  );

  const disconnectSensor = useCallback(
    (seatId: string) => {
      updateSingleSeat(seatId, (seat, nowIso) => {
        const areaName = AREA_NAME_MAP.get(seat.areaId) ?? seat.areaId;
        return {
          nextSeat: {
            ...seat,
            connected: false,
            lastUpdated: nowIso,
            warningMessage: seat.outOfService
              ? 'Out of service + ESP32 sensor disconnected'
              : 'ESP32 node disconnected / stale telemetry',
          },
          event: {
            type: 'disconnected',
            seatId: seat.id,
            seatLabel: seat.label,
            sensorId: seat.sensorId,
            floorId: seat.floorId,
            areaId: seat.areaId,
            areaName,
            message: `Sensor ${seat.sensorId} disconnected — Seat ${seat.label} moved to Unknown`,
          },
        };
      });
    },
    [updateSingleSeat]
  );

  const reconnectSensor = useCallback(
    (seatId: string) => {
      updateSingleSeat(seatId, (seat, nowIso) => {
        const areaName = AREA_NAME_MAP.get(seat.areaId) ?? seat.areaId;
        const nextSeat: SeatRecord = {
          ...seat,
          connected: true,
          lastUpdated: nowIso,
          warningMessage: seat.outOfService
            ? 'Marked out of service by administration'
            : undefined,
        };
        const resultingLabel = nextSeat.outOfService
          ? 'Out of Service'
          : nextSeat.occupied
            ? 'Occupied'
            : 'Available';
        return {
          nextSeat,
          event: {
            type: 'reconnected',
            seatId: seat.id,
            seatLabel: seat.label,
            sensorId: seat.sensorId,
            floorId: seat.floorId,
            areaId: seat.areaId,
            areaName,
            message: `Sensor ${seat.sensorId} reconnected — Seat ${seat.label} is now ${resultingLabel}`,
          },
        };
      });
    },
    [updateSingleSeat]
  );

  const markOutOfService = useCallback(
    (seatId: string) => {
      updateSingleSeat(seatId, (seat, nowIso) => {
        const areaName = AREA_NAME_MAP.get(seat.areaId) ?? seat.areaId;
        return {
          nextSeat: {
            ...seat,
            outOfService: true,
            lastUpdated: nowIso,
            warningMessage: 'Marked out of service by administration',
          },
          event: {
            type: 'out_of_service',
            seatId: seat.id,
            seatLabel: seat.label,
            sensorId: seat.sensorId,
            floorId: seat.floorId,
            areaId: seat.areaId,
            areaName,
            message: `Seat ${seat.label} marked Out of Service`,
          },
        };
      });
    },
    [updateSingleSeat]
  );

  const restoreToService = useCallback(
    (seatId: string) => {
      updateSingleSeat(seatId, (seat, nowIso) => {
        const areaName = AREA_NAME_MAP.get(seat.areaId) ?? seat.areaId;
        const nextSeat: SeatRecord = {
          ...seat,
          outOfService: false,
          lastUpdated: nowIso,
          warningMessage: !seat.connected
            ? 'ESP32 node disconnected / stale telemetry'
            : undefined,
        };
        const restoredStatus = !nextSeat.connected
          ? 'Unknown (sensor disconnected)'
          : nextSeat.occupied
            ? 'Occupied'
            : 'Available';
        return {
          nextSeat,
          event: {
            type: 'restored',
            seatId: seat.id,
            seatLabel: seat.label,
            sensorId: seat.sensorId,
            floorId: seat.floorId,
            areaId: seat.areaId,
            areaName,
            message: `Seat ${seat.label} restored to service (${restoredStatus})`,
          },
        };
      });
    },
    [updateSingleSeat]
  );

  const triggerRandomChanges = useCallback(
    (count = 8) => {
      commitState((prev) => {
        const nowIso = new Date().toISOString();
        const eligible = prev.seats.filter((s) => s.connected && !s.outOfService);
        if (eligible.length === 0) return prev;

        const shuffled = [...eligible].sort(() => Math.random() - 0.5);
        const pickedIds = new Set(shuffled.slice(0, Math.min(count, shuffled.length)).map((s) => s.id));
        const newEvents: SensorEvent[] = [];

        const seats = prev.seats.map((seat) => {
          if (!pickedIds.has(seat.id)) return seat;
          const nextOccupied = !seat.occupied;
          const areaName = AREA_NAME_MAP.get(seat.areaId) ?? seat.areaId;
          newEvents.push({
            id: makeEventId(),
            timestamp: nowIso,
            type: nextOccupied ? 'occupied' : 'available',
            seatId: seat.id,
            seatLabel: seat.label,
            sensorId: seat.sensorId,
            floorId: seat.floorId,
            areaId: seat.areaId,
            areaName,
            message: `Seat ${seat.label} became ${nextOccupied ? 'occupied' : 'available'} (random simulation)`,
          });
          return {
            ...seat,
            occupied: nextOccupied,
            lastUpdated: nowIso,
          };
        });

        return {
          ...prev,
          seats,
          events: appendEvents(prev.events, newEvents),
        };
      });
    },
    [commitState]
  );

  const simulateTrafficWave = useCallback(
    (arrivals: number, departures: number, label = 'Simulated arrival & departure wave') => {
      commitState((prev) => {
        const nowIso = new Date().toISOString();
        const availablePool = prev.seats
          .filter((s) => s.connected && !s.outOfService && !s.occupied)
          .sort(() => Math.random() - 0.5)
          .slice(0, arrivals);
        const occupiedPool = prev.seats
          .filter((s) => s.connected && !s.outOfService && s.occupied)
          .sort(() => Math.random() - 0.5)
          .slice(0, departures);

        const arriveIds = new Set(availablePool.map((s) => s.id));
        const departIds = new Set(occupiedPool.map((s) => s.id));
        const newEvents: SensorEvent[] = [];

        const seats = prev.seats.map((seat) => {
          if (arriveIds.has(seat.id)) {
            newEvents.push({
              id: makeEventId(),
              timestamp: nowIso,
              type: 'occupied',
              seatId: seat.id,
              seatLabel: seat.label,
              sensorId: seat.sensorId,
              floorId: seat.floorId,
              areaId: seat.areaId,
              areaName: AREA_NAME_MAP.get(seat.areaId),
              message: `Seat ${seat.label} became occupied`,
            });
            return { ...seat, occupied: true, lastUpdated: nowIso };
          }
          if (departIds.has(seat.id)) {
            newEvents.push({
              id: makeEventId(),
              timestamp: nowIso,
              type: 'available',
              seatId: seat.id,
              seatLabel: seat.label,
              sensorId: seat.sensorId,
              floorId: seat.floorId,
              areaId: seat.areaId,
              areaName: AREA_NAME_MAP.get(seat.areaId),
              message: `Seat ${seat.label} became available`,
            });
            return { ...seat, occupied: false, lastUpdated: nowIso };
          }
          return seat;
        });

        const summaryEvent: SensorEvent = {
          id: makeEventId(),
          timestamp: nowIso,
          type: 'simulation',
          message: `${label}: +${arriveIds.size} occupied, -${departIds.size} freed`,
        };

        return {
          ...prev,
          seats,
          events: appendEvents(prev.events, [summaryEvent, ...newEvents.slice(0, 10)]),
        };
      });
    },
    [commitState]
  );

  const fillArea = useCallback(
    (areaId: string) => {
      commitState((prev) => {
        const nowIso = new Date().toISOString();
        let count = 0;
        const seats = prev.seats.map((seat) => {
          if (seat.areaId === areaId && seat.connected && !seat.outOfService && !seat.occupied) {
            count += 1;
            return { ...seat, occupied: true, lastUpdated: nowIso };
          }
          return seat;
        });
        if (count === 0) return prev;
        const areaName = AREA_NAME_MAP.get(areaId) ?? areaId;
        const evt: SensorEvent = {
          id: makeEventId(),
          timestamp: nowIso,
          type: 'simulation',
          areaId,
          areaName,
          message: `Simulated full occupancy in ${areaName} (${count} available seats occupied)`,
        };
        return {
          ...prev,
          seats,
          events: appendEvents(prev.events, [evt]),
        };
      });
    },
    [commitState]
  );

  const clearArea = useCallback(
    (areaId: string) => {
      commitState((prev) => {
        const nowIso = new Date().toISOString();
        let count = 0;
        const seats = prev.seats.map((seat) => {
          if (seat.areaId === areaId && seat.connected && !seat.outOfService && seat.occupied) {
            count += 1;
            return { ...seat, occupied: false, lastUpdated: nowIso };
          }
          return seat;
        });
        if (count === 0) return prev;
        const areaName = AREA_NAME_MAP.get(areaId) ?? areaId;
        const evt: SensorEvent = {
          id: makeEventId(),
          timestamp: nowIso,
          type: 'simulation',
          areaId,
          areaName,
          message: `Cleared occupancy in ${areaName} (${count} seats became available)`,
        };
        return {
          ...prev,
          seats,
          events: appendEvents(prev.events, [evt]),
        };
      });
    },
    [commitState]
  );

  const reconnectAllSensors = useCallback(() => {
    commitState((prev) => {
      const nowIso = new Date().toISOString();
      let count = 0;
      const seats = prev.seats.map((seat) => {
        if (!seat.connected) {
          count += 1;
          return {
            ...seat,
            connected: true,
            lastUpdated: nowIso,
            warningMessage: seat.outOfService
              ? 'Marked out of service by administration'
              : undefined,
          };
        }
        return seat;
      });
      if (count === 0) return prev;
      const evt: SensorEvent = {
        id: makeEventId(),
        timestamp: nowIso,
        type: 'reconnected',
        message: `Reconnected all ${count} offline ESP32 sensor nodes`,
      };
      return {
        ...prev,
        seats,
        events: appendEvents(prev.events, [evt]),
      };
    });
  }, [commitState]);

  const resetSimulation = useCallback(() => {
    commitState((prev) => {
      const fresh = createInitialLibraryState();
      const resetEvent: SensorEvent = {
        id: makeEventId(),
        timestamp: new Date().toISOString(),
        type: 'simulation',
        message: 'Simulation reset to baseline LPU Central Library demonstration state',
      };
      return {
        ...fresh,
        savedAreaIds: prev.savedAreaIds,
        events: [resetEvent, ...fresh.events],
      };
    });
  }, [commitState]);

  const toggleSavedArea = useCallback(
    (areaId: string) => {
      commitState((prev) => {
        const exists = prev.savedAreaIds.includes(areaId);
        const savedAreaIds = exists
          ? prev.savedAreaIds.filter((id) => id !== areaId)
          : [...prev.savedAreaIds, areaId];
        return {
          ...prev,
          savedAreaIds,
        };
      });
    },
    [commitState]
  );

  const addAnnouncement = useCallback(
    (input: {
      title: string;
      category: AnnouncementCategory;
      severity: AnnouncementSeverity;
      affectedFloorId?: string;
      affectedAreaId?: string;
      message: string;
    }) => {
      commitState((prev) => {
        const nowIso = new Date().toISOString();
        const ann: LibraryAnnouncement = {
          id: `ann-${Date.now()}`,
          title: input.title.trim(),
          category: input.category,
          severity: input.severity,
          affectedFloorId: input.affectedFloorId || undefined,
          affectedAreaId: input.affectedAreaId || undefined,
          message: input.message.trim(),
          createdAt: nowIso,
          active: true,
        };
        const evt: SensorEvent = {
          id: makeEventId(),
          timestamp: nowIso,
          type: 'announcement',
          floorId: ann.affectedFloorId,
          areaId: ann.affectedAreaId,
          message: `Published library update: "${ann.title}"`,
        };
        return {
          ...prev,
          announcements: [ann, ...prev.announcements],
          events: appendEvents(prev.events, [evt]),
        };
      });
    },
    [commitState]
  );

  const toggleAnnouncementActive = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        announcements: prev.announcements.map((a) =>
          a.id === id ? { ...a, active: !a.active } : a
        ),
      }));
    },
    [commitState]
  );

  const deleteAnnouncement = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== id),
      }));
    },
    [commitState]
  );

  return {
    state,
    recentlyChangedSeatIds,
    actions: {
      simulateSit,
      simulateLeave,
      disconnectSensor,
      reconnectSensor,
      markOutOfService,
      restoreToService,
      triggerRandomChanges,
      simulateTrafficWave,
      fillArea,
      clearArea,
      reconnectAllSensors,
      resetSimulation,
      toggleSavedArea,
      addAnnouncement,
      toggleAnnouncementActive,
      deleteAnnouncement,
    },
  };
}
