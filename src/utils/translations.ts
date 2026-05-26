/**
 * KrobCAD Central Multi-Language UI Translation Dictionary
 * Supported Languages: Czech (CZ), Slovak (SK), English (EN), German (DE), French (FR), Spanish (ES)
 */

export type LanguageCode = 'CZ' | 'SK' | 'EN' | 'DE' | 'FR' | 'ES';

export const resolveLanguage = (lang?: string): LanguageCode => {
  if (!lang) return 'CZ';
  const upper = lang.toUpperCase();
  if (upper === 'CZ') return 'CZ';
  if (upper === 'SK') return 'SK';
  if (upper === 'DE' || upper === 'AT') return 'DE';
  if (upper === 'FR') return 'FR';
  if (upper === 'ES') return 'ES';
  if (upper === 'EN' || upper === 'GB' || upper === 'US' || upper === 'OTHER') return 'EN';
  return 'CZ';
};

export const getTranslation = (lang: LanguageCode) => {
  return UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.CZ;
};

export const UI_TRANSLATIONS: Record<LanguageCode, Record<string, any>> = {
  CZ: {
    currency: 'Kč',
    welcome: {
      title: 'Vítejte v KrobCAD',
      desc: 'Prémiový 2D CAD nástroj pro návrh a kalkulaci domovní elektroinstalace. Navrhněte profesionální výkresy a vygenerujte rozpočet za pár minut.',
      projNameLabel: 'Název vašeho projektu',
      projNamePlaceholder: 'Např. Rodinný dům - Novostavba',
      langCountryLabel: 'Jazyk a země',
      standardLabel: 'Instalační norma',
      createBtn: 'Vytvořit nový projekt',
      openBtn: 'Otevřít stávající projekt (JSON)',
      themeLabel: 'Motiv rozhraní',
      themeLight: 'Světlý',
      themeDark: 'Tmavý',
      backToProj: 'Zpět do projektu',
      stableVersion: 'Stabilní verze',
      helpShortcut: 'Nápověda stisknutím H',
      featuresTitle: 'MOŽNOSTI PROGRAMU',
      features: [
        { title: 'Profesionální elektroinstalace', desc: 'Kreslete stěny, osazujte zásuvky, vypínače a světla s přesnými značkami standardu.' },
        { title: 'Inteligentní přichytávání (Magnet)', desc: 'Prvky se automaticky přichycují ke stěnám a dodržují instalační zóny dle předpisů.' },
        { title: 'Editor a schéma rozvaděče', desc: 'Vytvořte detailní konfiguraci rozvaděčových prvků s přehledným fázovým zatížením.' },
        { title: 'Soupis materiálu & Ceník', desc: 'Mějte okamžitý přehled o ceně a počtu komponent s možností exportu do CSV/Excelu.' },
        { title: 'Vícevrstvý návrh výkresu', desc: 'Organizujte projekt do vrstev (silnoproud, slaboproud atd.) s plným zabezpečením a zamykáním vrstev.' },
        { title: 'PDF a tisková dokumentace', desc: 'Exportujte hotový projekt do formátu PDF včetně detailního rozpisu jako profesionální booklet.' }
      ]
    },
    topMenu: {
      project: 'Projekt',
      new: 'Nový',
      save: 'Uložit projekt (JSON)',
      load: 'Nahrát projekt (JSON)',
      exportPdf: 'Exportovat PDF dokumentaci',
      exportExcel: 'Stáhnout soupis materiálu (Excel/CSV)',
      clearCanvas: 'Vymazat plátno',
      bgLoad: 'Nahrát plánek v pozadí',
      bgRemove: 'Odstranit plánek v pozadí',
      resetView: 'Resetovat pohled',
      norms: 'Normy',
      budget: 'Rozpočet',
      schema: 'Schéma',
      switchboard: 'Rozvaděč',
      layers: 'Vrstvy',
      help: 'Nápověda',
      themeTimeBased: 'Časový motiv',
      welcomeScreen: 'Úvodní menu',
      clearConfirm: 'Opravdu chcete vymazat celé plátno?'
    },
    toolbar: {
      select: 'Výběr',
      wall: 'Zeď',
      door: 'Dveře',
      window: 'Okno',
      paint: 'Malování',
      socket: 'Zásuvka',
      switch: 'Spínač',
      light: 'Světlo',
      distributor: 'Rozvaděč',
      cable: 'Kabel',
      delete: 'Smazat',
      settings: 'Nastavení',
      snapGrid: 'Přichytávání na mřížku',
      darkCanvas: 'Tmavý režim plátna',
      showLabels: 'Zobrazit štítky prvků',
      thickCables: 'Zvýrazněné kabely',
      gridSize: 'Mřížka',
      color: 'Barva:',
      thickness: 'Hloubka:',
      magnet: 'Magnet',
      on: 'ZAP',
      off: 'VYP',
      colors: {
        black: 'Černá',
        white: 'Bílá',
        red: 'Červená',
        blue: 'Modrá',
        green: 'Zelená',
        orange: 'Oranžová',
        gray: 'Šedá'
      }
    },
    properties: {
      title: 'Vlastnosti',
      noSelection: 'Vyberte prvek na plátně pro úpravu vlastností.',
      wall: {
        title: 'Vlastnosti zdi',
        thickness: 'Tloušťka zdi (cm)',
        height: 'Výška zdi (cm)',
        color: 'Barva zdi'
      },
      door: {
        title: 'Vlastnosti dveří',
        width: 'Šířka dveří (cm)',
        height: 'Výška dveří (cm)',
        opening: 'Otevírání dveří',
        left: 'Levé otevírání',
        right: 'Pravé otevírání'
      },
      window: {
        title: 'Vlastnosti okna',
        width: 'Šířka okna (cm)',
        height: 'Výška okna (cm)'
      },
      socket: {
        title: 'Vlastnosti zásuvky',
        height: 'Výška od podlahy (cm)',
        type: 'Typ zásuvky',
        phase: 'Zapojení fáze',
        breaker: 'Přiřazený jistič',
        label: 'Vlastní popisek',
        types: {
          single: 'Jednoduchá zásuvka 230V',
          double: 'Dvojitá zásuvka 230V',
          triple: 'Trojitá zásuvka 230V',
          quad: 'Čtyřnásobná zásuvka 230V',
          tv: 'Televizní zásuvka (TV/R/SAT)',
          internet: 'Datová zásuvka (RJ45 LAN)'
        }
      },
      switch: {
        title: 'Vlastnosti spínače',
        height: 'Výška od podlahy (cm)',
        type: 'Řazení spínače',
        label: 'Vlastní popisek',
        types: {
          type1: 'Jednopólový spínač (řazení 1)',
          type5: 'Sériový spínač / lustrový (řazení 5)',
          type6: 'Střídavý spínač / schodišťový (řazení 6)',
          type7: 'Křížový spínač (řazení 7)',
          bell: 'Tlačítko zvonku (řazení 1/0)'
        }
      },
      light: {
        title: 'Vlastnosti svítidla',
        wattage: 'Výkon svítidla (W)',
        type: 'Typ svítidla',
        types: {
          led: 'LED svítidlo / panel',
          halogen: 'Halogenový reflektor',
          incandescent: 'Klasická žárovka',
          fluorescent: 'Zářivkové těleso',
          fan: 'Stropní ventilátor / odtah'
        }
      },
      distributor: {
        title: 'Vlastnosti rozvaděče',
        name: 'Označení rozvaděče',
        modules: 'Počet modulů (šířka)'
      },
      cable: {
        title: 'Vlastnosti kabelu',
        crossSection: 'Průřez vodiče (mm²)',
        cores: 'Počet žil kabelu',
        type: 'Typ kabelového pláště'
      },
      shortcuts: 'Nápověda ke klávesám',
      shortcutsList: 'V = Výběr | Z = Zeď | D = Dveře | O = Okno | Q = Zásuvka | W = Vypínač | E = Světlo | R = Rozvaděč | C = Kabel | Del = Smazat'
    },
    budget: {
      title: 'Rozpočet a ceník',
      total: 'Celkem:',
      materialAuto: 'Materiál z projektu (Automaticky)',
      itemsCount: 'položek',
      colItem: 'Položka',
      colUnit: 'Jedn.',
      colPrice: 'Cena/j.',
      colTotal: 'Celkem',
      downloadCsv: 'Stáhnout CSV rozpočet',
      materials: {
        socket: 'Zásuvka',
        switch: 'Vypínač',
        light: 'Svítidlo',
        cable: 'Kabel',
        distributor: 'Rozvaděč (materiál skříně)',
        pcs: 'ks',
        meters: 'm',
        switchTypes: {
          type1: 'č.1 (jednopól.)',
          type5: 'č.5 (sériový)',
          type6: 'č.6 (střídavý)',
          type7: 'č.7 (křížový)',
          bell: 'tlačítko zvonku'
        }
      }
    },
    help: {
      title: 'Uživatelský manuál KrobCAD',
      subtitle: 'Kompletní příručka pro navrhování elektroinstalace',
      tabs: {
        overview: '1. Rychlý přehled',
        guide: '2. Jak navrhovat',
        shortcuts: '3. Klávesové zkratky'
      }
    },
    schema: {
      title: 'Jednočárové schéma zapojení',
      noDistributors: 'Pro vygenerování schématu nejprve vložte rozvaděč na plátno.',
      distributor: 'Rozvaděč',
      circuits: 'Připojené obvody a jištění'
    },
    switchboard: {
      title: 'Konfigurace rozvaděče',
      phaseLoad: 'Fázové zatížení a balancování',
      noDistributors: 'Pro konfiguraci modulů nejprve přidejte rozvaděč na plátno.',
      assignedBreakers: 'Přiřazené jističe a chrániče'
    },
    layers: {
      title: 'Správa vrstev výkresu',
      newLayer: 'Nová vrstva',
      colName: 'Název vrstvy',
      colColor: 'Barva',
      colVisible: 'Viditelnost',
      colLocked: 'Zámek',
      mainLayer: 'Hlavní'
    }
  },
  SK: {
    currency: '€',
    welcome: {
      title: 'Vitajte v KrobCAD',
      desc: 'Prémiový 2D CAD nástroj na návrh a kalkuláciu domovej elektroinštalácie. Navrhnite profesionálne výkresy a vygenerujte rozpočet za pár minút.',
      projNameLabel: 'Názov vášho projektu',
      projNamePlaceholder: 'Napr. Rodinný dom - Novostavba',
      langCountryLabel: 'Jazyk a krajina',
      standardLabel: 'Inštalačná norma',
      createBtn: 'Vytvoriť nový projekt',
      openBtn: 'Otvoriť existujúci projekt (JSON)',
      themeLabel: 'Motív rozhrania',
      themeLight: 'Svetlý',
      themeDark: 'Tmavý',
      backToProj: 'Späť do projektu',
      stableVersion: 'Stabilná verzia',
      helpShortcut: 'Nápoveda stlačením H',
      featuresTitle: 'MOŽNOSTI PROGRAMU',
      features: [
        { title: 'Profesionálna elektroinštalácia', desc: 'Kreslite steny, osadzujte zásuvky, vypínače a svetlá s presnými značkami štandardu.' },
        { title: 'Inteligentné prichytávanie (Magnet)', desc: 'Prvky sa automaticky prichytávajú k stenám a dodržujú inštalačné zóny podľa predpisov.' },
        { title: 'Editor a schéma rozvádzača', desc: 'Vytvorte detailnú konfiguráciu rozvádzačových prvkov s prehľadným fázovým zaťažením.' },
        { title: 'Súpis materiálu & Cenník', desc: 'Majte okamžitý prehľad o cene a počte komponentov s možnosťou exportu do CSV/Excelu.' },
        { title: 'Viacvrstvový návrh výkresu', desc: 'Organizujte projekt do vrstiev (silnoprúd, slaboprúd atď.) s plným zabezpečením a zamykaním vrstiev.' },
        { title: 'PDF a tlačová dokumentácia', desc: 'Exportujte hotový projekt do formátu PDF vrátane detailného rozpisu ako profesionálny booklet.' }
      ]
    },
    topMenu: {
      project: 'Projekt',
      new: 'Nový',
      save: 'Uložiť projekt (JSON)',
      load: 'Nahrať projekt (JSON)',
      exportPdf: 'Exportovať PDF dokumentáciu',
      exportExcel: 'Stiahnuť súpis materiálu (Excel/CSV)',
      clearCanvas: 'Vymazať plátno',
      bgLoad: 'Nahrať plánok v pozadí',
      bgRemove: 'Odstrániť plánok v pozadí',
      resetView: 'Resetovať pohľad',
      norms: 'Normy',
      budget: 'Rozpočet',
      schema: 'Schéma',
      switchboard: 'Rozvádzač',
      layers: 'Vrstvy',
      help: 'Nápoveda',
      themeTimeBased: 'Časový motív',
      welcomeScreen: 'Úvodné menu',
      clearConfirm: 'Naozaj chcete vymazať celé plátno?'
    },
    toolbar: {
      select: 'Výber',
      wall: 'Stena',
      door: 'Dvere',
      window: 'Okno',
      paint: 'Maľovanie',
      socket: 'Zásuvka',
      switch: 'Spínač',
      light: 'Svetlo',
      distributor: 'Rozvádzač',
      cable: 'Kábel',
      delete: 'Zmazať',
      settings: 'Nastavenia',
      snapGrid: 'Prichytávanie na mriežku',
      darkCanvas: 'Tmavý režim plátna',
      showLabels: 'Zobraziť štítky prvkov',
      thickCables: 'Zvýraznené káble',
      gridSize: 'Mriežka',
      color: 'Farba:',
      thickness: 'Hĺbka:',
      magnet: 'Magnet',
      on: 'ZAP',
      off: 'VYP',
      colors: {
        black: 'Čierna',
        white: 'Biela',
        red: 'Červená',
        blue: 'Modrá',
        green: 'Zelená',
        orange: 'Oranžová',
        gray: 'Sivá'
      }
    },
    properties: {
      title: 'Vlastnosti',
      noSelection: 'Vyberte prvok na plátne pre úpravu vlastností.',
      wall: {
        title: 'Vlastnosti steny',
        thickness: 'Hrúbka steny (cm)',
        height: 'Výška steny (cm)',
        color: 'Farba steny'
      },
      door: {
        title: 'Vlastnosti dverí',
        width: 'Šírka dverí (cm)',
        height: 'Výška dverí (cm)',
        opening: 'Otváranie dverí',
        left: 'Ľavé otváranie',
        right: 'Pravé otváranie'
      },
      window: {
        title: 'Vlastnosti okna',
        width: 'Šírka okna (cm)',
        height: 'Výška okna (cm)'
      },
      socket: {
        title: 'Vlastnosti zásuvky',
        height: 'Výška od podlahy (cm)',
        type: 'Typ zásuvky',
        phase: 'Zapojenie fázy',
        breaker: 'Priradený istič',
        label: 'Vlastný popisek',
        types: {
          single: 'Jednoduchá zásuvka 230V',
          double: 'Dvojitá zásuvka 230V',
          triple: 'Trojitá zásuvka 230V',
          quad: 'Štvoritá zásuvka 230V',
          tv: 'Televízna zásuvka (TV/R/SAT)',
          internet: 'Dátová zásuvka (RJ45 LAN)'
        }
      },
      switch: {
        title: 'Vlastnosti spínača',
        height: 'Výška od podlahy (cm)',
        type: 'Radenie spínača',
        label: 'Vlastný popisek',
        types: {
          type1: 'Jednopólový spínač (radenie 1)',
          type5: 'Sériový spínač / lustrový (radenie 5)',
          type6: 'Striedavý spínač / schodiskový (radenie 6)',
          type7: 'Krížový spínač (radenie 7)',
          bell: 'Tlačidlo zvončeka (radenie 1/0)'
        }
      },
      light: {
        title: 'Vlastnosti svietidla',
        wattage: 'Výkon svietidla (W)',
        type: 'Typ svietidla',
        types: {
          led: 'LED svietidlo / panel',
          halogen: 'Halogénový reflektor',
          incandescent: 'Klasická žiarovka',
          fluorescent: 'Žiarivkové teleso',
          fan: 'Stropný ventilátor / odťah'
        }
      },
      distributor: {
        title: 'Vlastnosti rozvádzača',
        name: 'Označenie rozvádzača',
        modules: 'Počet modulov (šírka)'
      },
      cable: {
        title: 'Vlastnosti kábla',
        crossSection: 'Prierez vodiča (mm²)',
        cores: 'Počet žíl kábla',
        type: 'Typ káblového plášťa'
      },
      shortcuts: 'Nápoveda ku klávesom',
      shortcutsList: 'V = Výber | Z = Stena | D = Dvere | O = Okno | Q = Zásuvka | W = Vypínač | E = Svetlo | R = Rozvádzač | C = Kábel | Del = Smazať'
    },
    budget: {
      title: 'Rozpočet a cenník',
      total: 'Celkom:',
      materialAuto: 'Materiál z projektu (Automaticky)',
      itemsCount: 'položiek',
      colItem: 'Položka',
      colUnit: 'Jedn.',
      colPrice: 'Cena/j.',
      colTotal: 'Celkom',
      downloadCsv: 'Stiahnuť CSV rozpočet',
      materials: {
        socket: 'Zásuvka',
        switch: 'Vypínač',
        light: 'Svietidlo',
        cable: 'Kábel',
        distributor: 'Rozvádzač (materiál skrine)',
        pcs: 'ks',
        meters: 'm',
        switchTypes: {
          type1: 'č.1 (jednopól.)',
          type5: 'č.5 (sériový)',
          type6: 'č.6 (striedavý)',
          type7: 'č.7 (krížový)',
          bell: 'tlačidlo zvončeka'
        }
      }
    },
    help: {
      title: 'Užívateľský manuál KrobCAD',
      subtitle: 'Kompletná príručka pre navrhovanie elektroinštalácie',
      tabs: {
        overview: '1. Rýchly prehľad',
        guide: '2. Ako navrhovať',
        shortcuts: '3. Klávesové skratky'
      }
    },
    schema: {
      title: 'Jednočiarová schéma zapojenia',
      noDistributors: 'Pre vygenerovanie schémy najprv vložte rozvádzač na plátno.',
      distributor: 'Rozvádzač',
      circuits: 'Pripojené obvody a istenie'
    },
    switchboard: {
      title: 'Konfigurácia rozvádzača',
      phaseLoad: 'Fázové zaťaženie a balancovanie',
      noDistributors: 'Pre konfiguráciu modulov najprv pridajte rozvádzač na plátno.',
      assignedBreakers: 'Priradené ističe a chrániče'
    },
    layers: {
      title: 'Správa vrstiev výkresu',
      newLayer: 'Nová vrstva',
      colName: 'Názov vrstvy',
      colColor: 'Farba',
      colVisible: 'Viditeľnosť',
      colLocked: 'Zámok',
      mainLayer: 'Hlavná'
    }
  },
  EN: {
    currency: '$',
    welcome: {
      title: 'Welcome to KrobCAD',
      desc: 'Premium 2D CAD tool for home electrical installation design and costing. Design professional drawings and generate budgets in minutes.',
      projNameLabel: 'Project Name',
      projNamePlaceholder: 'e.g. Family House - New Build',
      langCountryLabel: 'Language & Country',
      standardLabel: 'Installation Standard',
      createBtn: 'Create New Project',
      openBtn: 'Open Existing Project (JSON)',
      themeLabel: 'Interface Theme',
      themeLight: 'Light',
      themeDark: 'Dark',
      backToProj: 'Back to Project',
      stableVersion: 'Stable version',
      helpShortcut: 'Help by pressing H',
      featuresTitle: 'PROGRAM FEATURES',
      features: [
        { title: 'Professional Electrical Installation', desc: 'Draw walls, place sockets, switches and lights with precise standard symbols.' },
        { title: 'Intelligent Snapping (Magnet)', desc: 'Elements automatically snap to walls and respect installation zones according to regulations.' },
        { title: 'Switchboard Editor & Schema', desc: 'Create a detailed configuration of distributor elements with clear phase load balancing.' },
        { title: 'Materials List & Pricelist', desc: 'Get an instant overview of component costs and quantities with CSV/Excel export options.' },
        { title: 'Multi-layer Drawing Design', desc: 'Organize projects into layers (high voltage, low voltage, etc.) with secure locking options.' },
        { title: 'PDF & Print Documentation', desc: 'Export finished projects into PDF booklet format including detailed schedules.' }
      ]
    },
    topMenu: {
      project: 'Project',
      new: 'New',
      save: 'Save Project (JSON)',
      load: 'Load Project (JSON)',
      exportPdf: 'Export PDF Documentation',
      exportExcel: 'Download Material List (Excel/CSV)',
      clearCanvas: 'Clear Canvas',
      bgLoad: 'Load Background Floorplan',
      bgRemove: 'Remove Background Floorplan',
      resetView: 'Reset View',
      norms: 'Norms',
      budget: 'Budget',
      schema: 'Schema',
      switchboard: 'Switchboard',
      layers: 'Layers',
      help: 'Help',
      themeTimeBased: 'Time Theme',
      welcomeScreen: 'Welcome Screen',
      clearConfirm: 'Are you sure you want to clear the entire canvas?'
    },
    toolbar: {
      select: 'Select',
      wall: 'Wall',
      door: 'Door',
      window: 'Window',
      paint: 'Paint',
      socket: 'Socket',
      switch: 'Switch',
      light: 'Light',
      distributor: 'Switchboard',
      cable: 'Cable',
      delete: 'Delete',
      settings: 'Settings',
      snapGrid: 'Snap to Grid',
      darkCanvas: 'Dark Canvas Mode',
      showLabels: 'Show Element Labels',
      thickCables: 'Highlighted Cables',
      gridSize: 'Grid',
      color: 'Color:',
      thickness: 'Width:',
      magnet: 'Magnet',
      on: 'ON',
      off: 'OFF',
      colors: {
        black: 'Black',
        white: 'White',
        red: 'Red',
        blue: 'Blue',
        green: 'Green',
        orange: 'Orange',
        gray: 'Gray'
      }
    },
    properties: {
      title: 'Properties',
      noSelection: 'Select an element on the canvas to edit its properties.',
      wall: {
        title: 'Wall Properties',
        thickness: 'Wall Thickness (cm)',
        height: 'Wall Height (cm)',
        color: 'Wall Color'
      },
      door: {
        title: 'Door Properties',
        width: 'Door Width (cm)',
        height: 'Door Height (cm)',
        opening: 'Door Opening',
        left: 'Left Opening',
        right: 'Right Opening'
      },
      window: {
        title: 'Window Properties',
        width: 'Window Width (cm)',
        height: 'Window Height (cm)'
      },
      socket: {
        title: 'Socket Properties',
        height: 'Height from Floor (cm)',
        type: 'Socket Type',
        phase: 'Phase Wiring',
        breaker: 'Assigned Breaker',
        label: 'Custom Label',
        types: {
          single: 'Single 230V Socket',
          double: 'Double 230V Socket',
          triple: 'Triple 230V Socket',
          quad: 'Quadruple 230V Socket',
          tv: 'Televison Outlet (TV/R/SAT)',
          internet: 'Data Outlet (RJ45 LAN)'
        }
      },
      switch: {
        title: 'Switch Properties',
        height: 'Height from Floor (cm)',
        type: 'Switch Assembly',
        label: 'Custom Label',
        types: {
          type1: 'Single-pole Switch (Type 1)',
          type5: 'Series / Double Switch (Type 5)',
          type6: 'Two-way / Staircase Switch (Type 6)',
          type7: 'Intermediate Switch (Type 7)',
          bell: 'Bell Push Button (Type 1/0)'
        }
      },
      light: {
        title: 'Light Properties',
        wattage: 'Light Wattage (W)',
        type: 'Light Type',
        types: {
          led: 'LED Luminaire / Panel',
          halogen: 'Halogen Spotlight',
          incandescent: 'Classic Bulb',
          fluorescent: 'Fluorescent Fitting',
          fan: 'Ceiling Fan / Extractor'
        }
      },
      distributor: {
        title: 'Switchboard Properties',
        name: 'Switchboard Tag',
        modules: 'Number of Modules (Width)'
      },
      cable: {
        title: 'Cable Properties',
        crossSection: 'Wire Cross Section (mm²)',
        cores: 'Number of Cores',
        type: 'Cable Jacket Type'
      },
      shortcuts: 'Key Help',
      shortcutsList: 'V = Select | Z = Wall | D = Door | O = Window | Q = Socket | W = Switch | E = Light | R = Switchboard | C = Cable | Del = Delete'
    },
    budget: {
      title: 'Budget & Price List',
      total: 'Total:',
      materialAuto: 'Project Material (Auto-calculated)',
      itemsCount: 'items',
      colItem: 'Item',
      colUnit: 'Unit',
      colPrice: 'Price/u',
      colTotal: 'Total',
      downloadCsv: 'Download CSV Budget',
      materials: {
        socket: 'Socket',
        switch: 'Switch',
        light: 'Light',
        cable: 'Cable',
        distributor: 'Switchboard (Enclosure)',
        pcs: 'pcs',
        meters: 'm',
        switchTypes: {
          type1: 'No.1 (single)',
          type5: 'No.5 (series)',
          type6: 'No.6 (two-way)',
          type7: 'No.7 (intermediate)',
          bell: 'bell button'
        }
      }
    },
    help: {
      title: 'KrobCAD User Manual',
      subtitle: 'Complete Guide for Home Electrical Design',
      tabs: {
        overview: '1. Quick Overview',
        guide: '2. How to Design',
        shortcuts: '3. Keyboard Shortcuts'
      }
    },
    schema: {
      title: 'Single-line Wiring Diagram',
      noDistributors: 'Please insert a switchboard on the canvas first to generate the diagram.',
      distributor: 'Switchboard',
      circuits: 'Connected Circuits & Protection'
    },
    switchboard: {
      title: 'Switchboard Configuration',
      phaseLoad: 'Phase Load Balancing',
      noDistributors: 'Please insert a switchboard on the canvas first to configure modules.',
      assignedBreakers: 'Assigned Breakers & RCDs'
    },
    layers: {
      title: 'Drawing Layers Management',
      newLayer: 'New Layer',
      colName: 'Layer Name',
      colColor: 'Color',
      colVisible: 'Visibility',
      colLocked: 'Lock',
      mainLayer: 'Main'
    }
  },
  DE: {
    currency: '€',
    welcome: {
      title: 'Willkommen bei KrobCAD',
      desc: 'Premium-2D-CAD-Tool für die Planung und Kalkulation von Hauselektroinstallationen. Entwerfen Sie professionelle Zeichnungen und erstellen Sie Angebote in wenigen Minuten.',
      projNameLabel: 'Projektname',
      projNamePlaceholder: 'z. B. Einfamilienhaus - Neubau',
      langCountryLabel: 'Sprache & Land',
      standardLabel: 'Installationsnorm',
      createBtn: 'Neues Projekt erstellen',
      openBtn: 'Bestehendes Projekt öffnen (JSON)',
      themeLabel: 'Design der Benutzeroberfläche',
      themeLight: 'Hell',
      themeDark: 'Dunkel',
      backToProj: 'Zurück zum Projekt',
      stableVersion: 'Stabile Version',
      helpShortcut: 'Hilfe durch Drücken von H',
      featuresTitle: 'PROGRAMMFUNKTIONEN',
      features: [
        { title: 'Professionelle Elektroinstallation', desc: 'Zeichnen Sie Wände, platzieren Sie Steckdosen, Schalter und Lampen mit präzisen Standardsymbolen.' },
        { title: 'Intelligentes Einrasten (Magnet)', desc: 'Elemente rasten automatisch an Wänden ein und halten die Installationszonen vorschriftsmäßig ein.' },
        { title: 'Verteiler-Editor & Schema', desc: 'Erstellen Sie eine detaillierte Konfiguration der Verteilerelemente mit ausgeglichener Phasenlastverteilung.' },
        { title: 'Material- & Preisliste', desc: 'Erhalten Sie eine sofortige Übersicht der Komponentenkosten und -mengen mit CSV/Excel-Export.' },
        { title: 'Mehrschichtiges Zeichnungsdesign', desc: 'Organisieren Sie Projekte in Schichten (Starkstrom, Schwachstrom usw.) mit Sicherheitsverriegelung.' },
        { title: 'PDF- & Druckdokumentation', desc: 'Exportieren Sie fertige Projekte im PDF-Broschürenformat einschließlich detaillierter Listen.' }
      ]
    },
    topMenu: {
      project: 'Projekt',
      new: 'Neu',
      save: 'Projekt speichern (JSON)',
      load: 'Projekt laden (JSON)',
      exportPdf: 'PDF-Dokumentation exportieren',
      exportExcel: 'Materialliste herunterladen (Excel/CSV)',
      clearCanvas: 'Zeichenfläche löschen',
      bgLoad: 'Hintergrundplan laden',
      bgRemove: 'Hintergrundplan entfernen',
      resetView: 'Ansicht zurücksetzen',
      norms: 'Normen',
      budget: 'Budget',
      schema: 'Schema',
      switchboard: 'Verteiler',
      layers: 'Ebenen',
      help: 'Hilfe',
      themeTimeBased: 'Zeitgesteuert',
      welcomeScreen: 'Startmenü',
      clearConfirm: 'Möchten Sie wirklich die gesamte Zeichenfläche löschen?'
    },
    toolbar: {
      select: 'Auswahl',
      wall: 'Wand',
      door: 'Tür',
      window: 'Fenster',
      paint: 'Malen',
      socket: 'Steckdose',
      switch: 'Schalter',
      light: 'Licht',
      distributor: 'Verteiler',
      cable: 'Kabel',
      delete: 'Löschen',
      settings: 'Einstellungen',
      snapGrid: 'Am Raster ausrichten',
      darkCanvas: 'Dunkler Canvas-Modus',
      showLabels: 'Elementbeschriftungen anzeigen',
      thickCables: 'Hervorgehobene Kabel',
      gridSize: 'Raster',
      color: 'Farbe:',
      thickness: 'Stärke:',
      magnet: 'Magnet',
      on: 'AN',
      off: 'AUS',
      colors: {
        black: 'Schwarz',
        white: 'Weiß',
        red: 'Rot',
        blue: 'Blau',
        green: 'Grün',
        orange: 'Orange',
        gray: 'Grau'
      }
    },
    properties: {
      title: 'Eigenschaften',
      noSelection: 'Wählen Sie ein Element auf der Zeichenfläche aus, um dessen Eigenschaften zu bearbeiten.',
      wall: {
        title: 'Wandeigenschaften',
        thickness: 'Wandstärke (cm)',
        height: 'Wandhöhe (cm)',
        color: 'Wandfarbe'
      },
      door: {
        title: 'Türeigenschaften',
        width: 'Türbreite (cm)',
        height: 'Türhöhe (cm)',
        opening: 'Türöffnung',
        left: 'Linksöffnend',
        right: 'Rechtsöffnend'
      },
      window: {
        title: 'Fenstereigenschaften',
        width: 'Fensterbreite (cm)',
        height: 'Fensterhöhe (cm)'
      },
      socket: {
        title: 'Steckdoseneigenschaften',
        height: 'Höhe vom Boden (cm)',
        type: 'Steckdosentyp',
        phase: 'Phasenverdrahtung',
        breaker: 'Zugeordneter LS-Schalter',
        label: 'Eigene Beschriftung',
        types: {
          single: 'Einfache 230V-Steckdose',
          double: 'Doppelte 230V-Steckdose',
          triple: 'Dreifache 230V-Steckdose',
          quad: 'Vierfache 230V-Steckdose',
          tv: 'Fernsehdose (TV/R/SAT)',
          internet: 'Netzwerkdose (RJ45 LAN)'
        }
      },
      switch: {
        title: 'Schaltereigenschaften',
        height: 'Höhe vom Boden (cm)',
        type: 'Schaltertyp',
        label: 'Eigene Beschriftung',
        types: {
          type1: 'Ausschalter (Typ 1)',
          type5: 'Serienschalter (Typ 5)',
          type6: 'Wechselschalter (Typ 6)',
          type7: 'Kreuzschalter (Typ 7)',
          bell: 'Klingeltaster (Typ 1/0)'
        }
      },
      light: {
        title: 'Leuchteneigenschaften',
        wattage: 'Leistung (W)',
        type: 'Leuchtentyp',
        types: {
          led: 'LED-Leuchte / Panel',
          halogen: 'Halogenscheinwerfer',
          incandescent: 'Glühbirne',
          fluorescent: 'Leuchtstofflampe',
          fan: 'Deckenventilator / Abzug'
        }
      },
      distributor: {
        title: 'Verteilereigenschaften',
        name: 'Verteilername',
        modules: 'Modulanzahl (Breite)'
      },
      cable: {
        title: 'Kabeleigenschaften',
        crossSection: 'Leiterquerschnitt (mm²)',
        cores: 'Aderanzahl',
        type: 'Kabeltyp'
      },
      shortcuts: 'Tastaturhilfe',
      shortcutsList: 'V = Auswahl | Z = Wand | D = Tür | O = Fenster | Q = Steckdose | W = Schalter | E = Licht | R = Verteiler | C = Kabel | Del = Löschen'
    },
    budget: {
      title: 'Budget & Preisliste',
      total: 'Gesamt:',
      materialAuto: 'Projektmaterial (Automatisch)',
      itemsCount: 'Artikel',
      colItem: 'Artikel',
      colUnit: 'Einheit',
      colPrice: 'Preis/Einh.',
      colTotal: 'Gesamt',
      downloadCsv: 'CSV-Budget herunterladen',
      materials: {
        socket: 'Steckdose',
        switch: 'Schalter',
        light: 'Licht',
        cable: 'Kabel',
        distributor: 'Verteiler (Gehäuse)',
        pcs: 'Stk',
        meters: 'm',
        switchTypes: {
          type1: 'Nr. 1 (einfach)',
          type5: 'Nr. 5 (Serien)',
          type6: 'Nr. 6 (Wechsel)',
          type7: 'Nr. 7 (Kreuz)',
          bell: 'Klingeltaster'
        }
      }
    },
    help: {
      title: 'KrobCAD Benutzerhandbuch',
      subtitle: 'Komplette Anleitung für Elektroplanung zu Hause',
      tabs: {
        overview: '1. Schnellübersicht',
        guide: '2. Anleitung',
        shortcuts: '3. Tastenkombinationen'
      }
    },
    schema: {
      title: 'Einpoliger Stromlaufplan',
      noDistributors: 'Bitte fügen Sie zuerst einen Verteiler auf der Zeichenfläche hinzu, um das Schema zu erstellen.',
      distributor: 'Hauptverteiler',
      circuits: 'Angeschlossene Stromkreise & Absicherung'
    },
    switchboard: {
      title: 'Verteilerkonfiguration',
      phaseLoad: 'Phasenlastverteilung',
      noDistributors: 'Bitte fügen Sie zuerst einen Verteiler auf der Zeichenfläche hinzu, um Module zu konfigurieren.',
      assignedBreakers: 'Zugeordnete Schutzschalter & RCDs'
    },
    layers: {
      title: 'Zeichnungsebenen verwalten',
      newLayer: 'Neue Ebene',
      colName: 'Ebenenname',
      colColor: 'Farbe',
      colVisible: 'Sichtbarkeit',
      colLocked: 'Sperre',
      mainLayer: 'Haupt'
    }
  },
  FR: {
    currency: '€',
    welcome: {
      title: 'Bienvenue sur KrobCAD',
      desc: 'Outil CAO 2D premium pour la conception et l\'estimation d\'installations électriques résidentielles. Dessinez des plans professionnels et générez des devis en quelques minutes.',
      projNameLabel: 'Nom de votre projet',
      projNamePlaceholder: 'Par ex. Maison individuelle - Neuf',
      langCountryLabel: 'Langue & Pays',
      standardLabel: 'Norme d\'installation',
      createBtn: 'Créer un nouveau projet',
      openBtn: 'Ouvrir un projet existant (JSON)',
      themeLabel: 'Thème de l\'interface',
      themeLight: 'Clair',
      themeDark: 'Sombre',
      backToProj: 'Retour au projet',
      stableVersion: 'Version stable',
      helpShortcut: 'Aide en appuyant sur H',
      featuresTitle: 'FONCTIONNALITÉS DU PROGRAMME',
      features: [
        { title: 'Installation électrique professionnelle', desc: 'Dessinez des murs, placez des prises, des interrupteurs et des luminaires avec les symboles réglementaires.' },
        { title: 'Magnétisme intelligent (Aimant)', desc: 'Les éléments s\'alignent automatiquement sur les murs et respectent les zones d\'installation réglementaires.' },
        { title: 'Éditeur & Schéma de tableau', desc: 'Configurez en détail les modules de votre tableau avec équilibrage de la charge par phase.' },
        { title: 'Liste de matériel & Tarifs', desc: 'Suivez instantanément le coût et le nombre de composants avec exportation CSV/Excel.' },
        { title: 'Plans multicouches', desc: 'Organisez vos projets en couches (courants forts, courants faibles, etc.) avec verrouillage sécurisé.' },
        { title: 'Documentation PDF imprimable', desc: 'Exportez vos projets finis au format livret PDF avec nomenclatures détaillées.' }
      ]
    },
    topMenu: {
      project: 'Projet',
      new: 'Nouveau',
      save: 'Enregistrer le projet (JSON)',
      load: 'Charger un projet (JSON)',
      exportPdf: 'Exporter la documentation PDF',
      exportExcel: 'Télécharger la liste de matériel (Excel/CSV)',
      clearCanvas: 'Effacer le plan',
      bgLoad: 'Charger un plan en arrière-plan',
      bgRemove: 'Supprimer le plan en arrière-plan',
      resetView: 'Réinitialiser la vue',
      norms: 'Normes',
      budget: 'Budget',
      schema: 'Schéma',
      switchboard: 'Tableau',
      layers: 'Couches',
      help: 'Aide',
      themeTimeBased: 'Thème temporel',
      welcomeScreen: 'Menu d\'accueil',
      clearConfirm: 'Voulez-vous vraiment effacer tout le plan ?'
    },
    toolbar: {
      select: 'Sélection',
      wall: 'Mur',
      door: 'Porte',
      window: 'Fenêtre',
      paint: 'Dessiner',
      socket: 'Prise',
      switch: 'Interrupteur',
      light: 'Lumière',
      distributor: 'Tableau',
      cable: 'Câble',
      delete: 'Supprimer',
      settings: 'Options',
      snapGrid: 'Aligner sur la grille',
      darkCanvas: 'Mode sombre du plan',
      showLabels: 'Afficher les étiquettes des éléments',
      thickCables: 'Câbles en surbrillance',
      gridSize: 'Grille',
      color: 'Couleur:',
      thickness: 'Largeur:',
      magnet: 'Aimant',
      on: 'ACTIF',
      off: 'INACTIF',
      colors: {
        black: 'Noir',
        white: 'Blanc',
        red: 'Rouge',
        blue: 'Bleu',
        green: 'Vert',
        orange: 'Orange',
        gray: 'Gris'
      }
    },
    properties: {
      title: 'Propriétés',
      noSelection: 'Sélectionnez un élément sur le plan pour modifier ses propriétés.',
      wall: {
        title: 'Propriétés du mur',
        thickness: 'Épaisseur du mur (cm)',
        height: 'Hauteur du mur (cm)',
        color: 'Couleur du mur'
      },
      door: {
        title: 'Propriétés de la porte',
        width: 'Largeur de la porte (cm)',
        height: 'Hauteur de la porte (cm)',
        opening: 'Ouverture de la porte',
        left: 'Ouverture gauche',
        right: 'Ouverture droite'
      },
      window: {
        title: 'Propriétés de la fenêtre',
        width: 'Largeur de la fenêtre (cm)',
        height: 'Hauteur de la fenêtre (cm)'
      },
      socket: {
        title: 'Propriétés de la prise',
        height: 'Hauteur depuis le sol (cm)',
        type: 'Type de prise',
        phase: 'Câblage de phase',
        breaker: 'Disjoncteur attribué',
        label: 'Étiquette personnalisée',
        types: {
          single: 'Prise simple 230V',
          double: 'Prise double 230V',
          triple: 'Prise triple 230V',
          quad: 'Prise quadruple 230V',
          tv: 'Prise télévision (TV/R/SAT)',
          internet: 'Prise informatique (RJ45 LAN)'
        }
      },
      switch: {
        title: 'Propriétés de l\'interrupteur',
        height: 'Hauteur depuis le sol (cm)',
        type: 'Schéma d\'interrupteur',
        label: 'Étiquette personnalisée',
        types: {
          type1: 'Simple allumage (Type 1)',
          type5: 'Double allumage (Type 5)',
          type6: 'Va-et-vient (Type 6)',
          type7: 'Permutateur (Type 7)',
          bell: 'Bouton poussoir sonnette (Type 1/0)'
        }
      },
      light: {
        title: 'Propriétés du luminaire',
        wattage: 'Puissance (W)',
        type: 'Type de luminaire',
        types: {
          led: 'Luminaire / dalle LED',
          halogen: 'Projecteur halogène',
          incandescent: 'Ampoule classique',
          fluorescent: 'Tube fluorescent',
          fan: 'Ventilateur de plafond / extracteur'
        }
      },
      distributor: {
        title: 'Propriétés du tableau',
        name: 'Repère du tableau',
        modules: 'Nombre de modules (largeur)'
      },
      cable: {
        title: 'Propriétés du câble',
        crossSection: 'Section des conducteurs (mm²)',
        cores: 'Nombre de conducteurs',
        type: 'Type de gaine de câble'
      },
      shortcuts: 'Aide clavier',
      shortcutsList: 'V = Sélection | Z = Mur | D = Porte | O = Fenêtre | Q = Prise | W = Interrupteur | E = Lumière | R = Tableau | C = Câble | Del = Supprimer'
    },
    budget: {
      title: 'Budget & Prix',
      total: 'Total :',
      materialAuto: 'Matériel du projet (Calculé automatiquement)',
      itemsCount: 'articles',
      colItem: 'Matériel',
      colUnit: 'Unit',
      colPrice: 'Prix/u',
      colTotal: 'Total',
      downloadCsv: 'Télécharger le budget CSV',
      materials: {
        socket: 'Prise',
        switch: 'Interrupteur',
        light: 'Luminaire',
        cable: 'Câble',
        distributor: 'Tableau (Coffret nu)',
        pcs: 'u',
        meters: 'm',
        switchTypes: {
          type1: 'N°1 (simple)',
          type5: 'N°5 (double)',
          type6: 'N°6 (va-et-vient)',
          type7: 'N°7 (permutateur)',
          bell: 'bouton sonnette'
        }
      }
    },
    help: {
      title: 'Manuel d\'utilisation KrobCAD',
      subtitle: 'Guide complet pour la conception électrique résidentielle',
      tabs: {
        overview: '1. Aperçu rapide',
        guide: '2. Comment concevoir',
        shortcuts: '3. Raccourcis clavier'
      }
    },
    schema: {
      title: 'Schéma unifilaire',
      noDistributors: 'Veuillez d\'abord insérer un tableau électrique sur le plan pour générer le schéma.',
      distributor: 'Tableau de répartition',
      circuits: 'Circuits connectés & Protection'
    },
    switchboard: {
      title: 'Configuration du tableau',
      phaseLoad: 'Répartition de charge par phase',
      noDistributors: 'Veuillez d\'abord insérer un tableau électrique sur le plan pour configurer les modules.',
      assignedBreakers: 'Disjoncteurs & Interrupteurs Différentiels'
    },
    layers: {
      title: 'Gestion des couches du dessin',
      newLayer: 'Nouvelle couche',
      colName: 'Nom de la couche',
      colColor: 'Couleur',
      colVisible: 'Visibilité',
      colLocked: 'Verrou',
      mainLayer: 'Principale'
    }
  },
  ES: {
    currency: '€',
    welcome: {
      title: 'Bienvenido a KrobCAD',
      desc: 'Herramienta CAD 2D premium para diseño y cálculo de instalaciones eléctricas residenciales. Diseñe planos profesionales y genere presupuestos en pocos minutos.',
      projNameLabel: 'Nombre de su proyecto',
      projNamePlaceholder: 'Ej. Casa unifamiliar - Obra nueva',
      langCountryLabel: 'Idioma y País',
      standardLabel: 'Norma de instalación',
      createBtn: 'Crear nuevo proyecto',
      openBtn: 'Abrir proyecto existente (JSON)',
      themeLabel: 'Tema de la interfaz',
      themeLight: 'Claro',
      themeDark: 'Oscuro',
      backToProj: 'Volver al proyecto',
      stableVersion: 'Versión estable',
      helpShortcut: 'Ayuda pulsando H',
      featuresTitle: 'CARACTERÍSTICAS DEL PROGRAMA',
      features: [
        { title: 'Instalación eléctrica profesional', desc: 'Dibuje paredes, coloque tomas de corriente, interruptores y luces con símbolos estandarizados precisos.' },
        { title: 'Alineación inteligente (Imán)', desc: 'Los elementos se alinean automáticamente a las paredes y respetan las zonas de instalación reguladas.' },
        { title: 'Editor y esquema de cuadro', desc: 'Cree una configuración detallada de los elementos de distribución con balanceo de carga por fases.' },
        { title: 'Lista de materiales y precios', desc: 'Obtenga una vista previa instantánea del coste y cantidad de componentes con exportación CSV/Excel.' },
        { title: 'Diseño de planos multicapa', desc: 'Organice su proyecto en capas (fuerza, alumbrado, telecomunicaciones) con bloqueo de seguridad.' },
        { title: 'Documentación PDF e impresión', desc: 'Exporte sus proyectos terminados en formato de folleto PDF, incluyendo listados detallados.' }
      ]
    },
    topMenu: {
      project: 'Proyecto',
      new: 'Nuevo',
      save: 'Guardar proyecto (JSON)',
      load: 'Cargar proyecto (JSON)',
      exportPdf: 'Exportar documentación PDF',
      exportExcel: 'Descargar lista de materiales (Excel/CSV)',
      clearCanvas: 'Limpiar plano',
      bgLoad: 'Cargar plano de fondo',
      bgRemove: 'Eliminar plano de fondo',
      resetView: 'Restablecer vista',
      norms: 'Normas',
      budget: 'Presupuesto',
      schema: 'Esquema',
      switchboard: 'Cuadro',
      layers: 'Capas',
      help: 'Ayuda',
      themeTimeBased: 'Tema temporal',
      welcomeScreen: 'Menú inicial',
      clearConfirm: '¿De verdad quiere limpiar toda la zona de dibujo?'
    },
    toolbar: {
      select: 'Selección',
      wall: 'Pared',
      door: 'Puerta',
      window: 'Ventana',
      paint: 'Dibujo',
      socket: 'Toma',
      switch: 'Interruptor',
      light: 'Luz',
      distributor: 'Cuadro',
      cable: 'Cable',
      delete: 'Eliminar',
      settings: 'Opciones',
      snapGrid: 'Ajustar a cuadrícula',
      darkCanvas: 'Modo oscuro de plano',
      showLabels: 'Mostrar etiquetas de elementos',
      thickCables: 'Cables resaltados',
      gridSize: 'Cuadrícula',
      color: 'Color:',
      thickness: 'Grosor:',
      magnet: 'Imán',
      on: 'ON',
      off: 'OFF',
      colors: {
        black: 'Negro',
        white: 'Blanco',
        red: 'Rojo',
        blue: 'Azul',
        green: 'Verde',
        orange: 'Naranja',
        gray: 'Gris'
      }
    },
    properties: {
      title: 'Propiedades',
      noSelection: 'Seleccione un elemento en el plano para modificar sus propiedades.',
      wall: {
        title: 'Propiedades de pared',
        thickness: 'Espesor de pared (cm)',
        height: 'Altura de pared (cm)',
        color: 'Color de pared'
      },
      door: {
        title: 'Propiedades de puerta',
        width: 'Ancho de puerta (cm)',
        height: 'Alto de puerta (cm)',
        opening: 'Apertura de puerta',
        left: 'Apertura izquierda',
        right: 'Apertura derecha'
      },
      window: {
        title: 'Propiedades de ventana',
        width: 'Ancho de ventana (cm)',
        height: 'Alto de ventana (cm)'
      },
      socket: {
        title: 'Propiedades de toma',
        height: 'Altura desde el suelo (cm)',
        type: 'Tipo de toma',
        phase: 'Cableado de fase',
        breaker: 'Interruptor automático asignado',
        label: 'Etiqueta personalizada',
        types: {
          single: 'Toma de corriente simple 230V',
          double: 'Toma de corriente doble 230V',
          triple: 'Toma de corriente triple 230V',
          quad: 'Toma de corriente cuádruple 230V',
          tv: 'Toma de televisión (TV/R/SAT)',
          internet: 'Toma de datos (RJ45 LAN)'
        }
      },
      switch: {
        title: 'Propiedades de interruptor',
        height: 'Altura desde el suelo (cm)',
        type: 'Esquema de interruptor',
        label: 'Etiqueta personalizada',
        types: {
          type1: 'Interruptor unipolar (Tipo 1)',
          type5: 'Conmutador doble / de serie (Tipo 5)',
          type6: 'Conmutador simple (Tipo 6)',
          type7: 'Cruzamiento (Tipo 7)',
          bell: 'Pulsador timbre (Tipo 1/0)'
        }
      },
      light: {
        title: 'Propiedades de luminaria',
        wattage: 'Potencia (W)',
        type: 'Tipo de luminaria',
        types: {
          led: 'Luminaria / panel LED',
          halogen: 'Foco halógeno',
          incandescent: 'Bombilla clásica',
          fluorescent: 'Tubo fluorescente',
          fan: 'Ventilador de techo / extractor'
        }
      },
      distributor: {
        title: 'Propiedades de cuadro',
        name: 'Identificador del cuadro',
        modules: 'Número de módulos (ancho)'
      },
      cable: {
        title: 'Propiedades de cable',
        crossSection: 'Sección del conductor (mm²)',
        cores: 'Número de conductores',
        type: 'Tipo de cubierta de cable'
      },
      shortcuts: 'Ayuda de teclado',
      shortcutsList: 'V = Selección | Z = Pared | D = Puerta | O = Ventana | Q = Toma | W = Interruptor | E = Luz | R = Cuadro | C = Cable | Del = Eliminar'
    },
    budget: {
      title: 'Presupuesto y precios',
      total: 'Total:',
      materialAuto: 'Material del proyecto (Cálculo automático)',
      itemsCount: 'artículos',
      colItem: 'Artículo',
      colUnit: 'Unid.',
      colPrice: 'Precio/u',
      colTotal: 'Total',
      downloadCsv: 'Descargar presupuesto CSV',
      materials: {
        socket: 'Toma de corriente',
        switch: 'Interruptor',
        light: 'Luminaria',
        cable: 'Cable',
        distributor: 'Cuadro de distribución (Armario vacío)',
        pcs: 'unid.',
        meters: 'm',
        switchTypes: {
          type1: 'Nº1 (unipolar)',
          type5: 'Nº5 (doble)',
          type6: 'Nº6 (conmutador)',
          type7: 'Nº7 (cruzamiento)',
          bell: 'pulsador timbre'
        }
      }
    },
    help: {
      title: 'Manual de usuario KrobCAD',
      subtitle: 'Guía completa para el diseño eléctrico residencial',
      tabs: {
        overview: '1. Resumen rápido',
        guide: '2. Cómo diseñar',
        shortcuts: '3. Atajos de teclado'
      }
    },
    schema: {
      title: 'Esquema unifilar de conexiones',
      noDistributors: 'Por favor inserte primero un cuadro de distribución en el plano para generar el esquema.',
      distributor: 'Cuadro general',
      circuits: 'Circuitos conectados y protecciones'
    },
    switchboard: {
      title: 'Configuración del cuadro',
      phaseLoad: 'Equilibrio de carga por fases',
      noDistributors: 'Por favor inserte primero un cuadro de distribución en el plano para configurar módulos.',
      assignedBreakers: 'Interruptores Automáticos y Diferenciales'
    },
    layers: {
      title: 'Gestión de capas del dibujo',
      newLayer: 'Nueva capa',
      colName: 'Nombre de capa',
      colColor: 'Color',
      colVisible: 'Visibilidad',
      colLocked: 'Bloqueo',
      mainLayer: 'Principal'
    }
  }
};
