import { useState, useEffect } from 'react';
import { X, Search, AlertCircle, Sparkles, CheckCircle2, BookOpen } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn, pointInPolygon } from '../lib/utils';
import { ROOM_CATEGORIES, ALL_ROOM_TYPES, ROOM_NORMS, getRoomTypeFromName } from '../utils/roomNorms';

interface Props {
  open: boolean;
  onClose: () => void;
}

// 1. UI Labels and Layout Translation Dictionary
export const uiTranslations: Record<string, Record<string, string>> = {
  CZ: {
    title: "Elektrotechnické normy",
    selectedElement: "Vybraný prvek",
    applicableStandard: "Příslušný standard:",
    installationHeight: "Instalační výška:",
    rulesSafety: "Pravidla a bezpečnost:",
    wallZone: "Instalační zóna ve stěně:",
    warningsTitle: "Instalační varování / kolize:",
    tipsTitle: "Doporučené tipy k umístění:",
    tipFasterDesign: "Tip pro rychlejší návrh:",
    clickTip: "Klikněte na jakýkoliv prvek na plátně (stěnu, vypínač atd.) a tento panel vám automaticky zobrazí elektroinstalační doporučení a výšky odpovídající zvolené normě",
    searchPlaceholder: "Vyhledat v normách (např. zásuvka, koupelna)...",
    clear: "Vymazat",
    normsIndex: "Index norem",
    foundNorms: "Nalezené normy",
    changeStandard: "Norma:",
    changeLanguage: "Jazyk:",
    closeBtn: "Zavřít",
    noNormsFound: "Nebyly nalezeny žádné normy odpovídající hledanému výrazu.",
  },
  SK: {
    title: "Elektrotechnické normy",
    selectedElement: "Vybraný prvok",
    applicableStandard: "Príslušný štandard:",
    installationHeight: "Inštalačná výška:",
    rulesSafety: "Pravidlá a bezpečnosť:",
    wallZone: "Inštalačná zóna v stene:",
    warningsTitle: "Inštalačné varovania / kolízie:",
    tipsTitle: "Odporúčané tipy k umiestneniu:",
    tipFasterDesign: "Tip pre rýchlejší návrh:",
    clickTip: "Kliknite na akýkoľvek prvok na plátne (stenu, vypínač atď.) a tento panel vám automaticky zobrazí elektroinštalačné odporúčania a výšky odpovedajúce zvolenej norme",
    searchPlaceholder: "Vyhľadať v normách (napr. zásuvka, kúpeľňa)...",
    clear: "Vymazať",
    normsIndex: "Index noriem",
    foundNorms: "Nájdené normy",
    changeStandard: "Norma:",
    changeLanguage: "Jazyk:",
    closeBtn: "Zavrieť",
    noNormsFound: "Neboli nájdené žiadne normy odpovedajúce hľadanému výrazu.",
  },
  EN: {
    title: "Electrical Standards",
    selectedElement: "Selected Element",
    applicableStandard: "Applicable Standard:",
    installationHeight: "Installation Height:",
    rulesSafety: "Rules & Safety:",
    wallZone: "Wall Installation Zone:",
    warningsTitle: "Installation Warnings / Collisions:",
    tipsTitle: "Recommended Placement Tips:",
    tipFasterDesign: "Tip for Faster Design:",
    clickTip: "Click any element on the canvas (wall, switch, etc.) and this panel will automatically display electrical installation recommendations and heights matching the chosen standard",
    searchPlaceholder: "Search in standards (e.g. socket, bathroom)...",
    clear: "Clear",
    normsIndex: "Standards Index",
    foundNorms: "Found Standards",
    changeStandard: "Standard:",
    changeLanguage: "Language:",
    closeBtn: "Close",
    noNormsFound: "No standards found matching your search term.",
  },
  DE: {
    title: "Elektrotechnische Normen",
    selectedElement: "Ausgewähltes Element",
    applicableStandard: "Anwendbarer Standard:",
    installationHeight: "Installationshöhe:",
    rulesSafety: "Regeln & Sicherheit:",
    wallZone: "Wandinstallationszone:",
    warningsTitle: "Installationswarnungen / Kollisionen:",
    tipsTitle: "Empfohlene Platzierungstipps:",
    tipFasterDesign: "Tipp für schnelleres Design:",
    clickTip: "Klicken Sie auf ein beliebiges Element auf der Leinwand (Wand, Schalter usw.), und dieses Panel zeigt Ihnen automatisch Elektroinstallations-Empfehlungen und -Höhen entsprechend der gewählten Norm an",
    searchPlaceholder: "In Normen suchen (z. B. Steckdose, Bad)...",
    clear: "Löschen",
    normsIndex: "Normenindex",
    foundNorms: "Gefundene Normen",
    changeStandard: "Norm:",
    changeLanguage: "Sprache:",
    closeBtn: "Schließen",
    noNormsFound: "Keine passenden Normen zu Ihrer Suche gefunden.",
  },
  FR: {
    title: "Normes Électriques",
    selectedElement: "Élément Sélectionné",
    applicableStandard: "Norme Applicable:",
    installationHeight: "Hauteur d'Installation:",
    rulesSafety: "Règles & Sécurité:",
    wallZone: "Zone d'Installation Murale:",
    warningsTitle: "Avertissements / Collisions d'Installation:",
    tipsTitle: "Conseils de Placement Recommandés:",
    tipFasterDesign: "Conseil pour un design plus rapide:",
    clickTip: "Cliquez sur n'importe quel élément sur le canevas (mur, interrupteur, etc.) et ce panneau affichera automatiquement les recommandations d'installation électrique et les hauteurs correspondant à la norme choisie",
    searchPlaceholder: "Rechercher dans les normes (ex. prise, salle de bain)...",
    clear: "Effacer",
    normsIndex: "Index des Normes",
    foundNorms: "Normes Trouvées",
    changeStandard: "Norme:",
    changeLanguage: "Langue:",
    closeBtn: "Fermer",
    noNormsFound: "Aucune norme trouvée correspondant à votre terme de recherche.",
  }
};

