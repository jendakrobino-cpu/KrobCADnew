import { create } from 'zustand';
import type {
  Project, Wall, Door, Window, Socket, LightSwitch, Light,
  Distributor, Cable, Room, Tool, ViewMode, Layer,
  ValidationError, BackgroundImage,
} from '@/types';

const isInitialDarkByTime = (): boolean => {
  const hour = new Date().getHours();
  return hour < 6 || hour >= 20;
};

const getLocalStorageValue = (key: string, defaultValue: string = ''): string => {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage.getItem(key) || defaultValue;
  }
  return defaultValue;
};

const createDefaultProject = (): Project => ({
  id: 'proj_' + Math.random().toString(36).substring(2, 15),
  name: 'Nový projekt',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  walls: [],
  doors: [],
  windows: [],
  sockets: [],
  switches: [],
  lights: [],
  distributors: [],
  cables: [],
  sketches: [],
  rooms: [],
  backgroundImage: null,
  settings: {
    standard: 'CSN',
    wallHeight: 260,
    gridSize: 10,
    snapToGrid: true,
    showGrid: true,
    showZones: false,
    canvasDarkMode: isInitialDarkByTime(),
    openaiApiKey: getLocalStorageValue('krob_openai_api_key'),
    geminiApiKey: getLocalStorageValue('krob_gemini_api_key'),
    anthropicApiKey: getLocalStorageValue('krob_anthropic_api_key'),
    deepseekApiKey: getLocalStorageValue('krob_deepseek_api_key'),
    includeLabor: true,
    activeAiProvider: getLocalStorageValue('krob_active_ai_provider', 'openai') as 'openai' | 'gemini' | 'claude' | 'deepseek',
  },
  layers: [
    { id: 'default', name: 'Hlavní', color: '#E8923C', visible: true, locked: false, order: 0 },
  ],
  activeLayerId: 'default',
});

// ── Undo/Redo (module-level, persists across renders) ──
let history: Project[] = [];
let historyIndex = -1;
let isUndoRedo = false;
const MAX_HISTORY = 50;

function saveToHistory(project: Project) {
  if (isUndoRedo) return;
  // Remove any future history if we're not at the end
  if (historyIndex < history.length - 1) {
    history = history.slice(0, historyIndex + 1);
  }
  history.push(JSON.parse(JSON.stringify(project)));
  if (history.length > MAX_HISTORY) {
    history.shift();
  } else {
    historyIndex++;
  }
}

function resetHistory(project: Project) {
  history = [JSON.parse(JSON.stringify(project))];
  historyIndex = 0;
}

interface AppState {
  viewMode: ViewMode;
  activeTool: Tool;
  selectedIds: string[];
  project: Project;
  errors: ValidationError[];
  showPropertyPanel: boolean;
  showComponentPanel: boolean;
  showDistributorPanel: boolean;
  showCleanView: boolean;
  showLayers: boolean;
  showWelcome: boolean;
  setPropertyPanel: (show: boolean) => void;
  setDistributorPanel: (show: boolean) => void;
  setShowCleanView: (show: boolean) => void;
  setShowLayers: (show: boolean) => void;
  setShowWelcome: (show: boolean) => void;

  pricelistQuantities: Record<string, number>;
  updatePricelistQuantity: (id: string, qty: number) => void;

  setActiveLayer: (id: string) => void;
  addLayer: (layer: Layer) => void;
  updateLayer: (id: string, u: Partial<Layer>) => void;
  removeLayer: (id: string) => void;
  moveLayerUp: (id: string) => void;
  moveLayerDown: (id: string) => void;
  setLayerVisibility: (id: string, visible: boolean) => void;
  setLayerLock: (id: string, locked: boolean) => void;
  assignToLayer: (elementIds: string[], layerId: string) => void;

  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  activeDoorType: string;
  setActiveDoorType: (t: string) => void;

  activePaintColor: string;
  activePaintWidth: number;
  paintSnapToGrid: boolean;
  setActivePaintColor: (c: string) => void;
  setActivePaintWidth: (w: number) => void;
  setPaintSnapToGrid: (v: boolean) => void;

