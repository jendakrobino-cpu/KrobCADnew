import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import {
  Plus,
  Moon,
  Sun,
  Zap,
  Layers,
  Magnet,
  FileSpreadsheet,
  Grid,
  Monitor,
  Check,
  ChevronRight,
  BookOpen,
  FolderOpen,
  ArrowRight
} from 'lucide-react';
import { getTranslation, resolveLanguage } from '@/utils/translations';

// Deterministic background lightning bolts configuration swarm
const BACKGROUND_BOLTS = Array.from({ length: 30 }, (_, i) => {
  // Use a pseudo-random seed to keep the positions deterministic across renders
  const seed = i * 492.34;
  const pseudoRandom = (offset: number) => {
    const x = Math.sin(seed + offset) * 10000;
    return x - Math.floor(x);
  };

  const scale = 0.35 + pseudoRandom(1) * 0.75; // 0.35 to 1.1
  return {
    id: i,
    left: 2 + pseudoRandom(2) * 96, // 2% to 98%
    top: 2 + pseudoRandom(3) * 96, // 2% to 98%
    scale,
    depth: scale * 1.3, // larger bolts are "closer" and move more
    opacity: 0.08 + (scale - 0.35) * 0.28, // larger bolts are more opaque
    baseRotation: -40 + pseudoRandom(4) * 80, // -40deg to 40deg
    pulseDelay: pseudoRandom(5) * 5, // 0s to 5s
    swayDuration: 7 + pseudoRandom(6) * 7 // 7s to 14s
  };
});

