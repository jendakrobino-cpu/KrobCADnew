import { useStore } from '@/store/useStore';
import { getPhaseColor, pointInPolygon } from '@/lib/utils';
import { Zap, Cable, Lightbulb, ToggleLeft, Plug, Tv, Wifi } from 'lucide-react';
import { resolveLanguage } from '@/utils/translations';

const SCHEMA_TRANSLATIONS: Record<string, any> = {
  CZ: {
    title: 'Elektroinstalační schéma',
    standard: 'Norma',
    sockets230v: 'Zásuvky 230V',
    socketsTv: 'TV zásuvky',
    internet: 'Internet',
    switches: 'Spínače',
    lights: 'Světla',
    b10Breaker: 'jistič B10',
    b16Breaker: 'jistič B16',
    centralDistributor: 'Centrální rozvaděč',
    clickToEdit: 'klikněte pro editaci',
    emptyDistributor: 'Rozvaděč je prázdný. Přidejte jističe v editoru rozvaděče (tlačítko dole ve 2D).',
    clickOpenEditor: 'Klikněte pro otevření editoru rozvaděče',
    wiringFromDistributor: 'Vedení z rozvaděče',
    target: 'Cíl',
    deviceType: 'Typ zařízení',
    cable: 'Kabel',
    phase: 'Fáze',
    socketsList: 'Seznam zásuvek',
    switchesList: 'Seznam spínačů',
    lightsList: 'Seznam světel',
    tag: 'Štítek',
    type: 'Typ',
    height: 'Výška',
    side: 'Strana',
    inside: 'Vnitřek',
    outside: 'Vnější',
    power: 'Výkon',
    noElements: 'Zatím žádné prvky. Přidejte je ve 2D editoru.',
    socketTypes: {
      tv: 'TV (koaxiální)',
      internet: 'Internet (RJ45)',
      double: 'Dvojitá 230V',
      triple: 'Trojitá 230V',
      quad: 'Čtyřnásobná 230V',
      single: 'Jednoduchá 230V'
    },
    switchTypes: {
      type5: 'S5 - sériový',
      type6: 'S6 - střídavý',
      type7: 'S7 - křížový',
      bell: 'Zvonek',
      single: 'S1 - jednopáka'
    },
    lightTypes: {
      led: 'LED',
      halogen: 'Halogen',
      fan: 'Ventilátor',
      fluorescent: 'Zářivka'
    },
    unknown: 'Neznámé',
    distributor: 'Rozvaděč',
    socketLabel: 'Zásuvka',
    switchLabel: 'Spínač',
    lightLabel: 'Světlo'
  },
  SK: {
    title: 'Elektroinštalačná schéma',
    standard: 'Norma',
    sockets230v: 'Zásuvky 230V',
    socketsTv: 'TV zásuvky',
    internet: 'Internet',
    switches: 'Spínače',
    lights: 'Svetlá',
    b10Breaker: 'istič B10',
    b16Breaker: 'istič B16',
    centralDistributor: 'Centrálny rozvádzač',
    clickToEdit: 'kliknite pre editáciu',
    emptyDistributor: 'Rozvádzač je prázdny. Pridajte ističe v editore rozvádzača (tlačidlo dole v 2D).',
    clickOpenEditor: 'Kliknite pre otvorenie editora rozvádzača',
    wiringFromDistributor: 'Vedenie z rozvádzača',
    target: 'Cieľ',
    deviceType: 'Typ zariadenia',
    cable: 'Kábel',
    phase: 'Fáza',
    socketsList: 'Zoznam zásuviek',
    switchesList: 'Zoznam spínačov',
    lightsList: 'Zoznam svetiel',
    tag: 'Štítok',
    type: 'Typ',
    height: 'Výška',
    side: 'Strana',
    inside: 'Vnútro',
    outside: 'Vonkajšie',
    power: 'Výkon',
    noElements: 'Zatiaľ žiadne prvky. Pridajte ich v 2D editore.',
    socketTypes: {
      tv: 'TV (koaxiálna)',
      internet: 'Internet (RJ45)',
      double: 'Dvojitá 230V',
      triple: 'Trojitá 230V',
      quad: 'Štvoritá 230V',
      single: 'Jednoduchá 230V'
    },
    switchTypes: {
      type5: 'S5 - sériový',
      type6: 'S6 - striedavý',
      type7: 'S7 - krížový',
      bell: 'Zvonec',
      single: 'S1 - jednopáka'
    },
    lightTypes: {
      led: 'LED',
      halogen: 'Halogén',
      fan: 'Ventilátor',
      fluorescent: 'Žiarivka'
    },
    unknown: 'Neznáme',
    distributor: 'Rozvádzač',
    socketLabel: 'Zásuvka',
    switchLabel: 'Spínač',
    lightLabel: 'Svetlo'
  },
  EN: {
    title: 'Wiring Schematic Diagram',
    standard: 'Standard',
    sockets230v: '230V Sockets',
    socketsTv: 'TV Sockets',
    internet: 'Internet',
    switches: 'Switches',
    lights: 'Lights',
    b10Breaker: 'B10 Breaker',
    b16Breaker: 'B16 Breaker',
    centralDistributor: 'Central Switchboard',
    clickToEdit: 'click to edit',
    emptyDistributor: 'Switchboard is empty. Add breakers in switchboard editor (button at bottom in 2D mode).',
    clickOpenEditor: 'Click to open switchboard editor',
    wiringFromDistributor: 'Circuits from Switchboard',
    target: 'Destination',
    deviceType: 'Device Type',
    cable: 'Cable',
    phase: 'Phase',
    socketsList: 'Sockets List',
    switchesList: 'Switches List',
    lightsList: 'Lights List',
    tag: 'Tag',
    type: 'Type',
    height: 'Height',
    side: 'Side',
    inside: 'Inside',
    outside: 'Outside',
    power: 'Power',
    noElements: 'No elements drawn yet. Add them in 2D layout editor.',
    socketTypes: {
      tv: 'TV (coaxial)',
      internet: 'Internet (RJ45)',
      double: 'Double 230V',
      triple: 'Triple 230V',
      quad: 'Quad 230V',
      single: 'Single 230V'
    },
    switchTypes: {
      type5: 'S5 - double series',
      type6: 'S6 - two-way',
      type7: 'S7 - intermediate',
      bell: 'Bell button',
      single: 'S1 - single switch'
    },
    lightTypes: {
      led: 'LED',
      halogen: 'Halogen',
      fan: 'Fan',
      fluorescent: 'Fluorescent'
    },
    unknown: 'Unknown',
    distributor: 'Switchboard',
    socketLabel: 'Socket',
    switchLabel: 'Switch',
    lightLabel: 'Light'
  },
  DE: {
    title: 'Elektroinstallations-Schaltplan',
    standard: 'Norm',
    sockets230v: '230V Steckdosen',
    socketsTv: 'TV-Steckdosen',
    internet: 'Internet',
    switches: 'Schalter',
    lights: 'Lichter',
    b10Breaker: 'B10 Schutzschalter',
    b16Breaker: 'B16-Schutzschalter',
    centralDistributor: 'Hauptverteiler',
    clickToEdit: 'Klicken zum Bearbeiten',
    emptyDistributor: 'Der Verteiler ist leer. Fügen Sie Sicherungsautomaten im Verteiler-Editor hinzu (Schaltfläche unten in 2D).',
    clickOpenEditor: 'Klicken Sie hier, um den Verteiler-Editor zu öffnen',
    wiringFromDistributor: 'Kabelverlegung ab Verteiler',
    target: 'Ziel',
    deviceType: 'Gerätetyp',
    cable: 'Kabel',
    phase: 'Phase',
    socketsList: 'Steckdosenliste',
    switchesList: 'Schalterliste',
    lightsList: 'Lampenliste',
    tag: 'Beschriftung',
    type: 'Typ',
    height: 'Höhe',
    side: 'Seite',
    inside: 'Innen',
    outside: 'Außen',
    power: 'Leistung',
    noElements: 'Noch keine Elemente gezeichnet. Fügen Sie welche im 2D-Editor hinzu.',
    socketTypes: {
      tv: 'TV (Koaxial)',
      internet: 'Internet (RJ45)',
      double: 'Doppelt 230V',
      triple: 'Dreifach 230V',
      quad: 'Vierfach 230V',
      single: 'Einfach 230V'
    },
    switchTypes: {
      type5: 'S5 - Serienschalter',
      type6: 'S6 - Wechselschalter',
      type7: 'S7 - Kreuzschalter',
      bell: 'Klingeltaster',
      single: 'S1 - Einfachschalter'
    },
    lightTypes: {
      led: 'LED',
      halogen: 'Halogen',
      fan: 'Lüfter',
      fluorescent: 'Leuchtstofflampe'
    },
    unknown: 'Unbekannt',
    distributor: 'Verteiler',
    socketLabel: 'Steckdose',
    switchLabel: 'Schalter',
    lightLabel: 'Licht'
  },
  FR: {
    title: 'Schéma unifilaire d\'installation',
    standard: 'Norme',
    sockets230v: 'Prises 230V',
    socketsTv: 'Prises TV',
    internet: 'Internet',
    switches: 'Interrupteurs',
    lights: 'Lumières',
    b10Breaker: 'Disjoncteur B10',
    b16Breaker: 'Disjoncteur B16',
    centralDistributor: 'Tableau de répartition',
    clickToEdit: 'Cliquer pour éditer',
    emptyDistributor: 'Le tableau est vide. Ajoutez des disjoncteurs dans l\'éditeur de tableau (bouton en bas en 2D).',
    clickOpenEditor: 'Cliquez pour ouvrir l\'éditeur de tableau',
    wiringFromDistributor: 'Lignes depuis le tableau',
    target: 'Destination',
    deviceType: 'Type de circuit',
    cable: 'Câble',
    phase: 'Phase',
    socketsList: 'Liste des prises de courant',
    switchesList: 'Liste des interrupteurs',
    lightsList: 'Liste des luminaires',
    tag: 'Repère',
    type: 'Type',
    height: 'Hauteur',
    side: 'Côté',
    inside: 'Intérieur',
    outside: 'Extérieur',
    power: 'Puissance',
    noElements: 'Aucun élément dessiné. Ajoutez des composants dans l\'éditeur 2D.',
    socketTypes: {
      tv: 'TV (coaxial)',
      internet: 'Internet (RJ45)',
      double: 'Prise double 230V',
      triple: 'Prise triple 230V',
      quad: 'Prise quadruple 230V',
      single: 'Prise simple 230V'
    },
    switchTypes: {
      type5: 'S5 - double allumage',
      type6: 'S6 - va-et-vient',
      type7: 'S7 - permutateur',
      bell: 'Bouton sonnette',
      single: 'S1 - simple allumage'
    },
    lightTypes: {
      led: 'LED',
      halogen: 'Halogène',
      fan: 'Extracteur',
      fluorescent: 'Tube fluorescent'
    },
    unknown: 'Inconnu',
    distributor: 'Tableau',
    socketLabel: 'Prise',
    switchLabel: 'Interrupteur',
    lightLabel: 'Lumière'
  },
  ES: {
    title: 'Esquema unifilar de conexiones',
    standard: 'Norma',
    sockets230v: 'Tomas 230V',
    socketsTv: 'Tomas TV',
    internet: 'Internet',
    switches: 'Interruptores',
    lights: 'Luces',
    b10Breaker: 'Interruptor B10',
    b16Breaker: 'Interruptor B16',
    centralDistributor: 'Cuadro general',
    clickToEdit: 'Clic para editar',
    emptyDistributor: 'El cuadro de distribución está vacío. Añada interruptores automáticos en el editor de cuadro (botón inferior en 2D).',
    clickOpenEditor: 'Haga clic para abrir el editor de cuadro de distribución',
    wiringFromDistributor: 'Líneas desde cuadro de distribución',
    target: 'Destino',
    deviceType: 'Tipo de circuito',
    cable: 'Cable',
    phase: 'Fase',
    socketsList: 'Listado de tomas de corriente',
    switchesList: 'Listado de interruptores',
    lightsList: 'Listado de puntos de luz',
    tag: 'Etiqueta',
    type: 'Tipo',
    height: 'Altura',
    side: 'Lado',
    inside: 'Interior',
    outside: 'Exterior',
    power: 'Potencia',
    noElements: 'Aún no hay elementos dibujados. Añádalos en el plano 2D.',
    socketTypes: {
      tv: 'TV (coaxial)',
      internet: 'Internet (RJ45)',
      double: 'Toma doble 230V',
      triple: 'Toma triple 230V',
      quad: 'Toma cuádruple 230V',
      single: 'Toma simple 230V'
    },
    switchTypes: {
      type5: 'S5 - conmutador doble',
      type6: 'S6 - conmutador simple',
      type7: 'S7 - cruzamiento',
      bell: 'Pulsador timbre',
      single: 'S1 - interruptor unipolar'
    },
    lightTypes: {
      led: 'LED',
      halogen: 'Halógeno',
      fan: 'Extractor',
      fluorescent: 'Fluorescente'
    },
    unknown: 'Desconocido',
    distributor: 'Cuadro',
    socketLabel: 'Toma',
    switchLabel: 'Interruptor',
    lightLabel: 'Luz'
  }
};