// 2. Comprehensive Standard-Specific Norm Content Translations
export const contentTranslations: Record<string, Record<string, { title: string; category: string; summary: string; points: string[] }>> = {
  'csn-33-2130': {
    CZ: {
      title: 'Vnitřní elektrické rozvody (Obytné budovy)',
      category: 'Základní předpisy',
      summary: 'Tato česká norma určuje rozdělení elektrických obvodů v domech a bytech, počet zásuvek na jeden okruh a doporučené výšky instalace.',
      points: [
        'Na jeden zásuvkový obvod 230V jištěný 16A smí být připojeno maximálně 10 zásuvkových vývodů (dvojzásuvka = 1 vývod).',
        'Celkový instalovaný příkon na jeden zásuvkový obvod nesmí překročit 3680 W.',
        'Spotřebiče s příkonem 2 kW a více (pračka, myčka, bojler, trouba) musí mít samostatný jištěný obvod.',
        'Světelné obvody se jistí jističem max. 10A.',
        'Spínače se standardně osazují ve výšce 100–105 cm nad podlahou na straně dveřní kliky.'
      ]
    },
    SK: {
      title: 'Vnútorné elektrické rozvody (Obytné budovy)',
      category: 'Základné predpisy',
      summary: 'Táto norma určuje rozdelenie elektrických obvodov v domoch a bytoch, počet zásuviek na jeden okruh a odporúčané výšky inštalácie.',
      points: [
        'Na jeden zásuvkový obvod 230V istený 16A smie byť pripojených maximálne 10 zásuvkových vývodov (dvojzásuvka = 1 vývod).',
        'Celkový inštalovaný príkon na jeden zásuvkový obvod nesmie prekročiť 3680 W.',
        'Spotrebiče s príkonom 2 kW a viac (práčka, umývačka, bojler, rúra) musia mať samostatný istený obvod.',
        'Svetelné obvody sa istia ističom max. 10A.',
        'Spínače sa štandardne osadzujú vo výške 100–105 cm nad podlahou na strane dvernej kľučky.'
      ]
    },
    EN: {
      title: 'Internal Electrical Wiring (Residential Buildings)',
      category: 'Basic Regulations',
      summary: 'This standard specifies the division of electrical circuits in houses and flats, number of sockets per circuit, and recommended installation heights.',
      points: [
        'A maximum of 10 socket outlets can be connected to a single 230V socket circuit protected by 16A (double socket = 1 outlet).',
        'The total installed load on one socket circuit must not exceed 3680 W.',
        'Appliances with a power rating of 2 kW and more (washing machine, dishwasher, boiler, oven) must have a separate protected circuit.',
        'Lighting circuits are protected by a max 10A breaker.',
        'Switches are standardly placed at a height of 100–105 cm above the floor on the side of the door handle.'
      ]
    },
    DE: {
      title: 'Innenliegende elektrische Leitungen (Wohngebäude)',
      category: 'Grundlegende Vorschriften',
      summary: 'Diese Norm regelt die Aufteilung der Stromkreise in Häusern und Wohnungen, die Anzahl der Steckdosen pro Stromkreis und die empfohlenen Installationshöhen.',
      points: [
        'An einen einzelnen, mit 16A abgesicherten 230V-Steckdosenstromkreis dürfen maximal 10 Steckdosen angeschlossen werden (Doppelsteckdose = 1 Anschluss).',
        'Die gesamte installierte Leistung an einem Steckdosenstromkreis darf 3680 W nicht überschreiten.',
        'Geräte mit einer Leistung von 2 kW und mehr (Waschmaschine, Spülmaschine, Boiler, Backofen) müssen einen eigenen abgesicherten Stromkreis haben.',
        'Lichtstromkreise werden mit einem Leitungsschutzschalter von max. 10A abgesichert.',
        'Schalter werden standardmäßig in einer Höhe von 100–105 cm über dem Fußboden auf der Seite des Türgriffs montiert.'
      ]
    },
    FR: {
      title: 'Câblage Électrique Interne (Bâtiments Résidentiels)',
      category: 'Réglementations de Base',
      summary: 'Cette norme spécifie la répartition des circuits électriques dans les maisons et appartements, le nombre de prises par circuit et les hauteurs d\'installation recommandées.',
      points: [
        'Un maximum de 10 socles de prise de courant peut être raccordé à un seul circuit de prise 230V protégé par 16A (prise double = 1 socle).',
        'La puissance totale installée sur un circuit de prise ne doit pas dépasser 3680 W.',
        'Les appareils d\'une puissance de 2 kW et plus (lave-linge, lave-vaisselle, chauffe-eau, four) doivent avoir un circuit protégé séparé.',
        'Les circuits d\'éclairage sont protégés par un disjoncteur de 10A max.',
        'Les interrupteurs sont placés par défaut à une hauteur de 100–105 cm au-dessus du sol du côté de la poignée de la porte.'
      ]
    }
  },
  'csn-33-2000-7-701': {
    CZ: {
      title: 'Prostory s vanou nebo sprchou (Koupelny)',
      category: 'Bezpečnostní zóny',
      summary: 'Definuje přísná pravidla a ochranné zóny v koupelnách pro zamezení úrazu elektrickým proudem ve vlhkém prostředí.',
      points: [
        'Zóna 0: Vnitřní prostor vany nebo sprchy. Zde nesmí být žádné elektrické přístroje (vyjma speciálních SELV svítidel max. 12V s krytím min. IPX7).',
        'Zóna 1: Prostor nad vanou do výšky 225 cm od podlahy. Povolena pouze svítidla na bezpečné napětí SELV/PELV (max. 12V AC) s krytím IPX4.',
        'Zóna 2: Prostor do vzdálenosti 60 cm od okraje vany. Povolena pouze svítidla a ohřívače s krytím min. IPX4.',
        'Zóna 3 (Zbytek koupelny): Zásuvky povoleny pouze chráněné proudovým chráničem RCD s IΔn ≤ 30 mA a min. 60 cm od okraje vany.'
      ]
    },
    SK: {
      title: 'Priestory s vaňou alebo sprchou (Kúpeľne)',
      category: 'Bezpečnostné zóny',
      summary: 'Definuje prísne pravidlá a ochranné zóny v kúpeľniach pre zamedzenie úrazu elektrickým prúdom vo vlhkom prostredí.',
      points: [
        'Zóna 0: Vnútorný priestor vane alebo sprchy. Tu nesmú byť žiadne elektrické prístroje (okrem špeciálnych SELV svietidiel max. 12V s krytím min. IPX7).',
        'Zóna 1: Priestor nad vaňou do výšky 225 cm od podlahy. Povolené iba svietidlá na bezpečné napätie SELV/PELV (max. 12V AC) s krytím IPX4.',
        'Zóna 2: Priestor do vzdialenosti 60 cm od okraja vane. Povolené iba svietidlá a ohrievače s krytím min. IPX4.',
        'Zóna 3 (Zvyšok kúpeľne): Zásuvky povolené iba chránené prúdovým chráničom RCD s IΔn ≤ 30 mA a min. 60 cm od okraja vane.'
      ]
    },
    EN: {
      title: 'Locations Containing a Bath or Shower (Bathrooms)',
      category: 'Safety Zones',
      summary: 'Defines strict rules and protective zones in bathrooms to prevent electric shock in wet environments.',
      points: [
        'Zone 0: Inside the bath tub or shower basin. No electrical equipment allowed (except SELV max 12V with min IPX7 rating).',
        'Zone 1: Area above the bath up to 2.25m from floor level. Only SELV/PELV equipment (max 12V AC) with IPX4 is allowed.',
        'Zone 2: Within 60 cm of the bath edge. Only lights and heaters with min IPX4 rating allowed.',
        'Zone 3 (Rest of bathroom): Sockets allowed only if protected by an RCD ≤ 30 mA and located at least 60 cm from the bath edge.'
      ]
    },
    DE: {
      title: 'Bereiche mit Badewanne oder Dusche (Badezimmer)',
      category: 'Schutzbereiche',
      summary: 'Regelt die strengen Schutzbereiche in Badezimmern zur Vermeidung von elektrischen Unfällen.',
      points: [
        'Bereich 0: Innenbereich der Badewanne/Dusche. Keine elektrischen Verbraucher erlaubt (außer SELV max. 12V mit IPX7).',
        'Bereich 1: Bereich über Badewanne bis 2,25m Höhe. Nur SELV/PELV (max. 12V AC) mit Schutzart IPX4 zulässig.',
        'Bereich 2: Bis zu 60 cm neben Bereich 1. Nur Leuchten und Lüfter mit Schutzart IPX4 zugelassen.',
        'Bereich 3: Steckdosen nur erlaubt, wenn sie mit einem FI-Schutzschalter (RCD) ≤ 30 mA geschützt sind und mind. 60 cm entfernt liegen.'
      ]
    },
    FR: {
      title: 'Locaux contenant une baignoire ou une douche',
      category: 'Volumes de Sécurité',
      summary: 'Définit les volumes de protection dans les salles d\'eau pour prévenir le risque d\'électrocution.',
      points: [
        'Volume 0 : Intérieur de la baignoire ou du bac à douche. Aucun appareil électrique admis (sauf TBTS max 12V avec IPX7).',
        'Volume 1 : Au-dessus de la baignoire jusqu\'à 2,25 m de hauteur. Uniquement TBTS (max 12V AC) avec protection IPX4.',
        'Volume 2 : Zone de 60 cm autour du Volume 1. Appareils avec indice IPX4 minimum autorisés.',
        'Hors Volume : Socles de prises autorisés si protégés par un interrupteur différentiel 30 mA.'
      ]
    }
  },
  'csn-33-2000-4-41': {
    CZ: {
      title: 'Ochrana před úrazem elektrickým proudem',
      category: 'Ochranná opatření',
      summary: 'Stanovuje požadavky na samočinné odpojení od zdroje a povinnost nasazení proudových chráničů pro ochranu osob.',
      points: [
        'Proudový chránič (RCD) s reziduálním proudem max. 30 mA je povinný pro všechny obecné zásuvky do 32A.',
        'RCD je také povinný pro všechny světelné obvody v bytech a rodinných domech.',
        'Předepsaná doba odpojení při zkratu v síti TN (běžná domovní síť 230V) je maximálně 0,4 sekundy.'
      ]
    },
    SK: {
      title: 'Ochrana pred úrazom elektrickým prúdom',
      category: 'Ochranné opatrenia',
      summary: 'Stanovuje požiadavky na samočinné odpojenie od zdroja a povinnosť nasadenia prúdových chráničov pre ochranu osôb.',
      points: [
        'Prúdový chránič (RCD) s reziduálnym prúdom max. 30 mA je povinný pre všetky obecné zásuvky do 32A.',
        'RCD je tiež povinný pre všetky svetelné obvody v bytoch a rodinných domoch.',
        'Predpísaný čas odpojenia pri skrate v sieti TN (bežná domová sieť 230V) je maximálne 0,4 sekundy.'
      ]
    },
    EN: {
      title: 'Protection Against Electric Shock',
      category: 'Protective Measures',
      summary: 'Establishes requirements for automatic disconnection of supply and the mandatory use of residual current devices (RCDs) for safety.',
      points: [
        'A Residual Current Device (RCD) with a rated operating current ≤ 30 mA is mandatory for all general-use sockets up to 32A.',
        'RCD is also mandatory for all lighting circuits in houses and apartments.',
        'The required disconnection time in TN systems (standard 230V household grid) is a maximum of 0.4 seconds.'
      ]
    },
    DE: {
      title: 'Schutz gegen elektrischen Schlag',
      category: 'Schutzmaßnahmen',
      summary: 'Regelt die automatische Abschaltung der Stromversorgung und den Einsatz von RCDs zur Erhöhung der Personensicherheit.',
      points: [
        'Ein RCD ≤ 30 mA ist für alle Haushaltssteckdosen bis 32A zwingend vorgeschrieben.',
        'Diese RCD-Pflicht gilt in Wohnungen auch für alle Beleuchtungsstromkreise.',
        'Die maximale Abschaltzeit im TN-System bei 230V beträgt 0,4 Sekunden.'
      ]
    },
    FR: {
      title: 'Protection Contre les Chocs Électriques',
      category: 'Mesures de Protection',
      summary: 'Définit les règles de coupure automatique de l\'alimentation et l\'obligation d\'utiliser des dispositifs différentiels.',
      points: [
        'Un disjoncteur différentiel (DDR) ≤ 30 mA est obligatoire pour tous les circuits de prise domestiques.',
        'Cette protection différentielle s\'applique également aux circuits d\'éclairage.',
        'Le temps de coupure maximal en schéma TN sous 230V est de 0,4 seconde.'
      ]
    }
  },
  'csn-33-2130-zones': {
    CZ: {
      title: 'Ukládání kabelů do zdí a příček',
      category: 'Kabelové trasy',
      summary: 'Předpis pro vodorovné a svislé instalační zóny ve stěnách.',
      points: [
        'Vodorovná horní zóna (vHZ): Šířka 30 cm, nachází se 15–45 cm pod stropem.',
        'Vodorovná dolní zóna (dHZ): Šířka 30 cm, nachází se 15–45 cm nad dokončenou podlahou.',
        'Svislé zóny (sVZ): Šířka 20 cm, leží 10–30 cm od stavebních rohů, dveřních zárubní a okenních rámů.',
        'Ukládání kabelů šikmo je přísně zakázáno! Trasy musí být vedeny výhradně pravoúhle.'
      ]
    },
    SK: {
      title: 'Ukladanie káblov do stien a priečok',
      category: 'Káblové trasy',
      summary: 'Predpis pre vodorovné a zvislé inštalačné zóny v stenách.',
      points: [
        'Vodorovná horná zóna (vHZ): Šírka 30 cm, nachádza sa 15–45 cm pod stropom.',
        'Vodorovná dolná zóna (dHZ): Šírka 30 cm, nachádza sa 15–45 cm nad hotovou podlahou.',
        'Zvislé zóny (sVZ): Šírka 20 cm, ležia 10–30 cm od stavebných rohov a zárubní.',
        'Ukladanie káblov šikmo je prísne zakázané! Trasy musia byť vedené výhradne pravouhlo.'
      ]
    },
    EN: {
      title: 'Laying Cables in Walls and Partitions',
      category: 'Cable Routing',
      summary: 'Regulation for horizontal and vertical installation zones in walls.',
      points: [
        'Upper Horizontal Zone (vHZ): Width 30 cm, located 15–45 cm below the ceiling.',
        'Lower Horizontal Zone (dHZ): Width 30 cm, located 15–45 cm above finished floor level.',
        'Vertical Zones (sVZ): Width 20 cm, located 10–30 cm from structural corners, doors, and window frames.',
        'Diagonal cable routing is strictly forbidden! Paths must be strictly orthogonal.'
      ]
    },
    DE: {
      title: 'Kabelverlegung in Wänden und Trennwänden',
      category: 'Verlegezonen',
      summary: 'Vorgabe für waagerechte und senkrechte Installationszonen in Wänden.',
      points: [
        'Obere waagerechte Zone (oWZ): Breite 30 cm, 15–45 cm unter der Decke.',
        'Untere waagerechte Zone (uWZ): Breite 30 cm, 15–45 cm über dem Fertigfußboden.',
        'Senkrechte Installationszonen (sIZ): Breite 20 cm, 10–30 cm neben Ecken und Türrahmen.',
        'Schräge Kabelverlegung ist streng verboten! Alle Leitungen müssen rechtwinklig verlegt werden.'
      ]
    },
    FR: {
      title: 'Pose de Câbles dans les Murs',
      category: 'Passage des Câbles',
      summary: 'Règles pour les tracés et zones d\'installation horizontales et verticales.',
      points: [
        'Zone horizontale supérieure : Largeur 30 cm, située 15–45 cm sous le plafond.',
        'Zone horizontale inférieure : Largeur 30 cm, située 15–45 cm au-dessus du sol fini.',
        'Zones verticales : Largeur 20 cm, situées 10–30 cm des angles et des huisseries de portes.',
        'Le tracé oblique des câbles est strictement interdit ! Les parcours doivent être orthogonaux.'
      ]
    }
  },
  'stn-33-2130': {
    CZ: {
      title: 'Vnitřní elektrické rozvody STN',
      category: 'Základní předpisy',
      summary: 'Slovenská národní norma pro elektroinstalace v obytných budovách stanovuje obvodové rozdělení, jištění a umístění přístrojů.',
      points: [
        'Na jeden zásuvkový okruh 230V jištěný 16A jističem smí být připojeno nejvýše 10 zásuvkových vývodů.',
        'Spotřebiče s příkonem nad 2 kW (automatická pračka, myčka, trouba, el. bojler) vyžadují samostatný jištěný okruh.',
        'Světelné obvody se jistí jističem max. 10A.',
        'Vypínače se standardně osazují ve výšce 100–105 cm nad dokončenou podlahou.'
      ]
    },
    SK: {
      title: 'Vnútorné elektrické rozvody STN',
      category: 'Základné predpisy',
      summary: 'Slovenská národná norma pre elektroinštalácie v obytných budovách stanovuje obvodové rozdelenie, istenie a umiestnenie prístrojov.',
      points: [
        'Na jeden zásuvkový okruh 230V istený 16A ističom smie byť pripojených najviac 10 zásuvkových vývodov.',
        'Spotrebiče s príkonom nad 2 kW (automatická práčka, umývačka, rúra, el. bojler) vyžadujú samostatný istený okruh.',
        'Svetelné obvody sa istia ističom max. 10A.',
        'Vypínače sa štandardne osadzujú vo výške 100–105 cm nad dokončenou podlahou.'
      ]
    },
    EN: {
      title: 'Internal Electrical Wiring STN (Slovakia)',
      category: 'Basic Regulations',
      summary: 'Slovak national standard for electrical installations in residential buildings setting circuits, breakers, and devices.',
      points: [
        'A maximum of 10 socket outlets can be connected to a single 230V socket circuit protected by a 16A breaker.',
        'Appliances exceeding 2 kW load (washing machine, dishwasher, oven, boiler) require a separate dedicated circuit.',
        'Lighting circuits are protected by a max 10A breaker.',
        'Switches are standardly placed at a height of 100–105 cm above finished floor level.'
      ]
    }
  },
  'stn-33-2000-7-701': {
    CZ: {
      title: 'Prostory s vanou nebo sprchou STN',
      category: 'Bezpečnostní zóny',
      summary: 'Definuje specifické bezpečnostní zóny pro koupelny pro zamezení nebezpečí úrazu proudem ve vlhkém prostředí.',
      points: [
        'Zóna 0: Vnitřní prostor vany/sprchy. Bez el. přístrojů (výjimkou jsou zařízení SELV do 12V s krytím IPX7).',
        'Zóna 1: Nad vanou do výšky 225 cm. Povoleno pouze SELV/PELV spotřebiče s krytím min. IPX4.',
        'Zóna 2: Do vzdálenosti 60 cm od vany. Povolena svítidla a ventilátory s krytím min. IPX4.',
        'Zóna 3: Možnost instalace běžných zásuvek, pokud jsou chráněny proudovým chráničem RCD ≤ 30 mA a leží min. 60 cm od okraje vany.'
      ]
    },
    SK: {
      title: 'Priestory s vaňou alebo sprchou STN',
      category: 'Bezpečnostné zóny',
      summary: 'Definuje špecifické bezpečnostné zóny pre kúpeľne na zamedzenie nebezpečenstva úrazu prúdom vo vlhkom prostredí.',
      points: [
        'Zóna 0: Vnútorný priestor vane/sprchy. Bez el. prístrojov (výnimkou sú zariadenia SELV do 12V s krytím IPX7).',
        'Zóna 1: Nad vaňou do výšky 225 cm. Povolené iba SELV/PELV spotrebiče s krytím min. IPX4.',
        'Zóna 2: Do vzdialenosti 60 cm od vane. Povolené svietidlá a ventilátory s krytím min. IPX4.',
        'Zóna 3: Možnosť inštalácie bežných zásuviek, pokiaľ sú chránené prúdovým chráničom RCD ≤ 30 mA a ležia min. 60 cm od okraja vane.'
      ]
    },
    EN: {
      title: 'Locations Containing a Bath or Shower STN',
      category: 'Safety Zones',
      summary: 'Defines specific safety zones for bathrooms to prevent electric shock in humid environments.',
      points: [
        'Zone 0: Inside the bath tub or shower basin. No electrical equipment (except SELV up to 12V with IPX7 rating).',
        'Zone 1: Above bath up to 2.25 m height. Only SELV/PELV appliances with min IPX4 allowed.',
        'Zone 2: Up to 60 cm from the bath tub. Lights and fans with min IPX4 rating allowed.',
        'Zone 3: Sockets allowed if protected by an RCD ≤ 30 mA and placed min 60 cm from the bath tub.'
      ]
    }
  },
  'din-18015': {
    CZ: {
      title: 'Elektrická zařízení v obytných budovách (Installationszonen)',
      category: 'Pokládací zóny',
      summary: 'Tato německá stavební norma určuje přesné vedení kabelů a uspořádání spínačů a zásuvek ve stěnách.',
      points: [
        'Standardní výška zásuvek je 30 cm nad dokončenou podlahou (střed krabice).',
        'Standardní výška spínačů je 105 cm nad dokončenou podlahou (výška kliky).',
        'Vodorovné instalační zóny: 15–45 cm pod stropem, 15–45 cm nad dokončenou podlahou.',
        'Svislé instalační zóny: 10–30 cm vedle stavebních hran a dveřních otvorů.'
      ]
    },
    SK: {
      title: 'Elektrické zariadenia v obytných budovách (Inštalačné zóny)',
      category: 'Kladacie zóny',
      summary: 'Táto nemecká stavebná norma určuje presné vedenie káblov a usporiadanie spínačov a zásuviek v stenách.',
      points: [
        'Štandardná výška zásuviek je 30 cm nad dokončenou podlahou (stred krabice).',
        'Štandardná výška spínačov je 105 cm nad dokončenou podlahou (výška kľučky).',
        'Vodorovné inštalačné zóny: 15–45 cm pod stropom, 15–45 cm nad dokončenou podlahou.',
        'Zvislé inštalačné zóny: 10–30 cm vedľa stavebných hrán a dverných otvorov.'
      ]
    },
    EN: {
      title: 'Electrical Installations in Residential Buildings (Zones)',
      category: 'Installation Zones',
      summary: 'This German building standard defines precise cable routing and placement of switches and sockets in walls.',
      points: [
        'Standard height for socket-outlets is 30 cm above finished floor level (center of box).',
        'Standard height for light switches is 105 cm above finished floor level (latch height).',
        'Horizontal installation zones: 15–45 cm below ceiling, 15–45 cm above finished floor level.',
        'Vertical installation zones: 10–30 cm adjacent to corners and door openings.'
      ]
    }
  },
  'vde-0100-701': {
    CZ: {
      title: 'Koupelny a sprchy (Bezpečnostní zóny DIN)',
      category: 'Ochranné zóny',
      summary: 'Německé směrnice VDE pro bezpečnost v koupelnách a vlhkých prostorech.',
      points: [
        'Zóna 0: Vnitřek vany/sprchy. Povoleny pouze přístroje SELV (max. 12V AC) s krytím IPX7.',
        'Zóna 1: Nad vanou/sprchou do výšky 2,25 m od podlahy. Krytí min. IPX4.',
        'Zóna 2: Šířka 60 cm před zónou 1. Krytí min. IPX4 je vyžadováno.',
        'Proudový chránič (RCD) s IΔn ≤ 30 mA je povinný pro všechny obvody v koupelně.'
      ]
    },
    SK: {
      title: 'Kúpeľne a sprchy (Bezpečnostné zóny DIN)',
      category: 'Ochranné zóny',
      summary: 'Nemecké smernice VDE pre bezpečnosť v kúpeľniach a vlhkých priestoroch.',
      points: [
        'Zóna 0: Vnútro vane/sprchy. Povolené iba prístroje SELV (max. 12V AC) s krytím IPX7.',
        'Zóna 1: Nad vaňou/sprchou do výšky 2,25 m od podlahy. Krytie min. IPX4.',
        'Zóna 2: Šiky 60 cm pred zónou 1. Krytie min. IPX4 je vyžadované.',
        'Prúdový chránič (RCD) s IΔn ≤ 30 mA je povinný pre všetky obvody v kúpeľni.'
      ]
    },
    EN: {
      title: 'Locations Containing a Bath or Shower (DIN VDE)',
      category: 'Safety Zones',
      summary: 'German VDE guidelines for electrical safety in wet rooms and bathrooms.',
      points: [
        'Zone 0: Inside the bath tub or shower basin. Only SELV (max 12V AC) and IPX7 rating allowed.',
        'Zone 1: Space above the bath up to 2.25 m from floor. Min IPX4 is required.',
        'Zone 2: 60 cm wide border around Zone 1. Min IPX4 protection is required.',
        'A Residual Current Device (RCD) with IΔn ≤ 30 mA is mandatory for all circuits in the bathroom.'
      ]
    }
  },
  'vde-0100-410': {
    CZ: {
      title: 'Ochrana před úrazem elektrickým proudem',
      category: 'Bezpečnostní opatření',
      summary: 'Upravuje povinnost instalace chráničů RCD pro všechny koncové obvody.',
      points: [
        'Všechny zásuvkové obvody do 32A v bytové výstavbě musí být chráněny RCD ≤ 30 mA.',
        'Od října 2018 platí tato povinnost v Německu také pro všechny světelné obvody v bytech.'
      ]
    },
    SK: {
      title: 'Ochrana pred úrazom elektrickým prúdom',
      category: 'Bezpečnostné opatrenia',
      summary: 'Upravuje povinnosť inštalácie chráničov RCD pre všetky koncové obvody.',
      points: [
        'Všetky zásuvkové obvody do 32A v bytovej výstavbe musia byť chránené RCD ≤ 30 mA.',
        'Od októbra 2018 platí táto povinnosť v Nemecku tiež pre všetky svetelné obvody v bytoch.'
      ]
    },
    EN: {
      title: 'Protection Against Electric Shock (VDE 410)',
      category: 'Protective Measures',
      summary: 'Regulates the requirement for RCD protection on end circuits.',
      points: [
        'All socket-outlet circuits in residential structures up to 32A must be protected by an RCD ≤ 30 mA.',
        'Since October 2018, this RCD mandate in Germany also applies to all domestic lighting circuits.'
      ]
    }
  },
  'ove-e8101': {
    CZ: {
      title: 'Elektrické instalace nízkého napětí (ÖVE Rakousko)',
      category: 'Zřizovací předpisy',
      summary: 'Rozhodující rakouské standardní dílo pro elektroinstalace v obytných a průmyslových stavbách.',
      points: [
        'Standardní výška montáže zásuvek je 30 cm nad dokončenou podlahou.',
        'Standardní výška montáže spínačů je 105 cm nad dokončenou podlahou.',
        'Doplňková ochrana proudovým chráničem (RCD) s IΔn ≤ 30 mA je povinná pro všechny zásuvky do 32 A.',
        'Pro instalace pod omítku i na omítku musí být dodrženy definované zóny.'
      ]
    },
    SK: {
      title: 'Elektrické inštalácie nízkeho napätia (ÖVE Rakúsko)',
      category: 'Zriaďovacie predpisy',
      summary: 'Rozhodujúce rakúske štandardné dielo pre elektroinštalácie v obytných a priemyselných stavbách.',
      points: [
        'Štandardná výška montáže zásuviek je 30 cm nad dokončenou podlahou.',
        'Štandardná výška montáže spínačov je 105 cm nad dokončenou podlahou.',
        'Doplnková ochrana prúdovým chráničom (RCD) s IΔn ≤ 30 mA je povinná pre všetky zásuvky do 32 A.',
        'Pre inštalácie pod omietku aj na omietku musia byť dodržané definované zóny.'
      ]
    },
    EN: {
      title: 'Electrical Low Voltage Installations (Austria)',
      category: 'Installation Code',
      summary: 'The comprehensive Austrian electrical installation code for domestic and commercial structures.',
      points: [
        'Standard mounting height for general sockets is 30 cm above finished floor level.',
        'Standard mounting height for lighting switches is 105 cm above finished floor level.',
        'Additional protection via RCD ≤ 30 mA is compulsory for all household socket-outlets up to 32 A.',
        'Defined vertical and horizontal wiring zones must be maintained.'
      ]
    }
  },
  'ove-bath': {
    CZ: {
      title: 'Prostory s vanou nebo sprchou (Rakousko)',
      category: 'Mokré prostory',
      summary: 'Ochranné zóny a opatření v rakouských koupelnách podle E 8101.',
      points: [
        'Zóna 0: Vnitřek vany. Žádná elektrická zařízení nejsou povolena.',
        'Zóna 1: Nad vanou do výšky 2,25 m. Povolena pouze svítidla a ohřívače IPX4.',
        'Zóna 2: 60 cm od zóny 1. Povoleno pouze krytí IPX4 bez spínačů a zásuvek.'
      ]
    },
    SK: {
      title: 'Priestory s vaňou alebo sprchou (Rakúsko)',
      category: 'Mokré priestory',
      summary: 'Ochranné zóny a opatrenia v rakúskych kúpeľniach podľa E 8101.',
      points: [
        'Zóna 0: Vnútro vane. Žiadne elektrické zariadenia nie sú povolené.',
        'Zóna 1: Nad vaňou do výšky 2,25 m. Povolené iba svietidlá a ohrievače IPX4.',
        'Zóna 2: 60 cm od zóny 1. Povolené iba krytie IPX4 bez spínačov a zásuviek.'
      ]
    },
    EN: {
      title: 'Bathrooms and Showers (Austria OVE)',
      category: 'Wet Areas',
      summary: 'Austrian E 8101 rules for bathroom layout safety zones and measures.',
      points: [
        'Zone 0: Inside the bath tub or shower. No electrical assets allowed.',
        'Zone 1: Directly above the tub up to 2.25m from floor level. Fixed water heaters and IPX4 light fittings only.',
        'Zone 2: Boundary 60 cm wide outside Zone 1. Socket outlets and switches are forbidden.'
      ]
    }
  },
  'nfc-15-100': {
    CZ: {
      title: 'Elektrické instalace nízkého napětí (Francie)',
      category: 'Francouzská norma',
      summary: 'Tato velmi specifická francouzská norma upravuje počet zásuvek na okruh a výšky přístrojů.',
      points: [
        'Maximální počet zásuvek na jističi 16A s vodiči 1,5 mm²: max. 8 zásuvek.',
        'Maximální počet zásuvek na jističi 20A s vodiči 2,5 mm²: max. 12 zásuvek.',
        'Minimální výška běžných zásuvek nad podlahou: 5 cm.',
        'Výška zásuvek v kuchyni: min. 12 cm nad pracovní deskou (min. 4 zásuvky nad pracovní plochou).',
        'Výška spínačů: musí být umístěny mezi 90 cm a 130 cm od podlahy.'
      ]
    },
    SK: {
      title: 'Elektrické inštalácie nízkeho napätia (Francúzsko)',
      category: 'Francúzska norma',
      summary: 'Táto veľmi špecifická francúzska norma upravuje počet zásuviek na okruh a výšky prístrojov.',
      points: [
        'Maximálny počet zásuviek na ističi 16A s vodičmi 1,5 mm²: max. 8 zásuviek.',
        'Maximálny počet zásuviek na ističi 20A s vodičmi 2,5 mm²: max. 12 zásuviek.',
        'Minimálna výška bežných zásuviek nad podlahou: 5 cm.',
        'Výška zásuviek v kuchyni: min. 12 cm nad pracovnou doskou.',
        'Výška spínačov: musí ležať medzi 90 cm a 130 cm od podlahy.'
      ]
    },
    EN: {
      title: 'Low Voltage Electrical Installations (France)',
      category: 'French Standard',
      summary: 'This highly specific French code defines maximum socket limits and required mounting offsets.',
      points: [
        'Max 8 socket-outlets on a 16A breaker wired with 1.5 mm² conductors.',
        'Max 12 socket-outlets on a 20A breaker wired with 2.5 mm² conductors.',
        'Minimum height for standard sockets is 5 cm above finished floor level.',
        'Kitchen countertop sockets: must be minimum 12 cm above the counter. At least 4 outlets required.',
        'Wall switches: must be positioned between 90 cm and 130 cm from finished floor.'
      ]
    }
  },
  'nfc-salle-de-bain': {
    CZ: {
      title: 'Prostory s vanou nebo sprchou (Francie)',
      category: 'Koupelnové zóny',
      summary: 'Vymezení bezpečnostních zón v koupelnách ve Francii podle NF C 15-100.',
      points: [
        'Objem 0: Vnitřní část vany. Žádný elektrický materiál není povolen.',
        'Objem 1: Nad vanou do výšky 2,25 m. Povolena pouze svítidla na SELV (max. 12V) s krytím IPX4.',
        'Objem 2: 60 cm od zóny 1. Zásuvky a spínače jsou zakázány (kromě holicích strojků s oddělovacím trafem).'
      ]
    },
    SK: {
      title: 'Priestory s vaňou alebo sprchou (Francúzsko)',
      category: 'Kúpeľňové zóny',
      summary: 'Vymedzenie bezpečnostných zón v kúpeľniach vo Francúzsku podľa NF C 15-100.',
      points: [
        'Objem 0: Vnútorná časť vane. Žiadny elektrický materiál nie je povolený.',
        'Objem 1: Nad vaňou do výšky 2,25 m. Povolené iba svietidlá na SELV (max. 12V) s krytím IPX4.',
        'Objem 2: 60 cm od zóny 1. Zásuvky a spínače sú zakázané.'
      ]
    },
    EN: {
      title: 'French Bathroom Volumes (NF C)',
      category: 'Bathroom Volumes',
      summary: 'Delimitation of safety volumes in French bathrooms.',
      points: [
        'Volume 0: Inside the bath tub or shower. No electrical assets admitted.',
        'Volume 1: Area above the bath up to 2.25 m in height. SELV (max 12V) assets and water heaters with IPX4 allowed.',
        'Volume 2: Boundary 60 cm horizontally around Volume 1. Sockets and switches are prohibited.'
      ]
    }
  },
  'bs-7671-ring': {
    CZ: {
      title: 'Kruhové koncové obvody (Ring Main UK)',
      category: 'Britské předpisy',
      summary: 'Definuje jedinečnou topologii kruhových obvodů v UK a pravidla pro domovní rozvaděče.',
      points: [
        'Jedinečný systém v UK: Kruhový koncový obvod začíná i končí v rozvaděči (jistič 32A, kabel 2,5 mm²).',
        'Kruhový obvod může pokrýt až 100 m² s neomezeným počtem zásuvek BS 1363.',
        'Radiální obvody jsou povoleny a typicky jištěny jističem 20A.',
        'Část M stavebních předpisů (Part M) určuje přístupné výšky instalace.'
      ]
    },
    SK: {
      title: 'Kruhové koncové obvody (Ring Main UK)',
      category: 'Britské predpisy',
      summary: 'Definuje jedinečnú topológiu kruhových obvodov v UK a pravidlá pre domové rozvádzače.',
      points: [
        'Jedinečný systém v UK: Kruhový koncový obvod začína aj končí v rozvádzači (istič 32A, kábel 2,5 mm²).',
        'Kruhový obvod môže pokryť až 100 m² s neobmedzeným počtom zásuviek BS 1363.',
        'Radiálne obvody sú povolené a typicky istené ističom 20A.',
        'Časť M stavebných predpisov (Part M) určuje prístupné výšky inštalácie.'
      ]
    },
    EN: {
      title: 'Ring Final Circuits & British Wiring Standards',
      category: 'UK Regulations',
      summary: 'Defines the unique UK ring circuit topology and Consumer Unit rules.',
      points: [
        'Unique UK system: Ring Final Circuit starting and ending in the Consumer Unit (32A fuse/breaker, typically 2.5 mm² cable).',
        'A Ring Final Circuit covers up to 100 m² with an unlimited number of 13A socket-outlets (BS 1363).',
        'Radial circuits are also allowed, typically protected by a 20A breaker.',
        'Part M of Building Regulations defines required mounting heights for accessibility.'
      ]
    }
  },
  'bs-7671-bathroom': {
    CZ: {
      title: 'Koupelny a sprchové kouty (Velká Británie)',
      category: 'Britské koupelny',
      summary: 'Mimořádně přísné britské předpisy pro instalaci síťových zásuvek ve vlhkých prostorech.',
      points: [
        'Zóna 0: Vnitřní prostor vany nebo sprchového koutu. Zákaz jakýchkoliv el. zařízení.',
        'Zóna 1: Nad vanou do výšky 2,25 m od podlahy. Pouze bezpečné napětí SELV.',
        'Zóna 2: Prostor do 60 cm horizontálně od zóny 1.',
        'Běžné síťové zásuvky 230V musí být umístěny nejméně 3 metry od okraje zóny 1.'
      ]
    },
    SK: {
      title: 'Kúpeľne a sprchové kúty (Veľká Británia)',
      category: 'Britské kúpeľne',
      summary: 'Mimoriadne prísne britské predpisy pre inštaláciu sieťových zásuviek vo vlhkých priestoroch.',
      points: [
        'Zóna 0: Vnútorný priestor vane alebo sprchového kúta. Zákaz akýchkoľvek el. zariadení.',
        'Zóna 1: Nad vaňou do výšky 2,25 m od podlahy. Iba bezpečné napätie SELV.',
        'Zóna 2: Priestor do 60 cm horizontálne od zóny 1.',
        'Bežné sieťové zásuvky 230V musia byť umiestnené najmenej 3 metre od okraja zóny 1.'
      ]
    },
    EN: {
      title: 'Locations Containing a Bath or Shower (BS 7671)',
      category: 'UK Bathrooms',
      summary: 'Extremely strict regulations regarding domestic sockets in British wet rooms.',
      points: [
        'Zone 0: Inside the bath tub or shower basin. No electrical equipment allowed.',
        'Zone 1: Area above the bath up to 2.25m from finished floor. SELV equipment only.',
        'Zone 2: Boundary 60 cm horizontally from Zone 1.',
        'General 230V mains sockets must be located at least 3 meters horizontally from the boundary of Zone 1.'
      ]
    }
  },
  'nec-receptacles': {
    CZ: {
      title: 'Pravidla rozmístění zásuvek v USA',
      category: 'Předpisy USA',
      summary: 'Základní americká pravidla pro bytové zásuvky a napětí 120V / 60Hz podle NEC.',
      points: [
        'Pravidlo 6/12 stop: Žádný bod na zdi nesmí být vzdálen více než 6 stop (1,8 m) od zásuvky (celkově max. 12 stop rozestup).',
        'Standardní domovní zásuvky jsou navrženy pro 15A nebo 20A s napětím 120V.',
        'Ochrana GFCI (proudový chránič) je povinná v koupelnách, kuchyních, garážích a venku.',
        'Ochrana AFCI (ochrana před obloukovým zkratem) je vyžadována v obývacích pokojích a ložnicích.'
      ]
    },
    SK: {
      title: 'Pravidlá rozmiestnenia zásuviek v USA',
      category: 'Predpisy USA',
      summary: 'Základné americké pravidlá pre bytové zásuvky a napätie 120V / 60Hz podľa NEC.',
      points: [
        'Pravidlo 6/12 stôp: Žiadny bod na stene nesmie byť vzdialený viac ako 6 stôp (1,8 m) od zásuvky.',
        'Štandardné domové zásuvky sú navrhnuté pre 15A alebo 20A s napätím 120V.',
        'Ochrana GFCI je povinná v kúpeľniach, kuchyniach, garážach a vonku.',
        'Ochrana AFCI je vyžadovaná v obývacích izbách a spálňach.'
      ]
    },
    EN: {
      title: 'Branch Circuits & Receptacle Spacing (NEC)',
      category: 'US Electrical Code',
      summary: 'Outlines the US rules for residential electrical outlet spacing and voltage (120V / 60Hz).',
      points: [
        '6-foot / 12-foot Rule: No point along a floor line in any wall space may be more than 6 feet from a receptacle (total 12 feet apart).',
        'Standard domestic receptacles are rated at 15A or 20A, supplied by 120V.',
        'GFCI (Ground Fault Circuit Interrupter) protection is mandatory in kitchens, bathrooms, laundry rooms, garages, and outdoors.',
        'AFCI (Arc Fault Circuit Interrupter) protection is required for all family rooms, dining rooms, and bedrooms.'
      ]
    }
  },
  'nec-kitchen': {
    CZ: {
      title: 'Kuchyňské pracovní desky (USA)',
      category: 'Kuchyně USA',
      summary: 'Rozmístění a bezpečnostní předpisy pro americké kuchyňské pracovní plochy.',
      points: [
        'Zásuvka musí být nainstalována na každé pracovní ploše široké 12 palců (30 cm) nebo více.',
        'Žádný bod na ploše nesmí být dál než 24 palců (60 cm) od zásuvky (celkový rozestup max. 4 stopy).',
        'Všechny tyto zásuvky musí mít ochranu GFCI.'
      ]
    },
    SK: {
      title: 'Kuchynské pracovné dosky (USA)',
      category: 'Kuchyne USA',
      summary: 'Rozmiestnenie a bezpečnostné predpisy pre americké kuchynské pracovné plochy.',
      points: [
        'Zásuvka musí byť nainštalovaná na každej pracovnej ploche širokej 12 palcov (30 cm) alebo viac.',
        'Žiadny bod na ploche nesmie byť ďalej ako 24 palcov (60 cm) od zásuvky.',
        'Všetky tieto zásuvky musia mať ochranu GFCI.'
      ]
    },
    EN: {
      title: 'Countertop Receptacles (NEC)',
      category: 'US Countertops',
      summary: 'Spacing and safety regulations for American kitchen countertops.',
      points: [
        'A receptacle outlet must be installed at each countertop space that is 12 inches (30 cm) or wider.',
        'No point along the wall line can be more than 24 inches (60 cm) from a receptacle outlet (total 4 feet apart).',
        'Receptacles must be GFCI protected.'
      ]
    }
  },
  'iec-general': {
    CZ: {
      title: 'Elektrické instalace v budovách (Mezinárodní IEC)',
      category: 'Mezinárodní normy',
      summary: 'Harmonizovaná mezinárodní řada norem představující technický základ pro většinu evropských předpisů.',
      points: [
        'Stanovuje základní bezpečnostní požadavky na elektroinstalace na celém světě.',
        'Vyžaduje použití proudového chrániče (RCD) ≤ 30 mA pro běžné zásuvkové obvody.',
        'Předepisuje maximální dobu odpojení při zkratu (0,4 sekundy pro TN sítě 230V).',
        'Určuje pravidla pro uzemňovací soustavy (TN, TT, IT).'
      ]
    },
    SK: {
      title: 'Elektrické inštalácie v budovách (Medzinárodné IEC)',
      category: 'Medzinárodné normy',
      summary: 'Harmonizovaný medzinárodný rad noriem predstavujúci technický základ pre väčšinu európskych predpisov.',
      points: [
        'Stanovuje základné bezpečnostné požiadavky na elektroinštalácie na celom svete.',
        'Vyžaduje použitie prúdového chrániča (RCD) ≤ 30 mA pre bežné zásuvkové obvody.',
        'Predpisuje maximálny čas odpojenia pri skrate (0,4 sekundy pre TN siete 230V).',
        'Určuje pravidlá pre uzemňovacie sústavy (TN, TT, IT).'
      ]
    },
    EN: {
      title: 'Electrical Installations of Buildings (IEC)',
      category: 'International Standards',
      summary: 'Harmonized international standard series representing the technical base for most European national codes.',
      points: [
        'Sets out fundamental safety requirements for electrical installations worldwide.',
        'Mandates the use of RCD (Residual Current Device) ≤ 30 mA for general socket circuits.',
        'Specifies maximum disconnection times under fault conditions (0.4 seconds for 230V TN networks).',
        'Establishes rules for earthing arrangements (TN, TT, IT systems).'
      ]
    }
  },
  'iec-wet': {
    CZ: {
      title: 'Prostory s vanou nebo sprchou (Mezinárodní IEC)',
      category: 'Mokré prostory',
      summary: 'Definuje bezpečnostní pravidla a členění koupelen na zóny na mezinárodní úrovni.',
      points: [
        'Zóna 0: Vnitřní prostor vany nebo sprchové mísy.',
        'Zóna 1: Nad zónou 0 do výšky 2,25 m od podlahy.',
        'Zóna 2: Zahrnuje 60 cm vodorovně od zóny 1.',
        'Vyšší ochrana je povinná: napájení SELV/PELV a ochrana RCD.'
      ]
    },
    SK: {
      title: 'Priestory s vaňou alebo sprchou (Medzinárodné IEC)',
      category: 'Mokré priestory',
      summary: 'Definuje bezpečnostné pravidlá a členenie kúpeľní na zóny na medzinárodnej úrovni.',
      points: [
        'Zóna 0: Vnútorný priestor vane alebo sprchovej misy.',
        'Zóna 1: Nad zónou 0 do výšky 2,25 m od podlahy.',
        'Zóna 2: Zahŕňa 60 cm vodorovne od zóny 1.',
        'Vyššia ochrana je povinná: napájanie SELV/PELV a ochrana RCD.'
      ]
    },
    EN: {
      title: 'Locations Containing a Bath or Shower (IEC)',
      category: 'International Wet Areas',
      summary: 'Defines safety regulations and zone partitions for wet rooms internationally.',
      points: [
        'Zone 0: Inside the bath tub or shower basin.',
        'Zone 1: Above Zone 0 up to 2.25 m from finished floor level.',
        'Zone 2: Spans 60 cm horizontally from Zone 1.',
        'Increased protection required: SELV/PELV and RCD protection is essential.'
      ]
    }
  }
};

