import { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { generateId } from '@/lib/utils';
import {
  X, Eye, EyeOff, Lock, LockOpen, Plus, Trash2, ChevronUp, ChevronDown, Layers,
} from 'lucide-react';
import { resolveLanguage } from '@/utils/translations';

interface Props {
  open: boolean;
  onClose: () => void;
}

const PRESET_COLORS = [
  '#E8923C', '#4A90D9', '#5B9A3D', '#C44D3E', '#9B59B6',
  '#E74C3C', '#3498DB', '#2ECC71', '#F39C12', '#1ABC9C',
  '#D35400', '#8E44AD', '#2C3E50', '#7F8C8D', '#16A085',
];

const LAYERS_TRANSLATIONS: Record<string, any> = {
  CZ: {
    title: 'Vrstvy',
    activeLayer: 'Aktivní vrstva',
    newElementsHint: 'Nové prvky se vloží do této vrstvy',
    moveSelection: 'Přesunout výběr',
    to: 'do',
    mainLayer: 'Hlavní',
    elementsCount: 'prvků',
    placeholderNewLayer: 'Nová vrstva...',
    defaultPrefix: 'Vrstva'
  },
  SK: {
    title: 'Vrstvy',
    activeLayer: 'Aktívna vrstva',
    newElementsHint: 'Nové prvky sa vložia do tejto vrstvy',
    moveSelection: 'Presunúť výber',
    to: 'do',
    mainLayer: 'Hlavná',
    elementsCount: 'prvkov',
    placeholderNewLayer: 'Nová vrstva...',
    defaultPrefix: 'Vrstva'
  },
  EN: {
    title: 'Layers',
    activeLayer: 'Active Layer',
    newElementsHint: 'New elements will be placed in this layer',
    moveSelection: 'Move selection',
    to: 'to',
    mainLayer: 'Main',
    elementsCount: 'elements',
    placeholderNewLayer: 'New layer...',
    defaultPrefix: 'Layer'
  },
  DE: {
    title: 'Ebenen',
    activeLayer: 'Aktive Ebene',
    newElementsHint: 'Neue Elemente werden in dieser Ebene platziert',
    moveSelection: 'Auswahl verschieben',
    to: 'nach',
    mainLayer: 'Haupt',
    elementsCount: 'Elemente',
    placeholderNewLayer: 'Neue Ebene...',
    defaultPrefix: 'Ebene'
  },
  FR: {
    title: 'Couches',
    activeLayer: 'Couche active',
    newElementsHint: 'Les nouveaux éléments seront placés dans cette couche',
    moveSelection: 'Déplacer la sélection',
    to: 'vers',
    mainLayer: 'Principale',
    elementsCount: 'éléments',
    placeholderNewLayer: 'Nouvelle couche...',
    defaultPrefix: 'Couche'
  },
  ES: {
    title: 'Capas',
    activeLayer: 'Capa activa',
    newElementsHint: 'Los nuevos elementos se colocarán en esta capa',
    moveSelection: 'Mover selección',
    to: 'a',
    mainLayer: 'Principal',
    elementsCount: 'elementos',
    placeholderNewLayer: 'Nueva capa...',
    defaultPrefix: 'Capa'
  }
};

export default function LayersPanel({ open, onClose }: Props) {
  const {
    project,
    setActiveLayer,
    addLayer,
    updateLayer,
    removeLayer,
    moveLayerUp,
    moveLayerDown,
    setLayerVisibility,
    setLayerLock,
    assignToLayer,
    selectedIds,
  } = useStore();

  const activeLayerId = project.activeLayerId;
  const language = useStore(state => state.project.settings.language) || 'CZ';
  const activeLang = resolveLanguage(language);
  const t = LAYERS_TRANSLATIONS[activeLang] || LAYERS_TRANSLATIONS.CZ;

  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  
  // Transition buffering states to support slide-out animations
  const [shouldRender, setShouldRender] = useState(open);
  const [animClass, setAnimClass] = useState('');

  useEffect(() => {
    if (open) {
      setShouldRender(true);
      setAnimClass('animate-floating-slide-in');
    } else if (shouldRender) {
      setAnimClass('animate-floating-slide-out');
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 320); // Matches the App.css floatingSlideOut duration
      return () => clearTimeout(timer);
    }
  }, [open, shouldRender]);

  if (!shouldRender) return null;

  const layers = [...project.layers].sort((a, b) => a.order - b.order);

  // Count elements per layer
  const countElements = (layerId: string) => {
    let count = 0;
    count += project.walls.filter((e) => e.layerId === layerId || (!e.layerId && layerId === 'default')).length;
    count += project.doors.filter((e) => e.layerId === layerId || (!e.layerId && layerId === 'default')).length;
    count += project.windows.filter((e) => e.layerId === layerId || (!e.layerId && layerId === 'default')).length;
    count += project.sockets.filter((e) => e.layerId === layerId || (!e.layerId && layerId === 'default')).length;
    count += project.switches.filter((e) => e.layerId === layerId || (!e.layerId && layerId === 'default')).length;
    count += project.lights.filter((e) => e.layerId === layerId || (!e.layerId && layerId === 'default')).length;
    count += project.distributors.filter((e) => e.layerId === layerId || (!e.layerId && layerId === 'default')).length;
    count += project.cables.filter((e) => e.layerId === layerId || (!e.layerId && layerId === 'default')).length;
    count += project.rooms.filter((e) => e.layerId === layerId || (!e.layerId && layerId === 'default')).length;
    return count;
  };

  const handleAddLayer = () => {
    const name = newName.trim() || `${t.defaultPrefix} ${layers.length + 1}`;
    const maxOrder = layers.length > 0 ? Math.max(...layers.map((l) => l.order)) : -1;
    const color = PRESET_COLORS[layers.length % PRESET_COLORS.length];
    addLayer({
      id: generateId(),
      name,
      color,
      visible: true,
      locked: false,
      order: maxOrder + 1,
    });
    setNewName('');
  };

  const handleDelete = (id: string) => {
    if (id === 'default') return;
    removeLayer(id);
  };

  const handleAssignSelected = (layerId: string) => {
    if (selectedIds.length === 0) return;
    assignToLayer(selectedIds, layerId);
  };

  const getLayerName = (layer: any) => {
    if (layer.id === 'default') return t.mainLayer;
    return layer.name;
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-start justify-start p-0 overflow-hidden pointer-events-none">
      {/* Panel container - floating Apple sheet */}
      <div
        className={`relative left-[68px] top-[20px] w-[300px] h-[calc(100vh-40px)] max-h-[calc(100vh-40px)] bg-[#1E1E1C]/95 backdrop-blur-md border border-[#3D3D3B] rounded-3xl shadow-2xl flex flex-col pointer-events-auto ${animClass}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#3D3D3B] bg-[#252522] rounded-t-3xl">
          <div className="flex items-center gap-2">
            <Layers size={18} className="text-[#E8923C]" />
            <h2 className="text-sm font-bold text-[#E8E8E0]">{t.title}</h2>
          </div>
          <button onClick={onClose} className="text-[#8A8580] hover:text-[#E8E8E0] transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Active layer indicator */}
        <div className="px-4 py-2 bg-[#2D2D2B] border-b border-[#3D3D3B]">
          <div className="text-[10px] text-[#8A8580] uppercase tracking-wider mb-1">{t.activeLayer}</div>
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: layers.find((l) => l.id === activeLayerId)?.color || '#E8923C' }}
            />
            <span className="text-sm font-semibold text-[#E8E8E0]">
              {layers.find((l) => l.id === activeLayerId) ? getLayerName(layers.find((l) => l.id === activeLayerId)) : t.mainLayer}
            </span>
          </div>
          <div className="text-[9px] text-[#8A8580] mt-0.5">
            {t.newElementsHint}
          </div>
        </div>

        {/* Assign selected */}
        {selectedIds.length > 0 && (
          <div className="px-4 py-2 border-b border-[#3D3D3B]">
            <div className="text-[10px] text-[#8A8580] mb-1">{t.moveSelection} ({selectedIds.length}) {t.to}:</div>
            <div className="flex flex-wrap gap-1">
              {layers.map((l) => (
                <button
                  key={l.id}
                  onClick={() => handleAssignSelected(l.id)}
                  className="px-2 py-0.5 rounded text-[9px] bg-[#3D3D3B] text-[#E8E8E0] hover:bg-[#E8923C] hover:text-white transition-colors"
                  style={{ borderLeft: `3px solid ${l.color}` }}
                >
                  {getLayerName(l)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Layer list */}
        <div className="flex-1 overflow-y-auto py-2">
          {layers.map((layer) => {
            const isActive = activeLayerId === layer.id;
            const count = countElements(layer.id);
            const dispName = getLayerName(layer);

            return (
              <div
                key={layer.id}
                className={`flex items-center gap-2 px-3 py-2 mx-2 rounded-lg transition-all cursor-pointer ${
                  isActive ? 'bg-[#E8923C]/20 border border-[#E8923C]/40' : 'hover:bg-[#3D3D3B]/50'
                }`}
                onClick={() => setActiveLayer(layer.id)}
              >
                {/* Visibility toggle */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLayerVisibility(layer.id, !layer.visible);
                  }}
                  className={`text-[#8A8580] hover:text-[#E8E8E0] transition-colors ${!layer.visible ? 'opacity-40' : ''}`}
                >
                  {layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>

                {/* Lock toggle */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLayerLock(layer.id, !layer.locked);
                  }}
                  className={`transition-colors ${layer.locked ? 'text-[#E8923C]' : 'text-[#8A8580] hover:text-[#E8E8E0]'}`}
                >
                  {layer.locked ? <Lock size={13} /> : <LockOpen size={13} />}
                </button>

                {/* Color dot */}
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: layer.color }}
                />

                {/* Name */}
                <div className="flex-1 min-w-0">
                  {editingId === layer.id ? (
                    <input
                      autoFocus
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onBlur={() => {
                        updateLayer(layer.id, { name: editName.trim() || dispName });
                        setEditingId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          updateLayer(layer.id, { name: editName.trim() || dispName });
                          setEditingId(null);
                        }
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full bg-[#2D2D2B] border border-[#E8923C] rounded px-1 py-0.5 text-xs text-[#E8E8E0]"
                    />
                  ) : (
                    <span
                      onDoubleClick={() => {
                        setEditingId(layer.id);
                        setEditName(dispName);
                      }}
                      className={`text-xs truncate block ${isActive ? 'text-[#E8923C] font-semibold' : 'text-[#E8E8E0]'}`}
                    >
                      {dispName}
                    </span>
                  )}
                  <span className="text-[9px] text-[#8A8580]">{count} {t.elementsCount}</span>
                </div>

                {/* Reorder buttons */}
                <div className="flex flex-col gap-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); moveLayerUp(layer.id); }}
                    className="text-[#8A8580] hover:text-[#E8E8E0] transition-colors p-0.5"
                  >
                    <ChevronUp size={12} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); moveLayerDown(layer.id); }}
                    className="text-[#8A8580] hover:text-[#E8E8E0] transition-colors p-0.5"
                  >
                    <ChevronDown size={12} />
                  </button>
                </div>

                {/* Delete button (not for default) */}
                {layer.id !== 'default' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(layer.id);
                    }}
                    className="text-[#8A8580] hover:text-[#C44D3E] transition-colors p-0.5"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Add new layer */}
        <div className="px-3 py-3 border-t border-[#3D3D3B] bg-[#252522] rounded-b-2xl">
          <div className="flex items-center gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddLayer()}
              placeholder={t.placeholderNewLayer}
              className="flex-1 bg-[#2D2D2B] border border-[#3D3D3B] rounded px-2 py-1.5 text-xs text-[#E8E8E0] placeholder:text-[#8A8580] focus:border-[#E8923C] outline-none"
            />
            <button
              onClick={handleAddLayer}
              className="w-8 h-8 flex items-center justify-center rounded bg-[#E8923C] text-white hover:bg-[#d4802f] transition-colors"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