export function SchemaPanel() {
  const { project, setDistributorPanel } = useStore();
  const dist = project.distributors[0];
  const language = useStore(state => state.project.settings.language) || 'CZ';
  const activeLang = resolveLanguage(language);
  const t = SCHEMA_TRANSLATIONS[activeLang] || SCHEMA_TRANSLATIONS.CZ;

  // Helper to find device name by ID
  function getDeviceName(id: string): { name: string; type: string; color: string } {
    const s = project.sockets.find((x) => x.id === id);
    if (s) {
      const typeLabel = s.socketType === 'tv' ? 'TV' : s.socketType === 'internet' ? 'RJ45' : '230V';
      const typeDesc = s.socketType === 'tv' ? t.socketTypes.tv : s.socketType === 'internet' ? t.socketTypes.internet : t.socketLabel;
      return { name: s.label, type: typeDesc, color: '#4A90D9' };
    }
    const sw = project.switches.find((x) => x.id === id);
    if (sw) {
      const typeDesc = t.switchTypes[sw.switchType as keyof typeof t.switchTypes] || t.switchLabel;
      return { name: sw.label, type: typeDesc, color: '#E8923C' };
    }
    const l = project.lights.find((x) => x.id === id);
    if (l) {
      const typeDesc = t.lightTypes[l.lightType as keyof typeof t.lightTypes] || t.lightLabel;
      return { name: l.label, type: typeDesc, color: '#F9A825' };
    }
    const d = project.distributors.find((x) => x.id === id);
    if (d) return { name: d.label, type: t.distributor, color: '#8A8580' };
    return { name: id.slice(0, 6), type: t.unknown, color: '#8A8580' };
  }

  const canvasDarkMode = useStore(state => state.project.settings.canvasDarkMode);
  return (
    <div className={`w-full h-full overflow-auto ${canvasDarkMode ? 'bg-[#121212] text-[#E5E5EA]' : 'bg-[#F8F7F2] text-[#2D2D2D]'} p-6 transition-colors duration-300`}>
      {/* Header */}
      <div className="mb-6">
        <h1 className={`text-2xl font-bold tracking-tight ${canvasDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>{project.name}</h1>
        <p className={`text-sm ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>
          {t.title} &middot; {t.standard}:{' '}
          {(() => {
            const flags: Record<string, string> = {
              CSN: '🇨🇿 ČSN (Česko)',
              STN: '🇸🇰 STN (Slovensko)',
              DIN: '🇩🇪 DIN (Německo)',
              OVE: '🇦🇹 ÖVE (Rakousko)',
              NFC: '🇫🇷 NF C (Francie)',
              BS: '🇬🇧 BS (Velká Británie)',
              NEC: '🇺🇸 NEC (USA)',
              IEC: '🌐 IEC (Mezinárodní)'
            };
            return flags[project.settings.standard] || project.settings.standard;
          })()}
        </p>
      </div>

      {/* Device counts */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <StatCardSocket icon={<Plug size={18} />} count={project.sockets.filter(s => s.socketType !== 'tv' && s.socketType !== 'internet').length} label={t.sockets230v} breakerLabel={t.b16Breaker} project={project} />
        <StatCard icon={<Tv size={18} />} label={t.socketsTv} value={project.sockets.filter(s => s.socketType === 'tv').length} color="#9C27B0" />
        <StatCard icon={<Wifi size={18} />} label={t.internet} value={project.sockets.filter(s => s.socketType === 'internet').length} color="#009688" />
        <StatCard icon={<ToggleLeft size={18} />} label={t.switches} value={project.switches.length} color="#E8923C" />
        <StatCardLight icon={<Lightbulb size={18} />} count={project.lights.length} watts={project.lights.reduce((sum, l) => sum + (l.power || 0), 0)} label={t.lights} breakerLabel={t.b10Breaker} />
      </div>

      {/* Distributor as central hub */}
      {dist && (
        <div
          className={`mb-8 rounded-2xl p-5 cursor-pointer border transition-all duration-300 ${
            canvasDarkMode
              ? 'bg-[#1C1C1E]/80 border-[#2C2C2E] hover:border-[#E8923C] shadow-[0_4px_25px_rgba(0,0,0,0.3)] hover:shadow-[0_4px_30px_rgba(232,146,60,0.15)]'
              : 'bg-white border-[#E5E5EA] hover:border-[#E8923C] shadow-sm hover:shadow-[0_4px_15px_rgba(232,146,60,0.1)]'
          }`}
          onClick={() => setDistributorPanel(true)}
          title={t.clickOpenEditor}
        >
          <h2 className="text-sm font-bold text-[#E8923C] mb-4 flex items-center gap-2">
            <Zap size={16} className="animate-pulse" /> {dist.label} &mdash; {t.centralDistributor}{' '}
            <span className={`text-[10px] font-normal ml-2 ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>
              ({t.clickToEdit})
            </span>
          </h2>
          <div className="flex gap-3 flex-wrap">
            {dist.elements && dist.elements.length > 0 ? (
              dist.elements.map((el) => (
                <div
                  key={el.id}
                  className={`w-16 h-24 border rounded-xl flex flex-col items-center justify-center text-[10px] p-2 transition-all duration-200 ${
                    canvasDarkMode
                      ? 'border-[#2C2C2E] bg-[#2C2C2E] hover:bg-[#3C3C3E] text-white hover:border-[#3C3C3E]'
                      : 'border-[#E5E5EA] bg-[#F2F2F7] hover:bg-[#E5E5EA] text-[#1C1C1E]'
                  }`}
                >
                  <span className="font-bold text-[11px] mb-1">{el.name}</span>
                  <span className="text-[#E8923C] font-semibold">{el.current}A</span>
                  <span className={`text-[9px] mt-1 ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>
                    {el.poles}p
                  </span>
                </div>
              ))
            ) : dist.circuits && dist.circuits.length > 0 ? (
              dist.circuits.map((c) => (
                <div
                  key={c.id}
                  className={`w-16 h-24 border rounded-xl flex flex-col items-center justify-center text-[10px] p-2 transition-all duration-200 ${
                    canvasDarkMode
                      ? 'border-[#2C2C2E] bg-[#2C2C2E] hover:bg-[#3C3C3E] text-white hover:border-[#3C3C3E]'
                      : 'border-[#E5E5EA] bg-[#F2F2F7] hover:bg-[#E5E5EA] text-[#1C1C1E]'
                  }`}
                >
                  <span className="font-bold text-[11px] mb-1">FA{c.number}</span>
                  <span className="text-[#E8923C] font-semibold">{c.current}</span>
                  <span className={`text-[9px] mt-1 ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>
                    {c.phase}
                  </span>
                </div>
              ))
            ) : (
              <p className={`text-xs ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>
                {t.emptyDistributor}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Cable routing table - all cables ending at distributor */}
      {project.cables.length > 0 && dist && (
        <div className="mb-8">
          <h2 className={`text-sm font-bold mb-3 flex items-center gap-2 ${canvasDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
            <Cable size={15} className="text-[#5B9A3D]" /> {t.wiringFromDistributor}
          </h2>
          <div className={`border rounded-2xl overflow-hidden shadow-sm transition-colors duration-300 ${
            canvasDarkMode ? 'border-[#2C2C2E] bg-[#1C1C1E]/40' : 'border-[#E5E5EA] bg-white'
          }`}>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className={`${canvasDarkMode ? 'bg-[#1C1C1E] border-b border-[#2C2C2E]' : 'bg-[#F2F2F7] border-b border-[#E5E5EA]'}`}>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.target}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.deviceType}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.cable}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.phase}</th>
                </tr>
              </thead>
              <tbody>
                {project.cables.map((c) => {
                  const target = getDeviceName(c.endDeviceId);
                  const endSocket = project.sockets.find((s: any) => s.id === c.endDeviceId);
                  const cableColor = endSocket ? (endSocket.phase === 'L3' ? '#2196F3' : '#4CAF50') : '#F44336';
                  return (
                    <tr key={c.id} className={`border-b transition-colors last:border-b-0 ${
                      canvasDarkMode 
                        ? 'border-[#2C2C2E] hover:bg-[#2C2C2E]/40 text-[#E5E5EA]' 
                        : 'border-[#E5E5EA] hover:bg-[#F2F2F7]/50 text-[#1C1C1E]'
                    }`}>
                      <td className="px-4 py-2.5 font-mono font-bold" style={{ color: target.color }}>{target.name}</td>
                      <td className="px-4 py-2.5 font-medium">{target.type}</td>
                      <td className="px-4 py-2.5 font-mono" style={{ color: cableColor }}>{c.cableType}</td>
                      <td className="px-4 py-2.5">
                        <span className="px-2 py-0.5 rounded-full text-white text-[9px] font-bold shadow-sm" style={{ background: getPhaseColor(c.phase) }}>
                          {c.phase}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Socket list */}
      {project.sockets.length > 0 && (
        <div className="mb-8">
          <h2 className={`text-sm font-bold mb-3 flex items-center gap-2 ${canvasDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
            <Plug size={15} className="text-[#4A90D9]" />{t.socketsList}
          </h2>
          <div className={`border rounded-2xl overflow-hidden shadow-sm transition-colors duration-300 ${
            canvasDarkMode ? 'border-[#2C2C2E] bg-[#1C1C1E]/40' : 'border-[#E5E5EA] bg-white'
          }`}>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className={`${canvasDarkMode ? 'bg-[#1C1C1E] border-b border-[#2C2C2E]' : 'bg-[#F2F2F7] border-b border-[#E5E5EA]'}`}>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.tag}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.type}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.height}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.phase}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.side}</th>
                </tr>
              </thead>
              <tbody>
                {project.sockets.map((s) => (
                  <tr key={s.id} className={`border-b transition-colors last:border-b-0 ${
                    canvasDarkMode 
                      ? 'border-[#2C2C2E] hover:bg-[#2C2C2E]/40 text-[#E5E5EA]' 
                      : 'border-[#E5E5EA] hover:bg-[#F2F2F7]/50 text-[#1C1C1E]'
                  }`}>
                    <td className="px-4 py-2.5 font-mono font-bold text-[#4A90D9]">{s.label}</td>
                    <td className="px-4 py-2.5 font-medium">
                      {s.socketType === 'tv' ? t.socketTypes.tv :
                       s.socketType === 'internet' ? t.socketTypes.internet :
                       s.socketType === 'double' ? t.socketTypes.double :
                       s.socketType === 'triple' ? t.socketTypes.triple :
                       s.socketType === 'quad' ? t.socketTypes.quad : t.socketTypes.single}
                    </td>
                    <td className="px-4 py-2.5 font-mono">{s.height} cm</td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 rounded-full text-white text-[9px] font-bold shadow-sm" style={{ background: getPhaseColor(s.phase) }}>
                        {s.phase}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-medium">{s.side === 'inside' ? t.inside : t.outside}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Switch list */}
      {project.switches.length > 0 && (
        <div className="mb-8">
          <h2 className={`text-sm font-bold mb-3 flex items-center gap-2 ${canvasDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
            <ToggleLeft size={15} className="text-[#E8923C]" />{t.switchesList}
          </h2>
          <div className={`border rounded-2xl overflow-hidden shadow-sm transition-colors duration-300 ${
            canvasDarkMode ? 'border-[#2C2C2E] bg-[#1C1C1E]/40' : 'border-[#E5E5EA] bg-white'
          }`}>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className={`${canvasDarkMode ? 'bg-[#1C1C1E] border-b border-[#2C2C2E]' : 'bg-[#F2F2F7] border-b border-[#E5E5EA]'}`}>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.tag}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.type}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.height}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.phase}</th>
                </tr>
              </thead>
              <tbody>
                {project.switches.map((sw) => (
                  <tr key={sw.id} className={`border-b transition-colors last:border-b-0 ${
                    canvasDarkMode 
                      ? 'border-[#2C2C2E] hover:bg-[#2C2C2E]/40 text-[#E5E5EA]' 
                      : 'border-[#E5E5EA] hover:bg-[#F2F2F7]/50 text-[#1C1C1E]'
                  }`}>
                    <td className="px-4 py-2.5 font-mono font-bold text-[#E8923C]">{sw.label}</td>
                    <td className="px-4 py-2.5 font-medium">{sw.switchType === 'type5' ? t.switchTypes.type5 : sw.switchType === 'type6' ? t.switchTypes.type6 : sw.switchType === 'type7' ? t.switchTypes.type7 : sw.switchType === 'bell' ? t.switchTypes.bell : t.switchTypes.single}</td>
                    <td className="px-4 py-2.5 font-mono">{sw.height} cm</td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 rounded-full text-white text-[9px] font-bold shadow-sm" style={{ background: getPhaseColor(sw.phase) }}>
                        {sw.phase}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Light list */}
      {project.lights.length > 0 && (
        <div className="mb-8">
          <h2 className={`text-sm font-bold mb-3 flex items-center gap-2 ${canvasDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
            <Lightbulb size={15} className="text-[#F9A825]" />{t.lightsList}
          </h2>
          <div className={`border rounded-2xl overflow-hidden shadow-sm transition-colors duration-300 ${
            canvasDarkMode ? 'border-[#2C2C2E] bg-[#1C1C1E]/40' : 'border-[#E5E5EA] bg-white'
          }`}>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className={`${canvasDarkMode ? 'bg-[#1C1C1E] border-b border-[#2C2C2E]' : 'bg-[#F2F2F7] border-b border-[#E5E5EA]'}`}>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.tag}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.type}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.power}</th>
                  <th className={`text-left px-4 py-3 font-semibold ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>{t.phase}</th>
                </tr>
              </thead>
              <tbody>
                {project.lights.map((l) => (
                  <tr key={l.id} className={`border-b transition-colors last:border-b-0 ${
                    canvasDarkMode 
                      ? 'border-[#2C2C2E] hover:bg-[#2C2C2E]/40 text-[#E5E5EA]' 
                      : 'border-[#E5E5EA] hover:bg-[#F2F2F7]/50 text-[#1C1C1E]'
                  }`}>
                    <td className="px-4 py-2.5 font-mono font-bold text-[#F9A825]">{l.label}</td>
                    <td className="px-4 py-2.5 font-medium">{l.lightType === 'led' ? t.lightTypes.led : l.lightType === 'halogen' ? t.lightTypes.halogen : l.lightType === 'fan' ? t.lightTypes.fan : t.lightTypes.fluorescent}</td>
                    <td className="px-4 py-2.5 font-mono">{l.power} W</td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 rounded-full text-white text-[9px] font-bold shadow-sm" style={{ background: getPhaseColor(l.phase) }}>
                        {l.phase}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {project.sockets.length === 0 && project.switches.length === 0 && project.lights.length === 0 && (
        <div className="text-center py-20">
          <p className="text-[#8E8E93] text-sm">{t.noElements}</p>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  const canvasDarkMode = useStore(state => state.project.settings.canvasDarkMode);
  return (
    <div className={`p-4 rounded-2xl flex items-center gap-4 transition-all duration-300 ${
      canvasDarkMode 
        ? 'bg-[#1C1C1E]/80 border border-[#2C2C2E] shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-[#3C3C3E]' 
        : 'bg-white border border-[#E5E5EA] shadow-sm hover:border-[#D1D1D6]'
    }`}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300" style={{ backgroundColor: `${color}1A`, color: color }}>
        {icon}
      </div>
      <div>
        <p className={`text-2xl font-bold tracking-tight transition-colors duration-300 ${canvasDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
          {value}
        </p>
        <p className={`text-[10px] font-semibold transition-colors duration-300 ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>
          {label}
        </p>
      </div>
    </div>
  );
}

function StatCardLight({ icon, count, watts, label, breakerLabel }: { icon: React.ReactNode; count: number; watts: number; label: string; breakerLabel: string }) {
  const canvasDarkMode = useStore(state => state.project.settings.canvasDarkMode);
  // Profesionální výpočet dle ČSN/EC:
  const W_PER_B10 = 2000;
  const b10Count = Math.max(1, Math.ceil(watts / W_PER_B10));
  const totalAmps = (watts / 230).toFixed(1);
  return (
    <div className={`p-4 rounded-2xl flex items-center gap-4 transition-all duration-300 ${
      canvasDarkMode 
        ? 'bg-[#1C1C1E]/80 border border-[#2C2C2E] shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-[#3C3C3E]' 
        : 'bg-white border border-[#E5E5EA] shadow-sm hover:border-[#D1D1D6]'
    }`}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300" style={{ backgroundColor: '#F9A8251A', color: '#F9A825' }}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className={`text-2xl font-bold tracking-tight transition-colors duration-300 ${canvasDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
          {count}
        </p>
        <p className={`text-[10px] font-semibold truncate transition-colors duration-300 ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>
          {label} · {watts}W · {totalAmps}A
        </p>
        <p className="text-[10px] font-bold text-[#E8923C] mt-0.5 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E8923C] animate-pulse"></span>
          {b10Count}× {breakerLabel}
        </p>
      </div>
    </div>
  );
}

function StatCardSocket({ icon, count, label, breakerLabel, project }: { icon: React.ReactNode; count: number; label: string; breakerLabel: string; project: any }) {
  const canvasDarkMode = useStore(state => state.project.settings.canvasDarkMode);
  
  // Profesionální výpočet obvodů a jističů pro zásuvky podle norem ČSN / STN / EN:
  // 1. Zásuvky v koupelně vyžadují samostatný jistič pro pračku / sušičku.
  // Vyhledáme koupelnové zásuvky: buď podle IP44, nebo ty, které leží v koupelnové místnosti
  const bathroomSockets = project.sockets.filter((s: any) => {
    if (s.socketType === 'tv' || s.socketType === 'internet') return false;
    
    // Zjistíme, zda leží v místnosti typu bathroom nebo s názvem "koupelna" / "wc"
    const room = project.rooms.find((r: any) => {
      if (!r.polygon) return false;
      return pointInPolygon(s.position, r.polygon);
    });
    
    const isBathroomRoom = room && (
      room.name.toLowerCase().includes('koupelna') ||
      room.name.toLowerCase().includes('wc') ||
      room.type === 'bathroom'
    );
    
    return s.ipRating === 'IP44' || isBathroomRoom;
  });

  const bathroomCount = bathroomSockets.length;
  const standardSocketsCount = count - bathroomCount;

  // Dle normy ČSN 33 2130 ed. 3:
  // - Na jeden běžný zásuvkový obvod (jištěný 16A, jistič B16) lze připojit maximálně 10 zásuvkových vývodů.
  // - Zásuvky v koupelně pro pračku/sušičku vyžadují samostatné obvody. 
  //   Pokud jsou v koupelně zásuvky, vyčleníme pro ně samostatné jištění (1 jistič pro pračku, popř. 2 pokud jsou tam alespoň 2 zásuvky pro pračku + sušičku).
  const bathroomBreakers = bathroomCount > 0 ? (bathroomCount >= 2 ? 2 : 1) : 0;
  const standardBreakers = Math.ceil(standardSocketsCount / 10);
  const b16Count = Math.max(1, bathroomBreakers + standardBreakers);

  // Výpočet předpokládaného příkonu dle norem (ČSN 33 2130):
  // - Uvažuje se 200W pro běžnou zásuvku a 2300W pro pračku / dedikovaný spotřebič v koupelně.
  const watts = (bathroomCount * 2300) + (standardSocketsCount * 200);
  const totalAmps = (watts / 230).toFixed(1);

  return (
    <div className={`p-4 rounded-2xl flex items-center gap-4 transition-all duration-300 ${
      canvasDarkMode 
        ? 'bg-[#1C1C1E]/80 border border-[#2C2C2E] shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-[#3C3C3E]' 
        : 'bg-white border border-[#E5E5EA] shadow-sm hover:border-[#D1D1D6]'
    }`}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300" style={{ backgroundColor: '#4A90D91A', color: '#4A90D9' }}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className={`text-2xl font-bold tracking-tight transition-colors duration-300 ${canvasDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
          {count}
        </p>
        <p className={`text-[10px] font-semibold truncate transition-colors duration-300 ${canvasDarkMode ? 'text-[#8E8E93]' : 'text-[#8A8580]'}`}>
          {label} · {watts}W · {totalAmps}A
        </p>
        <p className="text-[10px] font-bold text-[#4A90D9] mt-0.5 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4A90D9] animate-pulse"></span>
          {b16Count}× {breakerLabel}
        </p>
      </div>
    </div>
  );
}