// 3. Dynamic Selected Element Recommendation Translations
export const selectedInfoTranslations: Record<string, Record<string, {
  name: (details: any) => string;
  norm: string;
  heights: string;
  specialRules: string[];
  zones: string;
}>> = {
  socket: {
    CZ: {
      name: (d) => `Zásuvka (${d?.socketType === 'double' ? 'Dvojitá' : 'Jednoduchá'})`,
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Standardně 20–30 cm od dokončené podlahy. Nad pracovní plochou (např. kuchyň) 110–120 cm.',
      specialRules: [
        'V koupelnách povoleno pouze v bezpečné vzdálenosti (Zóna 3, min. 60 cm od vany/sprchy) a s chráničem RCD ≤ 30 mA.',
        'Zásuvka musí odpovídat krytí daného prostoru (např. IP44 ve vlhkém prostředí).'
      ],
      zones: 'Musí ležet ve vodorovných (dolních/horních) nebo svislých instalačních zónách.'
    },
    SK: {
      name: (d) => `Zásuvka (${d?.socketType === 'double' ? 'Dvojitá' : 'Jednoduchá'})`,
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Štandardne 20–30 cm od dokončenej podlahy. Nad pracovnou plochou (napr. kuchyňa) 110–120 cm.',
      specialRules: [
        'V kúpeľniach povolené iba v bezpečnej vzdialenosti (Zóna 3, min. 60 cm od vane/sprchy) a s chráničom RCD ≤ 30 mA.',
        'Zásuvka musí odpovedať krytiu daného priestoru (napr. IP44 vo vlhkom prostredí).'
      ],
      zones: 'Musí ležať vo vodorovných (dolných/horných) alebo zvislých inštalačných zónach.'
    },
    EN: {
      name: (d) => `Socket-outlet (${d?.socketType === 'double' ? 'Double' : 'Single'})`,
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Standardly placed 20–30 cm above finished floor. Over countertops, placed at 110–120 cm.',
      specialRules: [
        'In bathrooms, allowed only in safe zones (Zone 3, min 60 cm from tub/shower) and protected by an RCD ≤ 30 mA.',
        'Must comply with the required IP rating for the specific room environment (e.g. IP44 in damp locations).'
      ],
      zones: 'Must run strictly within the horizontal or vertical installation zones.'
    },
    DE: {
      name: (d) => `Steckdose (${d?.socketType === 'double' ? 'Doppelsteckdose' : 'Einzelsteckdose'})`,
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Standardmäßig 20–30 cm über dem Fertigfußboden. Über Arbeitsflächen ca. 110–120 cm.',
      specialRules: [
        'In Badezimmern nur außerhalb der Schutzbereiche (Bereich 3, mind. 60 cm Abstand) und über einen FI-Schutzschalter (RCD) ≤ 30 mA abgesichert.',
        'Muss der Schutzart des jeweiligen Raumes entsprechen (z. B. IP44 in feuchten Bereichen).'
      ],
      zones: 'Muss innerhalb der waagerechten oder senkrechten Installationszonen liegen.'
    },
    FR: {
      name: (d) => `Prise de courant (${d?.socketType === 'double' ? 'Double' : 'Simple'})`,
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Hauteur standard de 20 à 30 cm du sol fini. Au-dessus du plan de travail, placée à 110–120 cm.',
      specialRules: [
        'Dans les salles de bain, autorisée uniquement hors volumes (Volume 3, min 60 cm de la baignoire) et protégée par un DDR ≤ 30 mA.',
        'La prise doit être conforme à l\'indice de protection requis (ex. IP44 en milieu humide).'
      ],
      zones: 'Doit être installée uniquement dans les zones d\'installation horizontales ou verticales.'
    }
  },
  switch: {
    CZ: {
      name: () => 'Vypínač / Spínač',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Doporučená výška je 100–105 cm od hotové podlahy (odpovídá výšce dveřních klik).',
      specialRules: [
        'Instaluje se na straně kliky dveří cca 10–15 cm od zárubní.',
        'V koupelnách nesmí být umístěn v ochranných zónách vany/sprchy (Zóny 0, 1 a 2).'
      ],
      zones: 'Musí ležet ve střední instalační zóně nebo ve svislé instalační zóně u dveří.'
    },
    SK: {
      name: () => 'Vypínač / Spínač',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Odporúčaná výška je 100–105 cm od hotovej podlahy (zodpovedá výške dverových kľučiek).',
      specialRules: [
        'Inštaluje sa na strane kľučky dverí cca 10–15 cm od zárubní.',
        'V kúpeľniach nesmie byť umiestnený v ochranných zónach vane/sprchy (Zóny 0, 1 a 2).'
      ],
      zones: 'Musí ležať v strednej inštalačnej zóne alebo vo zvislej inštalačnej zóne pri dverách.'
    },
    EN: {
      name: () => 'Light Switch',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Recommended height is 100–105 cm above finished floor level (latch handle level).',
      specialRules: [
        'Mounted on the latch side of the door opening, approx 10–15 cm from the door frame.',
        'Forbidden in wet room safety volumes (Zones 0, 1, and 2).'
      ],
      zones: 'Must run in the middle horizontal installation zone or the doorway vertical zone.'
    },
    DE: {
      name: () => 'Lichtschalter',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Empfohlene Einbauhöhe 100–105 cm über dem Fertigfußboden (Griffhöhe).',
      specialRules: [
        'Etwa 10–15 cm neben der Zarge auf der Griffseite anzubringen.',
        'Im Badezimmer innerhalb der Schutzbereiche 0, 1 und 2 unzulässig.'
      ],
      zones: 'Muss in der mittleren waagerechten Installationszone liegen.'
    },
    FR: {
      name: () => 'Interrupteur',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Hauteur recommandée entre 90 cm et 130 cm du sol fini (généralement 110 cm).',
      specialRules: [
        'À installer côté poignée de porte à environ 10–15 cm de l\'encadrement.',
        'Interdit dans les volumes de sécurité 0, 1 et 2 des salles d\'eau.'
      ],
      zones: 'Doit être positionné dans les zones de passage ou d\'installation verticale.'
    }
  },
  light: {
    CZ: {
      name: () => 'Světelný vývod / Svítidlo',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Nástěnná svítidla se obvykle umísťují ve výšce 190–210 cm. Stropní dle výšky stropu.',
      specialRules: [
        'Světelné obvody musí být chráněny jističem max. 10A.',
        'Zvýšené krytí (min. IP44) je povinné v koupelnách v dosahu vany.'
      ],
      zones: 'Trasa musí odpovídat příslušným instalačním zónám.'
    },
    SK: {
      name: () => 'Svetelný vývod / Svietidlo',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Nástenné svietidlá sa zvyčajne umiestňujú vo výške 190–210 cm. Stropné podľa výšky stropu.',
      specialRules: [
        'Svetelné obvody musia byť chránené ističom max. 10A.',
        'Zvýšené krytie (min. IP44) je povinné v kúpeľniach v dosahu vane.'
      ],
      zones: 'Trasa musí zodpovedať príslušným inštalačným zónam.'
    },
    EN: {
      name: () => 'Light Output / Luminaire',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Wall fixtures usually placed at 190–210 cm height. Ceiling fixtures match ceiling level.',
      specialRules: [
        'Lighting circuits must be protected by a max 10A breaker.',
        'Increased IP rating (min IP44) is mandatory in proximity to bathroom wet areas.'
      ],
      zones: 'Routing must align with standard wall installation zones.'
    },
    DE: {
      name: () => 'Lichtauslass / Leuchte',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Wandleuchten werden meist auf 190–210 cm montiert. Deckenleuchten nach Deckenhöhe.',
      specialRules: [
        'Lichtstromkreise sind standardmäßig mit maximal 10A abzusichern.',
        'Erhöhter Feuchtigkeitsschutz (mind. IP44) im Nassbereich zwingend erforderlich.'
      ],
      zones: 'Kabelverlauf muss den Installationszonen folgen.'
    },
    FR: {
      name: () => 'Point d\'éclairage / Luminaire',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Appliques murales généralement posées à 190–210 cm. Plafonniers selon hauteur sous plafond.',
      specialRules: [
        'Les circuits d\'éclairage doivent être protégés par un disjoncteur 10A max.',
        'Indice de protection supérieur (min IP44) requis à proximité de la baignoire.'
      ],
      zones: 'Les câbles doivent suivre les zones d\'installation standard.'
    }
  },
  distributor: {
    CZ: {
      name: () => 'Domovní rozvaděč',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Výška horní hrany přístrojů se doporučuje v rozmezí 150–170 cm.',
      specialRules: [
        'Před rozvaděčem musí být volný prostor min. 80x80 cm s protiskluzovou podlahou.',
        'Zákaz umístění v koupelně, nad sporákem nebo v úzkých chodbách.'
      ],
      zones: 'Hlavní energetický uzel instalace.'
    },
    SK: {
      name: () => 'Domový rozvádzač',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Výška hornej hrany prístrojov sa odporúča v rozmedzí 150–170 cm.',
      specialRules: [
        'Pred rozvádzačom musí byť voľný priestor min. 80x80 cm.',
        'Zákaz umiestnenia v kúpeľni, nad sporákom alebo v úzkych chodbách.'
      ],
      zones: 'Hlavný energetický uzol inštalácie.'
    },
    EN: {
      name: () => 'Consumer Unit / Panelboard',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Top breaker level recommended between 150–170 cm from floor.',
      specialRules: [
        'A dedicated working space of at least 80x80 cm must be maintained in front of the board.',
        'Prohibited in bathrooms, food closets, or directly above stoves.'
      ],
      zones: 'Primary electrical supply node.'
    },
    DE: {
      name: () => 'Stromkreisverteiler',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Bedienungshöhe der Schalterorgane typischerweise zwischen 150–170 cm.',
      specialRules: [
        'Vor dem Verteiler ist eine freie Bedienungsfläche von mindestens 80x80 cm freizuhalten.',
        'Einbau im Bad, über Öfen oder in engen Speisekammern untersagt.'
      ],
      zones: 'Hauptenergieverteilungspunkt.'
    },
    FR: {
      name: () => 'Tableau Électrique',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Hauteur des organes de commande située entre 90 cm et 180 cm.',
      specialRules: [
        'Un espace libre d\'au moins 80x80 cm doit être laissé devant le tableau.',
        'Interdit dans les salles de bain, les placards alimentaires ou au-dessus d\'un évier.'
      ],
      zones: 'Point névralgique de la distribution électrique.'
    }
  },
  wall: {
    CZ: {
      name: () => 'Stěna',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Výška stěny je dána nastavením projektu (standardně 260 cm).',
      specialRules: [
        'U nosných stěn dbejte na omezení hloubky drážek pro vedení kabelů.',
        'Veškeré trasy musí být vedeny pravoúhle (svisle a vodorovně).'
      ],
      zones: 'Obsahuje standardizované vodorovné a svislé instalační zóny.'
    },
    SK: {
      name: () => 'Stena',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Výška steny je daná nastavením projektu (štandardne 260 cm).',
      specialRules: [
        'Pri nosných stenách dbajte na obmedzenie hĺbky drážok pre vedenie káblov.',
        'Všetky trasy musia byť vedené pravouhlo (zvisle a vodorovne).'
      ],
      zones: 'Obsahuje štandardizované vodorovné a zvislé inštalačné zóny.'
    },
    EN: {
      name: () => 'Wall',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Wall height is defined by global project settings (default 260 cm).',
      specialRules: [
        'For load-bearing walls, maintain limits on conduit slot depth.',
        'All cable routing must be orthogonal (strictly vertical and horizontal).'
      ],
      zones: 'Contains standardized horizontal and vertical installation zones.'
    },
    DE: {
      name: () => 'Wand',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'Die Wandhöhe wird durch die globalen Projekteinstellungen definiert (Standard 260 cm).',
      specialRules: [
        'Bei tragenden Wänden ist auf die Begrenzung der Schlitztiefe für Kabelkanäle zu achten.',
        'Alle Kabellaufe müssen rechtwinklig (waagerecht und senkrecht) verlegt werden.'
      ],
      zones: 'Beinhaltet standardisierte waagerechte und senkrechte Installationszonen.'
    },
    FR: {
      name: () => 'Mur',
      norm: 'ČSN / STN / DIN / NF C / BS / NEC / IEC',
      heights: 'La hauteur du mur est définie par les paramètres généraux du projet (260 cm par défaut).',
      specialRules: [
        'Pour les murs porteurs, respectez scrupuleusement la profondeur des saignées.',
        'Tous les cheminements de câbles doivent être orthogonaux (verticaux et horizontaux).'
      ],
      zones: 'Comprend des zones d\'installation horizontales et verticales normalisées.'
    }
  }
};