  setViewMode: (m: ViewMode) => void;
  setActiveTool: (t: Tool) => void;
  setSelectedIds: (ids: string[]) => void;
  addSelectedId: (id: string) => void;
  removeSelectedId: (id: string) => void;

  wallDrawingCancelTrigger: number;
  triggerWallDrawingCancel: () => void;

  setProjectName: (name: string) => void;
  updateProjectSettings: (s: Partial<Project['settings']>) => void;

  addWall: (w: Wall) => void;
  updateWall: (id: string, u: Partial<Wall>) => void;
  removeWall: (id: string) => void;

  addDoor: (d: Door) => void;
  updateDoor: (id: string, u: Partial<Door>) => void;
  removeDoor: (id: string) => void;

  addWindow: (w: Window) => void;
  updateWindow: (id: string, u: Partial<Window>) => void;
  removeWindow: (id: string) => void;

  addSocket: (s: Socket) => void;
  updateSocket: (id: string, u: Partial<Socket>) => void;
  removeSocket: (id: string) => void;

  addSwitch: (s: LightSwitch) => void;
  updateSwitch: (id: string, u: Partial<LightSwitch>) => void;
  removeSwitch: (id: string) => void;

  addLight: (l: Light) => void;
  updateLight: (id: string, u: Partial<Light>) => void;
  removeLight: (id: string) => void;

  addDistributor: (d: Distributor) => void;
  updateDistributor: (id: string, u: Partial<Distributor>) => void;
  removeDistributor: (id: string) => void;
  addDistributorWire: (distId: string, wire: import('@/types').DistributorWire) => void;
  removeDistributorWire: (distId: string, wireId: string) => void;

  addCable: (c: Cable) => void;
  removeCable: (id: string) => void;

  addSketch: (sk: import('@/types').SketchLine) => void;
  updateSketch: (id: string, u: Partial<import('@/types').SketchLine>) => void;
  removeSketch: (id: string) => void;

  deleteSelected: () => void;

  setRooms: (r: Room[]) => void;
  updateRoom: (id: string, u: Partial<Room>) => void;
  addRoom: (r: Room) => void;
  removeRoom: (id: string) => void;

  newProject: () => void;
  exportProject: () => string;
  importProject: (json: string) => void;

  setBackgroundImage: (img: BackgroundImage) => void;
  updateBackgroundImage: (u: Partial<BackgroundImage>) => void;
  removeBackgroundImage: () => void;

  hint: string;
  setHint: (h: string) => void;
  isPrinting: boolean;
  setIsPrinting: (isPrinting: boolean) => void;
}

