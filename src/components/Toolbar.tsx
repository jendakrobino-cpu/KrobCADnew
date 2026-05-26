import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import type { Tool } from '@/types';
import {
  MousePointer, DoorOpen, Plug, ToggleLeft,
  Lightbulb, Trash2, Grid3x3, FileOutput, Settings, Undo2, Redo2,
  Cable, Zap,
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { getTranslation, resolveLanguage } from '@/utils/translations';

/** 3 simple rectangles in pyramid — wall icon */
function BrickWallIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Top rectangle */}
      <rect x="7" y="2" width="10" height="5" rx="1" />
      {/* Bottom left rectangle */}
      <rect x="1" y="10" width="10" height="5" rx="1" />
      {/* Bottom right rectangle */}
      <rect x="13" y="10" width="10" height="5" rx="1" />
    </svg>
  );
}

/** Custom brush icon for paint tool */
function BrushIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 3L7 14l-3 7 7-3L22 7l-4-4z" />
      <path d="M14.5 6.5L17.5 9.5" />
    </svg>
  );
}

/** Custom window icon — looks like a real window with frame and cross divider */
function WindowIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Window frame */}
      <rect x="2" y="4" width="20" height="16" rx="1" />
      {/* Horizontal divider */}
      <line x1="2" y1="12" x2="22" y2="12" />
      {/* Vertical divider */}
      <line x1="12" y1="4" x2="12" y2="20" />
      {/* Top sill / header */}
      <line x1="2" y1="7" x2="22" y2="7" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

const tools: { id: Tool; icon: React.ReactNode; key: string }[] = [
  { id: 'select', icon: <MousePointer size={18} />, key: 'v' },
  { id: 'wall', icon: <BrickWallIcon size={18} />, key: 'z' },
  { id: 'door', icon: <DoorOpen size={18} />, key: 'd' },
  { id: 'window', icon: <WindowIcon size={18} />, key: 'o' },
  { id: 'paint', icon: <BrushIcon size={18} />, key: 'b' },
  { id: 'socket', icon: <Plug size={18} />, key: 'q' },
  { id: 'switch', icon: <ToggleLeft size={18} />, key: 'w' },
  { id: 'light', icon: <Lightbulb size={18} />, key: 'e' },
  { id: 'distributor', icon: <Zap size={18} />, key: 'r' },
  { id: 'cable', icon: <Cable size={18} />, key: 'c' },
];

