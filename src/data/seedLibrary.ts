import {
  Floor,
  LibraryAnnouncement,
  LibraryPersistedState,
  SeatRecord,
  SensorEvent,
  StudyArea,
  StudyZoneGroup,
} from '../types/library';

export const FLOORS: Floor[] = [
  {
    id: 'floor-1',
    number: 1,
    name: 'Floor 1 — Ground Commons & Collaborative Hub',
    shortName: 'Floor 1',
    subtitle: 'High-activity entry level, peer tables & express desks',
    description:
      'Accessible entry level near library circulation and print services. Mix of open reading tables and active discussion pods.',
  },
  {
    id: 'floor-2',
    number: 2,
    name: 'Floor 2 — Quiet Academic Zone & Digital Wing',
    shortName: 'Floor 2',
    subtitle: 'High-demand quiet carrels with full desk power',
    description:
      'Popular academic study level featuring power-equipped silent carrels, digital reference desks, and enclosed study booths.',
  },
  {
    id: 'floor-3',
    number: 3,
    name: 'Floor 3 — Deep Focus & Research Floor',
    shortName: 'Floor 3',
    subtitle: 'Acoustic quiet zones, thesis carrels & seminar room',
    description:
      'Low-noise research environment tailored for sustained concentration, exam preparation, and small academic seminar groups.',
  },
  {
    id: 'floor-4',
    number: 4,
    name: 'Floor 4 — Innovation Studios & Skyline Alcove',
    shortName: 'Floor 4',
    subtitle: 'Project discussion studios, brainstorm loft & quiet alcove',
    description:
      'Upper-level flexible spaces combining team project studios with a bright quiet alcove overlooking campus.',
  },
];

interface AreaBluePrint {
  area: Omit<StudyArea, 'zones'>;
  zones: Array<{
    id: string;
    name: string;
    prefix: string;
    count: number;
    hasPower: boolean;
    /** Explicit condition codes per index: 'A'=available, 'O'=occupied, 'U'=unknown, 'M'=out_of_service */
    pattern: string[];
  }>;
}