// Original basic configuration fallback metadata
export const standardThresholds: Record<string, {
  socketCritLow: number;
  socketRecMin: number;
  socketRecMax: number;
  socketKitchenMax: number;
  clearanceMin: number;
  clearanceRec: number;
  clearanceRecString: string;
  switchCritLow: number;
  switchRecMin: number;
  switchRecMax: number;
  switchRecString: string;
}> = {
  CSN: {
    socketCritLow: 15,
    socketRecMin: 20,
    socketRecMax: 30,
    socketKitchenMax: 120,
    clearanceMin: 10,
    clearanceRec: 15,
    clearanceRecString: '15 cm',
    switchCritLow: 90,
    switchRecMin: 100,
    switchRecMax: 105,
    switchRecString: '100–105 cm',
  },
  STN: {
    socketCritLow: 15,
    socketRecMin: 20,
    socketRecMax: 30,
    socketKitchenMax: 120,
    clearanceMin: 10,
    clearanceRec: 15,
    clearanceRecString: '15 cm',
    switchCritLow: 90,
    switchRecMin: 100,
    switchRecMax: 105,
    switchRecString: '100–105 cm',
  },
  DIN: {
    socketCritLow: 25,
    socketRecMin: 30,
    socketRecMax: 30,
    socketKitchenMax: 115,
    clearanceMin: 12,
    clearanceRec: 15,
    clearanceRecString: '15 cm',
    switchCritLow: 95,
    switchRecMin: 105,
    switchRecMax: 105,
    switchRecString: '105 cm',
  },
  OVE: {
    socketCritLow: 25,
    socketRecMin: 30,
    socketRecMax: 30,
    socketKitchenMax: 115,
    clearanceMin: 12,
    clearanceRec: 15,
    clearanceRecString: '15 cm',
    switchCritLow: 95,
    switchRecMin: 105,
    switchRecMax: 105,
    switchRecString: '105 cm',
  },
  NFC: {
    socketCritLow: 5,
    socketRecMin: 12,
    socketRecMax: 30,
    socketKitchenMax: 130,
    clearanceMin: 10,
    clearanceRec: 15,
    clearanceRecString: '15 cm',
    switchCritLow: 90,
    switchRecMin: 90,
    switchRecMax: 130,
    switchRecString: '90–130 cm',
  },
  BS: {
    socketCritLow: 40,
    socketRecMin: 45,
    socketRecMax: 45,
    socketKitchenMax: 120,
    clearanceMin: 15,
    clearanceRec: 20,
    clearanceRecString: '20 cm',
    switchCritLow: 90,
    switchRecMin: 90,
    switchRecMax: 120,
    switchRecString: '90–120 cm (450–1200mm)',
  },
  NEC: {
    socketCritLow: 30,
    socketRecMin: 30,
    socketRecMax: 45,
    socketKitchenMax: 115,
    clearanceMin: 15,
    clearanceRec: 15,
    clearanceRecString: '6 inches',
    switchCritLow: 90,
    switchRecMin: 90,
    switchRecMax: 120,
    switchRecString: '36–48 inches (90–120 cm)',
  },
  UNE: {
    socketCritLow: 15,
    socketRecMin: 20,
    socketRecMax: 30,
    socketKitchenMax: 120,
    clearanceMin: 10,
    clearanceRec: 15,
    clearanceRecString: '15 cm',
    switchCritLow: 90,
    switchRecMin: 100,
    switchRecMax: 105,
    switchRecString: '100–105 cm',
  },
  IEC: {
    socketCritLow: 15,
    socketRecMin: 20,
    socketRecMax: 30,
    socketKitchenMax: 120,
    clearanceMin: 10,
    clearanceRec: 15,
    clearanceRecString: '15 cm',
    switchCritLow: 90,
    switchRecMin: 100,
    switchRecMax: 105,
    switchRecString: '100–105 cm',
  }
};

