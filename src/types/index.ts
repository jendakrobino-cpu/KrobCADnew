export type ViewMode = '2d' | 'schema';
export type Tool = 'select' | 'wall' | 'door' | 'window' | 'socket' | 'switch' | 'light' | 'cable' | 'distributor' | 'delete' | 'paint';

export type SocketSubType = 'single' | 'double' | 'triple' | 'internet' | 'tv';
export type Phase = 'L1' | 'L2' | 'L3' | 'L123' | 'N' | 'PE';
export type SocketType = 'single' | 'double' | 'triple' | 'quad' | 'tv' | 'internet';
export type SwitchType = 'type1' | 'type5' | 'type6' | 'type7' | 'bell';
export type LightType = 'led' | 'halogen' | 'incandescent' | 'fluorescent' | 'fan';
export type CableType = 'CYKY-J 3x1.5' | 'CYKY-J 3x2.5' | 'CYKY-J 5x2.5' | 'CYKY-J 5x1.5' | 'CYKY-J 4x1.5' | 'CYKY-J 4x2.5' | 'CYKY-J 3x4' | 'CYKY-J 5x4' | 'CYKY-J 3x6' | 'UTP Cat 6' | 'Koax 75Ω';
export type BreakerType = 'B' | 'C' | 'D';

export interface Layer {
  id: string;
  name: string;
  color: string;
  visible: boolean;
  locked: boolean;
  order: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface Wall {
  id: string;
  start: Point2D;
  end: Point2D;
  width: number;  // cm
  height: number; // cm
  type: 'load-bearing' | 'partition';
  material: string;
  category: 'wall';
  layerId?: string;
}

export interface Door {
  id: string;
  wallId: string;
  position: number; // meters from wall start
  width: number;    // cm
  height: number;   // cm
  type: string;
  doorSwing: 'inward' | 'outward';
  category: 'door';
  layerId?: string;
}

export interface Window {
  id: string;
  wallId: string;
  position: number;  // meters from wall start
  width: number;     // cm
  height: number;    // cm
  sillHeight: number; // cm
  type: string;
  category: 'window';
  layerId?: string;
}

export interface Socket {
  id: string;
  wallId: string;
  position: Point2D;
  height: number; // cm from floor
  side: 'inside' | 'outside';
  socketType: SocketType;
  standard: string;
  ipRating: string;
  phase: Phase;
  label: string;
  category: 'electrical';
  elementType: 'socket';
  layerId?: string;
}

export interface LightSwitch {
  id: string;
  wallId: string;
  position: Point2D;
  height: number; // cm from floor
  side: 'inside' | 'outside';
  switchType: SwitchType;
  phase: Phase;
  label: string;
  category: 'electrical';
  elementType: 'switch';
  layerId?: string;
}

export interface Light {
  id: string;
  position: Point2D;
  height: number; // cm from floor
  lightType: LightType;
  power: number; // W
  phase: Phase;
  label: string;
  category: 'electrical';
  elementType: 'light';
  layerId?: string;
}

export interface DistributorCircuit {
  id: string;
  name: string;
  current: string;
  power: string;
  cable: string;
  number: number;
  phase: string;
  type: 'light' | 'socket';
  connected: boolean;
}

export interface Distributor {
  id: string;
  position: Point2D;
  wallId: string;
  height: number;
  modulesPerRow: number;
  rows: number;
  type: string;
  label: string;
  category: 'distributor';
  elements: DistributorElement[];
  wires: DistributorWire[];
  circuits: DistributorCircuit[];
  layerId?: string;
  networkSystem?: string;
}

export interface DistributorElement {
  id: string;
  type: 'breaker' | 'breaker3' | 'rcbo' | 'rccb' | 'main-switch';
  position: number;
  size: number;
  name: string;
  breakerType?: BreakerType;
  current: number;
  poles: number;
  phase: Phase;
  circuitName: string;
  cableType: CableType;
  connectedDevices: string[];
  // Wiring state for simulation mode
  inputWires?: { L: boolean; N: boolean; PE: boolean };
  outputWires?: { L: boolean; N: boolean; PE: boolean };
  state?: 'ok' | 'error' | 'warning' | 'unknown';
  stateMessage?: string;
}

export type WireType = 'L' | 'N' | 'PE';

export interface DistributorWire {
  id: string;
  fromModuleId: string;
  fromPin: WireType;
  toModuleId: string;
  toPin: WireType;
  wireType: WireType;
}

export interface Cable {
  id: string;
  startDeviceId: string;
  endDeviceId: string;
  cableType: CableType;
  path: Point2D[];
  phase: Phase;
  category: 'cable';
  layerId?: string;
}

export interface SketchLine {
  id: string;
  points: Point2D[];
  color: string;
  width: number; // screen pixels
  category: 'sketch';
  layerId?: string;
}

export interface Room {
  id: string;
  name: string;
  type: string;
  wallIds: string[];
  color?: string;
  centroid: Point2D;
  area: number;
  polygon: Point2D[];
  layerId?: string;
}

export interface BackgroundImage {
  id: string;
  dataUrl: string;
  offsetX: number;
  offsetY: number;
  scale: number;
  opacity: number;
}

export interface ProjectSettings {
  standard: 'CSN' | 'DIN' | 'IEC' | 'BS' | 'NFC' | 'NEC' | 'OVE' | 'STN' | 'UNE';
  wallHeight: number;
  gridSize: number;
  snapToGrid: boolean;
  showGrid: boolean;
  showZones: boolean;
  canvasDarkMode?: boolean;
  showLabels?: boolean;
  thickCables?: boolean;
  language?: string;
  country?: string;
  openaiApiKey?: string;
  geminiApiKey?: string;
  anthropicApiKey?: string;
  deepseekApiKey?: string;
  includeLabor?: boolean;
  activeAiProvider?: 'openai' | 'gemini' | 'claude' | 'deepseek';
}

export interface Project {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  walls: Wall[];
  doors: Door[];
  windows: Window[];
  sockets: Socket[];
  switches: LightSwitch[];
  lights: Light[];
  distributors: Distributor[];
  cables: Cable[];
  sketches: SketchLine[];
  rooms: Room[];
  backgroundImage: BackgroundImage | null;
  settings: ProjectSettings;
  layers: Layer[];
  activeLayerId: string;
}

export interface ValidationError {
  id: string;
  type: string;
  message: string;
  elementId?: string;
}