export function Toolbar() {
  const store = useStore();
  const { activeTool, setActiveTool, viewMode, setViewMode, project, updateProjectSettings, deleteSelected, undo, redo, setActivePaintColor, activePaintColor, setActivePaintWidth, activePaintWidth, paintSnapToGrid, setPaintSnapToGrid, selectedIds } = store;
  const [btnVersion, setBtnVersion] = useState(0);

  // Check undo/redo availability
  const canUndo = store.canUndo();
  const canRedo = store.canRedo();

  const language = useStore(state => state.project.settings.language) || 'CZ';
  const activeLang = resolveLanguage(language);
  const tObj = getTranslation(activeLang);
  const tbTrans = tObj.toolbar;

  const isCZ = activeLang === 'CZ';
  const isSK = activeLang === 'SK';
  const isDE = activeLang === 'DE';
  const isFR = activeLang === 'FR';
  const isES = activeLang === 'ES';

  const planText = isCZ || isSK ? 'Plán' : isDE ? 'Plan' : isFR ? 'Plan' : isES ? 'Plano' : 'Plan';
  const overviewText = isCZ ? 'Přehled' : isSK ? 'Prehľad' : isDE ? 'Übersicht' : isFR ? 'Aperçu' : isES ? 'Vista general' : 'Overview';

  const getToolLabel = (id: string): string => {
    switch (id) {
      case 'select': return tbTrans.select;
      case 'wall': return tbTrans.wall;
      case 'door': return tbTrans.door;
      case 'window': return tbTrans.window;
      case 'paint': return tbTrans.paint;
      case 'socket': return tbTrans.socket;
      case 'switch': return tbTrans.switch;
      case 'light': return tbTrans.light;
      case 'distributor': return tbTrans.distributor;
      case 'cable': return tbTrans.cable;
      case 'delete': return tbTrans.delete;
      default: return id;
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement) {
        const tag = e.target.tagName.toUpperCase();
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) {
          return;
        }
      }
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') { e.preventDefault(); undo(); setBtnVersion((v: number) => v + 1); return; }
        if (e.key === 'y') { e.preventDefault(); redo(); setBtnVersion((v: number) => v + 1); return; }
      }
      const key = e.key.toLowerCase();
      if (key === 'delete' || key === 'backspace') { deleteSelected(); return; }
      if (key === 'b') { e.preventDefault(); setActiveTool('paint'); return; }
      const tool = tools.find((t) => t.key === key);
      if (tool) { e.preventDefault(); setActiveTool(tool.id); return; }
      if (key === '1') setViewMode('2d');
      if (key === '2') setViewMode('schema');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setActiveTool, deleteSelected, setViewMode, undo, redo, store]);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="absolute top-[20px] left-1/2 -translate-x-1/2 z-[60] flex items-center">
        {/* Dynamic Island Hint (slides out from left) */}
        <div
          className={`absolute right-[calc(100%-30px)] flex items-center transition-all duration-[600ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] overflow-hidden -z-10 ${store.hint ? 'max-w-[400px] opacity-100 translate-x-0' : 'max-w-0 opacity-0 translate-x-[20px]'
            }`}
        >
          <div className="flex items-center whitespace-nowrap bg-[#2D2D2D]/95 backdrop-blur-md h-[48px] px-6 pr-10 rounded-l-full border border-r-0 border-[#4D4D4D] shadow-2xl">
            <div className="w-2.5 h-2.5 rounded-full bg-[#E8923C] shadow-[0_0_10px_rgba(232,146,60,0.5)] animate-pulse flex-shrink-0" />
            <span className="ml-3 text-[13px] font-bold tracking-tight text-[#F8F7F2]">
              {store.hint || ''}
            </span>
          </div>
        </div>

        <div
          className={`relative z-10 flex flex-col bg-[#2D2D2D]/95 backdrop-blur-md border border-[#4D4D4D] shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] overflow-hidden ${activeTool === 'paint' ? 'rounded-[28px] p-2.5' : 'rounded-[24px] p-1.5 hover:scale-[1.02]'
            }`}
        >
          {/* Main Toolbar Row */}
          <div className="flex items-center gap-0.5">
            {/* View modes */}
            <div className="flex items-center bg-[#1A1A1A] rounded-full p-0.5 mr-2 flex-shrink-0 border border-[#3D3D3D]">
              <button onClick={() => setViewMode('2d')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold tracking-tight transition-all ${viewMode === '2d' ? 'bg-[#E8923C] text-white shadow-lg' : 'text-[#8A8580] hover:text-[#E8E8E0]'}`}>
                <Grid3x3 size={14} />{planText}
              </button>
              <button onClick={() => setViewMode('schema')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold tracking-tight transition-all ${viewMode === 'schema' ? 'bg-[#E8923C] text-white shadow-lg' : 'text-[#8A8580] hover:text-[#E8E8E0]'}`}>
                <FileOutput size={14} />{overviewText}
              </button>
            </div>

            <div className="w-px h-6 bg-[#4D4D4D] mx-1 flex-shrink-0" />

            {/* Undo/Redo */}
            <button key={`undo-${btnVersion}`} onClick={() => { undo(); setBtnVersion((v: number) => v + 1); }} disabled={!canUndo} className={`w-9 h-9 flex items-center justify-center rounded-full transition-all flex-shrink-0 ${canUndo ? 'text-[#E8E8E0] hover:bg-white/10' : 'text-[#4D4D4D] cursor-not-allowed'}`} title={`${isCZ || isSK ? 'Zpět' : isDE ? 'Rückgängig' : isFR ? 'Annuler' : isES ? 'Deshacer' : 'Undo'} (Ctrl+Z)`}>
              <Undo2 size={18} />
            </button>
            <button key={`redo-${btnVersion}`} onClick={() => { redo(); setBtnVersion((v: number) => v + 1); }} disabled={!canRedo} className={`w-9 h-9 flex items-center justify-center rounded-full transition-all flex-shrink-0 ${canRedo ? 'text-[#E8E8E0] hover:bg-white/10' : 'text-[#4D4D4D] cursor-not-allowed'}`} title={`${isCZ || isSK ? 'Vpřed' : isDE ? 'Wiederholen' : isFR ? 'Rétablir' : isES ? 'Rehacer' : 'Redo'} (Ctrl+Y)`}>
              <Redo2 size={18} />
            </button>

            <div className="w-px h-6 bg-[#4D4D4D] mx-1 flex-shrink-0" />

            {/* Drawing tools */}
            <div className="flex items-center gap-0.5">
              {tools.slice(0, 5).map((tool) => (
                <TB key={tool.id} tool={{ ...tool, label: getToolLabel(tool.id) }} active={activeTool === tool.id} onClick={() => setActiveTool(tool.id)} />
              ))}
            </div>

            <div className="w-px h-6 bg-[#4D4D4D] mx-1 flex-shrink-0" />

            {/* Electrical tools */}
            <div className="flex items-center gap-0.5">
              {tools.slice(5).map((tool) => (
                <TB key={tool.id} tool={{ ...tool, label: getToolLabel(tool.id) }} active={activeTool === tool.id} onClick={() => setActiveTool(tool.id)} electrical />
              ))}
            </div>

            <div className="w-px h-6 bg-[#4D4D4D] mx-1 flex-shrink-0" />

            {/* Delete */}
            <TB tool={{ id: 'delete', icon: <Trash2 size={18} />, label: getToolLabel('delete'), key: 'del' }} active={activeTool === 'delete'} onClick={() => {
              if (selectedIds.length > 0) {
                deleteSelected();
              } else {
                setActiveTool('delete');
              }
            }} danger />

            <div className="w-px h-6 bg-[#4D4D4D] mx-1 flex-shrink-0" />

            {/* Settings */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="w-9 h-9 flex items-center justify-center rounded-full text-[#E8E8E0] hover:bg-white/10 transition-all flex-shrink-0">
                  <Settings size={18} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-[#2D2D2D] border-[#4D4D4D] text-[#E8E8E0]">
                <DropdownMenuItem className="hover:bg-[#3D3D3D] cursor-pointer" onClick={() => updateProjectSettings({ snapToGrid: !project.settings.snapToGrid })}>
                  <div className="flex items-center justify-between w-full text-xs">
                    <span>{tbTrans.snapGrid}</span>
                    {project.settings.snapToGrid && <span className="text-[#E8923C] font-bold">{tbTrans.on}</span>}
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-[#3D3D3D] cursor-pointer" onClick={() => updateProjectSettings({ canvasDarkMode: !project.settings.canvasDarkMode })}>
                  <div className="flex items-center justify-between w-full text-xs">
                    <span>{tbTrans.darkCanvas}</span>
                    {project.settings.canvasDarkMode && <span className="text-[#E8923C] font-bold">{tbTrans.on}</span>}
                  </div>
                </DropdownMenuItem>
                <div className="h-px bg-[#3D3D3D] my-1" />
                <DropdownMenuItem className="hover:bg-[#3D3D3D] cursor-pointer" onClick={() => updateProjectSettings({ showLabels: project.settings.showLabels === false ? true : false })}>
                  <div className="flex items-center justify-between w-full text-xs">
                    <span>{tbTrans.showLabels}</span>
                    {project.settings.showLabels !== false && <span className="text-[#E8923C] font-bold">{tbTrans.on}</span>}
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-[#3D3D3D] cursor-pointer" onClick={() => updateProjectSettings({ thickCables: !project.settings.thickCables })}>
                  <div className="flex items-center justify-between w-full text-xs">
                    <span>{tbTrans.thickCables}</span>
                    {project.settings.thickCables && <span className="text-[#E8923C] font-bold">{tbTrans.on}</span>}
                  </div>
                </DropdownMenuItem>
                <div className="h-px bg-[#3D3D3D] my-1" />
                <DropdownMenuItem className="hover:bg-[#3D3D3D] cursor-pointer" onClick={() => updateProjectSettings({ gridSize: 5 })}><span className="text-xs">{tbTrans.gridSize} 5 cm</span></DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-[#3D3D3D] cursor-pointer" onClick={() => updateProjectSettings({ gridSize: 10 })}><span className="text-xs">{tbTrans.gridSize} 10 cm</span></DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-[#3D3D3D] cursor-pointer" onClick={() => updateProjectSettings({ gridSize: 20 })}><span className="text-xs">{tbTrans.gridSize} 20 cm</span></DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div> {/* Closes main toolbar row */}

          {/* Paint controls (Dynamic Island Expanded Area) */}
          <div
            className={`flex items-center justify-center overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${activeTool === 'paint' ? 'max-h-[50px] opacity-100 mt-2.5 mb-0.5' : 'max-h-0 opacity-0 mt-0 mb-0'
              }`}
          >
            <div className="flex items-center gap-4 px-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[#8A8580] font-bold uppercase tracking-wider">{tbTrans.color}</span>
                {[
                  { c: '#2D2D2D', label: project.settings.canvasDarkMode ? tbTrans.colors.white : tbTrans.colors.black },
                  { c: '#C44D3E', label: tbTrans.colors.red },
                  { c: '#4A90D9', label: tbTrans.colors.blue },
                  { c: '#5B9A3D', label: tbTrans.colors.green },
                  { c: '#E8923C', label: tbTrans.colors.orange },
                  { c: '#8A8580', label: tbTrans.colors.gray },
                ].map(({ c, label }) => {
                  const swatchColor = c === '#2D2D2D' ? (project.settings.canvasDarkMode ? '#E8E8E0' : '#2D2D2D') : c;
                  return (
                    <button
                      key={c}
                      onClick={() => setActivePaintColor(c)}
                      title={label}
                      className={`w-5 h-5 rounded-full border-2 transition-transform ${activePaintColor === c ? 'border-[#E8923C] scale-110' : 'border-transparent hover:scale-105'}`}
                      style={{ background: swatchColor }}
                    />
                  );
                })}
              </div>
              <div className="w-px h-4 bg-[#4D4D4D]" />
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-[#8A8580] font-bold uppercase tracking-wider">{tbTrans.thickness}</span>
                {[2, 4, 6, 8].map((w) => (
                  <button
                    key={w}
                    onClick={() => setActivePaintWidth(w)}
                    className={`text-[10px] px-2 py-1 rounded-full transition-all font-bold ${activePaintWidth === w ? 'bg-[#E8923C] text-white' : 'bg-[#1A1A1A] text-[#8A8580] hover:text-[#E8E8E0]'}`}
                  >
                    {w}px
                  </button>
                ))}
              </div>
              <div className="w-px h-4 bg-[#4D4D4D]" />
              <button
                onClick={() => setPaintSnapToGrid(!paintSnapToGrid)}
                className={`text-[10px] px-3 py-1 rounded-full transition-all font-bold uppercase tracking-tight ${paintSnapToGrid ? 'bg-[#4A90D9] text-white' : 'bg-[#1A1A1A] text-[#8A8580] hover:text-[#E8E8E0]'}`}
              >
                {paintSnapToGrid ? `${tbTrans.magnet}: ${tbTrans.on}` : `${tbTrans.magnet}: ${tbTrans.off}`}
              </button>
            </div>
          </div>
        </div> {/* Closes main pill container */}
      </div> {/* Closes absolute wrapper */}
    </TooltipProvider>
  );
}

function TB({ tool, active, onClick, electrical, danger }: { tool: { id: string; icon: React.ReactNode; label: string; key: string }; active: boolean; onClick: () => void; electrical?: boolean; danger?: boolean }) {
  const isSelect = tool.id === 'select';
  const bg = active
    ? danger ? 'bg-red-500 text-white shadow-lg' : electrical ? 'bg-[#4A90D9] text-white shadow-lg' : 'bg-[#E8923C] text-white shadow-lg'
    : isSelect ? 'text-[#E8E8E0] ring-1 ring-[#E8923C] hover:bg-[#E8923C]/10 shadow-[0_0_8px_rgba(232,146,60,0.2)]'
      : danger ? 'text-red-400 hover:bg-red-500/10' : 'text-[#E8E8E0] hover:bg-white/10';
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button onClick={onClick} className={`relative w-9 h-9 flex items-center justify-center rounded-full transition-all duration-300 ${bg} ${active ? 'scale-110' : 'hover:scale-105'}`}>
          {tool.icon}
          <span className="absolute -bottom-1 -right-0.5 text-[7px] font-bold bg-[#1A1A1A] text-[#E8923C] px-[3px] rounded leading-none border border-[#3D3D3D]">{tool.key}</span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs bg-[#1A1A1A] text-white border-[#3D3D3D]"><p>{tool.label} ({tool.key})</p></TooltipContent>
    </Tooltip>
  );
}

export default Toolbar;