export const auditTranslations: Record<string, Record<string, any>> = {
  socketLow: {
    CZ: (h: number, min: number) => `Kriticky nízká montáž zásuvky (${h} cm). Minimum dle norem je ${min} cm.`,
    SK: (h: number, min: number) => `Kriticky nízka montáž zásuvky (${h} cm). Minimum podľa noriem je ${min} cm.`,
    EN: (h: number, min: number) => `Critically low socket installation height (${h} cm). The minimum standard requirement is ${min} cm.`,
    DE: (h: number, min: number) => `Kritisch niedrige Steckdosenmontage (${h} cm). Das Norm-Minimum liegt bei ${min} cm.`,
    FR: (h: number, min: number) => `Hauteur d'installation de la prise dangereusement basse (${h} cm). Le minimum requis est de ${min} cm.`,
    ES: (h: number, min: number) => `Altura de toma críticamente baja (${h} cm). El mínimo según la norma es ${min} cm.`,
  },
  socketNonStandard: {
    CZ: (h: number, min: number, max: number) => `Zásuvka je ve výšce ${h} cm. Standardní obytný rozsah je ${min}–${max} cm.`,
    SK: (h: number, min: number, max: number) => `Zásuvka je vo výške ${h} cm. Štandardný obytný rozsah je ${min}–${max} cm.`,
    EN: (h: number, min: number, max: number) => `Socket is at ${h} cm. The standard residential placement range is ${min}–${max} cm.`,
    DE: (h: number, min: number, max: number) => `Steckdose befindet sich auf ${h} cm. Der Standardbereich für Wohnräume liegt bei ${min}–${max} cm.`,
    FR: (h: number, min: number, max: number) => `La prise est à ${h} cm. La plage standard résidentielle est de ${min} à ${max} cm.`,
    ES: (h: number, min: number, max: number) => `La toma está a ${h} cm. El rango residencial estándar es de ${min} a ${max} cm.`,
  },
  socketOutsideLower: {
    CZ: (h: number) => `Zásuvka je ve výšce ${h} cm, což je mimo obvyklé podlahové zóny. Ujistěte se, že jde o záměr.`,
    SK: (h: number) => `Zásuvka je vo výške ${h} cm, čo je mimo obvyklé podlahové zóny. Uistite sa, že ide o zámer.`,
    EN: (h: number) => `Socket is at ${h} cm, which is outside typical floor wiring zones. Confirm this is intentional.`,
    DE: (h: number) => `Steckdose auf ${h} cm liegt außerhalb der typischen Fußbodenzonen. Bitte prüfen Sie, ob dies beabsichtigt ist.`,
    FR: (h: number) => `La prise est à ${h} cm, ce qui est hors des zones de câblage habituelles. Confirmez que c'est intentionnel.`,
    ES: (h: number) => `La toma está a ${h} cm, fuera de las zonas normales de cableado. Confirme si es intencionado.`,
  },
  socketHigh: {
    CZ: (h: number, max: number) => `Zásuvka je příliš vysoko (${h} cm). Maximální povolená výška nad pracovní deskou je ${max} cm.`,
    SK: (h: number, max: number) => `Zásuvka je príliš vysoko (${h} cm). Maximálna povolená výška nad pracovnou doskou je ${max} cm.`,
    EN: (h: number, max: number) => `Socket is too high (${h} cm). The maximum standard height above a countertop is ${max} cm.`,
    DE: (h: number, max: number) => `Steckdose ist zu hoch (${h} cm). Die maximale Höhe über Arbeitsplatten beträgt ${max} cm.`,
    FR: (h: number, max: number) => `La prise est trop haute (${h} cm). La hauteur maximale autorisée sur plan de travail est de ${max} cm.`,
    ES: (h: number, max: number) => `La toma está demasiado alta (${h} cm). La altura máxima sobre la encimera es de ${max} cm.`,
  },
  socketCountertop: {
    CZ: (h: number) => `Výška ${h} cm je ideální pro zásuvky nad kuchyňskou pracovní deskou nebo dílenským stolem.`,
    SK: (h: number) => `Výška ${h} cm je ideálna pre zásuvky nad kuchynskou pracovnou doskou alebo dielenským stolom.`,
    EN: (h: number) => `Height of ${h} cm is ideal for outlets over kitchen countertops or workshop benches.`,
    DE: (h: number) => `Die Höhe von ${h} cm ist ideal für Steckdosen über Küchenarbeitsplatten oder Werkbänken.`,
    FR: (h: number) => `La hauteur de ${h} cm est idéale pour les prises au-dessus d'un plan de travail de cuisine ou d'atelier.`,
    ES: (h: number) => `La altura de ${h} cm es perfecta para tomas sobre encimeras de cocina o bancos de trabajo.`,
  },
  socketEdgeClose: {
    CZ: (d: number, min: number) => `Zásuvka je příliš blízko rohu/okraje stěny (${d} cm). Minimum je ${min} cm.`,
    SK: (d: number, min: number) => `Zásuvka je príliš blízko rohu/okraja steny (${d} cm). Minimum je ${min} cm.`,
    EN: (d: number, min: number) => `Socket is too close to a wall corner/edge (${d} cm). Minimum allowed is ${min} cm.`,
    DE: (d: number, min: number) => `Steckdose ist zu nah am Wandeck/-rand (${d} cm). Mindestrandabstand beträgt ${min} cm.`,
    FR: (d: number, min: number) => `La prise est trop près de l'angle/bord du mur (${d} cm). Le minimum est de ${min} cm.`,
    ES: (d: number, min: number) => `La toma está muy cerca de la esquina/borde de la pared (${d} cm). El mínimo es ${min} cm.`,
  },
  socketEdgeNear: {
    CZ: (d: number, rec: number) => `Zásuvka je ${d} cm od okraje. Doporučený odstup pro svislé instalační zóny je ${rec} cm.`,
    SK: (d: number, rec: number) => `Zásuvka je ${d} cm od okraja. Odporúčaný odstup pre zvislé inštalačné zóny je ${rec} cm.`,
    EN: (d: number, rec: number) => `Socket is ${d} cm from the edge. The recommended vertical wiring zone clearance is ${rec} cm.`,
    DE: (d: number, rec: number) => `Steckdose ist ${d} cm vom Rand entfernt. Der empfohlene vertikale Abstand beträgt ${rec} cm.`,
    FR: (d: number, rec: number) => `La prise est à ${d} cm du bord. L'écart recommandé pour les zones verticales is de ${rec} cm.`,
    ES: (d: number, rec: number) => `La toma está a ${d} cm del borde. El espacio vertical recomendado es de ${rec} cm.`,
  },
  socketRcdTip: {
    CZ: `Zásuvkové obvody musí být vybaveny doplňkovou ochranou proudovým chráničem (RCD ≤ 30 mA).`,
    SK: `Zásuvkové obvody musia byť vybavené doplnkovou ochranou prúdovým chráničom (RCD ≤ 30 mA).`,
    EN: `Socket-outlet circuits must be protected by a residual current device (RCD ≤ 30 mA) for additional shock protection.`,
    DE: `Steckdosenstromkreise müssen über einen zusätzlichen Fehlerstrom-Schutzschalter (FI/RCD ≤ 30 mA) abgesichert werden.`,
    FR: `Les circuits de prise doivent être protégés par un dispositif différentiel à courant résiduel (DDR ≤ 30 mA).`,
    ES: `Los circuitos de tomas deben estar protegidos por un interruptor diferencial (RCD ≤ 30 mA) de alta sensibilidad.`,
  },
  socketDoubleTip: {
    CZ: `Dvojzásuvka se počítá jako jeden vývod z celkových 10 povolených na jeden jištěný obvod.`,
    SK: `Dvojzásuvka sa počíta ako jeden vývod z celkových 10 povolených na jeden istený obvod.`,
    EN: `A double socket outlet counts as a single outlet towards the total of 10 allowed per breaker circuit.`,
    DE: `Eine Doppelsteckdose zählt als ein einziger Anschlusspunkt bei den maximal 10 zulässigen Punkten pro Stromkreis.`,
    FR: `Une prise double compte comme un socle unique vis-à-vis de la limite par disjoncteur divisionnaire.`,
    ES: `Una toma doble cuenta como una sola salida para el total de tomas permitidas por circuito de protección.`,
  },
  switchLow: {
    CZ: (h: number, rec: string) => `Spínač je příliš nízko (${h} cm). Doporučená výška je ${rec}.`,
    SK: (h: number, rec: string) => `Spínač je príliš nízko (${h} cm). Odporúčaná výška je ${rec}.`,
    EN: (h: number, rec: string) => `Light switch is placed too low (${h} cm). The recommended standard height is ${rec}.`,
    DE: (h: number, rec: string) => `Schalter ist zu niedrig (${h} cm). Die empfohlene Höhe beträgt ${rec}.`,
    FR: (h: number, rec: string) => `L'interrupteur est placé trop bas (${h} cm). La hauteur recommandée est de ${rec}.`,
    ES: (h: number, rec: string) => `El interruptor está demasiado bajo (${h} cm). La altura recomendada es ${rec}.`,
  },
  switchAccessibility: {
    CZ: (h: number) => `Výška ${h} cm vyhovuje bezbariérovým požadavkům (snadný přístup ze sedu).`,
    SK: (h: number) => `Výška ${h} cm vyhovuje bezbariérovým požiadavkám (ľahký prístup zo sedu).`,
    EN: (h: number) => `Height of ${h} cm satisfies barrier-free accessibility guidelines (easy wheelchair access).`,
    DE: (h: number) => `Die Höhe von ${h} cm entspricht den Barrierefreiheitsrichtlinien (einfacher Zugang aus dem Sitzen).`,
    FR: (h: number) => `La hauteur de ${h} cm est conforme aux critères d'accessibilité PMR (accès facile en fauteuil).`,
    ES: (h: number) => `La altura de ${h} cm cumple con los requisitos de accesibilidad para personas con movilidad reducida.`,
  },
  switchHigh: {
    CZ: (h: number, max: number) => `Spínač je příliš vysoko (${h} cm). Maximum dle norem je ${max} cm.`,
    SK: (h: number, max: number) => `Spínač je príliš vysoko (${h} cm). Maximum podľa noriem je ${max} cm.`,
    EN: (h: number, max: number) => `Switch is too high (${h} cm). The maximum standard height limit is ${max} cm.`,
    DE: (h: number, max: number) => `Lichtschalter ist zu hoch (${h} cm). Die maximale Standardhöhe liegt bei ${max} cm.`,
    FR: (h: number, max: number) => `L'interrupteur je trop haut (${h} cm). La limite maximale autorisée est de ${max} cm.`,
    ES: (h: number, max: number) => `El interruptor está demasiado alto (${h} cm). El límite de altura es ${max} cm.`,
  },
  switchErgonomic: {
    CZ: (h: number) => `Výška ${h} cm je ergonomicky optimální pro rychlé nahmatání při příchodu do místnosti.`,
    SK: (h: number) => `Výška ${h} cm je ergonomicky optimálna pre rýchle nahmatanie pri príchode do miestnosti.`,
    EN: (h: number) => `Height of ${h} cm is ergonomically optimal for intuitive touch when entering a room.`,
    DE: (h: number) => `Die Höhe von ${h} cm ist ergonomisch optimal, um beim Betreten des Raumes den Schalter sofort zu finden.`,
    FR: (h: number) => `La hauteur de ${h} cm est ergonomiquement idéale pour un accès intuitif en entrant.`,
    ES: (h: number) => `La altura de ${h} cm es ergonómicamente ideal para alcanzarla al entrar a la estancia.`,
  },
  switchEdgeClose: {
    CZ: (d: number, min: number) => `Spínač je příliš blízko zárubně nebo rohu stěny (${d} cm). Minimum je ${min} cm.`,
    SK: (d: number, min: number) => `Spínač je príliš blízko zárubne alebo rohu steny (${d} cm). Minimum je ${min} cm.`,
    EN: (d: number, min: number) => `Switch is too close to a door frame or wall corner (${d} cm). Minimum allowed is ${min} cm.`,
    DE: (d: number, min: number) => `Lichtschalter ist zu nah am Türrahmen oder Wandeck (${d} cm). Mindestrandabstand beträgt ${min} cm.`,
    FR: (d: number, min: number) => `L'interrupteur est trop près de l'encadrement ou du coin (${d} cm). Le minimum est de ${min} cm.`,
    ES: (d: number, min: number) => `El interruptor está demasiado cerca del marco de la puerta o esquina (${d} cm). El mínimo es ${min} cm.`,
  },
  switchEdgeNear: {
    CZ: (d: number, rec: string) => `Spínač je ve svislé instalační zóně (${d} cm od okraje). Doporučená vzdálenost je ${rec}.`,
    SK: (d: number, rec: string) => `Spínač je vo zvislej inštalačnej zóne (${d} cm od okraja). Odporúčaná vzdialenosť je ${rec}.`,
    EN: (d: number, rec: string) => `Switch is located in the vertical zone (${d} cm from edge). Recommended spacing is ${rec}.`,
    DE: (d: number, rec: string) => `Der Lichtschalter liegt in der vertikalen Zone (${d} cm vom Rand). Der empfohlene Abstand ist ${rec}.`,
    FR: (d: number, rec: string) => `L'interrupteur est dans la zone verticale (${d} cm du bord). L'écart recommandé est de ${rec}.`,
    ES: (d: number, rec: string) => `El interruptor está en la zona vertical (${d} cm del borde). La distancia recomendada es ${rec}.`,
  },
  wallLoadBearing: {
    CZ: `Pozor: U nosných stěn je zakázáno provádět vodorovné drážky hlubší než 10–15 mm bez statického posouzení.`,
    SK: `Pozor: Pri nosných stenách je zakázané robiť vodorovné drážky hlbšie ako 10–15 mm bez statického posúdenia.`,
    EN: `Caution: In load-bearing walls, cutting horizontal conduits deeper than 10-15 mm is prohibited without structural assessment.`,
    DE: `Achtung: In tragenden Wänden ist das Fräsen waagerechter Schlitze tiefer als 10–15 mm ohne Statikerprüfung untersagt.`,
    FR: `Attention: Dans les murs porteurs, les saignées horizontales de plus de 10-15 mm sont interdites sans validation technique.`,
    ES: `Atención: En muros de carga, realizar rozas horizontales de más de 10-15 mm está prohibido sin informe técnico.`,
  }
};