const BLUEPRINTS: AreaBluePrint[] = [
  // ================= FLOOR 1 =================
  {
    area: {
      id: 'f1-central-hall',
      floorId: 'floor-1',
      name: 'Central Reading Hall',
      category: 'Open Reading Hall',
      studyType: 'individual',
      environment: 'quiet',
      noiseLevelLabel: 'Quiet Reading',
      description:
        'Traditional long wooden reading tables for textbook reading and offline study. Limited perimeter outlets only.',
      suitabilityNote:
        'Best for textbook reading and focused solo review without needing continuous laptop charging.',
      facilities: {
        charging: false,
        wifi: true,
        whiteboard: false,
        screen: false,
        deskLamp: false,
        acousticZone: false,
        accessible: true,
      },
      layoutStyle: 'reading_tables',
    },
    zones: [
      {
        id: 'f1-ch-west',
        name: 'West Reading Table (Seats 1–8)',
        prefix: '1C',
        count: 8,
        hasPower: false,
        pattern: ['O', 'O', 'A', 'O', 'O', 'A', 'O', 'A'],
      },
      {
        id: 'f1-ch-center',
        name: 'Center Reading Table (Seats 9–16)',
        prefix: '1C',
        count: 8,
        hasPower: false,
        pattern: ['O', 'O', 'O', 'A', 'O', 'U', 'O', 'A'],
      },
      {
        id: 'f1-ch-east',
        name: 'East Reading Table (Seats 17–24)',
        prefix: '1C',
        count: 8,
        hasPower: false,
        pattern: ['A', 'O', 'O', 'O', 'A', 'O', 'A', 'M'],
      },
    ],
  },
  {
    area: {
      id: 'f1-peer-commons',
      floorId: 'floor-1',
      name: 'Peer Collaboration Commons',
      category: 'Collaborative Open Zone',
      studyType: 'group',
      environment: 'collaborative',
      noiseLevelLabel: 'Discussion Friendly',
      description:
        'Three 6-seat collaborative tables equipped with shared power strips and mobile whiteboards.',
      suitabilityNote:
        'Ideal for 3–6 student peer assignments, coding sprints, and group exam prep.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: true,
        screen: false,
        deskLamp: false,
        acousticZone: false,
        accessible: true,
      },
      recommendedGroupSize: { min: 3, max: 6 },
      layoutStyle: 'clusters',
    },
    zones: [
      {
        id: 'f1-pc-t1',
        name: 'Collaboration Table 1',
        prefix: '1P',
        count: 6,
        hasPower: true,
        pattern: ['O', 'O', 'O', 'O', 'O', 'O'],
      },
      {
        id: 'f1-pc-t2',
        name: 'Collaboration Table 2',
        prefix: '1P',
        count: 6,
        hasPower: true,
        pattern: ['O', 'O', 'A', 'A', 'A', 'A'],
      },
      {
        id: 'f1-pc-t3',
        name: 'Collaboration Table 3',
        prefix: '1P',
        count: 6,
        hasPower: true,
        pattern: ['O', 'O', 'O', 'O', 'A', 'A'],
      },
    ],
  },
  {
    area: {
      id: 'f1-innovation-pod',
      floorId: 'floor-1',
      name: 'Discussion Pod 104',
      category: 'Group Discussion Room',
      studyType: 'group',
      environment: 'collaborative',
      noiseLevelLabel: 'Enclosed Discussion',
      description:
        'Glass-walled discussion room with an 8-seat conference table, presentation display, and whiteboard.',
      suitabilityNote:
        'Suited for 4–8 student team presentations and Design Thinking workshops.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: true,
        screen: true,
        deskLamp: false,
        acousticZone: true,
        accessible: true,
      },
      recommendedGroupSize: { min: 4, max: 8 },
      layoutStyle: 'discussion_pod',
    },
    zones: [
      {
        id: 'f1-pod-104',
        name: 'Pod 104 Conference Table',
        prefix: 'P1',
        count: 8,
        hasPower: true,
        pattern: ['A', 'A', 'A', 'A', 'A', 'A', 'O', 'O'],
      },
    ],
  },
  {
    area: {
      id: 'f1-express-zone',
      floorId: 'floor-1',
      name: 'Express Study & Print Counter',
      category: 'Quick-Access Study Bar',
      studyType: 'individual',
      environment: 'collaborative',
      noiseLevelLabel: 'Moderate Activity',
      description:
        'High-top counter seats near the circulation desk and print kiosks for quick laptop tasks.',
      suitabilityNote:
        'Convenient for short 30–60 minute sessions between lectures.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: false,
        screen: false,
        deskLamp: false,
        acousticZone: false,
        accessible: false,
      },
      layoutStyle: 'carrels',
    },
    zones: [
      {
        id: 'f1-exp-bar',
        name: 'Counter Bay (Seats 1–12)',
        prefix: '1E',
        count: 12,
        hasPower: true,
        pattern: ['O', 'O', 'O', 'A', 'O', 'O', 'A', 'O', 'O', 'A', 'O', 'A'],
      },
    ],
  },

  // ================= FLOOR 2 (Peak Demand) =================
  {
    area: {
      id: 'f2-silent-carrels',
      floorId: 'floor-2',
      name: 'Silent Carrel Wing (North)',
      category: 'Individual Quiet Carrels',
      studyType: 'individual',
      environment: 'quiet',
      noiseLevelLabel: 'Silent Zone',
      description:
        'Partitioned individual study carrels with dedicated power sockets, task lamps, and strict silent policy.',
      suitabilityNote:
        'Top choice for solo deep study with a laptop. Often reaches near-full capacity during daytime hours.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: false,
        screen: false,
        deskLamp: true,
        acousticZone: true,
        accessible: true,
      },
      layoutStyle: 'carrels',
    },
    zones: [
      {
        id: 'f2-sc-bay-a',
        name: 'North Window Carrels (1–10)',
        prefix: '2N',
        count: 10,
        hasPower: true,
        pattern: ['O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O'],
      },
      {
        id: 'f2-sc-bay-b',
        name: 'Inner Acoustic Carrels (11–20)',
        prefix: '2N',
        count: 10,
        hasPower: true,
        // 2N-18 is Available (Green), 2N-19 is Unknown (Amber), 2N-20 is Out of Service (Grey)
        pattern: ['O', 'O', 'O', 'O', 'O', 'O', 'O', 'A', 'U', 'M'],
      },
    ],
  },
  {
    area: {
      id: 'f2-digital-lounge',
      floorId: 'floor-2',
      name: 'Digital Reference & Laptop Lounge',
      category: 'Quiet Tech Zone',
      studyType: 'individual',
      environment: 'quiet',
      noiseLevelLabel: 'Quiet Zone',
      description:
        'Ergonomic individual laptop workstations with dual power outlets and high-density campus Wi-Fi access points.',
      suitabilityNote:
        'Designed for coding, research databases, and online coursework.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: false,
        screen: false,
        deskLamp: false,
        acousticZone: true,
        accessible: true,
      },
      layoutStyle: 'reading_tables',
    },
    zones: [
      {
        id: 'f2-dl-row1',
        name: 'Workstation Row A',
        prefix: '2D',
        count: 8,
        hasPower: true,
        pattern: ['O', 'O', 'O', 'O', 'O', 'O', 'O', 'A'],
      },
      {
        id: 'f2-dl-row2',
        name: 'Workstation Row B',
        prefix: '2D',
        count: 8,
        hasPower: true,
        pattern: ['O', 'O', 'O', 'O', 'O', 'O', 'U', 'A'],
      },
    ],
  },
  {
    area: {
      id: 'f2-academic-booths',
      floorId: 'floor-2',
      name: 'Academic Study Booths (2A & 2B)',
      category: 'Semi-Enclosed Group Booths',
      studyType: 'group',
      environment: 'collaborative',
      noiseLevelLabel: 'Low-Volume Group',
      description:
        'Two semi-acoustic 5-person booths positioned near the stairwell for quick group check-ins.',
      suitabilityNote:
        'Good for 2–5 students reviewing notes or collaborating quietly.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: true,
        screen: false,
        deskLamp: false,
        acousticZone: true,
        accessible: false,
      },
      recommendedGroupSize: { min: 2, max: 5 },
      layoutStyle: 'booths',
    },
    zones: [
      {
        id: 'f2-booth-a',
        name: 'Booth 2A (5-Seat)',
        prefix: '2B',
        count: 5,
        hasPower: true,
        pattern: ['O', 'O', 'O', 'O', 'O'],
      },
      {
        id: 'f2-booth-b',
        name: 'Booth 2B (5-Seat)',
        prefix: '2B',
        count: 5,
        hasPower: true,
        pattern: ['O', 'O', 'A', 'A', 'A'],
      },
    ],
  },

  // ================= FLOOR 3 (Calm Research & Reliable Alternatives) =================
  {
    area: {
      id: 'f3-deep-silence',
      floorId: 'floor-3',
      name: 'Deep Silence Reading Room',
      category: 'Acoustic Quiet Hall',
      studyType: 'individual',
      environment: 'quiet',
      noiseLevelLabel: 'Silent Zone',
      description:
        'Sound-treated individual desks with integrated charging, generous desk width, and calm overhead lighting.',
      suitabilityNote:
        'Strong alternative when Floor 2 quiet carrels are full — spacious with consistent charging access.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: false,
        screen: false,
        deskLamp: true,
        acousticZone: true,
        accessible: true,
      },
      layoutStyle: 'carrels',
    },
    zones: [
      {
        id: 'f3-ds-west',
        name: 'Acoustic Bay West (1–11)',
        prefix: '3S',
        count: 11,
        hasPower: true,
        pattern: ['O', 'O', 'A', 'A', 'O', 'A', 'A', 'O', 'A', 'A', 'A'],
      },
      {
        id: 'f3-ds-east',
        name: 'Acoustic Bay East (12–22)',
        prefix: '3S',
        count: 11,
        hasPower: true,
        pattern: ['O', 'A', 'O', 'A', 'U', 'A', 'O', 'A', 'O', 'A', 'A'],
      },
    ],
  },
  {
    area: {
      id: 'f3-pg-carrels',
      floorId: 'floor-3',
      name: 'Postgraduate & Thesis Carrels',
      category: 'Research Study Bays',
      studyType: 'individual',
      environment: 'quiet',
      noiseLevelLabel: 'Silent Research',
      description:
        'Extra-deep research carrels with individual task lamps, power outlets, and minimal foot traffic.',
      suitabilityNote:
        'Open to all students seeking distraction-free long study sessions.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: false,
        screen: false,
        deskLamp: true,
        acousticZone: true,
        accessible: false,
      },
      layoutStyle: 'carrels',
    },
    zones: [
      {
        id: 'f3-pg-row1',
        name: 'Research Row 1 (1–7)',
        prefix: '3R',
        count: 7,
        hasPower: true,
        pattern: ['O', 'A', 'A', 'O', 'A', 'A', 'A'],
      },
      {
        id: 'f3-pg-row2',
        name: 'Research Row 2 (8–14)',
        prefix: '3R',
        count: 7,
        hasPower: true,
        pattern: ['O', 'A', 'A', 'O', 'A', 'A', 'M'],
      },
    ],
  },
  {
    area: {
      id: 'f3-seminar-room',
      floorId: 'floor-3',
      name: 'Group Seminar Room 302',
      category: 'Group Discussion Room',
      studyType: 'group',
      environment: 'collaborative',
      noiseLevelLabel: 'Enclosed Discussion',
      description:
        'Enclosed seminar room equipped with an interactive projector, whiteboard wall, and 8-person table.',
      suitabilityNote:
        'Ideal for 3–8 students practicing presentations or working on capstone deliverables.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: true,
        screen: true,
        deskLamp: false,
        acousticZone: true,
        accessible: true,
      },
      recommendedGroupSize: { min: 3, max: 8 },
      layoutStyle: 'discussion_pod',
    },
    zones: [
      {
        id: 'f3-sr-302',
        name: 'Room 302 Seminar Table',
        prefix: 'R3',
        count: 8,
        hasPower: true,
        pattern: ['O', 'O', 'A', 'A', 'A', 'A', 'A', 'A'],
      },
    ],
  },
  {
    area: {
      id: 'f3-window-gallery',
      floorId: 'floor-3',
      name: 'Window Study Gallery',
      category: 'Daylight Quiet Desks',
      studyType: 'individual',
      environment: 'quiet',
      noiseLevelLabel: 'Quiet Zone',
      description:
        'Single-row window-facing desks with natural daylight, under-desk power strips, and campus views.',
      suitabilityNote:
        'Preferred by students who enjoy natural light in a calm, quiet setting.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: false,
        screen: false,
        deskLamp: false,
        acousticZone: false,
        accessible: true,
      },
      layoutStyle: 'reading_tables',
    },
    zones: [
      {
        id: 'f3-wg-panoramic',
        name: 'Panoramic Window Counter (1–12)',
        prefix: '3W',
        count: 12,
        hasPower: true,
        pattern: ['O', 'A', 'A', 'O', 'A', 'A', 'O', 'A', 'A', 'O', 'A', 'A'],
      },
    ],
  },

  // ================= FLOOR 4 (Spacious Upper Level) =================
  {
    area: {
      id: 'f4-capstone-studio',
      floorId: 'floor-4',
      name: 'Capstone Discussion Studio 401',
      category: 'Group Project Studio',
      studyType: 'group',
      environment: 'collaborative',
      noiseLevelLabel: 'Enclosed Discussion',
      description:
        'Large team room with dual whiteboards, HDMI smartboard, and floor-box power outlets.',
      suitabilityNote:
        'Great for 4–10 person engineering, design, or case-study teams.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: true,
        screen: true,
        deskLamp: false,
        acousticZone: true,
        accessible: true,
      },
      recommendedGroupSize: { min: 4, max: 10 },
      layoutStyle: 'discussion_pod',
    },
    zones: [
      {
        id: 'f4-cap-401',
        name: 'Studio 401 Main Table',
        prefix: 'S4',
        count: 10,
        hasPower: true,
        pattern: ['O', 'O', 'A', 'A', 'A', 'A', 'A', 'A', 'A', 'A'],
      },
    ],
  },
  {
    area: {
      id: 'f4-brainstorm-loft',
      floorId: 'floor-4',
      name: 'Collaborative Brainstorm Loft',
      category: 'Flexible Group Tables',
      studyType: 'group',
      environment: 'collaborative',
      noiseLevelLabel: 'Active Collaboration',
      description:
        'Four 4-seat modular pods with writable surfaces and overhead power drops.',
      suitabilityNote:
        'Flexible seating for 2–4 person study teams without needing a closed room.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: true,
        screen: false,
        deskLamp: false,
        acousticZone: false,
        accessible: true,
      },
      recommendedGroupSize: { min: 2, max: 4 },
      layoutStyle: 'clusters',
    },
    zones: [
      {
        id: 'f4-bl-p1',
        name: 'Loft Pod A',
        prefix: '4L',
        count: 4,
        hasPower: true,
        pattern: ['O', 'O', 'O', 'O'],
      },
      {
        id: 'f4-bl-p2',
        name: 'Loft Pod B',
        prefix: '4L',
        count: 4,
        hasPower: true,
        pattern: ['A', 'A', 'A', 'A'],
      },
      {
        id: 'f4-bl-p3',
        name: 'Loft Pod C',
        prefix: '4L',
        count: 4,
        hasPower: true,
        pattern: ['A', 'A', 'A', 'U'],
      },
      {
        id: 'f4-bl-p4',
        name: 'Loft Pod D',
        prefix: '4L',
        count: 4,
        hasPower: true,
        pattern: ['A', 'A', 'A', 'A'],
      },
    ],
  },
  {
    area: {
      id: 'f4-skyline-alcove',
      floorId: 'floor-4',
      name: 'Skyline Quiet Study Alcove',
      category: 'Quiet Individual Alcove',
      studyType: 'individual',
      environment: 'quiet',
      noiseLevelLabel: 'Quiet Zone',
      description:
        'Bright top-floor quiet alcove with individual study desks, warm task lamps, and full charging access.',
      suitabilityNote:
        'Peaceful upper-floor fallback when lower quiet wings are busy.',
      facilities: {
        charging: true,
        wifi: true,
        whiteboard: false,
        screen: false,
        deskLamp: true,
        acousticZone: true,
        accessible: true,
      },
      layoutStyle: 'carrels',
    },
    zones: [
      {
        id: 'f4-sa-row',
        name: 'Skyline Desks (1–12)',
        prefix: '4S',
        count: 12,
        hasPower: true,
        pattern: ['O', 'A', 'A', 'O', 'A', 'A', 'A', 'O', 'A', 'A', 'A', 'A'],
      },
    ],
  },
];

