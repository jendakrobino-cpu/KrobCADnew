"use client";

import { useState, useEffect } from 'react';
import { Download, Smartphone, X } from 'lucide-react';

export function InstallPWAButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [showIosInstructions, setShowIosInstructions] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Detect if running in standalone PWA mode
    const checkStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                            (navigator as any).standalone === true;
    setIsStandalone(checkStandalone);

    // Detect iOS devices
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Listen to beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
      console.log('[PWA] beforeinstallprompt event zachycen.');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // If iOS and not in standalone, we can allow showing iOS manual installation instructions
    if (isIosDevice && !checkStandalone) {
      setIsInstallable(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIosInstructions(true);
      return;
    }

    if (!deferredPrompt) {
      console.warn('[PWA] Nativní instalační prompt není k dispozici.');
      return;
    }

    // Show the install prompt
    deferredPrompt.prompt();

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`[PWA] Výsledek instalace uživatelem: ${outcome}`);

    // We no longer need the prompt, clear it
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  // If the app is already installed or standalone, do not show the button
  if (isStandalone || !isInstallable) {
    return null;
  }

  return (
    <>
      <button
        onClick={handleInstallClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E8923C] text-white text-xs font-semibold hover:bg-[#D4823C] active:scale-95 transition-all shadow-md hover:shadow-orange-500/20"
        title="Nainstalovat KrobCAD jako aplikaci"
      >
        {isIOS ? <Smartphone size={14} /> : <Download size={14} />}
        <span>Instalovat app</span>
      </button>

      {/* iOS Instructions Dialog */}
      {showIosInstructions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn p-4">
          <div className="bg-[#242424] border border-[#404040] rounded-xl shadow-2xl p-6 w-full max-w-[400px] text-[#E8E8E0] relative z-50">
            <button
              onClick={() => setShowIosInstructions(false)}
              className="absolute top-3 right-3 text-[#888888] hover:text-[#FFFFFF] transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3 border-b border-[#363636] pb-4 mb-4">
              <div className="p-2 bg-[#E8923C]/10 rounded-lg text-[#E8923C]">
                <Smartphone size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#FFFFFF]">Instalace na iOS (Safari)</h3>
                <p className="text-[11px] text-[#A6A6A6] mt-0.5">Přidejte KrobCAD na plochu</p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-[#D0D0D0]">
              <p>Apple iOS neumožňuje instalaci PWA jedním kliknutím. Postupujte prosím podle těchto kroků v Safari:</p>
              
              <ol className="space-y-3 list-decimal list-inside pl-1 bg-[#1A1A1A] p-3 rounded-lg border border-[#2D2D2D]">
                <li className="leading-relaxed">
                  Klepněte na tlačítko <strong className="text-[#E8923C]">Sdílet</strong> (ikona čtverečku se šipkou nahoru <span className="inline-block px-1.5 py-0.5 bg-[#333333] rounded">⎙</span> ve spodním nebo horním panelu Safari).
                </li>
                <li className="leading-relaxed">
                  Sjeďte o kousek níže a vyberte možnost <strong className="text-[#E8923C]">Přidat na plochu</strong> (ikona plus v rámečku <span className="inline-block px-1.5 py-0.5 bg-[#333333] rounded">⊞</span>).
                </li>
                <li className="leading-relaxed">
                  V pravém horním rohu klepněte na <strong className="text-white">Přidat</strong>.
                </li>
              </ol>

              <p className="text-[10px] text-[#888888] italic">
                Aplikace se poté objeví na vaší domovské obrazovce a bude se otevírat v samostatném okně bez ovládacích prvků prohlížeče.
              </p>
            </div>

            <div className="flex justify-end mt-5 pt-3 border-t border-[#363636]">
              <button
                onClick={() => setShowIosInstructions(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#E8923C] text-white hover:bg-[#D4823C] shadow-lg shadow-[#E8923C]/20 transition-all flex items-center gap-1.5"
              >
                Rozumím
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