// Original basic configuration fallback metadata
export const standardConfigs: Record<string, {
  flag: string;
  name: string;
  code: string;
  norms: Array<{ id: string; code: string; title: string; category: string; summary: string; points: string[] }>;
}> = {
  CSN: { flag: '🇨🇿', name: 'ČSN (Česko)', code: 'ČSN', norms: [] },
  STN: { flag: '🇸🇰', name: 'STN (Slovensko)', code: 'STN', norms: [] },
  DIN: { flag: '🇩🇪', name: 'DIN (Německo)', code: 'DIN VDE', norms: [] },
  OVE: { flag: '🇦🇹', name: 'ÖVE (Rakousko)', code: 'ÖVE/ÖNORM', norms: [] },
  NFC: { flag: '🇫🇷', name: 'NF C (Francie)', code: 'NF C 15-100', norms: [] },
  BS: { flag: '🇬🇧', name: 'BS (Velká Británie)', code: 'BS 7671', norms: [] },
  NEC: { flag: '🇺🇸', name: 'NEC (USA)', code: 'NEC NFPA 70', norms: [] },
  IEC: { flag: '🌐', name: 'IEC (Mezinárodní)', code: 'IEC 60364', norms: [] },
  UNE: { flag: '🇪🇸', name: 'UNE (España)', code: 'UNE-HD 60364', norms: [] }
};