export const STUDY_AREAS: StudyArea[] = BLUEPRINTS.map((bp) => {
  let areaSeatCounter = 1;
  const zones: StudyZoneGroup[] = bp.zones.map((z) => {
    const seatIds: string[] = [];
    for (let i = 0; i < z.count; i += 1) {
      const padded = String(areaSeatCounter).padStart(2, '0');
      seatIds.push(`${bp.area.id}__${z.prefix}-${padded}`);
      areaSeatCounter += 1;
    }
    return {
      id: z.id,
      name: z.name,
      seatIds,
    };
  });
  return {
    ...bp.area,
    zones,
  };
});

export function buildInitialSeats(): SeatRecord[] {
  const now = Date.now();
  const seats: SeatRecord[] = [];
  let sensorNumber = 1001;

  for (const bp of BLUEPRINTS) {
    let areaSeatCounter = 1;
    for (const zone of bp.zones) {
      for (let i = 0; i < zone.count; i += 1) {
        const padded = String(areaSeatCounter).padStart(2, '0');
        const label = `${zone.prefix}-${padded}`;
        const id = `${bp.area.id}__${label}`;
        const sensorId = `SEN-${sensorNumber}`;
        sensorNumber += 1;
        areaSeatCounter += 1;

        const code = zone.pattern[i] ?? 'A';
        const occupied = code === 'O';
        const connected = code !== 'U';
        const outOfService = code === 'M';
        // Stagger timestamps slightly so telemetry looks authentic
        const offsetMs = ((sensorNumber % 17) + 1) * 45_000;
        const lastUpdated = new Date(now - offsetMs).toISOString();

        seats.push({
          id,
          label,
          sensorId,
          floorId: bp.area.floorId,
          areaId: bp.area.id,
          zoneName: zone.name,
          hasPower: zone.hasPower,
          occupied,
          connected,
          outOfService,
          lastUpdated,
          warningMessage: !connected
            ? 'ESP32 node heartbeat timeout (simulated offline sensor)'
            : outOfService
              ? 'Marked out of service for desk maintenance'
              : undefined,
        });
      }
    }
  }

  return seats;
}