export function WelcomeScreen() {
  const { project, setShowWelcome, updateProjectSettings, newProject, importProject } = useStore();
  const canvasDarkMode = project.settings.canvasDarkMode === true;

  // Local state for the project creation form
  const [projName, setProjName] = useState('Můj první elektroprojekt');
  const [standard, setStandard] = useState<'CSN' | 'DIN' | 'IEC' | 'BS' | 'NFC' | 'NEC' | 'OVE' | 'STN' | 'UNE'>('CSN');
  const [countryLang, setCountryLang] = useState<string>('CZ');
  const [isClosing, setIsClosing] = useState(false);

  // Mouse tracking state for the 3D Parallax Logo
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Sync with project on mount or project changes to enable setting update
  useEffect(() => {
    if (project) {
      if (project.name && project.name !== 'Nový projekt') {
        setProjName(project.name);
      }
      if (project.settings?.standard) {
        setStandard(project.settings.standard as any);
      }
      if (project.settings?.country) {
        setCountryLang(project.settings.country);
      }
    }
  }, [project]);

  // Handle JSON project import
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setIsClosing(true);
        setTimeout(() => {
          importProject(content);
          setShowWelcome(false);
        }, 400);
      }
    };
    reader.readAsText(file);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      // Normalize mouse coordinates from -0.5 to 0.5
      const x = (e.clientX / innerWidth) - 0.5;
      const y = (e.clientY / innerHeight) - 0.5;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Resolve dynamic translations for the WelcomeScreen itself based on countryLang!
  const activeLang = resolveLanguage(countryLang);
  const tObj = getTranslation(activeLang);
  const tw = tObj.welcome;

  // Keep country and language selection completely decoupled and independent of standard!
  const handleCountryLangChange = (val: string) => {
    setCountryLang(val);
    const resolved = val === 'CZ' ? 'CZ' : val === 'SK' ? 'SK' : val === 'DE' ? 'DE' : val === 'AT' ? 'DE' : val === 'FR' ? 'FR' : val === 'ES' ? 'ES' : 'EN';
    updateProjectSettings({ country: val, language: resolved });
  };

  // Keep standard selection completely decoupled and independent of country/language!
  const handleStandardChange = (val: 'CSN' | 'DIN' | 'IEC' | 'BS' | 'NFC' | 'NEC' | 'OVE' | 'STN' | 'UNE') => {
    setStandard(val);
    updateProjectSettings({ standard: val });
  };

  // Handle project creation
  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsClosing(true);

    // Elegant delayed close to allow exit transition to play smoothly
    setTimeout(() => {
      newProject();
      // Update name and settings of the new project
      useStore.setState((state) => ({
        project: {
          ...state.project,
          name: projName || 'Bez názvu',
          settings: {
            ...state.project.settings,
            standard: standard,
            canvasDarkMode: canvasDarkMode,
            country: countryLang,
            language: countryLang === 'CZ' ? 'CZ' : countryLang === 'SK' ? 'SK' : countryLang === 'DE' ? 'DE' : countryLang === 'AT' ? 'DE' : countryLang === 'FR' ? 'FR' : countryLang === 'ES' ? 'ES' : 'EN'
          }
        }
      }));
      setShowWelcome(false);
    }, 400);
  };

  // Toggle canvas theme (dark/light)
  const toggleTheme = (dark: boolean) => {
    updateProjectSettings({ canvasDarkMode: dark });
  };

  const hasActiveProject =
    project.walls.length > 0 ||
    project.sockets.length > 0 ||
    project.switches.length > 0 ||
    project.lights.length > 0 ||
    project.distributors.length > 0 ||
    project.cables.length > 0 ||
    project.backgroundImage !== null ||
    project.sketches.length > 0 ||
    project.doors.length > 0 ||
    project.windows.length > 0 ||
    project.rooms.length > 0 ||
    project.name !== 'Nový projekt';

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto transition-all duration-500 ease-out select-none ${isClosing ? 'animate-fade-out pointer-events-none' : 'animate-fade-in'
        } ${canvasDarkMode ? 'dark-theme-bg text-[#E8E8E0]' : 'light-theme-bg text-[#2D2D2D]'}`}
    >
      {/* Sleek top-right glassmorphic button to return to the active project */}
      {hasActiveProject && (
        <button
          onClick={() => {
            setIsClosing(true);
            setTimeout(() => {
              setShowWelcome(false);
            }, 400);
          }}
          className={`absolute top-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-full text-xs font-semibold backdrop-blur-xl border transition-all duration-300 shadow-xl ${canvasDarkMode
              ? 'bg-white/10 hover:bg-white/20 border-white/15 text-white hover:scale-105 active:scale-95 animate-fade-in'
              : 'bg-[#E8923C]/10 hover:bg-[#E8923C]/20 border-[#E8923C]/25 text-[#E8923C] hover:scale-105 active:scale-95 animate-fade-in'
            }`}
          title={tw.backToProj}
        >
          <span>{tw.backToProj}</span>
          <ArrowRight size={16} />
        </button>
      )}

      {/* ──────────────── DYNAMIC 3D SWARM OF SMALL ORANGE LIGHTNING BOLTS IN BACKGROUND ──────────────── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Ambient blurred glow halo moving with mouse */}
        <div
          style={{
            transform: `translate3d(${-mousePos.x * 60}px, ${-mousePos.y * 60}px, 0) scale(1.05)`,
            transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <div className="w-[600px] h-[600px] rounded-full blur-[130px] bg-gradient-to-tr from-[#E8923C]/12 to-[#4A90D9]/8 opacity-80" />
        </div>

        {/* Small orange lightning bolts swarm */}
        {BACKGROUND_BOLTS.map((bolt) => {
          // Dynamic translation based on depth and mouse position
          const translateX = mousePos.x * 120 * bolt.depth;
          const translateY = mousePos.y * 120 * bolt.depth;

          // Subtle interactive rotation/tilt
          const tilt = mousePos.x * 35 * bolt.depth;

          return (
            <div
              key={bolt.id}
              style={{
                position: 'absolute',
                left: `${bolt.left}%`,
                top: `${bolt.top}%`,
                transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${bolt.scale}) rotate(${bolt.baseRotation + tilt}deg)`,
                opacity: bolt.opacity,
                transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="flex items-center justify-center text-[#E8923C] pointer-events-none"
            >
              <div
                style={{
                  animationDuration: `${bolt.swayDuration}s`,
                  animationDelay: `${bolt.pulseDelay}s`
                }}
                className="animate-bolt-sway filter drop-shadow-[0_0_8px_rgba(232,146,60,0.5)]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="#E8923C"
                  stroke="#E8923C"
                  strokeWidth="0.5"
                  className="w-8 h-8"
                >
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
            </div>
          );
        })}
      </div>

      {/* ──────────────── MAIN CONTAINER (GLASSMORPHISM PANEL) ──────────────── */}
      <div className="relative z-10 w-full max-w-5xl rounded-[36px] overflow-hidden welcome-card-glass grid grid-cols-1 md:grid-cols-12 gap-0 border border-white/10 shadow-2xl">

        {/* LEFT COLUMN: PROJECT BUILDER & MOTIVE CHOOSE */}
        <div className="md:col-span-6 p-8 sm:p-12 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#E8E8E0]/15 bg-white/5 dark:bg-black/20">

          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <span className="bg-[#E8923C] text-white p-1.5 rounded-xl shadow-lg shadow-[#E8923C]/30">
                <Zap size={20} className="fill-current" />
              </span>
              <span className="font-extrabold text-xl tracking-tight">KrobCAD</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-[#E8923C] via-[#FFB74D] to-[#4A90D9] bg-clip-text text-transparent">
              {tw.title}
            </h1>
            <p className="text-[#8A8580] text-sm leading-relaxed mb-8">
              {tw.desc}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleCreate} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#8A8580] uppercase tracking-wider block">
                {tw.projNameLabel}
              </label>
              <input
                type="text"
                value={projName}
                onChange={(e) => {
                  setProjName(e.target.value);
                  // Update active project immediately for smooth real-time syncing
                  useStore.setState((state) => ({
                    project: {
                      ...state.project,
                      name: e.target.value || 'Bez názvu'
                    }
                  }));
                }}
                required
                placeholder={tw.projNamePlaceholder}
                className={`w-full px-4 py-3.5 rounded-2xl text-sm font-semibold border outline-none transition-all duration-300 ${canvasDarkMode
                    ? 'bg-[#1E1E1C]/80 border-[#3D3D3C] text-white focus:border-[#E8923C] focus:ring-1 focus:ring-[#E8923C]/50'
                    : 'bg-white/80 border-[#D4CFC3] text-[#2D2D2D] focus:border-[#E8923C] focus:ring-1 focus:ring-[#E8923C]/30 shadow-inner'
                  }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#8A8580] uppercase tracking-wider block">
                  {tw.langCountryLabel}
                </label>
                <div className="relative">
                  <select
                    value={countryLang}
                    onChange={(e) => handleCountryLangChange(e.target.value)}
                    className={`w-full appearance-none px-4 py-3 rounded-2xl text-xs font-bold border outline-none cursor-pointer transition-all duration-300 ${canvasDarkMode
                        ? 'bg-[#1E1E1C]/80 border-[#3D3D3C] text-white focus:border-[#E8923C]'
                        : 'bg-white/80 border-[#D4CFC3] text-[#2D2D2D] focus:border-[#E8923C]'
                      }`}
                  >
                    <option value="CZ">🇨🇿 Čeština (Česko)</option>
                    <option value="SK">🇸🇰 Slovenčina (Slovensko)</option>
                    <option value="DE">🇩🇪 Deutsch (Německo)</option>
                    <option value="AT">🇦🇹 Deutsch (Rakousko)</option>
                    <option value="FR">🇫🇷 Français (Francie)</option>
                    <option value="ES">🇪🇸 Español (España)</option>
                    <option value="GB">🇬🇧 English (Great Britain)</option>
                    <option value="US">🇺🇸 English (USA)</option>
                    <option value="OTHER">🌐 English (Other)</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#8A8580]">
                    <ChevronRight size={14} className="rotate-90" />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[#8A8580] uppercase tracking-wider block">
                  {tw.standardLabel}
                </label>
                <div className="relative">
                  <select
                    value={standard}
                    onChange={(e) => handleStandardChange(e.target.value as any)}
                    className={`w-full appearance-none px-4 py-3 rounded-2xl text-xs font-bold border outline-none cursor-pointer transition-all duration-300 ${canvasDarkMode
                        ? 'bg-[#1E1E1C]/80 border-[#3D3D3C] text-white focus:border-[#E8923C]'
                        : 'bg-white/80 border-[#D4CFC3] text-[#2D2D2D] focus:border-[#E8923C]'
                      }`}
                  >
                    <option value="CSN">🇨🇿 ČSN (Česko)</option>
                    <option value="STN">🇸🇰 STN (Slovensko)</option>
                    <option value="DIN">🇩🇪 DIN (Německo)</option>
                    <option value="OVE">🇦🇹 ÖVE (Rakousko)</option>
                    <option value="NFC">🇫🇷 NF C (Francie)</option>
                    <option value="BS">🇬🇧 BS (Velká Británie)</option>
                    <option value="NEC">🇺🇸 NEC (USA)</option>
                    <option value="UNE">🇪🇸 UNE (España)</option>
                    <option value="IEC">🌐 IEC (Mezinárodní)</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#8A8580]">
                    <ChevronRight size={14} className="rotate-90" />
                  </div>
                </div>
              </div>
            </div>

            {/* Premium Create Button */}
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-[#E8923C] text-white py-4 rounded-2xl font-bold text-sm shadow-xl shadow-[#E8923C]/20 hover:bg-[#D4823C] active:scale-[0.98] transition-all duration-300 mt-4 group"
            >
              <Plus size={16} className="transition-transform group-hover:rotate-90 duration-300" />
              {tw.createBtn}
            </button>

            {/* Premium JSON Import Button */}
            <div className={`relative w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm border cursor-pointer transition-all duration-300 text-center group mt-3 ${canvasDarkMode
                ? 'bg-transparent border-[#E8923C]/40 text-[#E8923C] hover:bg-[#E8923C]/10'
                : 'bg-white border-[#D4CFC3] text-[#2D2D2D] hover:bg-[#E8923C]/5 hover:border-[#E8923C]/60 shadow-sm'
              }`}>
              <FolderOpen size={16} className="transition-transform group-hover:scale-110 duration-300 text-[#E8923C]" />
              {tw.openBtn}
              <input
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
            </div>
          </form>

          {/* CAPSULE THEME SELECTOR */}
          <div className="mt-8 pt-6 border-t border-[#E8E8E0]/15 flex items-center justify-between">
            <span className="text-xs font-bold text-[#8A8580] uppercase tracking-wider">
              {tw.themeLabel}
            </span>

            <div className="flex bg-[#8A8580]/15 p-1 rounded-full relative w-44">
              <button
                type="button"
                onClick={() => toggleTheme(false)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-xs font-bold transition-all duration-300 relative z-10 ${!canvasDarkMode ? 'text-black shadow-sm' : 'text-[#8A8580] hover:text-[#E8E8E0]'
                  }`}
              >
                <Sun size={13} />
                {tw.themeLight}
              </button>
              <button
                type="button"
                onClick={() => toggleTheme(true)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-xs font-bold transition-all duration-300 relative z-10 ${canvasDarkMode ? 'text-white shadow-sm' : 'text-[#8A8580] hover:text-[#2D2D2D]'
                  }`}
              >
                <Moon size={13} />
                {tw.themeDark}
              </button>
              {/* Dynamic Pill Background Slider */}
              <div
                className={`absolute top-1 bottom-1 w-[84px] rounded-full transition-all duration-300 ease-[cubic-bezier(0.2,1,0.2,1)] ${canvasDarkMode
                    ? 'left-[calc(100%-88px)] bg-[#E8923C] shadow-lg shadow-[#E8923C]/35'
                    : 'left-1 bg-white shadow-md'
                  }`}
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: PRODUCT DESCRIPTION & WHAT IT CAN DO */}
        <div className="md:col-span-6 p-8 sm:p-12 flex flex-col justify-between bg-white/2 dark:bg-black/5">
          <div>
            <h2 className="text-lg font-extrabold uppercase tracking-widest text-[#E8923C] mb-8">
              {tw.featuresTitle}
            </h2>

            <div className="space-y-6">
              {tw.features.map((f: any, i: number) => {
                const icons = [
                  <Zap className="text-orange-500" size={18} />,
                  <Magnet className="text-green-500" size={18} />,
                  <Grid className="text-blue-500" size={18} />,
                  <FileSpreadsheet className="text-[#E8923C]" size={18} />,
                  <Layers className="text-purple-500" size={18} />,
                  <Monitor className="text-teal-500" size={18} />
                ];
                return (
                  <div key={i} className="flex gap-4 items-start group">
                    <div className="mt-0.5 bg-[#8A8580]/15 p-2 rounded-xl text-[#E8923C] transition-colors duration-300 group-hover:bg-[#E8923C]/20">
                      {icons[i] || <Zap size={18} />}
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold tracking-tight mb-0.5 text-[#E8923C]/90">
                        {f.title}
                      </h3>
                      <p className="text-xs text-[#8A8580] leading-relaxed">
                        {f.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E8E8E0]/15 flex items-center justify-between text-xs text-[#8A8580] font-semibold">
            <span className="flex items-center gap-1.5">
              <Check size={14} className="text-[#E8923C]" />
              {tw.stableVersion}
            </span>
            <span className="flex items-center gap-1">
              <BookOpen size={13} />
              {tw.helpShortcut}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}