// Add raw norm mappings for matching IDs
export const rawNormsList = [
  { id: 'csn-33-2130', code: 'ČSN 33 2130 ed. 3' },
  { id: 'csn-33-2000-7-701', code: 'ČSN 33 2000-7-701 ed. 2' },
  { id: 'csn-33-2000-4-41', code: 'ČSN 33 2000-4-41 ed. 3' },
  { id: 'csn-33-2130-zones', code: 'Instalační zóny ČSN' },
  { id: 'stn-33-2130', code: 'STN 33 2130' },
  { id: 'stn-33-2000-7-701', code: 'STN 33 2000-7-701' },
  { id: 'din-18015', code: 'DIN 18015-3' },
  { id: 'vde-0100-701', code: 'DIN VDE 0100-701' },
  { id: 'vde-0100-410', code: 'DIN VDE 0100-410' },
  { id: 'ove-e8101', code: 'ÖVE/ÖNORM E 8101' },
  { id: 'ove-bath', code: 'E 8101 Teil 7-701' },
  { id: 'nfc-15-100', code: 'NF C 15-100' },
  { id: 'nfc-salle-de-bain', code: 'NF C 15-100 Vol.' },
  { id: 'bs-7671-ring', code: 'BS 7671 (Ring Main)' },
  { id: 'bs-7671-bathroom', code: 'BS 7671 Sec 701' },
  { id: 'nec-receptacles', code: 'NEC Article 210' },
  { id: 'nec-kitchen', code: 'NEC Art. 210.52(C)' },
  { id: 'iec-general', code: 'IEC 60364-1' },
  { id: 'iec-wet', code: 'IEC 60364-7-701' }
];
// ── Determine which room a wall-mounted device belongs to by offsetting
// its position in the direction of the "inside" arrow ──
function getDeviceFacingPosition(device: { position: { x: number; y: number }; wallId: string; side: 'inside' | 'outside' }, walls: any[]): { x: number; y: number } {
  const wall = walls.find((w) => w.id === device.wallId);
  if (!wall) return device.position;
  const wallAng = Math.atan2(wall.end.y - wall.start.y, wall.end.x - wall.start.x);
  const arrowAng = device.side === 'inside' ? wallAng + Math.PI / 2 : wallAng - Math.PI / 2;
  const offset = 0.15; // 15 cm offset in arrow direction
  return {
    x: device.position.x + Math.cos(arrowAng) * offset,
    y: device.position.y + Math.sin(arrowAng) * offset,
  };
}

// Helper to determine the room of an element
function getElementRoom(element: any, elementType: 'socket' | 'switch' | 'light', project: any) {
  if (!project || !project.rooms) return null;
  if (elementType === 'socket' || elementType === 'switch') {
    const testPos = getDeviceFacingPosition(element, project.walls || []);
    return project.rooms.find((room: any) => pointInPolygon(testPos, room.polygon)) || null;
  } else if (elementType === 'light') {
    return project.rooms.find((room: any) => pointInPolygon(element.position, room.polygon)) || null;
  }
  return null;
}

