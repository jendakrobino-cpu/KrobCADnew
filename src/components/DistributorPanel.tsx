import { useStore } from '@/store/useStore';
import { generateId } from '@/lib/utils';
import { RefreshCw } from 'lucide-react';
import { resolveLanguage } from '@/utils/translations';

export function getNetworkWireSystem(is3Phase: boolean, system: string): string {
  const sys = system || 'TN-C-S';
  if (sys === 'TN-C') {
    return is3Phase ? '3+PEN' : '1+PEN';
  }
  if (sys === 'IT') {
    return is3Phase ? '3+PE' : '1+PE';
  }
  // For TN-C-S, TN-S, TT
  return is3Phase ? '3+PE+N' : '1+PE+N';
}

interface Circuit {
  id: string;
  number: number;
  name: string;
  current: string;
  power: string;
  cable: string;
  phase: string;
  type: 'light' | 'socket';
  connected: boolean;
}

export const DISTRIBUTOR_TRANSLATIONS: Record<string, any> = {
  CZ: {
    title: 'BYTOVÝ ROZVADĚČ',
    updateBtn: 'Aktualizovat',
    firstSheet: '1. list',
    noDistributor: 'Nejprve vložte rozvaděč ve 2D editoru',
    noCircuits: 'Žádné okruhy. Přidejte zásuvky a světla do projektu.',
    generateBtn: 'Vygenerovat z projektu',
    mcb: 'Jistič',
    phase: 'Fáze',
    status: 'STAV',
    connected: 'Připojeno k zařízení',
    disconnected: 'Nepřipojeno — chybí zařízení v projektu',
    load: 'ODB.',
    cable: 'KABEL',
    unassigned: 'Nezařazené',
    lightingPrefix: 'Osvětlení',
    socketsPrefix: 'Zásuvky',
    roomFallback: 'Místnost'
  },
  SK: {
    title: 'BYTOVÝ ROZVÁDZAČ',
    updateBtn: 'Aktualizovať',
    firstSheet: '1. list',
    noDistributor: 'Najprv vložte rozvádzač v 2D editore',
    noCircuits: 'Žiadne okruhy. Pridajte zásuvky a svetlá do projektu.',
    generateBtn: 'Vygenerovať z projektu',
    mcb: 'Istič',
    phase: 'Fáza',
    status: 'STAV',
    connected: 'Pripojené k zariadeniu',
    disconnected: 'Nepripojené — chýba zariadenie v projekte',
    load: 'ODB.',
    cable: 'KÁBEL',
    unassigned: 'Nezaradené',
    lightingPrefix: 'Osvetlenie',
    socketsPrefix: 'Zásuvky',
    roomFallback: 'Miestnosť'
  },
  EN: {
    title: 'CONSUMER UNIT',
    updateBtn: 'Update',
    firstSheet: 'Page 1',
    noDistributor: 'Please insert switchboard in 2D layout first',
    noCircuits: 'No circuits. Add sockets and lights to the project.',
    generateBtn: 'Generate from project',
    mcb: 'Breaker',
    phase: 'Phase',
    status: 'STATUS',
    connected: 'Connected to device',
    disconnected: 'Not connected — missing device in project',
    load: 'LOAD',
    cable: 'CABLE',
    unassigned: 'Unassigned',
    lightingPrefix: 'Lighting',
    socketsPrefix: 'Sockets',
    roomFallback: 'Room'
  },
  DE: {
    title: 'HAUPTVERTEILER',
    updateBtn: 'Aktualisieren',
    firstSheet: 'Blatt 1',
    noDistributor: 'Bitte fügen Sie zuerst einen Verteiler im 2D-Editor hinzu',
    noCircuits: 'Keine Stromkreise. Fügen Sie dem Projekt Steckdosen und Lichter hinzu.',
    generateBtn: 'Aus Projekt generieren',
    mcb: 'Sicherung',
    phase: 'Phase',
    status: 'STATUS',
    connected: 'Mit Gerät verbunden',
    disconnected: 'Nicht verbunden — Gerät fehlt im Projekt',
    load: 'ABG.',
    cable: 'KABEL',
    unassigned: 'Nicht zugewiesen',
    lightingPrefix: 'Beleuchtung',
    socketsPrefix: 'Steckdosen',
    roomFallback: 'Raum'
  },
  FR: {
    title: 'TABLEAU DE RÉPARTITION',
    updateBtn: 'Mettre à jour',
    firstSheet: 'Feuille 1',
    noDistributor: 'Veuillez insérer un tableau de répartition dans l\'éditeur 2D d\'abord',
    noCircuits: 'Aucun circuit. Ajoutez des prises et des lumières au projet.',
    generateBtn: 'Générer depuis le projet',
    mcb: 'Disjoncteur',
    phase: 'Phase',
    status: 'ÉTAT',
    connected: 'Connecté à l\'appareil',
    disconnected: 'Non connecté — appareil manquant dans le projet',
    load: 'DÉP.',
    cable: 'CÂBLE',
    unassigned: 'Non assigné',
    lightingPrefix: 'Éclairage',
    socketsPrefix: 'Prises',
    roomFallback: 'Pièce'
  },
  ES: {
    title: 'CUADRO GENERAL DE MANDO',
    updateBtn: 'Actualizar',
    firstSheet: 'Hoja 1',
    noDistributor: 'Inserte primero un cuadro de distribución en el plano 2D',
    noCircuits: 'Sin circuitos. Añada tomas y luces al proyecto.',
    generateBtn: 'Generar desde proyecto',
    mcb: 'Tornillo',
    phase: 'Fase',
    status: 'ESTADO',
    connected: 'Conectado al dispositivo',
    disconnected: 'No conectado — falta dispositivo en el proyecto',
    load: 'CONS.',
    cable: 'CABLE',
    unassigned: 'Sin asignar',
    lightingPrefix: 'Iluminación',
    socketsPrefix: 'Tomas',
    roomFallback: 'Habitación'
  }
};