export function buildInitialAnnouncements(): LibraryAnnouncement[] {
  const now = Date.now();
  return [
    {
      id: 'ann-1',
      title: 'Floor 2 Quiet Wing Peak-Hour Advisory',
      category: 'notice',
      severity: 'info',
      affectedFloorId: 'floor-2',
      affectedAreaId: 'f2-silent-carrels',
      message:
        'Floor 2 Silent Carrels typically reach high occupancy between 11:00 AM and 5:00 PM. Check Floor 3 Deep Silence Reading Room or Floor 4 Skyline Alcove for confirmed quiet seats with charging.',
      createdAt: new Date(now - 35 * 60_000).toISOString(),
      active: true,
    },
    {
      id: 'ann-2',
      title: 'Minor Power Outlet Maintenance — Carrel 2N-20 & 3R-14',
      category: 'maintenance',
      severity: 'warning',
      affectedFloorId: 'floor-2',
      affectedAreaId: 'f2-silent-carrels',
      message:
        'Individual seats 2N-20 (Floor 2), 3R-14 (Floor 3), and 1C-24 (Floor 1) are temporarily marked Out of Service while electrical sockets are inspected.',
      createdAt: new Date(now - 2 * 3600_000).toISOString(),
      active: true,
    },
    {
      id: 'ann-3',
      title: 'Mid-Term Extended Quiet Hours',
      category: 'hours',
      severity: 'info',
      message:
        'Illustrative Prototype Schedule: Central Library study floors remain open until 11:30 PM Monday–Saturday during academic review week.',
      createdAt: new Date(now - 5 * 3600_000).toISOString(),
      active: true,
    },
    {
      id: 'ann-4',
      title: 'Design Thinking Peer Showcase Setup — Floor 1 Atrium Edge',
      category: 'event',
      severity: 'info',
      affectedFloorId: 'floor-1',
      message:
        'Mild conversational noise expected near Floor 1 Peer Collaboration Commons between 2:00 PM and 4:00 PM.',
      createdAt: new Date(now - 8 * 3600_000).toISOString(),
      active: true,
    },
  ];
}