export default function NormsPanel({ open, onClose }: Props) {
  const { project, selectedIds, updateProjectSettings } = useStore();
  const [shouldRender, setShouldRender] = useState(open);
  const [animClass, setAnimClass] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Keep track of panel slide-in/out transition classes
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

  // Resolve dynamic mix-and-match settings
  const activeStandard: string = project?.settings?.standard || 'CSN';
  const currentConfig = standardConfigs[activeStandard] || standardConfigs.CSN;

  // Resolve language mapping
  const resolveLanguage = (lang?: string): string => {
    if (!lang) return 'CZ';
    const upper = lang.toUpperCase();
    if (upper === 'CZ') return 'CZ';
    if (upper === 'SK') return 'SK';
    if (upper === 'DE' || upper === 'AT') return 'DE';
    if (upper === 'FR') return 'FR';
    if (upper === 'ES') return 'ES';
    if (upper === 'EN' || upper === 'GB' || upper === 'US') return 'EN';
    return 'CZ';
  };
  const activeLanguage = resolveLanguage(project?.settings?.language);
  const ui = uiTranslations[activeLanguage] || uiTranslations.CZ;

  // 1. Resolve localized list of norms for the selected standard index
  const resolvedNormIds = (() => {
    switch (activeStandard) {
      case 'CSN': return ['csn-33-2130', 'csn-33-2000-7-701', 'csn-33-2000-4-41', 'csn-33-2130-zones'];
      case 'STN': return ['stn-33-2130', 'stn-33-2000-7-701', 'csn-33-2000-4-41', 'csn-33-2130-zones'];
      case 'DIN': return ['din-18015', 'vde-0100-701', 'vde-0100-410'];
      case 'OVE': return ['ove-e8101', 'ove-bath'];
      case 'NFC': return ['nfc-15-100', 'nfc-salle-de-bain'];
      case 'BS': return ['bs-7671-ring', 'bs-7671-bathroom'];
      case 'NEC': return ['nec-receptacles', 'nec-kitchen'];
      case 'IEC': return ['iec-general', 'iec-wet'];
      case 'UNE': return ['une-rebt-general', 'une-rebt-wet'];
      default: return ['csn-33-2130', 'csn-33-2000-7-701'];
    }
  })();

  const localizedNormsList = resolvedNormIds.map(id => {
    const rawMatch = rawNormsList.find(n => n.id === id) || { id, code: id.toUpperCase() };
    const trans = contentTranslations[id]?.[activeLanguage] || contentTranslations[id]?.EN || contentTranslations[id]?.CZ;
    if (trans) {
      return {
        id,
        code: rawMatch.code,
        title: trans.title,
        category: trans.category,
        summary: trans.summary,
        points: trans.points
      };
    }
    return {
      id,
      code: rawMatch.code,
      title: id.toUpperCase(),
      category: "Standard",
      summary: "Regulation detail is being localized.",
      points: []
    };
  });

  const filteredNorms = localizedNormsList.filter(norm => {
    const query = searchQuery.toLowerCase();
    return (
      norm.code.toLowerCase().includes(query) ||
      norm.title.toLowerCase().includes(query) ||
      norm.category.toLowerCase().includes(query) ||
      norm.summary.toLowerCase().includes(query) ||
      norm.points.some(p => p.toLowerCase().includes(query))
    );
  });

  // 2. Resolve localized selected element information
  const selectedId = selectedIds[0];
  let selectedElementInfo = null;
  let selectedElementInfoKey: 'socket' | 'switch' | 'light' | 'distributor' | 'wall' | null = null;
  let dynamicWarnings: string[] = [];
  let dynamicTips: string[] = [];
  let activeRoom: any = null;
  let roomNorms: any = null;

  if (selectedId && project) {
    const thresholds = standardThresholds[activeStandard] || standardThresholds.CSN;
    const transAudit = auditTranslations;

    const socket = (project.sockets || []).find(s => s.id === selectedId);
    if (socket) {
      selectedElementInfoKey = 'socket';

      // Dynamic Height Check
      if (socket.height < thresholds.socketCritLow) {
        dynamicWarnings.push(transAudit.socketLow[activeLanguage](socket.height, thresholds.socketRecMin));
      } else if (socket.height >= thresholds.socketCritLow && socket.height < thresholds.socketRecMin) {
        dynamicTips.push(transAudit.socketNonStandard[activeLanguage](socket.height, thresholds.socketRecMin, thresholds.socketRecMax));
      } else if (socket.height > thresholds.socketRecMax && socket.height < 100) {
        dynamicTips.push(transAudit.socketOutsideLower[activeLanguage](socket.height));
      } else if (socket.height > thresholds.socketKitchenMax) {
        dynamicWarnings.push(transAudit.socketHigh[activeLanguage](socket.height, thresholds.socketKitchenMax));
      } else if (socket.height >= 110 && socket.height <= 120) {
        dynamicTips.push(transAudit.socketCountertop[activeLanguage](socket.height));
      }

      // Wall boundary check
      const parentWall = (project.walls || []).find(w => w.id === socket.wallId);
      if (parentWall) {
        const distStart = Math.hypot(socket.position.x - parentWall.start.x, socket.position.y - parentWall.start.y) * 100;
        const distEnd = Math.hypot(socket.position.x - parentWall.end.x, socket.position.y - parentWall.end.y) * 100;
        const minDist = Math.min(distStart, distEnd);
        if (minDist < thresholds.clearanceMin) {
          dynamicWarnings.push(transAudit.socketEdgeClose[activeLanguage](Math.round(minDist), thresholds.clearanceMin));
        } else if (minDist < thresholds.clearanceRec) {
          dynamicTips.push(transAudit.socketEdgeNear[activeLanguage](Math.round(minDist), thresholds.clearanceRec));
        }
      }

      dynamicTips.push(transAudit.socketRcdTip[activeLanguage]);
      if (socket.socketType === 'double') {
        dynamicTips.push(transAudit.socketDoubleTip[activeLanguage]);
      }
    }

    if (!selectedElementInfoKey) {
      const sw = (project.switches || []).find(s => s.id === selectedId);
      if (sw) {
        selectedElementInfoKey = 'switch';

        if (sw.height < thresholds.switchCritLow) {
          dynamicWarnings.push(transAudit.switchLow[activeLanguage](sw.height, thresholds.switchRecString));
        } else if (sw.height >= thresholds.switchCritLow && sw.height < thresholds.switchRecMin) {
          dynamicTips.push(transAudit.switchAccessibility[activeLanguage](sw.height));
        } else if (sw.height > thresholds.switchRecMax) {
          dynamicWarnings.push(transAudit.switchHigh[activeLanguage](sw.height, thresholds.switchRecMax));
        } else if (sw.height >= thresholds.switchRecMin && sw.height <= thresholds.switchRecMax) {
          dynamicTips.push(transAudit.switchErgonomic[activeLanguage](sw.height));
        }

        // Boundary check
        const parentWall = (project.walls || []).find(w => w.id === sw.wallId);
        if (parentWall) {
          const distStart = Math.hypot(sw.position.x - parentWall.start.x, sw.position.y - parentWall.start.y) * 100;
          const distEnd = Math.hypot(sw.position.x - parentWall.end.x, sw.position.y - parentWall.end.y) * 100;
          const minDist = Math.min(distStart, distEnd);
          if (minDist < thresholds.clearanceMin) {
            dynamicWarnings.push(transAudit.switchEdgeClose[activeLanguage](Math.round(minDist), thresholds.clearanceMin));
          } else if (minDist < thresholds.clearanceRec) {
            dynamicTips.push(transAudit.switchEdgeNear[activeLanguage](Math.round(minDist), thresholds.clearanceRecString));
          }
        }
      }
    }

    if (!selectedElementInfoKey) {
      const light = (project.lights || []).find(l => l.id === selectedId);
      if (light) {
        selectedElementInfoKey = 'light';
      }
    }

    if (!selectedElementInfoKey) {
      const dist = (project.distributors || []).find(d => d.id === selectedId);
      if (dist) {
        selectedElementInfoKey = 'distributor';
      }
    }

    if (!selectedElementInfoKey) {
      const wall = (project.walls || []).find(w => w.id === selectedId);
      if (wall) {
        selectedElementInfoKey = 'wall';
        if (wall.type === 'load-bearing') {
          dynamicWarnings.push(transAudit.wallLoadBearing[activeLanguage]);
        }
      }
    }

    // Resolve localized selected item info card details
    if (selectedElementInfoKey) {
      const trans = selectedInfoTranslations[selectedElementInfoKey]?.[activeLanguage] || selectedInfoTranslations[selectedElementInfoKey]?.EN || selectedInfoTranslations[selectedElementInfoKey]?.CZ;
      if (trans) {
        let elDetails: any = null;
        if (selectedElementInfoKey === 'socket') elDetails = socket;
        else if (selectedElementInfoKey === 'switch') elDetails = (project.switches || []).find(s => s.id === selectedId);
        else if (selectedElementInfoKey === 'light') elDetails = (project.lights || []).find(l => l.id === selectedId);
        else if (selectedElementInfoKey === 'distributor') elDetails = (project.distributors || []).find(d => d.id === selectedId);
        else if (selectedElementInfoKey === 'wall') elDetails = (project.walls || []).find(w => w.id === selectedId);

        selectedElementInfo = {
          name: trans.name(elDetails),
          norm: currentConfig.code,
          heights: trans.heights,
          specialRules: trans.specialRules,
          zones: trans.zones
        };
      }
    }

    // Resolve room norms for selected element
    const rSocket = (project.sockets || []).find(s => s.id === selectedId);
    const rSw = (project.switches || []).find(s => s.id === selectedId);
    const rLight = (project.lights || []).find(l => l.id === selectedId);
    
    if (rSocket) {
      activeRoom = getElementRoom(rSocket, 'socket', project);
    } else if (rSw) {
      activeRoom = getElementRoom(rSw, 'switch', project);
    } else if (rLight) {
      activeRoom = getElementRoom(rLight, 'light', project);
    }

    if (activeRoom) {
      let profile: 'living' | 'bathroom' | 'kitchen' | 'utility' | 'corridor' | 'outdoor' = 'living';
      const roomType = activeRoom.type || getRoomTypeFromName(activeRoom.name);
      if (roomType) {
        const matched = ALL_ROOM_TYPES.find(rt => rt.id === roomType);
        if (matched) {
          profile = matched.profile;
        }
      }
      roomNorms = ROOM_NORMS[profile]?.[activeLanguage as any] || ROOM_NORMS[profile]?.EN;
    }
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-start justify-start p-0 overflow-hidden pointer-events-none">
      {/* Floating Apple-styled Sheet Overlay */}
      <div
        className={cn(
          "relative left-[68px] top-[20px] w-[540px] max-w-[calc(100vw-80px)] h-[calc(100vh-40px)] max-h-[calc(100vh-40px)]",
          "bg-[#1E1E1C]/95 backdrop-blur-md border border-[#3D3D3B] rounded-3xl shadow-2xl",
          "flex flex-col pointer-events-auto",
          animClass
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#3D3D3B] bg-[#252522] rounded-t-3xl shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xl leading-none">{currentConfig.flag}</span>
            <div className="flex flex-col">
              <h2 className="text-sm font-bold text-[#E8E8E0]">{ui.title} {currentConfig.code}</h2>
              <span className="text-[10px] text-slate-400 font-medium">{currentConfig.name}</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-full transition-colors shrink-0 text-slate-400 hover:bg-[#3D3D3B] hover:text-white">
            <X size={18} />
          </button>
        </div>

        {/* Real-time Custom Selector for Standard */}
        <div className="px-6 py-3 bg-[#1E1E1C] border-b border-[#3D3D3B] flex flex-wrap gap-4 items-center justify-between shrink-0">
          {/* Standard Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-slate-400">{ui.changeStandard}</span>
            <select
              value={activeStandard}
              onChange={(e) => updateProjectSettings({ standard: e.target.value as any })}
              className="bg-[#252522] border border-[#3D3D3B] text-[#E8E8E0] text-xs rounded-lg px-2.5 py-1.5 focus:border-[#E8923C] outline-none cursor-pointer transition-colors"
            >
              <option value="CSN">🇨🇿 ČSN (Česko)</option>
              <option value="STN">🇸🇰 STN (Slovensko)</option>
              <option value="DIN">🇩🇪 DIN (Německo)</option>
              <option value="OVE">🇦🇹 ÖVE (Rakousko)</option>
              <option value="NFC">🇫🇷 NF C (Francie)</option>
              <option value="BS">🇬🇧 BS (Velká Británie)</option>
              <option value="NEC">🇺🇸 NEC (USA)</option>
              <option value="IEC">🌐 IEC (Mezinárodní)</option>
              <option value="UNE">🇪🇸 UNE (España)</option>
            </select>
          </div>
        </div>

        {/* Dynamic Search Box */}
        <div className="px-4 py-3 bg-[#252522]/40 border-b border-[#3D3D3B] shrink-0">
          <div className="relative flex items-center">
            <Search size={14} className="absolute left-3 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[#3D3D3B] bg-[#1E1E1C] text-[#E8E8E0] placeholder-slate-500 outline-none focus:border-[#E8923C] transition-all duration-300"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 text-xs text-slate-400 hover:text-white"
              >
                {ui.clear}
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Panel Area */}
        <div className="overflow-y-auto flex-1 p-4 space-y-4 text-[#B0ACA5] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-[#4D4D4D] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent rounded-b-3xl">

          {/* ──────────────── DYNAMIC RECOMMENDATION SECTION FOR SELECTED ELEMENT ──────────────── */}
          {selectedElementInfo ? (
            <div className="bg-[#E8923C]/10 border border-[#E8923C] rounded-2xl p-4 shadow-lg shadow-[#E8923C]/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-[#E8923C] text-black font-extrabold text-[9px] px-3 py-1 rounded-bl-xl tracking-wider uppercase flex items-center gap-1 shadow-sm">
                <Sparkles size={10} className="fill-current animate-pulse" />
                {ui.selectedElement} ({currentConfig.flag})
              </div>

              <div className="flex items-center gap-2 mb-2.5">
                <CheckCircle2 size={16} className="text-[#E8923C]" />
                <h3 className="text-sm font-extrabold text-white">{selectedElementInfo.name}</h3>
              </div>

              <div className="space-y-3.5 text-xs text-[#E8E8E0]">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#E8923C]/80 block tracking-wider">{ui.applicableStandard}</span>
                  <span className="font-semibold text-white">{selectedElementInfo.norm}</span>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-[#E8923C]/80 block tracking-wider">{ui.installationHeight}</span>
                  <p className="leading-relaxed">{selectedElementInfo.heights}</p>
                </div>

                {selectedElementInfo.specialRules && selectedElementInfo.specialRules.length > 0 && (
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#E8923C]/80 block tracking-wider">{ui.rulesSafety}</span>
                    <ul className="list-disc pl-4 space-y-1.5 mt-1.5 text-slate-300">
                      {selectedElementInfo.specialRules.map((rule, idx) => (
                        <li key={idx} className="leading-relaxed">{rule}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <span className="text-[10px] uppercase font-bold text-[#E8923C]/80 block tracking-wider">{ui.wallZone}</span>
                  <p className="leading-relaxed italic text-[#E8923C]/90">{selectedElementInfo.zones}</p>
                </div>

                {/* Dynamic Warnings and Audits */}
                {dynamicWarnings.length > 0 && (
                  <div className="mt-3.5 p-3.5 rounded-xl border border-red-500/35 bg-red-950/20 text-red-200 shadow-inner">
                    <span className="text-[10px] uppercase font-extrabold text-red-400 block tracking-wider mb-1.5 flex items-center gap-1.5">
                      <AlertCircle size={14} className="text-red-400 shrink-0" />
                      {ui.warningsTitle}
                    </span>
                    <ul className="list-disc pl-4 space-y-1.5 text-[11px] leading-relaxed">
                      {dynamicWarnings.map((warn, i) => (
                        <li key={i} className="text-red-300/90">{warn}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Dynamic Tips */}
                {dynamicTips.length > 0 && (
                  <div className="mt-3.5 p-3.5 rounded-xl border border-[#E8923C]/35 bg-amber-950/10 text-amber-100 shadow-inner">
                    <span className="text-[10px] uppercase font-extrabold text-[#E8923C] block tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-[#E8923C] shrink-0" />
                      {ui.tipsTitle}
                    </span>
                    <ul className="list-disc pl-4 space-y-1.5 text-[11px] leading-relaxed text-slate-300">
                      {dynamicTips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Room-specific Norms Card */}
                {roomNorms && activeRoom && (
                  <div className="mt-3.5 p-3.5 rounded-xl border border-[#E8923C]/30 bg-[#2A2A28]/80 text-[#E8E8E0] shadow-inner">
                    <span className="text-[10px] uppercase font-extrabold text-[#E8923C] block tracking-wider mb-1 flex items-center gap-1.5">
                      <BookOpen size={13} className="text-[#E8923C] shrink-0" />
                      {activeLanguage === 'CZ'
                        ? 'Specifické normy v místnosti:'
                        : activeLanguage === 'SK'
                        ? 'Špecifické normy v miestnosti:'
                        : activeLanguage === 'ES'
                        ? 'Normas específicas en la habitación:'
                        : activeLanguage === 'FR'
                        ? 'Normes spécifiques dans la pièce:'
                        : activeLanguage === 'DE'
                        ? 'Raumspezifische Normen:'
                        : 'Room-specific Standards:'}{' '}
                      {activeRoom.name}
                    </span>
                    <span className="text-[8px] text-[#E8923C] font-mono leading-none block mb-2">
                      {roomNorms.standard}
                    </span>
                    <ul className="list-disc pl-4 space-y-1 text-[11px] leading-relaxed text-slate-300">
                      {roomNorms.points.map((pt: string, i: number) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[#252522]/60 border border-[#3D3D3B] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#B0ACA5]">
              <AlertCircle size={16} className="text-[#E8923C] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#E8E8E0] block mb-0.5">{ui.tipFasterDesign}</strong>
                {ui.clickTip} <strong>{currentConfig.name}</strong> {currentConfig.flag}!
              </div>
            </div>
          )}

          {/* ──────────────── DETAILED STANDARDS INDEX ──────────────── */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-[#8A8580] uppercase tracking-wider pl-1">
              {searchQuery ? `${ui.foundNorms} (${filteredNorms.length})` : `${ui.normsIndex} ${currentConfig.code} (${currentConfig.flag})`}
            </h3>

            {filteredNorms.length > 0 ? (
              filteredNorms.map((norm, index) => (
                <details
                  key={norm.id}
                  className="bg-[#252522] border border-[#3D3D3B] rounded-xl group overflow-hidden open:bg-[#1E1E1C] transition-all duration-300"
                  open={index === 0 && searchQuery !== ''} // Auto-open first match if searching
                >
                  <summary className="flex items-center px-4 py-3 font-bold text-[#E8E8E0] cursor-pointer hover:text-[#E8923C] transition-colors list-none">
                    <span className="text-xs font-mono text-[#E8923C] bg-[#E8923C]/10 border border-[#E8923C]/20 px-2 py-0.5 rounded mr-3">
                      {norm.code}
                    </span>
                    <span className="text-xs flex-1 truncate">{norm.title}</span>
                    <span className="ml-auto text-[#8A8580] group-open:rotate-180 transition-transform text-xs">▼</span>
                  </summary>

                  <div className="px-4 pb-4 space-y-3 text-xs border-t border-[#3D3D3B] pt-3 mt-1 text-slate-300">
                    <p className="font-semibold text-white bg-[#3D3D3B]/40 p-2.5 rounded-lg border border-[#3D3D3B]/20">
                      {norm.summary}
                    </p>
                    <ul className="space-y-2 list-disc pl-4 text-slate-400">
                      {norm.points.map((pt, i) => (
                        <li key={i} className="leading-relaxed">
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-slate-500">
                {ui.noNormsFound}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