export function getLocalizedCircuitName(name: string, t: any): string {
  let cleanName = name;
  let prefix = '';
  if (cleanName.startsWith('Osvětlení ')) {
    prefix = t.lightingPrefix;
    cleanName = cleanName.replace('Osvětlení ', '');
  } else if (cleanName.startsWith('Zásuvky 2 ')) {
    prefix = t.socketsPrefix + ' 2';
    cleanName = cleanName.replace('Zásuvky 2 ', '');
  } else if (cleanName.startsWith('Zásuvky ')) {
    prefix = t.socketsPrefix;
    cleanName = cleanName.replace('Zásuvky ', '');
  }

  // Map common rooms to localized values
  const roomLower = cleanName.toLowerCase();
  let localizedRoom = cleanName;
  if (roomLower === 'kuchyň' || roomLower === 'kuchyn') {
    localizedRoom = t.lightingPrefix === 'Lighting' ? 'Kitchen' : t.lightingPrefix === 'Beleuchtung' ? 'Küche' : t.lightingPrefix === 'Éclairage' ? 'Cuisine' : t.lightingPrefix === 'Iluminación' ? 'Cocina' : t.lightingPrefix === 'Osvetlenie' ? 'Kuchyňa' : 'Kuchyň';
  } else if (roomLower === 'koupelna') {
    localizedRoom = t.lightingPrefix === 'Lighting' ? 'Bathroom' : t.lightingPrefix === 'Beleuchtung' ? 'Badezimmer' : t.lightingPrefix === 'Éclairage' ? 'Salle de bain' : t.lightingPrefix === 'Iluminación' ? 'Baño' : t.lightingPrefix === 'Osvetlenie' ? 'Kúpeľňa' : 'Koupelna';
  } else if (roomLower === 'obývací pokoj' || roomLower === 'obyvaci pokoj' || roomLower === 'obývák') {
    localizedRoom = t.lightingPrefix === 'Lighting' ? 'Living Room' : t.lightingPrefix === 'Beleuchtung' ? 'Wohnzimmer' : t.lightingPrefix === 'Éclairage' ? 'Salon' : t.lightingPrefix === 'Iluminación' ? 'Salón' : t.lightingPrefix === 'Osvetlenie' ? 'Obývacia izba' : 'Obývací pokoj';
  } else if (roomLower === 'ložnice' || roomLower === 'loznice') {
    localizedRoom = t.lightingPrefix === 'Lighting' ? 'Bedroom' : t.lightingPrefix === 'Beleuchtung' ? 'Schlafzimmer' : t.lightingPrefix === 'Éclairage' ? 'Chambre' : t.lightingPrefix === 'Iluminación' ? 'Dormitorio' : t.lightingPrefix === 'Osvetlenie' ? 'Spálňa' : 'Ložnice';
  } else if (roomLower === 'chodba') {
    localizedRoom = t.lightingPrefix === 'Lighting' ? 'Hallway' : t.lightingPrefix === 'Beleuchtung' ? 'Flur' : t.lightingPrefix === 'Éclairage' ? 'Couloir' : t.lightingPrefix === 'Iluminación' ? 'Pasillo' : t.lightingPrefix === 'Osvetlenie' ? 'Chodba' : 'Chodba';
  } else if (roomLower === 'wc' || roomLower === 'toaleta') {
    localizedRoom = t.lightingPrefix === 'Lighting' ? 'Toilet' : t.lightingPrefix === 'Beleuchtung' ? 'WC' : t.lightingPrefix === 'Éclairage' ? 'Toilettes' : t.lightingPrefix === 'Iluminación' ? 'Aseo' : t.lightingPrefix === 'Osvetlenie' ? 'WC' : 'WC';
  } else if (roomLower === 'nezařazené' || roomLower === 'nezarazene') {
    localizedRoom = t.unassigned;
  } else if (roomLower === 'místnost' || roomLower === 'mistnost') {
    localizedRoom = t.roomFallback;
  }

  return prefix ? `${prefix} ${localizedRoom}` : localizedRoom;
}