export function buildInitialEvents(): SensorEvent[] {
  const now = Date.now();
  return [
    {
      id: 'evt-seed-1',
      timestamp: new Date(now - 120_000).toISOString(),
      type: 'occupied',
      seatId: 'f2-silent-carrels__2N-17',
      seatLabel: '2N-17',
      sensorId: 'SEN-1079',
      floorId: 'floor-2',
      areaId: 'f2-silent-carrels',
      areaName: 'Silent Carrel Wing (North)',
      message: 'Seat 2N-17 became occupied (pressure threshold crossed)',
    },
    {
      id: 'evt-seed-2',
      timestamp: new Date(now - 240_000).toISOString(),
      type: 'disconnected',
      seatId: 'f2-silent-carrels__2N-19',
      seatLabel: '2N-19',
      sensorId: 'SEN-1081',
      floorId: 'floor-2',
      areaId: 'f2-silent-carrels',
      areaName: 'Silent Carrel Wing (North)',
      message: 'Sensor SEN-1081 disconnected — Seat 2N-19 moved to Unknown',
    },
    {
      id: 'evt-seed-3',
      timestamp: new Date(now - 420_000).toISOString(),
      type: 'out_of_service',
      seatId: 'f2-silent-carrels__2N-20',
      seatLabel: '2N-20',
      sensorId: 'SEN-1082',
      floorId: 'floor-2',
      areaId: 'f2-silent-carrels',
      areaName: 'Silent Carrel Wing (North)',
      message: 'Seat 2N-20 marked Out of Service by library administration',
    },
    {
      id: 'evt-seed-4',
      timestamp: new Date(now - 600_000).toISOString(),
      type: 'available',
      seatId: 'f3-deep-silence__3S-03',
      seatLabel: '3S-03',
      sensorId: 'SEN-1111',
      floorId: 'floor-3',
      areaId: 'f3-deep-silence',
      areaName: 'Deep Silence Reading Room',
      message: 'Seat 3S-03 became available (occupant departed)',
    },
  ];
}

export function createInitialLibraryState(): LibraryPersistedState {
  return {
    version: 1,
    lastSyncAt: new Date().toISOString(),
    seats: buildInitialSeats(),
    events: buildInitialEvents(),
    announcements: buildInitialAnnouncements(),
    savedAreaIds: ['f3-deep-silence'],
  };
}
