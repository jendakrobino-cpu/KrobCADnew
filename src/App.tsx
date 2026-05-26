import { useState, useRef, useCallback, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { TopMenu } from '@/components/TopMenu';
import { Toolbar } from '@/components/Toolbar';
import { PropertyPanel } from '@/components/PropertyPanel';
import { DistributorPanel } from '@/components/DistributorPanel';
import { SchemaPanel } from '@/components/SchemaPanel';
import { Canvas2D, PrintPageCanvas } from '@/components/Canvas2D';
import LayersPanel from '@/components/LayersPanel';
import { X } from 'lucide-react';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import {
  detectCircuitsFromProject,
  has3Phase,
  isCircuitConnected,
  getLocalizedCircuitName,
  DISTRIBUTOR_TRANSLATIONS,
  SocketSymbol,
  LightSymbol,
  getNetworkWireSystem
} from '@/components/DistributorPanel';
import {
  PRICELIST_DATA,
  getCableLength,
  ITEM_PRICES,
  getCategoryName,
  getTaskName
} from '@/components/PricelistPanel';
import { getTranslation, resolveLanguage } from '@/utils/translations';
import './App.css';

export default function App() {
  const { viewMode, showDistributorPanel, setDistributorPanel, showCleanView, setShowCleanView, showLayers, setShowLayers, isPrinting, setIsPrinting, project, showWelcome, pricelistQuantities, updateProjectSettings } = useStore();
  const canvasDarkMode = useStore(state => state.project.settings.canvasDarkMode);
  const [panelPos, setPanelPos] = useState({ x: 100, y: 80 });
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const dragState = useRef({ dragging: false, startX: 0, startY: 0, initX: 0, initY: 0 });

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const handleAfterPrint = () => {
      setIsPrinting(false);
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [setIsPrinting]);

  const onDragStart = useCallback((e: React.MouseEvent) => {
    dragState.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      initX: panelPos.x,
      initY: panelPos.y,
    };
  }, [panelPos]);

  const onDragMove = useCallback((e: React.MouseEvent) => {
    if (!dragState.current.dragging) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    setPanelPos({
      x: Math.max(0, Math.min(window.innerWidth - (isMobile ? 340 : 900), dragState.current.initX + dx)),
      y: Math.max(0, Math.min(window.innerHeight - (isMobile ? 400 : 600), dragState.current.initY + dy)),
    });
  }, [panelPos, isMobile]);

  const onDragEnd = useCallback(() => {
    dragState.current.dragging = false;
  }, []);

  const language = project.settings.language || 'CZ';
  const activeLang = resolveLanguage(language);
  const tObj = getTranslation(activeLang);
  const budgetTrans = tObj.budget;
  const distT = DISTRIBUTOR_TRANSLATIONS[activeLang] || DISTRIBUTOR_TRANSLATIONS.CZ;

  const dist = project.distributors[0];
  const hasDist = !!dist;
  const rawCircuits = dist?.circuits || [];
  const circuits = rawCircuits.length > 0 ? rawCircuits : detectCircuitsFromProject(project);
  const is3Ph = has3Phase(project);

  const totalPages = project.layers.length + 1 + (hasDist ? 1 : 0) + 1; // overview + layers + switchboard + budget

  const rate = activeLang === 'CZ' ? 1 : 25;
  const getSymbol = () => {
    return activeLang === 'SK' || activeLang === 'DE' || activeLang === 'FR' || activeLang === 'ES' ? '€' : activeLang === 'EN' ? '$' : '€';
  };
  const convertPrice = (czk: number) => {
    if (activeLang === 'CZ') return `${czk.toLocaleString('cs-CZ')} Kč`;
    const symbol = getSymbol();
    const converted = czk / rate;
    const formatted = converted.toLocaleString(activeLang === 'EN' ? 'en-US' : 'de-DE', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    });
    return `${formatted} ${symbol}`;
  };

  // Compile materials
  const projectItems: { name: string; qty: number; unit: string; price: number }[] = [];
  const socketCounts: Record<string, number> = {};
  project.sockets.forEach((s: any) => { socketCounts[s.socketType] = (socketCounts[s.socketType] || 0) + 1; });
  Object.entries(socketCounts).forEach(([type, count]) => {
    projectItems.push({
      name: `${budgetTrans.materials.socket} ${type === 'internet' ? 'LAN' : type.toUpperCase()}`,
      qty: count,
      unit: budgetTrans.materials.pcs,
      price: ITEM_PRICES.socket[type as keyof typeof ITEM_PRICES.socket] || 200
    });
  });

  const switchCounts: Record<string, number> = {};
  project.switches.forEach((s: any) => { switchCounts[s.switchType] = (switchCounts[s.switchType] || 0) + 1; });
  Object.entries(switchCounts).forEach(([type, count]) => {
    const names = budgetTrans.materials.switchTypes || {};
    const labelStr = names[type as keyof typeof names] || type;
    projectItems.push({
      name: `${budgetTrans.materials.switch} ${labelStr}`,
      qty: count,
      unit: budgetTrans.materials.pcs,
      price: ITEM_PRICES.switch[type as keyof typeof ITEM_PRICES.switch] || 150
    });
  });

  const lightCounts: Record<string, number> = {};
  project.lights.forEach((l: any) => { lightCounts[l.lightType] = (lightCounts[l.lightType] || 0) + 1; });
  Object.entries(lightCounts).forEach(([type, count]) => {
    projectItems.push({
      name: `${budgetTrans.materials.light} ${type.toUpperCase()}`,
      qty: count,
      unit: budgetTrans.materials.pcs,
      price: ITEM_PRICES.light[type as keyof typeof ITEM_PRICES.light] || 400
    });
  });

  const cableLens: Record<string, number> = {};
  project.cables.forEach((c: any) => { cableLens[c.cableType] = (cableLens[c.cableType] || 0) + getCableLength(c); });
  Object.entries(cableLens).forEach(([type, len]) => {
    projectItems.push({
      name: `${budgetTrans.materials.cable} ${type}`,
      qty: Math.ceil(len),
      unit: budgetTrans.materials.meters,
      price: ITEM_PRICES.cable[type as keyof typeof ITEM_PRICES.cable] || 20
    });
  });

  if (project.distributors.length > 0) {
    projectItems.push({
      name: budgetTrans.materials.distributor,
      qty: project.distributors.length,
      unit: budgetTrans.materials.pcs,
      price: ITEM_PRICES.distributor
    });
  }

  const manualItems = PRICELIST_DATA.filter(item => (pricelistQuantities[item.id] ?? 0) > 0);

  // Compile labor
  const totalCableLength = project.cables.reduce((sum: number, c: any) => sum + getCableLength(c), 0);
  const cableLengthMeters = Math.ceil(totalCableLength);
  const socketCount = project.sockets.filter((s: any) => s.socketType !== 'tv' && s.socketType !== 'internet').length;
  const tvInternetCount = project.sockets.filter((s: any) => s.socketType === 'tv' || s.socketType === 'internet').length;
  const switchCount = project.switches.length;
  const lightCount = project.lights.length;
  const distributorCount = project.distributors.length;

  const laborItems: { name: string; qty: number; unit: string; price: number }[] = [];
  if (cableLengthMeters > 0) {
    laborItems.push({
      name: activeLang === 'CZ' ? 'Sekání drážky v cihlové stěně (do 30x30mm)' : activeLang === 'SK' ? 'Sekanie drážky v tehlovej stene (do 30x30mm)' : 'Chasing grooves in brick wall (up to 30x30mm)',
      qty: cableLengthMeters,
      unit: budgetTrans.materials.meters,
      price: 69
    });
    laborItems.push({
      name: activeLang === 'CZ' ? 'Tahání kabelu CYKY ve zdech vč. sádrování' : activeLang === 'SK' ? 'Ťahanie kábla CYKY v stenách vrátane sadrovania' : 'CYKY cable pulling in walls incl. plastering',
      qty: cableLengthMeters,
      unit: budgetTrans.materials.meters,
      price: 33
    });
  }
  const totalBoxes = socketCount + tvInternetCount + switchCount;
  if (totalBoxes > 0) {
    laborItems.push({
      name: activeLang === 'CZ' ? 'Vykroužení kapsy pro krabici v cihle (pr. 72mm)' : activeLang === 'SK' ? 'Vykruženie otvoru pre krabicu v tehle (pr. 72mm)' : 'Drilling wall box pocket in brick (dia. 72mm)',
      qty: totalBoxes,
      unit: budgetTrans.materials.pcs,
      price: 88
    });
    laborItems.push({
      name: activeLang === 'CZ' ? 'Osazení krabice do zděné stěny vč. sádrování' : activeLang === 'SK' ? 'Osadenie krabice do murovanej steny vrátane sadrovania' : 'Fitting box in masonry wall incl. plastering',
      qty: totalBoxes,
      unit: budgetTrans.materials.pcs,
      price: 34
    });
  }
  if (socketCount > 0) {
    laborItems.push({
      name: activeLang === 'CZ' ? 'Osazení a zapojení zásuvky 230V' : activeLang === 'SK' ? 'Osadenie a zapojenie zásuvky 230V' : 'Installing & wiring 230V socket outlet',
      qty: socketCount,
      unit: budgetTrans.materials.pcs,
      price: 108
    });
  }
  if (tvInternetCount > 0) {
    laborItems.push({
      name: activeLang === 'CZ' ? 'Osazení a zapojení slaboproudé zásuvky (TV, LAN)' : activeLang === 'SK' ? 'Osadenie a zapojenie slaboprúdej zásuvky (TV, LAN)' : 'Installing & wiring low-voltage socket (TV, LAN)',
      qty: tvInternetCount,
      unit: budgetTrans.materials.pcs,
      price: 148
    });
  }
  if (switchCount > 0) {
    laborItems.push({
      name: activeLang === 'CZ' ? 'Osazení a zapojení spínače / vypínače' : activeLang === 'SK' ? 'Osadenie a zapojenie spínača / vypínača' : 'Installing & wiring light switch',
      qty: switchCount,
      unit: budgetTrans.materials.pcs,
      price: 90
    });
  }
  if (lightCount > 0) {
    laborItems.push({
      name: activeLang === 'CZ' ? 'Sestavení, montáž a zapojení svítidla' : activeLang === 'SK' ? 'Zostavenie, montáž a zapojenie svietidla' : 'Assembling, mounting & wiring luminaire',
      qty: lightCount,
      unit: budgetTrans.materials.pcs,
      price: 294
    });
  }
  if (distributorCount > 0) {
    laborItems.push({
      name: activeLang === 'CZ' ? 'Osazení rozvaděče do zdi vč. sádrování (do vel. 400x500mm)' : activeLang === 'SK' ? 'Osadenie rozvádzača do steny vrátane sadrovania' : 'Installing consumer unit box into wall',
      qty: distributorCount,
      unit: budgetTrans.materials.pcs,
      price: 615
    });
    laborItems.push({
      name: activeLang === 'CZ' ? 'Zapojení jističe v rozvaděči vč. okolních propojů' : activeLang === 'SK' ? 'Zapojenie ističa v rozvádzači vrátane okolných prepojov' : 'Wiring breaker switch in consumer unit box',
      qty: circuits.length,
      unit: budgetTrans.materials.pcs,
      price: 232
    });
  }

  const includeLabor = project.settings.includeLabor !== false;
  const materialsTotal = projectItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
  const manualTotal = manualItems.reduce((sum, item) => sum + ((pricelistQuantities[item.id] ?? 0) * item.pricePerUnit), 0);
  const laborTotal = laborItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
  const overallTotal = materialsTotal + manualTotal + (includeLabor ? laborTotal : 0);

  return (
    <>
      {showWelcome && <WelcomeScreen />}
      <div
        className={`h-screen w-screen flex overflow-hidden ${isPrinting ? 'print-hidden' : ''} ${canvasDarkMode ? 'bg-[#262626]' : 'bg-[#F8F7F2]'}`}
        onMouseMove={onDragMove}
        onMouseUp={onDragEnd}
        onMouseLeave={onDragEnd}
      >
        <div className="print-hidden">
          <TopMenu />
        </div>
        <div className="print-hidden">
          <Toolbar />
        </div>

        <div className="flex-1 flex overflow-hidden relative">
          {/* Main canvas area */}
          <div className="flex-1 relative h-full overflow-y-auto">
            {viewMode === '2d' && <Canvas2D />}
            {viewMode === 'schema' && <SchemaPanel />}
          </div>

          {/* Right panel - desktop always visible */}
          {!isMobile && (
            <div
              className={`print-hidden transition-[width] duration-500 ease-[cubic-bezier(0.2,1,0.2,1)] flex-shrink-0 relative z-20 ${viewMode === '2d' ? 'w-[200px]' : 'w-0'
                }`}
            >
              <div
                className={`absolute top-0 right-0 w-[200px] h-full bg-[#2D2D2D] rounded-tl-2xl shadow-[-4px_0_24px_rgba(0,0,0,0.2)] flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.2,1,0.2,1)] ${viewMode === '2d' ? 'translate-x-0' : 'translate-x-[220px]'
                  }`}
              >
                <svg className="absolute bottom-0 -left-4 w-4 h-4 text-[#2D2D2D] pointer-events-none" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M 24 0 A 24 24 0 0 1 0 24 L 24 24 Z" />
                </svg>
                <div className="overflow-y-auto flex-1 w-[200px]">
                  <PropertyPanel />
                </div>
              </div>
            </div>
          )}

          {/* Mobile property panel overlay */}
          {viewMode === '2d' && isMobile && mobilePanelOpen && (
            <div className="print-hidden absolute inset-y-0 right-0 w-[130px] bg-[#2D2D2D] border-l border-[#4D4D4D] overflow-y-auto z-20 shadow-2xl">
              <div className="flex items-center justify-between px-1.5 py-1 border-b border-[#4D4D4D]">
                <span className="text-[10px] font-bold text-[#E8E8E0]">Vlastnosti</span>
                <button onClick={() => setMobilePanelOpen(false)} className="text-[#8A8580] hover:text-[#E8E8E0]">
                  <X size={14} />
                </button>
              </div>
              <PropertyPanel />
            </div>
          )}

          {/* Draggable Distributor panel overlay */}
          {showDistributorPanel && (
            <div
              className={`print-hidden absolute z-30 flex flex-col shadow-2xl rounded-lg overflow-hidden transition-colors duration-300 ${canvasDarkMode
                  ? 'border border-[#2C2C2E] bg-[#1C1C1E]/95 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.5)]'
                  : 'border border-[#E5E5EA] bg-[#F8F7F2]'
                }`}
              style={{
                left: isMobile ? 10 : panelPos.x,
                top: isMobile ? 60 : panelPos.y,
                width: isMobile ? 'calc(100vw - 20px)' : 900,
                height: isMobile ? 'calc(100vh - 80px)' : 600,
              }}
            >
              {/* Draggable header */}
              <div
                className={`flex items-center justify-between px-4 py-2 border-b cursor-move select-none transition-colors duration-300 ${canvasDarkMode
                    ? 'bg-[#1C1C1E]/90 text-white border-[#2C2C2E]'
                    : 'bg-[#2D2D2D] text-[#E8E8E0] border-[#3D3D3D]'
                  }`}
                onMouseDown={onDragStart}
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">Editor rozvaděče</span>
                  <span className={`text-[10px] hidden sm:inline ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'
                    }`}>(táhněte pro přesunutí)</span>
                </div>
                <button
                  onClick={() => setDistributorPanel(false)}
                  className={`text-lg px-2 transition-colors ${canvasDarkMode ? 'text-[#8E8E93] hover:text-white' : 'text-[#8A8580] hover:text-[#E8E8E0]'
                    }`}
                >
                  &times;
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <DistributorPanel />
              </div>
            </div>
          )}

          {/* Floating action buttons - inside canvas area */}
          {viewMode === '2d' && (
            <div className={`print-hidden absolute bottom-4 z-50 flex items-center gap-2 ${isMobile ? 'left-4' : 'right-4'}`}>
              <button
                onClick={() => setShowCleanView(!showCleanView)}
                className={`px-2.5 py-1.5 rounded-lg shadow-lg text-xs font-semibold transition-colors whitespace-nowrap ${showCleanView
                  ? 'bg-[#E8923C] text-white hover:bg-[#D4823C]'
                  : 'bg-[#3D3D3D] text-[#E8E8E0] hover:bg-[#4D4D4D] border border-[#4D4D4D]'
                  }`}
                title={showCleanView ? 'Přepnout na plný pohled' : 'Přepnout na čistou elektroinstalaci'}
              >
                {showCleanView ? 'Plný' : 'Rozvod'}
              </button>
              <button
                onClick={() => setDistributorPanel(!showDistributorPanel)}
                className="bg-[#E8923C] text-white px-2.5 py-1.5 rounded-lg shadow-lg text-xs font-semibold hover:bg-[#D4823C] transition-colors whitespace-nowrap"
              >
                {showDistributorPanel ? 'Zavřít rozvaděč' : 'Rozvaděč'}
              </button>
            </div>
          )}

          {/* Layers Panel */}
          <LayersPanel open={showLayers} onClose={() => setShowLayers(false)} />
        </div>
      </div>

      {/* Printable PDF/Print Booklet Pages */}
      {isPrinting && (
        <div className="print-only-booklet">
          {/* 1. Combined Overview Slide */}
          <div className="print-slide">
            <div className="print-slide-header">
              <div className="print-slide-logo">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="print-logo-svg">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
                <div className="print-logo-text">
                  <span className="brand-primary">Krob</span>
                  <span className="brand-secondary">CAD</span>
                </div>
              </div>
              <div className="print-slide-info">
                <div className="print-project-name">{project.name || 'Projekt bez názvu'}</div>
                <div className="print-layer-badge">Celkový přehled</div>
              </div>
            </div>
            <div className="print-slide-body">
              <PrintPageCanvas project={project} />
            </div>
            <div className="print-slide-footer">
              <span>Strana 1 z {totalPages}</span>
              <span>www.krobcad.cz</span>
            </div>
          </div>

          {/* 2. Individual Layer Slides */}
          {project.layers.map((layer: any, idx: number) => (
            <div key={layer.id} className="print-slide">
              <div className="print-slide-header">
                <div className="print-slide-logo">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="print-logo-svg">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                  <div className="print-logo-text">
                    <span className="brand-primary">Krob</span>
                    <span className="brand-secondary">CAD</span>
                  </div>
                </div>
                <div className="print-slide-info">
                  <div className="print-project-name">{project.name || 'Projekt bez názvu'}</div>
                  <div className="print-layer-badge">Vrstva: {layer.name || `Vrstva ${idx + 1}`}</div>
                </div>
              </div>
              <div className="print-slide-body">
                <PrintPageCanvas project={project} layerId={layer.id} />
              </div>
              <div className="print-slide-footer">
                <span>Strana {idx + 2} z {totalPages}</span>
                <span>www.krobcad.cz</span>
              </div>
            </div>
          ))}

          {/* 3. Bytový rozvaděč Slide (only if there is a distributor) */}
          {hasDist && (
            <div className="print-slide">
              <div className="print-slide-header">
                <div className="print-slide-logo">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="print-logo-svg">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                  <div className="print-logo-text">
                    <span className="brand-primary">Krob</span>
                    <span className="brand-secondary">CAD</span>
                  </div>
                </div>
                <div className="print-slide-info">
                  <div className="print-project-name">{project.name || 'Projekt bez názvu'}</div>
                  <div className="print-layer-badge">{distT.title}</div>
                </div>
              </div>
              <div className="print-slide-body print-distributor-container">
                <div className="print-distributor-sub mb-4">
                  <span className="font-bold text-gray-800 text-sm">
                    Napájecí soustava: {getNetworkWireSystem(is3Ph, dist?.networkSystem || 'TN-C-S')} ~ 50Hz {is3Ph ? '400V' : '230V'} {dist?.networkSystem || 'TN-C-S'}
                  </span>
                </div>

                {circuits.length === 0 ? (
                  <div className="print-empty-state text-gray-500 py-8 text-center">{distT.noCircuits}</div>
                ) : (
                  <div className="print-distributor-table-wrapper">
                    <table className="print-distributor-table w-full text-xs">
                      <thead>
                        <tr>
                          <th className="w-20 text-left font-bold text-gray-700 pb-2">FA</th>
                          {circuits.map((c: any) => (
                            <th key={c.id} className="text-center font-bold text-gray-800 border-b pb-2">FA{c.number}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {/* Jistič / MCB */}
                        <tr>
                          <td className="row-header font-bold text-gray-600 py-2 border-b">{distT.mcb}</td>
                          {circuits.map((c: any) => (
                            <td key={c.id} className="text-center font-mono py-2 border-b">{c.current}</td>
                          ))}
                        </tr>
                        {/* Fáze / Phase */}
                        <tr>
                          <td className="row-header font-bold text-gray-600 py-2 border-b">{distT.phase}</td>
                          {circuits.map((c: any) => (
                            <td key={c.id} className="text-center font-mono py-2 border-b">{c.phase}</td>
                          ))}
                        </tr>
                        {/* Connection Status */}
                        <tr>
                          <td className="row-header font-bold text-gray-600 py-2 border-b">{distT.status}</td>
                          {circuits.map((c: any) => {
                            const connected = isCircuitConnected(c, project);
                            return (
                              <td key={c.id} className="text-center py-2 border-b">
                                <span className={`print-status-dot inline-block w-2.5 h-2.5 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
                              </td>
                            );
                          })}
                        </tr>
                        {/* Diagram / Symbols */}
                        <tr style={{ height: '70px' }}>
                          <td className="row-header font-bold text-gray-600 py-2 border-b">Schéma</td>
                          {circuits.map((c: any) => (
                            <td key={c.id} className="text-center relative print-symbol-cell py-2 border-b" style={{ minWidth: '40px' }}>
                              <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-gray-400 -translate-x-1/2" />
                              {c.type === 'socket' ? (
                                <SocketSymbol darkMode={false} />
                              ) : (
                                <LightSymbol darkMode={false} />
                              )}
                            </td>
                          ))}
                        </tr>
                        {/* Název okruhu / Load */}
                        <tr>
                          <td className="row-header font-bold text-gray-600 py-2 border-b">{distT.load}</td>
                          {circuits.map((c: any) => (
                            <td key={c.id} className="text-center text-[10px] font-medium leading-tight px-1 py-2 border-b">
                              {getLocalizedCircuitName(c.name, distT)}
                            </td>
                          ))}
                        </tr>
                        {/* Výkon / Power */}
                        <tr>
                          <td className="row-header font-bold text-gray-600 py-2 border-b">W</td>
                          {circuits.map((c: any) => (
                            <td key={c.id} className="text-center font-mono font-bold text-orange-600 py-2 border-b">
                              {c.power} W
                            </td>
                          ))}
                        </tr>
                        {/* Kabel / Cable */}
                        <tr>
                          <td className="row-header font-bold text-gray-600 py-2 border-b">{distT.cable}</td>
                          {circuits.map((c: any) => (
                            <td key={c.id} className="text-center font-mono text-[9px] leading-tight py-2 border-b">
                              {c.cable}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div className="print-slide-footer">
                <span>Strana {project.layers.length + 2} z {totalPages}</span>
                <span>www.krobcad.cz</span>
              </div>
            </div>
          )}

          {/* 4. Položkový rozpočet Slide */}
          <div className="print-slide">
            <div className="print-slide-header">
              <div className="print-slide-logo">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="print-logo-svg">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
                <div className="print-logo-text">
                  <span className="brand-primary">Krob</span>
                  <span className="brand-secondary">CAD</span>
                </div>
              </div>
              <div className="print-slide-info">
                <div className="print-project-name">{project.name || 'Projekt bez názvu'}</div>
                <div className="print-layer-badge">{budgetTrans.title || 'Položkový rozpočet'}</div>
              </div>
            </div>
            <div className="print-slide-body print-budget-body flex flex-col justify-between">
              <div className="print-budget-grid grid grid-cols-2 gap-6 w-full">
                {/* Materials Table */}
                <div className="print-budget-section border p-3 rounded bg-gray-50/50">
                  <h3 className="print-section-title font-bold text-gray-800 border-b pb-1 mb-2">{budgetTrans.materialAuto}</h3>
                  <table className="print-budget-table w-full text-xs text-left">
                    <thead>
                      <tr className="border-b">
                        <th className="py-1 text-gray-700">{activeLang === 'CZ' ? 'Položka' : 'Item'}</th>
                        <th className="py-1 w-12 text-center text-gray-700">{activeLang === 'CZ' ? 'Množ.' : 'Qty'}</th>
                        <th className="py-1 w-12 text-center text-gray-700">{activeLang === 'CZ' ? 'Jedn.' : 'Unit'}</th>
                        <th className="py-1 w-24 text-right text-gray-700">{activeLang === 'CZ' ? 'Cena' : 'Price'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projectItems.map((item, idx) => (
                        <tr key={idx} className="border-b last:border-0">
                          <td className="py-1 text-gray-800">{item.name}</td>
                          <td className="py-1 text-center font-bold text-gray-900">{item.qty}</td>
                          <td className="py-1 text-center text-gray-600">{item.unit}</td>
                          <td className="py-1 text-right font-mono text-gray-950">{convertPrice(item.qty * item.price)}</td>
                        </tr>
                      ))}
                      {/* Manual item entries if any */}
                      {manualItems.map((item) => {
                        const qty = pricelistQuantities[item.id] ?? 0;
                        return (
                          <tr key={item.id} className="border-b last:border-0">
                            <td className="py-1 text-gray-800">{getTaskName(item.taskName, activeLang)}</td>
                            <td className="py-1 text-center font-bold text-gray-900">{qty}</td>
                            <td className="py-1 text-center text-gray-600">{item.unit === 'ks' ? budgetTrans.materials.pcs : item.unit === 'bm' ? budgetTrans.materials.meters : item.unit}</td>
                            <td className="py-1 text-right font-mono text-gray-950">{convertPrice(qty * item.pricePerUnit)}</td>
                          </tr>
                        );
                      })}
                      <tr className="print-subtotal-row border-t-2 border-double">
                        <td colSpan={3} className="py-1 text-right font-bold text-gray-700">{activeLang === 'CZ' ? 'Materiál celkem:' : 'Materials subtotal:'}</td>
                        <td className="py-1 text-right font-mono font-bold text-gray-950">{convertPrice(materialsTotal + manualTotal)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Labor/Montáž Table (if includeLabor is active) */}
                {includeLabor && laborItems.length > 0 ? (
                  <div className="print-budget-section border p-3 rounded bg-gray-50/50">
                    <h3 className="print-section-title font-bold text-gray-800 border-b pb-1 mb-2">{budgetTrans.laborAuto || 'Cena práce (montáž)'}</h3>
                    <table className="print-budget-table w-full text-xs text-left">
                      <thead>
                        <tr className="border-b">
                          <th className="py-1 text-gray-700">{activeLang === 'CZ' ? 'Práce' : 'Labor Task'}</th>
                          <th className="py-1 w-12 text-center text-gray-700">{activeLang === 'CZ' ? 'Množ.' : 'Qty'}</th>
                          <th className="py-1 w-12 text-center text-gray-700">{activeLang === 'CZ' ? 'Jedn.' : 'Unit'}</th>
                          <th className="py-1 w-24 text-right text-gray-700">{activeLang === 'CZ' ? 'Cena' : 'Price'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {laborItems.map((item, idx) => (
                          <tr key={idx} className="border-b last:border-0">
                            <td className="py-1 text-gray-800">{item.name}</td>
                            <td className="py-1 text-center font-bold text-gray-900">{item.qty}</td>
                            <td className="py-1 text-center text-gray-600">{item.unit}</td>
                            <td className="py-1 text-right font-mono text-gray-950">{convertPrice(item.qty * item.price)}</td>
                          </tr>
                        ))}
                        <tr className="print-subtotal-row border-t-2 border-double">
                          <td colSpan={3} className="py-1 text-right font-bold text-gray-700">{activeLang === 'CZ' ? 'Práce celkem:' : 'Labor subtotal:'}</td>
                          <td className="py-1 text-right font-mono font-bold text-gray-950">{convertPrice(laborTotal)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="print-budget-section border p-3 rounded bg-gray-50/50 flex flex-col justify-center items-center text-center text-gray-500 py-12">
                    <svg className="w-8 h-8 text-gray-400 mb-2" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                    </svg>
                    <span className="font-semibold text-xs">{activeLang === 'CZ' ? 'Cena práce (montáž) není zapnuta' : 'Labor pricing is disabled'}</span>
                  </div>
                )}
              </div>

              {/* Grand Total Summary Box */}
              <div className="print-budget-total-box mt-6 p-4 rounded-lg bg-orange-50 border border-orange-200 flex justify-between items-center w-full">
                <div className="total-label font-bold text-orange-950 text-sm">{budgetTrans.total || 'Celková cena projektu'}</div>
                <div className="total-value font-mono font-bold text-xl text-orange-600">{convertPrice(overallTotal)}</div>
              </div>
            </div>
            <div className="print-slide-footer">
              <span>Strana {totalPages} z {totalPages}</span>
              <span>www.krobcad.cz</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