export function has3Phase(project: any): boolean {
  for (const s of project.sockets || []) {
    if (s.phase === 'L123' || s.phase === 'L3') return true;
  }
  return false;
}

// Find which room a wall-mounted device belongs to — try both directions from wall
function findDeviceRoom(device: any, walls: any[], rooms: any[]): any {
  if (!rooms || rooms.length === 0) return null;

  // Try position directly (for lights which are not on wall)
  for (const room of rooms) {
    if (pointInPolygon(device.position, room.polygon)) return room;
  }

  // For wall-mounted devices: try offset in both directions
  const wall = walls.find((w: any) => w.id === (device.wallId || ''));
  if (!wall) return null;

  const dx = wall.end.x - wall.start.x;
  const dy = wall.end.y - wall.start.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const nx = -dy / len; // CCW normal
  const ny = dx / len;

  // Try +normal (offset into room)
  const p1 = { x: device.position.x + nx * 0.15, y: device.position.y + ny * 0.15 };
  for (const room of rooms) {
    if (pointInPolygon(p1, room.polygon)) return room;
  }

  // Try -normal (other side)
  const p2 = { x: device.position.x - nx * 0.15, y: device.position.y - ny * 0.15 };
  for (const room of rooms) {
    if (pointInPolygon(p2, room.polygon)) return room;
  }

  // Fallback: nearest room by distance
  let bestRoom = null, bestDist = Infinity;
  for (const room of rooms) {
    const d = Math.hypot(room.centroid.x - device.position.x, room.centroid.y - device.position.y);
    if (d < bestDist) { bestDist = d; bestRoom = room; }
  }
  return bestRoom;
}