export const useStore = create<AppState>((set, get) => ({
  viewMode: '2d',
  activeTool: 'select',
  activeDoorType: 'left',
  activePaintColor: '#2D2D2D',
  activePaintWidth: 4,
  paintSnapToGrid: true,
  selectedIds: [],
  project: createDefaultProject(),
  errors: [],
  showPropertyPanel: true,
  showComponentPanel: false,
  showDistributorPanel: false,
  showCleanView: false,
  showLayers: false,
  showWelcome: true,
  hint: '',
  isPrinting: false,
  setPropertyPanel: (show) => set({ showPropertyPanel: show }),
  setDistributorPanel: (show) => set({ showDistributorPanel: show }),
  setShowCleanView: (show) => set({ showCleanView: show }),
  setShowLayers: (show) => set({ showLayers: show }),
  setShowWelcome: (show) => set({ showWelcome: show }),
  setHint: (h) => set({ hint: h }),
  setIsPrinting: (isPrinting) => set({ isPrinting }),

  pricelistQuantities: {},
  updatePricelistQuantity: (id, qty) => set((s) => ({ pricelistQuantities: { ...s.pricelistQuantities, [id]: qty } })),

  setActiveLayer: (id) => set((s) => ({ project: { ...s.project, activeLayerId: id } })),

  addLayer: (layer) =>
    set((s) => {
      const newProject = {
        ...s.project,
        layers: [...s.project.layers, layer].sort((a, b) => a.order - b.order),
        updatedAt: now(),
      };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  updateLayer: (id, u) =>
    set((s) => {
      const newProject = {
        ...s.project,
        layers: s.project.layers.map((l) => (l.id === id ? { ...l, ...u } : l)),
        updatedAt: now(),
      };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  removeLayer: (id) =>
    set((s) => {
      // Cannot remove default layer
      if (id === 'default') return {};
      // Move all elements from this layer to default
      const moveToDefault = (arr: any[]) =>
        arr.map((e) => (e.layerId === id ? { ...e, layerId: 'default' } : e));
      const newProject = {
        ...s.project,
        walls: moveToDefault(s.project.walls),
        doors: moveToDefault(s.project.doors),
        windows: moveToDefault(s.project.windows),
        sockets: moveToDefault(s.project.sockets),
        switches: moveToDefault(s.project.switches),
        lights: moveToDefault(s.project.lights),
        distributors: moveToDefault(s.project.distributors),
        cables: moveToDefault(s.project.cables),
        sketches: moveToDefault(s.project.sketches),
        rooms: moveToDefault(s.project.rooms),
        layers: s.project.layers.filter((l) => l.id !== id),
        activeLayerId: s.project.activeLayerId === id ? 'default' : s.project.activeLayerId,
        updatedAt: now(),
      };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  moveLayerUp: (id) =>
    set((s) => {
      const idx = s.project.layers.findIndex((l) => l.id === id);
      if (idx <= 0) return {};
      const newLayers = [...s.project.layers];
      const prevOrder = newLayers[idx - 1].order;
      const currOrder = newLayers[idx].order;
      newLayers[idx - 1] = { ...newLayers[idx - 1], order: currOrder };
      newLayers[idx] = { ...newLayers[idx], order: prevOrder };
      newLayers.sort((a, b) => a.order - b.order);
      const newProject = { ...s.project, layers: newLayers, updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  moveLayerDown: (id) =>
    set((s) => {
      const idx = s.project.layers.findIndex((l) => l.id === id);
      if (idx < 0 || idx >= s.project.layers.length - 1) return {};
      const newLayers = [...s.project.layers];
      const nextOrder = newLayers[idx + 1].order;
      const currOrder = newLayers[idx].order;
      newLayers[idx + 1] = { ...newLayers[idx + 1], order: currOrder };
      newLayers[idx] = { ...newLayers[idx], order: nextOrder };
      newLayers.sort((a, b) => a.order - b.order);
      const newProject = { ...s.project, layers: newLayers, updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  setLayerVisibility: (id, visible) =>
    set((s) => {
      const newProject = {
        ...s.project,
        layers: s.project.layers.map((l) => (l.id === id ? { ...l, visible } : l)),
        updatedAt: now(),
      };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  setLayerLock: (id, locked) =>
    set((s) => {
      const newProject = {
        ...s.project,
        layers: s.project.layers.map((l) => (l.id === id ? { ...l, locked } : l)),
        updatedAt: now(),
      };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  assignToLayer: (elementIds, layerId) =>
    set((s) => {
      const assign = (arr: any[]) =>
        arr.map((e) => (elementIds.includes(e.id) ? { ...e, layerId } : e));
      const newProject = {
        ...s.project,
        walls: assign(s.project.walls),
        doors: assign(s.project.doors),
        windows: assign(s.project.windows),
        sockets: assign(s.project.sockets),
        switches: assign(s.project.switches),
        lights: assign(s.project.lights),
        distributors: assign(s.project.distributors),
        cables: assign(s.project.cables),
        sketches: assign(s.project.sketches),
        rooms: assign(s.project.rooms),
        updatedAt: now(),
      };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  setViewMode: (m) => set({ viewMode: m }),
  setActiveTool: (t) => set({ activeTool: t }),
  setActiveDoorType: (t) => set({ activeDoorType: t }),
  setActivePaintColor: (c) => set({ activePaintColor: c }),
  setActivePaintWidth: (w) => set({ activePaintWidth: w }),
  setPaintSnapToGrid: (v) => set({ paintSnapToGrid: v }),
  setSelectedIds: (ids) => set({ selectedIds: ids }),
  addSelectedId: (id) => set((s) => ({ selectedIds: [...s.selectedIds, id] })),
  removeSelectedId: (id) => set((s) => ({ selectedIds: s.selectedIds.filter((i) => i !== id) })),

  wallDrawingCancelTrigger: 0,
  triggerWallDrawingCancel: () => set((s) => ({ wallDrawingCancelTrigger: s.wallDrawingCancelTrigger + 1 })),

  setProjectName: (name) => set((s) => ({ project: { ...s.project, name, updatedAt: new Date().toISOString() } })),
  updateProjectSettings: (settings) =>
    set((s) => ({ project: { ...s.project, settings: { ...s.project.settings, ...settings }, updatedAt: new Date().toISOString() } })),

  // ── Undo / Redo ──
  undo: () => {
    if (historyIndex > 0) {
      isUndoRedo = true;
      historyIndex--;
      const prev = history[historyIndex];
      set({ project: JSON.parse(JSON.stringify(prev)), selectedIds: [] });
      isUndoRedo = false;
    }
  },
  redo: () => {
    if (historyIndex < history.length - 1) {
      isUndoRedo = true;
      historyIndex++;
      const next = history[historyIndex];
      set({ project: JSON.parse(JSON.stringify(next)), selectedIds: [] });
      isUndoRedo = false;
    }
  },
  canUndo: () => historyIndex > 0,
  canRedo: () => historyIndex < history.length - 1,

  // ── Walls ──
  addWall: (w) =>
    set((s) => {
      const wallWithLayer = { ...w, layerId: w.layerId ?? s.project.activeLayerId };
      const newProject = { ...s.project, walls: [...s.project.walls, wallWithLayer], updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  updateWall: (id, u) =>
    set((s) => {
      const newProject = { ...s.project, walls: s.project.walls.map((w) => w.id === id ? { ...w, ...u } : w), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  removeWall: (id) =>
    set((s) => {
      const newProject = {
        ...s.project,
        walls: (s.project.walls || []).filter((w) => w.id !== id),
        doors: (s.project.doors || []).filter((d) => d.wallId !== id),
        windows: (s.project.windows || []).filter((w) => w.wallId !== id),
        sockets: (s.project.sockets || []).filter((so) => so.wallId !== id),
        switches: (s.project.switches || []).filter((sw) => sw.wallId !== id),
        updatedAt: now()
      };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  // ── Doors ──
  addDoor: (d) =>
    set((s) => {
      const doorWithLayer = { ...d, layerId: d.layerId ?? s.project.activeLayerId };
      const newProject = { ...s.project, doors: [...s.project.doors, doorWithLayer], updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  updateDoor: (id, u) =>
    set((s) => {
      const newProject = { ...s.project, doors: s.project.doors.map((d) => d.id === id ? { ...d, ...u } : d), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  removeDoor: (id) =>
    set((s) => {
      const newProject = { ...s.project, doors: s.project.doors.filter((d) => d.id !== id), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  // ── Windows ──
  addWindow: (w) =>
    set((s) => {
      const winWithLayer = { ...w, layerId: w.layerId ?? s.project.activeLayerId };
      const newProject = { ...s.project, windows: [...s.project.windows, winWithLayer], updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  updateWindow: (id, u) =>
    set((s) => {
      const newProject = { ...s.project, windows: s.project.windows.map((w) => w.id === id ? { ...w, ...u } : w), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  removeWindow: (id) =>
    set((s) => {
      const newProject = { ...s.project, windows: s.project.windows.filter((w) => w.id !== id), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  // ── Sockets ──
  addSocket: (so) =>
    set((s) => {
      const sockWithLayer = { ...so, layerId: so.layerId ?? s.project.activeLayerId };
      const newProject = { ...s.project, sockets: [...s.project.sockets, sockWithLayer], updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  updateSocket: (id, u) =>
    set((s) => {
      const newProject = { ...s.project, sockets: s.project.sockets.map((so) => so.id === id ? { ...so, ...u } : so), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  removeSocket: (id) =>
    set((s) => {
      const newProject = { ...s.project, sockets: s.project.sockets.filter((so) => so.id !== id), cables: s.project.cables.filter((c) => c.startDeviceId !== id && c.endDeviceId !== id), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  // ── Switches ──
  addSwitch: (sw) =>
    set((s) => {
      const swWithLayer = { ...sw, layerId: sw.layerId ?? s.project.activeLayerId };
      const newProject = { ...s.project, switches: [...s.project.switches, swWithLayer], updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  updateSwitch: (id, u) =>
    set((s) => {
      const newProject = { ...s.project, switches: s.project.switches.map((sw) => sw.id === id ? { ...sw, ...u } : sw), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  removeSwitch: (id) =>
    set((s) => {
      const newProject = { ...s.project, switches: s.project.switches.filter((sw) => sw.id !== id), cables: s.project.cables.filter((c) => c.startDeviceId !== id && c.endDeviceId !== id), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  // ── Lights ──
  addLight: (l) =>
    set((s) => {
      const lWithLayer = { ...l, layerId: l.layerId ?? s.project.activeLayerId };
      const newProject = { ...s.project, lights: [...s.project.lights, lWithLayer], updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  updateLight: (id, u) =>
    set((s) => {
      const newProject = { ...s.project, lights: s.project.lights.map((l) => l.id === id ? { ...l, ...u } : l), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  removeLight: (id) =>
    set((s) => {
      const newProject = { ...s.project, lights: s.project.lights.filter((l) => l.id !== id), cables: s.project.cables.filter((c) => c.startDeviceId !== id && c.endDeviceId !== id), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  // ── Distributor ──
  addDistributor: (d) =>
    set((s) => {
      const dWithLayer = { ...d, layerId: d.layerId ?? s.project.activeLayerId };
      const newProject = { ...s.project, distributors: [...s.project.distributors, dWithLayer], updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  updateDistributor: (id, u) =>
    set((s) => {
      const newProject = { ...s.project, distributors: s.project.distributors.map((d) => d.id === id ? { ...d, ...u } : d), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  removeDistributor: (id) =>
    set((s) => {
      const newProject = { ...s.project, distributors: s.project.distributors.filter((d) => d.id !== id), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  // ── Distributor wiring ──
  addDistributorWire: (distId: string, wire: import('@/types').DistributorWire) =>
    set((s) => {
      const newProject = {
        ...s.project,
        distributors: s.project.distributors.map((d) =>
          d.id === distId ? { ...d, wires: [...d.wires, wire] } : d
        ),
        updatedAt: now(),
      };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  removeDistributorWire: (distId: string, wireId: string) =>
    set((s) => {
      const newProject = {
        ...s.project,
        distributors: s.project.distributors.map((d) =>
          d.id === distId ? { ...d, wires: d.wires.filter((w) => w.id !== wireId) } : d
        ),
        updatedAt: now(),
      };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  // ── Cables ──
  addCable: (c) =>
    set((s) => {
      const cWithLayer = { ...c, layerId: c.layerId ?? s.project.activeLayerId };
      const newProject = { ...s.project, cables: [...s.project.cables, cWithLayer], updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  removeCable: (id) =>
    set((s) => {
      const newProject = { ...s.project, cables: s.project.cables.filter((c) => c.id !== id), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  // ── Sketches ──
  addSketch: (sk) =>
    set((s) => {
      const skWithLayer = { ...sk, layerId: sk.layerId ?? s.project.activeLayerId };
      const newProject = { ...s.project, sketches: [...s.project.sketches, skWithLayer], updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  updateSketch: (id, u) =>
    set((s) => {
      const newProject = { ...s.project, sketches: s.project.sketches.map((sk) => sk.id === id ? { ...sk, ...u } : sk), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  removeSketch: (id) =>
    set((s) => {
      const newProject = { ...s.project, sketches: s.project.sketches.filter((sk) => sk.id !== id), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  deleteSelected: () => {
    const { selectedIds, project } = get();
    if (selectedIds.length === 0) return;

    const lockedLayerIds = new Set(project.layers.filter(l => l.locked).map(l => l.id));
    const isLocked = (layerId?: string) => lockedLayerIds.has(layerId || 'default');

    const newProject = {
      ...project,
      walls: (project.walls || []).filter((w) => !selectedIds.includes(w.id) || isLocked(w.layerId)),
      doors: (project.doors || []).filter((d) => !selectedIds.includes(d.id) || isLocked(d.layerId)),
      windows: (project.windows || []).filter((w) => !selectedIds.includes(w.id) || isLocked(w.layerId)),
      sockets: (project.sockets || []).filter((s) => !selectedIds.includes(s.id) || isLocked(s.layerId)),
      switches: (project.switches || []).filter((sw) => !selectedIds.includes(sw.id) || isLocked(sw.layerId)),
      lights: (project.lights || []).filter((l) => !selectedIds.includes(l.id) || isLocked(l.layerId)),
      distributors: (project.distributors || []).filter((d) => !selectedIds.includes(d.id) || isLocked(d.layerId)),
      cables: (project.cables || []).filter((c) => !selectedIds.includes(c.id) || isLocked(c.layerId)),
      sketches: (project.sketches || []).filter((sk) => !selectedIds.includes(sk.id) || isLocked(sk.layerId)),
      rooms: (project.rooms || []).filter((r) => !selectedIds.includes(r.id) || isLocked(r.layerId)),
      updatedAt: now(),
    };
    set({
      project: newProject, selectedIds: selectedIds.filter(id => {
        // Keep in selection if it wasn't deleted because of lock
        const allElems = [...newProject.walls, ...newProject.doors, ...newProject.windows, ...newProject.sockets, ...newProject.switches, ...newProject.lights, ...newProject.distributors, ...newProject.cables, ...newProject.sketches, ...newProject.rooms];
        return allElems.some(e => e.id === id);
      })
    });
    saveToHistory(newProject);
  },

  setRooms: (rooms) => set((s) => ({ project: { ...s.project, rooms, updatedAt: now() } })),
  updateRoom: (id, u) =>
    set((s) => {
      const newProject = { ...s.project, rooms: s.project.rooms.map((r) => r.id === id ? { ...r, ...u } : r), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  addRoom: (r) =>
    set((s) => {
      const rWithLayer = { ...r, layerId: r.layerId ?? s.project.activeLayerId };
      const newProject = { ...s.project, rooms: [...s.project.rooms, rWithLayer], updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  removeRoom: (id) =>
    set((s) => {
      const newProject = { ...s.project, rooms: s.project.rooms.filter((r) => r.id !== id), updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),

  newProject: () => {
    history = [];
    historyIndex = -1;
    const p = createDefaultProject();
    resetHistory(p);
    set({ project: p, selectedIds: [], errors: [] });
  },
  exportProject: () => JSON.stringify(get().project, null, 2),
  importProject: (json) => {
    try {
      const p = JSON.parse(json);
      if (!p.sketches) p.sketches = [];
      // Migrate: ensure layers exist for backward compatibility
      if (!p.layers) {
        p.layers = [{ id: 'default', name: 'Hlavní', color: '#E8923C', visible: true, locked: false, order: 0 }];
      }
      if (!p.activeLayerId) p.activeLayerId = 'default';
      // Migrate distributors
      if (p.distributors) {
        for (const d of p.distributors) {
          if (!d.wires) d.wires = [];
          if (!d.circuits) d.circuits = [];
          for (const el of d.elements || []) {
            if (!el.inputWires) el.inputWires = { L: false, N: false, PE: false };
            if (!el.outputWires) el.outputWires = { L: false, N: false, PE: false };
          }
        }
      }
      resetHistory(p);
      set({ project: p, selectedIds: [] });
    } catch (e) {
      console.error('Import failed:', e);
    }
  },

  setBackgroundImage: (img) =>
    set((s) => {
      const newProject = { ...s.project, backgroundImage: img, updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  updateBackgroundImage: (u) =>
    set((s) => {
      const newProject = { ...s.project, backgroundImage: s.project.backgroundImage ? { ...s.project.backgroundImage, ...u } : null, updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
  removeBackgroundImage: () =>
    set((s) => {
      const newProject = { ...s.project, backgroundImage: null, updatedAt: now() };
      saveToHistory(newProject);
      return { project: newProject };
    }),
}));

function now() {
  return new Date().toISOString();
}