// Auto-detect circuits from project
export function detectCircuitsFromProject(project: any): Circuit[] {
  const circuits: Circuit[] = [];

  // Group devices by room WITH their actual phase
  const roomData = new Map<string, { name: string; sockets: number; lights: number; switches: number; lightPhase: string; socketPhase: string }>();

  function getPhaseFromDevices(devices: any[]): string {
    if (devices.length === 0) return 'L1';
    const phases = devices.map((d: any) => d.phase || 'L1');
    // Return most common phase (but not L123 — simplify to L1)
    const counts: Record<string, number> = {};
    for (const p of phases) {
      const simple = p === 'L123' ? 'L1' : p;
      counts[simple] = (counts[simple] || 0) + 1;
    }
    let max = 'L1', maxCount = 0;
    for (const [p, c] of Object.entries(counts)) { if (c > maxCount) { max = p; maxCount = c; } }
    return max;
  }

  for (const room of project.rooms || []) {
    // Use findDeviceRoom which tries both directions from wall
    const roomSockets = project.sockets.filter((s: any) => findDeviceRoom(s, project.walls, project.rooms)?.id === room.id);
    const roomLights = project.lights.filter((l: any) => findDeviceRoom(l, project.walls, project.rooms)?.id === room.id);
    const roomSwitches = project.switches.filter((sw: any) => findDeviceRoom(sw, project.walls, project.rooms)?.id === room.id);
    if (roomSockets.length > 0 || roomLights.length > 0 || roomSwitches.length > 0) {
      roomData.set(room.id, {
        name: room.name || 'Místnost',
        sockets: roomSockets.length,
        lights: roomLights.length,
        switches: roomSwitches.length,
        lightPhase: getPhaseFromDevices(roomLights),
        socketPhase: getPhaseFromDevices(roomSockets),
      });
    }
  }

  // Unassigned devices
  const unassignedSockets = project.sockets.filter((s: any) => findDeviceRoom(s, project.walls, project.rooms) === null);
  const unassignedLights = project.lights.filter((l: any) => findDeviceRoom(l, project.walls, project.rooms) === null);
  if (unassignedSockets.length > 0 || unassignedLights.length > 0) {
    roomData.set('unassigned', {
      name: 'Nezařazené',
      sockets: unassignedSockets.length,
      lights: unassignedLights.length,
      switches: 0,
      lightPhase: getPhaseFromDevices(unassignedLights),
      socketPhase: getPhaseFromDevices(unassignedSockets),
    });
  }

  // Helper: estimate socket power per room type (returns WATTS)
  function socketPowerForRoom(name: string, count: number): number {
    const lower = name.toLowerCase();
    if (lower.includes('kuchyň') || lower.includes('kuchyn') || lower.includes('pračka') || lower.includes('myčka') || lower.includes('troub')) return Math.min(count * 500, 3000);
    if (lower.includes('koupel')) return Math.min(count * 400, 2000);
    if (lower.includes('obyv') || lower.includes('ložn') || lower.includes('lozn') || lower.includes('pokoj')) return Math.min(count * 250, 1500);
    if (lower.includes('venk') || lower.includes('zahrada')) return Math.min(count * 150, 500);
    return Math.min(count * 200, 1000); // default
  }

  // Build circuits: lights first (B10), then sockets (B16)
  let n = 1;

  // First: all lighting circuits (B10) — use REAL power in WATTS from project
  for (const [roomId, data] of roomData) {
    if (data.lights > 0 || data.switches > 0) {
      let totalPower = 0;
      const room = project.rooms?.find((r: any) => r.id === roomId);
      if (room) {
        const lights = project.lights.filter((l: any) => pointInPolygon(l.position, room.polygon));
        totalPower = lights.reduce((sum: number, l: any) => sum + (l.power || 40), 0); // WATTS
      }
      totalPower += data.switches * 5; // 5W per switch LED
      if (totalPower < 10) totalPower = 10;

      circuits.push({
        id: generateId(),
        number: n++,
        name: `Osvětlení ${data.name}`,
        current: 'B10',
        power: Math.round(totalPower).toString(),
        cable: 'CYKY 3x1,5',
        phase: data.lightPhase,
        type: 'light',
        connected: true,
      });
    }
  }

  // Then: all socket circuits (B16) — estimate by room type in WATTS
  for (const [, data] of roomData) {
    if (data.sockets > 0) {
      const power = socketPowerForRoom(data.name, data.sockets);
      circuits.push({
        id: generateId(),
        number: n++,
        name: `Zásuvky ${data.name}`,
        current: 'B16',
        power: Math.round(power).toString(),
        cable: 'CYKY 3x2,5',
        phase: data.socketPhase,
        type: 'socket',
        connected: true,
      });
      if (data.sockets >= 4) {
        circuits.push({
          id: generateId(),
          number: n++,
          name: `Zásuvky 2 ${data.name}`,
          current: 'B16',
          power: Math.round(socketPowerForRoom(data.name, data.sockets - 3)).toString(),
          cable: 'CYKY 3x2,5',
          phase: data.socketPhase,
          type: 'socket',
          connected: true,
        });
      }
    }
  }

  return circuits.slice(0, 16);
}

function pointInPolygon(p: any, polygon: any[]) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    if (((yi > p.y) !== (yj > p.y)) && (p.x < (xj - xi) * (p.y - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}

// Check if devices in this circuit are actually CABLED to the distributor
export function isCircuitConnected(circuit: Circuit, project: any): boolean {
  const name = circuit.name.toLowerCase();
  const roomName = name.replace('osvětlení ', '').replace('zásuvky ', '').replace('zásuvky 2 ', '').trim();
  const distId = project.distributors[0]?.id;
  if (!distId) return false;

  // Build connectivity graph from all cables (BFS from distributor)
  const adj = new Map<string, Set<string>>();
  for (const c of project.cables || []) {
    if (!adj.has(c.startDeviceId)) adj.set(c.startDeviceId, new Set());
    if (!adj.has(c.endDeviceId)) adj.set(c.endDeviceId, new Set());
    adj.get(c.startDeviceId)!.add(c.endDeviceId);
    adj.get(c.endDeviceId)!.add(c.startDeviceId);
  }

  // BFS from distributor to find all reachable devices
  const reachable = new Set<string>();
  const queue = [distId];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (reachable.has(curr)) continue;
    reachable.add(curr);
    for (const neighbor of adj.get(curr) || []) {
      if (!reachable.has(neighbor)) queue.push(neighbor);
    }
  }

  // Check if any device in this circuit is reachable
  for (const room of project.rooms || []) {
    if ((room.name || '').toLowerCase().includes(roomName) || roomName.includes((room.name || '').toLowerCase())) {
      if (circuit.type === 'light') {
        const lights = project.lights.filter((l: any) => findDeviceRoom(l, project.walls, project.rooms)?.id === room.id);
        const switches = project.switches.filter((sw: any) => findDeviceRoom(sw, project.walls, project.rooms)?.id === room.id);
        for (const d of [...lights, ...switches]) {
          if (reachable.has(d.id)) return true;
        }
      } else {
        const sockets = project.sockets.filter((s: any) => findDeviceRoom(s, project.walls, project.rooms)?.id === room.id);
        for (const s of sockets) {
          if (reachable.has(s.id)) return true;
        }
      }
    }
  }
  return false;
}

// Socket symbol: horizontal line with arc below and a LONG vertical line up (standard ČSN)
export function SocketSymbol({ darkMode }: { darkMode: boolean }) {
  const strokeColor = darkMode ? '#E5E5EA' : '#1f2937';
  const fillColor = darkMode ? '#1C1C1E' : '#ffffff';
  return (
    <svg width="24" height="40" viewBox="0 0 24 40" className="absolute bottom-0 left-1/2 -translate-x-1/2">
      {/* Background rectangle to mask the vertical circuit line from above */}
      <rect width="24" height="40" fill={fillColor} />
      {/* Long vertical line upwards */}
      <line x1="12" y1="0" x2="12" y2="26" stroke={strokeColor} strokeWidth="1.5" />
      {/* Semi-circle below (filled to mask anything behind) */}
      <path d="M 2 26 A 10 10 0 0 1 22 26 Z" fill={fillColor} />
      <path d="M 2 26 A 10 10 0 0 1 22 26" stroke={strokeColor} strokeWidth="1.5" fill="none" />
    </svg>
  );
}

// Light symbol: X at bottom
export function LightSymbol({ darkMode }: { darkMode: boolean }) {
  return (
    <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 text-sm font-bold px-1.5 py-0.5 leading-none rounded ${
      darkMode ? 'text-[#F9A825] bg-[#1C1C1E]' : 'text-gray-800 bg-white'
    }`}>
      ×
    </span>
  );
}

export function DistributorPanel() {
  const { project, updateDistributor } = useStore();
  const dist = project.distributors[0];
  const language = useStore(state => state.project.settings.language) || 'CZ';
  const activeLang = resolveLanguage(language);
  const t = DISTRIBUTOR_TRANSLATIONS[activeLang] || DISTRIBUTOR_TRANSLATIONS.CZ;
  const canvasDarkMode = useStore(state => state.project.settings.canvasDarkMode);

  if (!dist) return (
    <div className={`flex items-center justify-center h-full text-sm transition-colors duration-300 ${
      canvasDarkMode ? 'text-[#8E8E93] bg-[#1C1C1E]' : 'text-[#8A8580] bg-white'
    }`}>
      <p>{t.noDistributor}</p>
    </div>
  );

  const circuits: Circuit[] = dist.circuits || [];
  const is3Phase = has3Phase(project);

  const generateCircuits = () => {
    updateDistributor(dist.id, { circuits: detectCircuitsFromProject(project) });
  };

  // Auto-generate on first load
  if (circuits.length === 0 && (project.sockets.length > 0 || project.lights.length > 0)) {
    const auto = detectCircuitsFromProject(project);
    if (auto.length > 0) {
      updateDistributor(dist.id, { circuits: auto });
      return null;
    }
  }

  return (
    <div className={`h-full flex flex-col transition-colors duration-300 ${
      canvasDarkMode ? 'bg-[#1C1C1E] text-white' : 'bg-white text-[#1C1C1E]'
    }`}>
      {/* Header */}
      <div className={`flex items-center justify-between px-4 py-2.5 transition-colors duration-300 ${
        canvasDarkMode ? 'bg-[#2C2C2E]/40 border-b border-[#2C2C2E]' : 'bg-[#F2F2F7] border-b border-[#E5E5EA]'
      }`}>
        <span className={`text-xs font-bold tracking-wider ${canvasDarkMode ? 'text-[#E8923C]' : 'text-[#1C1C1E]'}`}>{t.title}</span>
        <div className="flex items-center gap-3">
          {circuits.length > 0 && (
            <button
              onClick={generateCircuits}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#E8923C] text-white rounded-lg text-xs font-bold hover:bg-[#d4802f] transition-all hover:scale-105 shadow-md active:scale-95"
            >
              <RefreshCw size={12} /> {t.updateBtn}
            </button>
          )}
          <span className={`text-[10px] font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.firstSheet}</span>
        </div>
      </div>

      {/* Supply info: ~ 50Hz 230V or 400V networkSystem selection inline in top-left */}
      <div className={`px-4 py-2 border-b transition-colors duration-300 ${
        canvasDarkMode ? 'border-[#2C2C2E] bg-[#1C1C1E]/60' : 'border-[#E5E5EA] bg-[#F8F7F2]'
      }`}>
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#E8923C]">
          <span>~ 50Hz {is3Phase ? '400V' : '230V'}</span>
          <span className="text-[#8E8E93]/60 font-normal">|</span>
          <span>{getNetworkWireSystem(is3Phase, dist.networkSystem || 'TN-C-S')}</span>
          <span className="text-[#8E8E93]/60 font-normal">|</span>
          <select
            value={dist.networkSystem || 'TN-C-S'}
            onChange={(e) => updateDistributor(dist.id, { networkSystem: e.target.value })}
            className="text-[11px] px-1 py-0.5 rounded border border-transparent font-bold focus:outline-none transition-colors cursor-pointer bg-transparent hover:border-[#E8923C]/40 text-[#E8923C] focus:border-[#E8923C]"
            style={{ paddingRight: '4px' }}
          >
            <option value="TN-C-S" className={canvasDarkMode ? 'bg-[#1C1C1E] text-white' : 'bg-white text-[#1f2937]'}>TN-C-S</option>
            <option value="TN-S" className={canvasDarkMode ? 'bg-[#1C1C1E] text-white' : 'bg-white text-[#1f2937]'}>TN-S</option>
            <option value="TN-C" className={canvasDarkMode ? 'bg-[#1C1C1E] text-white' : 'bg-white text-[#1f2937]'}>TN-C</option>
            <option value="TT" className={canvasDarkMode ? 'bg-[#1C1C1E] text-white' : 'bg-white text-[#1f2937]'}>TT</option>
            <option value="IT" className={canvasDarkMode ? 'bg-[#1C1C1E] text-white' : 'bg-white text-[#1f2937]'}>IT</option>
          </select>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {circuits.length === 0 ? (
          <div className="text-center py-16 flex flex-col items-center justify-center">
            <p className={`text-sm mb-4 ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-gray-400'}`}>{t.noCircuits}</p>
            <button
              onClick={generateCircuits}
              className="px-5 py-2.5 bg-[#E8923C] text-white rounded-xl text-sm font-bold hover:bg-[#d4802f] transition-all hover:scale-105 shadow-md active:scale-95"
            >
              {t.generateBtn}
            </button>
          </div>
        ) : (
          <div className={`border rounded-2xl overflow-hidden shadow-xl transition-all duration-300 ${
            canvasDarkMode ? 'border-[#2C2C2E] bg-[#1C1C1E]/40' : 'border-[#E5E5EA] bg-white'
          }`}>
            {/* FA labels */}
            <div className={`flex border-b transition-colors ${canvasDarkMode ? 'border-[#2C2C2E]' : 'border-[#E5E5EA]'}`}>
              <div className={`w-16 border-r p-2 text-center flex items-center justify-center ${
                canvasDarkMode ? 'border-[#2C2C2E] bg-[#2C2C2E]/40 text-[#8E8E93]' : 'border-[#E5E5EA] bg-gray-50 text-gray-500'
              }`}>
                <span className="text-[9px] font-bold">FA</span>
              </div>
              {circuits.map((c) => (
                <div key={c.id} className={`flex-1 border-r text-center py-2 flex items-center justify-center last:border-r-0 ${
                  canvasDarkMode ? 'border-[#2C2C2E] hover:bg-[#2C2C2E]/20' : 'border-[#E5E5EA] hover:bg-gray-50'
                }`}>
                  <span className="text-[10px] font-bold text-[#E8923C]">FA{c.number}</span>
                </div>
              ))}
            </div>

            {/* Current */}
            <div className={`flex border-b transition-colors ${canvasDarkMode ? 'border-[#2C2C2E]' : 'border-[#E5E5EA]'}`}>
              <div className={`w-16 border-r p-2 text-center flex items-center justify-center ${
                canvasDarkMode ? 'border-[#2C2C2E] bg-[#2C2C2E]/40 text-[#8E8E93]' : 'border-[#E5E5EA] bg-gray-50 text-gray-500'
              }`}>
                <span className="text-[9px] font-bold">{t.mcb}</span>
              </div>
              {circuits.map((c) => (
                <div key={c.id} className={`flex-1 border-r text-center py-2 flex items-center justify-center last:border-r-0 font-mono ${
                  canvasDarkMode ? 'border-[#2C2C2E] hover:bg-[#2C2C2E]/20 text-[#E5E5EA]' : 'border-[#E5E5EA] hover:bg-gray-50 text-[#1C1C1E]'
                }`}>
                  <span className="text-[10px] font-medium">{c.current}</span>
                </div>
              ))}
            </div>

            {/* Phase */}
            <div className={`flex border-b transition-colors ${canvasDarkMode ? 'border-[#2C2C2E]' : 'border-[#E5E5EA]'}`}>
              <div className={`w-16 border-r p-2 text-center flex items-center justify-center ${
                canvasDarkMode ? 'border-[#2C2C2E] bg-[#2C2C2E]/40 text-[#8E8E93]' : 'border-[#E5E5EA] bg-gray-50 text-gray-500'
              }`}>
                <span className="text-[9px] font-bold">{t.phase}</span>
              </div>
              {circuits.map((c) => (
                <div key={c.id} className={`flex-1 border-r text-center py-2 flex items-center justify-center last:border-r-0 font-mono ${
                  canvasDarkMode ? 'border-[#2C2C2E] hover:bg-[#2C2C2E]/20 text-[#E5E5EA]' : 'border-[#E5E5EA] hover:bg-gray-50 text-[#1C1C1E]'
                }`}>
                  <span className="text-[10px] font-medium">{c.phase}</span>
                </div>
              ))}
            </div>

            {/* Connection status indicator */}
            <div className={`flex border-b transition-colors ${canvasDarkMode ? 'border-[#2C2C2E]' : 'border-[#E5E5EA]'}`}>
              <div className={`w-16 border-r p-2 text-center flex items-center justify-center ${
                canvasDarkMode ? 'border-[#2C2C2E] bg-[#2C2C2E]/40 text-[#8E8E93]' : 'border-[#E5E5EA] bg-gray-50 text-gray-500'
              }`}>
                <span className="text-[9px] font-bold">{t.status}</span>
              </div>
              {circuits.map((c) => {
                const connected = isCircuitConnected(c, project);
                return (
                  <div key={c.id} className={`flex-1 border-r text-center py-2 flex items-center justify-center last:border-r-0 ${
                    canvasDarkMode ? 'border-[#2C2C2E] hover:bg-[#2C2C2E]/20' : 'border-[#E5E5EA] hover:bg-gray-50'
                  }`}>
                    <span
                      className={`w-2.5 h-2.5 rounded-full shadow-sm transition-all duration-300 ${
                        connected ? 'bg-green-500 shadow-green-500/50' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                      title={connected ? t.connected : t.disconnected}
                    />
                  </div>
                );
              })}
            </div>

            {/* Vertical lines area */}
            <div className="flex" style={{ minHeight: '140px' }}>
              <div className={`w-16 border-r flex flex-col items-center pt-2 ${
                canvasDarkMode ? 'border-[#2C2C2E] bg-[#2C2C2E]/40' : 'border-[#E5E5EA] bg-gray-50'
              }`}>
                <span className="text-lg text-[#E8923C] font-bold select-none">~</span>
                <div className={`w-px flex-1 ${canvasDarkMode ? 'bg-[#2C2C2E]' : 'bg-gray-300'}`} />
              </div>
              {circuits.map((c) => (
                <div key={c.id} className={`flex-1 border-r flex flex-col items-center relative last:border-r-0 ${
                  canvasDarkMode ? 'border-[#2C2C2E] hover:bg-[#2C2C2E]/10' : 'border-[#E5E5EA] hover:bg-gray-50/50'
                }`}>
                  <div className={`w-px flex-1 ${canvasDarkMode ? 'bg-[#444446]' : 'bg-gray-400'}`} />
                  {/* Symbol at bottom: socket or light */}
                  {c.type === 'socket' ? (
                    <SocketSymbol darkMode={canvasDarkMode} />
                  ) : (
                    <LightSymbol darkMode={canvasDarkMode} />
                  )}
                </div>
              ))}
            </div>

            {/* Circuit names row */}
            <div className={`flex border-t border-b transition-colors ${
              canvasDarkMode ? 'border-[#2C2C2E] bg-[#2C2C2E]/30' : 'border-[#E5E5EA] bg-gray-50'
            }`}>
              <div className={`w-16 border-r p-2 text-center flex items-center justify-center ${
                canvasDarkMode ? 'border-[#2C2C2E] bg-[#2C2C2E]/40 text-[#8E8E93]' : 'border-[#E5E5EA] bg-gray-50 text-gray-500'
              }`}>
                <span className="text-[9px] font-bold">{t.load}</span>
              </div>
              {circuits.map((c) => (
                <div key={c.id} className={`flex-1 border-r text-center py-2 px-1 flex items-center justify-center last:border-r-0 ${
                  canvasDarkMode ? 'border-[#2C2C2E] hover:bg-[#2C2C2E]/20 text-[#E5E5EA]' : 'border-[#E5E5EA] hover:bg-gray-50 text-[#1C1C1E]'
                }`}>
                  <span className="text-[8px] font-semibold leading-tight">{getLocalizedCircuitName(c.name, t)}</span>
                </div>
              ))}
            </div>

            {/* Power (Watts) */}
            <div className={`flex border-b transition-colors ${canvasDarkMode ? 'border-[#2C2C2E]' : 'border-[#E5E5EA]'}`}>
              <div className={`w-16 border-r p-2 text-center flex items-center justify-center ${
                canvasDarkMode ? 'border-[#2C2C2E] bg-[#2C2C2E]/40 text-[#8E8E93]' : 'border-[#E5E5EA] bg-gray-50 text-gray-500'
              }`}>
                <span className="text-[9px] font-bold">W</span>
              </div>
              {circuits.map((c) => (
                <div key={c.id} className={`flex-1 border-r text-center py-2 flex items-center justify-center last:border-r-0 font-mono ${
                  canvasDarkMode ? 'border-[#2C2C2E] hover:bg-[#2C2C2E]/20 text-[#E5E5EA]' : 'border-[#E5E5EA] hover:bg-gray-50 text-[#1C1C1E]'
                }`}>
                  <span className="text-[10px] font-semibold text-[#F9A825]">{c.power} W</span>
                </div>
              ))}
            </div>

            {/* Cables */}
            <div className="flex">
              <div className={`w-16 border-r p-2 text-center flex items-center justify-center ${
                canvasDarkMode ? 'border-[#2C2C2E] bg-[#2C2C2E]/40 text-[#8E8E93]' : 'border-[#E5E5EA] bg-gray-50 text-gray-500'
              }`}>
                <span className="text-[9px] font-bold">{t.cable}</span>
              </div>
              {circuits.map((c) => (
                <div key={c.id} className={`flex-1 border-r text-center py-2 flex items-center justify-center last:border-r-0 font-mono ${
                  canvasDarkMode ? 'border-[#2C2C2E] hover:bg-[#2C2C2E]/20 text-[#8E8E93]' : 'border-[#E5E5EA] hover:bg-gray-50 text-[#8A8580]'
                }`}>
                  <span className="text-[8px] leading-tight font-medium">{c.cable}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
