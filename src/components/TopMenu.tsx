import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { generateId, determineSide } from '@/lib/utils';
import {
  FileText, FolderOpen, Save, Download, HelpCircle, Zap, Box, Trash2, ImageIcon, Receipt, Layers, Home, BookOpen, Key, Eye, EyeOff, Bot, Check,
} from 'lucide-react';
import PricelistPanel from './PricelistPanel';
import HelpPanel from './HelpPanel';
import NormsPanel from './NormsPanel';
import AiPanel from './AiPanel';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { PRICELIST_DATA, ITEM_PRICES, getCableLength } from './PricelistPanel';
import { getTranslation, resolveLanguage } from '@/utils/translations';

// Dynamic category translator for Excel export
const getCategoryName = (cat: string, lang: string) => {
  const trans: Record<string, Record<string, string>> = {
    CZ: {
      'Sekání šliců (drážek) a kapes': 'Sekání šliců (drážek) a kapes',
      'Krabice': 'Krabice',
      'Tahání kabelů': 'Tahání kabelů',
      'Rozvaděče': 'Rozvaděče',
      'Zapojení zásuvek, vypínačů': 'Zapojení zásuvek, vypínačů',
      'Ostatní': 'Ostatní',
      'Kompletace': 'Kompletace',
      'Materiál z projektu': 'Materiál z projektu'
    },
    SK: {
      'Sekání šliců (drážek) a kapes': 'Sekanie drážok a vreciek',
      'Krabice': 'Krabice',
      'Tahání kabelů': 'Ťahanie káblov',
      'Rozvaděče': 'Rozvodnice',
      'Zapojení zásuvek, vypínačů': 'Zapojenie zásuviek, vypínačov',
      'Ostatní': 'Ostatné',
      'Kompletace': 'Kompletizácia',
      'Materiál z projektu': 'Materiál z projektu'
    },
    EN: {
      'Sekání šliců (drážek) a kapes': 'Chasing grooves & pockets',
      'Krabice': 'Boxes & enclosures',
      'Tahání kabelů': 'Cable pulling',
      'Rozvaděče': 'Switchboards',
      'Zapojení zásuvek, vypínačů': 'Wiring sockets & switches',
      'Ostatní': 'Others',
      'Kompletace': 'Assembly & fitting',
      'Materiál z projektu': 'Project Material'
    },
    DE: {
      'Sekání šliců (drážek) a kapes': 'Schlitze- & Taschenfräsen',
      'Krabice': 'Dosen installation',
      'Tahání kabelů': 'Kabelverlegung',
      'Rozvaděče': 'Verteiler',
      'Zapojení zásuvek, vypínačů': 'Anschluss Steckdosen & Schalter',
      'Ostatní': 'Sonstiges',
      'Kompletace': 'Endmontage',
      'Materiál z projektu': 'Projektmaterial'
    },
    FR: {
      'Sekání šliců (drážek) a kapes': 'Saignées et encastrements',
      'Krabice': 'Boîtes d\'encastrement',
      'Tahání kabelů': 'Tirage de câbles',
      'Rozvaděče': 'Tableaux électriques',
      'Zapojení zásuvek, vypínačů': 'Câblage prises & interrupteurs',
      'Ostatní': 'Autres',
      'Kompletace': 'Pose & appareillage',
      'Materiál z projektu': 'Matériel du projet'
    },
    ES: {
      'Sekání šliců (drážek) a kapes': 'Ranurado y cajetines',
      'Krabice': 'Cajas de empotrar',
      'Tahání kabelů': 'Tendido de cables',
      'Rozvaděče': 'Cuadros de distribución',
      'Zapojení zásuvek, vypínačů': 'Conexión de enchufes e interruptores',
      'Ostatní': 'Otros',
      'Kompletace': 'Montaje final',
      'Materiál z projektu': 'Material del proyecto'
    }
  };
  return trans[lang]?.[cat] || cat;
};

// Dynamic task translator for Excel export
const getTaskName = (taskName: string, lang: string) => {
  if (lang === 'CZ') return taskName;

  const terms: Record<string, Record<string, string>> = {
    SK: {
      'Sekání': 'Sekanie',
      'drážky': 'drážky',
      'v ytongu': 'v pórobetóne',
      'v cihlové stěně': 'v tehlovej stene',
      'v cihle': 'v tehle',
      'v betonu': 'v betóne',
      'v železobetonu': 'v železobetóne',
      'v sádrokartonu': 'v sadrokartóne',
      'Rozměření a vykroužení kapsy pro krabici': 'Rozmeranie a vykruženie vreciek pre krabicu',
      'Rozvaděče': 'Rozvádzače',
      'Osazení krabice do zděné konstrukce vč.sádrování': 'Osadenie krabice do murovanej konštrukcie vrátane sadrovania',
      'Osazení krabice do sádrokartonu': 'Osadenie krabice do sadrokartónu',
      'Zapojení vodičů v propojovací krabici': 'Zapojenie vodičov v prepojovacej krabici',
      'Zavíčkování krabice': 'Zaviečkovanie krabice',
      'Tahání kabelu': 'Ťahanie kábla',
      've zdech vč.sádrování': 'v stenách vrátane sadrovania',
      'volně': 'voľne',
      'v ohebných trubkách': 'v ohybných trubkách',
      'Osazení rozvaděče': 'Osadenie rozvádzača',
      'do zdi vč.sádrování': 'do steny vrátane sadrovania',
      'na zeď': 'na stenu',
      'Zapojení': 'Zapojenie',
      'jističe': 'ističa',
      'proudového chrániče': 'prúdového chrániča',
      'hlavního vypínače': 'hlavného vypínača',
      'zvonku': 'zvončeka',
      'Osazení a zapojení zásuvky': 'Osadenie a zapojenie zásuvky',
      'spínače': 'spínača',
      'přepínače': 'prepínača',
      'jednopól': 'jednopól',
      'sériový': 'sériový',
      'střídavý': 'striedavý',
      'křížový': 'krížový',
      'Montáž': 'Montáž',
      'Uložení': 'Uloženie',
      'Přikotvení': 'Prikotvenie',
      'sestavení': 'zostavenie',
      'svítidla': 'svietidla',
      'leddiodového': 'leddiodového',
      'pásku': 'pásika',
      'trafa': 'trafa',
      'objímky': 'objímky',
      'digestoře': 'digestora',
      'ventilátoru': 'ventilátora',
      'varné desky': 'varnej dosky'
    },
    EN: {
      'Sekání drážky': 'Cutting grooves',
      'v ytongu': 'in aerated concrete (Ytong)',
      'v cihlové stěně': 'in brick wall',
      'v cihle': 'in brick',
      'v betonu': 'in concrete',
      'v železobetonu': 'in reinforced concrete',
      'v sádrokartonu': 'in plasterboard',
      'Výřez drážek': 'Cutting slots',
      'sekání šlicu': 'chasing channels',
      'Rozměření a vykroužení kapsy pro krabici': 'Measuring and drilling box pocket',
      'Sekání kapsy pro rozvaděč': 'Chasing switchboard wall pocket',
      'Výřez otvoru pro rozvaděč': 'Cutting distributor opening',
      'Osazení krabice do zděné konstrukce vč.sádrování': 'Fitting box in masonry incl. plastering',
      'Osazení krabice do sádrokartonu': 'Fitting box in plasterboard',
      'Osazení dvojité krabice': 'Fitting double box',
      'Osazení trojité krabice': 'Fitting triple box',
      'Osazení čtyřnásobné krabice': 'Fitting quadruple box',
      'Osazení pětinásobné krabice': 'Fitting quintuple box',
      'Zapojení vodičů v propojovací krabici': 'Wiring conductors in junction box',
      'Zavíčkování krabice': 'Fitting box cover lid',
      'Tahání kabelu': 'Pulling cable',
      've zdech vč.sádrování': 'in walls incl. plastering',
      'volně': 'loose (with plastic zip ties)',
      'v ocelových žlabech': 'in steel trays',
      'v lištách': 'in trunkings',
      'v ohebných trubkách': 'in conduits / corrug. pipes',
      'Tahání zemnícího drátu': 'Pulling earthing wire',
      'Tahání kabelu koax': 'Pulling coaxial cable',
      'Tahání kabelu UTP': 'Pulling UTP network cable',
      'Osazení rozvaděče': 'Installing switchboard',
      'do zdi vč.sádrování': 'into wall incl. plastering',
      'na zeď': 'on-wall mounted',
      'Zapojení jednofázového jističe v rozvaděči vč.okolních propojů': 'Wiring single-phase MCB breaker incl. wiring links',
      'Zapojení třífázového jističe v rozvaděči vč.okolních propojů': 'Wiring three-phase MCB breaker incl. wiring links',
      'Zapojení jednofázového proudového chrániče': 'Wiring single-phase RCD protection switch',
      'Zapojení třífázového proudového chrániče': 'Wiring three-phase RCD protection switch',
      'Zapojení hlavního vypínače v rozvaděči': 'Wiring main switch disconnector',
      'Zapojení zvonku v rozvaděči': 'Wiring bell transformer in distributor',
      'Osazení a zapojení zásuvky': 'Installing & wiring socket outlet',
      'dvojzásuvky': 'double socket',
      'Osazení a zapojení spínače': 'Installing & wiring switch',
      'přepínače': 'toggle switch',
      '1pól': '1-pole',
      'sériový': 'series / double',
      'střídavý': 'two-way / staircase',
      'křížový': 'intermediate',
      'dvojitý sériový': 'double series',
      'zásuvky TV+R+SAT': 'TV+R+SAT antenna socket',
      'Zapojení stavebního rozvaděče': 'Wiring site temporary distributor',
      'Uložení ohebné trubky': 'Installing flexible conduit',
      'Montáž ochranné trubky nástěnné': 'Fitting wall protective conduit',
      'Montáž plastové lišty': 'Fitting plastic trunking',
      'Montáž plastového žlabu': 'Fitting plastic tray',
      'Montáž ocelového žlabu': 'Fitting steel tray on threaded rods',
      'Přesun materiálu': 'Moving material between floors',
      'Přikotvení, sestavení a zapojení': 'Anchoring, assembling & wiring',
      'žárovkového svítidla': 'classic bulb luminaire',
      'zářivkového svítidla': 'fluorescent fitting',
      'leddiodového pásku': 'LED strip including profile & diffuser',
      'Zapojení trafa': 'Wiring transformer',
      'Montáž objímky se žárovkou': 'Fitting bulb holder with bulb',
      'bodového svítidla': 'spotlight fitting',
      'Zapojení digestoře': 'Wiring cooker hood / extractor',
      'Zapojení ventilátoru': 'Wiring ceiling fan',
      'Zapojení elektrické varné desky': 'Wiring electric induction hob'
    },
    DE: {
      'Sekání drážky': 'Schlitzfräsen',
      'v ytongu': 'in Porenbeton (Ytong)',
      'v cihlové stěně': 'in Ziegelwand',
      'v cihle': 'in Ziegel',
      'v betonu': 'in Beton',
      'v železobetonu': 'in Stahlbeton',
      'v sádrokartonu': 'in Gipskarton (Rigips)',
      'Výřez drážek': 'Nuten fräsen',
      'sekání šlicu': 'Kabelkanal ausmeißeln',
      'Rozměření a vykroužení kapsy pro krabici': 'Ausmessen und Dosenloch bohren',
      'Sekání kapsy pro rozvaděč': 'Verteilernische ausmeißeln',
      'Výřez otvoru pro rozvaděč': 'Verteilerausschnitt in Gipskarton sägen',
      'Osazení krabice do zděné konstrukce vč.sádrování': 'Dose einsetzen in Mauerwerk inkl. eingipsen',
      'Osazení krabice do sádrokartonu': 'Hohlwanddose einsetzen in Gipskarton',
      'Osazení dvojité krabice': 'Doppel-Hohlwanddose einsetzen',
      'Osazení trojité krabice': 'Dreifach-Hohlwanddose einsetzen',
      'Osazení čtyřnásobné krabice': 'Vierfach-Hohlwanddose einsetzen',
      'Osazení pětinásobné krabice': 'Fünffach-Hohlwanddose einsetzen',
      'Zapojení vodičů v propojovací krabici': 'Leiter in Abzweigdose verdrahten',
      'Zavíčkování krabice': 'Dose mit Deckel verschließen',
      'Tahání kabelu': 'Kabel einziehen',
      've zdech vč.sádrování': 'unter Putz inkl. eingipsen',
      'volně': 'auf Putz (mit Kabelbindern)',
      'v ocelových žlabech': 'in Kabelrinnen',
      'v lištách': 'in Kabelkanälen',
      'v ohebných trubkách': 'in Leerrohr / Wellrohr',
      'Tahání zemnícího drátu': 'Erdungsleitung verlegen',
      'Tahání kabelu koax': 'Koaxialkabel verlegen',
      'Tahání kabelu UTP': 'Netzwerkkabel UTP verlegen',
      'Osazení rozvaděče': 'Verteilerkasten setzen',
      'do zdi vč.sádrování': 'unter Putz inkl. eingipsen',
      'na zeď': 'auf Putz montiert',
      'Zapojení jednofázového jističe': 'Anschluss 1-poliger Leitungsschutzschalter',
      'Zapojení třífázového jističe': 'Anschluss 3-poliger Leitungsschutzschalter',
      'Zapojení jednofázového proudového chrániče': 'Anschluss 1-poliger FI-Schutzschalter',
      'Zapojení třífázového proudového chrániče': 'Anschluss 3-poliger FI-Schutzschalter',
      'Zapojení hlavního vypínače': 'Anschluss Hauptschalter',
      'Zapojení zvonku v rozvaděči': 'Anschluss Klingeltransformator',
      'Osazení a zapojení zásuvky': 'Montage & Anschluss Steckdose',
      'dvojzásuvky': 'Doppelsteckdose',
      'Osazení a zapojení spínače': 'Montage & Anschluss Schalter',
      'přepínače': 'Wechselschalter',
      '1pól': '1-polig',
      'sériový': 'Serienschalter',
      'střídavý': 'Wechselschalter',
      'křížový': 'Kreuzschalter',
      'dvojitý sériový': 'Doppel-Serienschalter',
      'zásuvky TV+R+SAT': 'TV+R+SAT Antennendose',
      'Zapojení stavebního rozvaděče': 'Anschluss Baustromverteiler',
      'Uložení ohebné trubky': 'Flexible Rohre einlegen unter Putz',
      'Montáž ochranné trubky': 'Montage Schutzrohr',
      'Montáž plastové lišty': 'Montage Kunststoffleiste',
      'Montáž plastového žlabu': 'Montage Kabelkanal',
      'Montáž ocelového žlabu': 'Montage Stahlschienenkanal an Gewindestangen',
      'Přesun materiálu': 'Materialtransport auf Etage',
      'Přikotvení, sestavení a zapojení': 'Befestigung, Montage & Anschluss',
      'žárovkového svítidla': 'Glühlampen-Leuchte',
      'zářivkového svítidla': 'Leuchtstofflampe',
      'leddiodového pásku': 'LED-Streifen inkl. Profil & Diffusor',
      'Zapojení trafa': 'Anschluss Transformator',
      'Montáž objímky se žárovkou': 'Montage Lampenfassung mit Glühbirne',
      'bodového svítidla': 'Einbaustrahler',
      'Zapojení digestoře': 'Anschluss Dunstabzugshaube',
      'Zapojení ventilátoru': 'Anschluss Lüfter',
      'Zapojení elektrické varné desky': 'Anschluss Elektroherd / Induktionskochfeld'
    },
    FR: {
      'Sekání drážky': 'Saignée dans le support',
      'v ytongu': 'en béton cellulaire (Ytong)',
      'v cihlové stěně': 'en mur de briques',
      'v cihle': 'en brique',
      'v betonu': 'dans le béton',
      'v železobetonu': 'dans le béton armé',
      'v sádrokartonu': 'dans le placoplatre',
      'Výřez drážek': 'Rainurage des saignées',
      'sekání šlicu': 'réalisation de saignée au burin',
      'Rozměření a vykroužení kapsy pro krabici': 'Traçage et carottage de boîte d\'encastrement',
      'Sekání kapsy pro rozvaděč': 'Réalisation de niche pour tableau électrique',
      'Výřez otvoru pro rozvaděč': 'Découpe de plaque de plâtre pour tableau',
      'Osazení krabice do zděné konstrukce vč.sádrování': 'Pose de boîte en maçonnerie avec scellement',
      'Osazení krabice do sádrokartonu': 'Pose de boîte pour plaque de plâtre',
      'Osazení dvojité krabice': 'Pose de boîte double',
      'Osazení trojité krabice': 'Pose de boîte triple',
      'Osazení čtyřnásobné krabice': 'Pose de boîte quadruple',
      'Osazení pětinásobné krabice': 'Pose de boîte quintuple',
      'Zapojení vodičů v propojovací krabici': 'Câblage dans boîte de dérivation',
      'Zavíčkování krabice': 'Pose de couvercle de boîte',
      'Tahání kabelu': 'Tirage du câble',
      've zdech vč.sádrování': 'sous enduit avec scellement',
      'volně': 'apparent (fixations colliers plastiques)',
      'v ocelových žlabech': 'dans chemins de câbles métalliques',
      'v lištách': 'sous moulures / goulottes',
      'v ohebných trubkách': 'sous gaines ICTA / conduits flexibles',
      'Tahání zemnícího drátu': 'Tirage du fil de terre',
      'Tahání kabelu koax': 'Tirage de câble coaxial',
      'Tahání kabelu UTP': 'Tirage de câble réseau UTP',
      'Osazení rozvaděče': 'Pose de tableau de distribution',
      'do zdi vč.sádrování': 'encastré avec scellement',
      'na zeď': 'en saillie',
      'Zapojení jednofázového jističe': 'Câblage de disjoncteur phase-neutre',
      'Zapojení třífázového jističe': 'Câblage de disjoncteur triphasé',
      'Zapojení jednofázového proudového chrániče': 'Câblage d\'interrupteur différentiel monophasé',
      'Zapojení třífázového proudového chrániče': 'Câblage d\'interrupteur différentiel triphasé',
      'Zapojení hlavního vypínače': 'Câblage d\'interrupteur général',
      'Zapojení zvonku v rozvaděči': 'Câblage de transformateur de sonnette',
      'Osazení a zapojení zásuvky': 'Pose et raccordement de prise',
      'dvojzásuvky': 'prise double',
      'Osazení a zapojení spínače': 'Pose et raccordement d\'interrupteur',
      'přepínače': 'va-et-vient',
      '1pól': 'simple allumage',
      'sériový': 'double allumage',
      'střídavý': 'va-et-vient',
      'křížový': 'permutateur',
      'dvojitý sériový': 'double va-et-vient',
      'zásuvky TV+R+SAT': 'prise TV-FM-SAT',
      'Zapojení stavebního rozvaděče': 'Raccordement de coffret de chantier',
      'Uložení ohebné trubky': 'Encastrement de gaine flexible',
      'Montáž ochranné trubky': 'Montage de conduit IRL',
      'Montáž plastové lišty': 'Pose de moulure plastique',
      'Montáž plastového žlabu': 'Pose de goulotte plastique',
      'Montáž ocelového žlabu': 'Pose de chemin de câbles acier sur tiges filetées',
      'Přesun materiálu': 'Manutention de matériel sur site',
      'Přikotvení, sestavení a zapojení': 'Fixation, montage et raccordement',
      'žárovkového svítidla': 'luminaire classique à douille',
      'zářivkového svítidla': 'réglette fluorescente',
      'leddiodového pásku': 'ruban LED avec profilé & diffuseur',
      'Zapojení trafa': 'Raccordement de transformateur',
      'Montáž objímky se žárovkou': 'Pose de douille de chantier avec ampoule',
      'bodového svítidla': 'spot encastrable',
      'Zapojení digestoře': 'Raccordement de hotte aspirante',
      'Zapojení ventilátoru': 'Raccordement d\'extracteur / VMC',
      'Zapojení elektrické varné desky': 'Raccordement de plaque de cuisson induction'
    },
    ES: {
      'Sekání drážky': 'Ranurado en pared',
      'v ytongu': 'en hormigón celular (Ytong)',
      'v cihlové stěně': 'en pared de ladrillo',
      'v cihle': 'en ladrillo',
      'v betonu': 'en hormigón',
      'v železobetonu': 'en hormigón armado',
      'v sádrokartonu': 'en placa de yeso (Pladur)',
      'Výřez drážek': 'Corte de rozas',
      'sekání šlicu': 'picado de rozas al cincel',
      'Rozměření a vykroužení kapsy pro krabici': 'Marcado y corona de caja de empotrar',
      'Sekání kapsy pro rozvaděč': 'Apertura de hueco para cuadro eléctrico',
      'Výřez otvoru pro rozvaděč': 'Corte de placa para cuadro de distribución',
      'Osazení krabice do zděné konstrukce vč.sádrování': 'Montaje de caja en mampostería con yeso',
      'Osazení krabice do sádrokartonu': 'Montaje de caja en placa de yeso',
      'Osazení dvojité krabice': 'Montaje de caja doble',
      'Osazení trojité krabice': 'Montaje de caja triple',
      'Osazení čtyřnásobné krabice': 'Montaje de caja cuádruple',
      'Osazení pětinásobné krabice': 'Montaje de caja quíntuple',
      'Zapojení vodičů v propojovací krabici': 'Conexión de cables en caja de derivación',
      'Zavíčkování krabice': 'Colocación de tapa de caja',
      'Tahání kabelu': 'Tendido del cable',
      've zdech vč.sádrování': 'bajo revoque con yeso',
      'volně': 'visto (con bridas de plástico)',
      'v ocelových žlabech': 'en bandejas metálicas',
      'v lištách': 'en canaleta plástica',
      'v ohebných trubkách': 'en tubos corrugados',
      'Tahání zemnícího drátu': 'Tendido de cable de tierra',
      'Tahání kabelu koax': 'Tendido de cable coaxial',
      'Tahání kabelu UTP': 'Tendido de cable de red UTP',
      'Osazení rozvaděče': 'Colocación de cuadro eléctrico',
      'do zdi vč.sádrování': 'empotrado con yeso',
      'na zeď': 'en superficie',
      'Zapojení jednofázového jističe': 'Conexión de interruptor magnetotérmico monofásico',
      'Zapojení třífázového jističe': 'Conexión de interruptor magnetotérmico trifásico',
      'Zapojení jednofázového proudového chrániče': 'Conexión de interruptor diferencial monofásico',
      'Zapojení třífázového proudového chrániče': 'Conexión de interruptor diferencial trifásico',
      'Zapojení hlavního vypínače': 'Conexión de interruptor general',
      'Zapojení zvonku v rozvaděči': 'Conexión de transformador de timbre',
      'Osazení a zapojení zásuvky': 'Montaje y conexión de enchufe',
      'dvojzásuvky': 'enchufe doble',
      'Osazení a zapojení spínače': 'Montaje y conexión de interruptor',
      'přepínače': 'conmutador',
      '1pól': 'unipolar',
      'sériový': 'doble encendido',
      'střídavý': 'conmutador simple',
      'křížový': 'cruzamiento',
      'dvojitý sériový': 'conmutador doble',
      'zásuvky TV+R+SAT': 'toma TV-R-SAT',
      'Zapojení stavebního rozvaděče': 'Conexión de cuadro de obra temporal',
      'Uložení ohebné trubky': 'Empotrado de tubo corrugado',
      'Montáž ochranné trubky': 'Montaje de tubo protector en pared',
      'Montáž plastové lišty': 'Montaje de moldura plástica',
      'Montáž plastového žlabu': 'Montaje de canaleta plástica',
      'Montáž ocelového žlabu': 'Montaje de bandeja de acero sobre varillas roscadas',
      'Přesun materiálu': 'Manutención de material en plantas',
      'Přikotvení, sestavení a zapojení': 'Fijación, montaje y conexión',
      'žárovkového svítidla': 'portalámparas clásico con bombilla',
      'zářivkového svítidla': 'pantalla fluorescente',
      'leddiodového pásku': 'tira LED con perfil y difusor',
      'Zapojení trafa': 'Conexión de transformador',
      'Montáž objímky se žárovkou': 'Montaje de portalámparas de obra con bombilla',
      'bodového svítidla': 'foco empotrable (spot)',
      'Zapojení digestoře': 'Conexión de campana extractora',
      'Zapojení ventilátoru': 'Conexión de extractor / ventilador',
      'Zapojení elektrické varné desky': 'Conexión de placa vitrocerámica / inducción'
    }
  };

  let translated = taskName;
  const dict = terms[lang];
  if (dict) {
    Object.entries(dict).forEach(([czPattern, targetVal]) => {
      translated = translated.split(czPattern).join(targetVal);
    });
  }
  return translated;
};

function calculateProjectTotal(project: any, pricelistQuantities: Record<string, number>) {
  let total = 0;

  project.sockets.forEach((s: any) => {
    const price = ITEM_PRICES.socket[s.socketType as keyof typeof ITEM_PRICES.socket] || 200;
    total += price;
  });

  project.switches.forEach((s: any) => {
    const price = ITEM_PRICES.switch[s.switchType as keyof typeof ITEM_PRICES.switch] || 150;
    total += price;
  });

  project.lights.forEach((l: any) => {
    const price = ITEM_PRICES.light[l.lightType as keyof typeof ITEM_PRICES.light] || 400;
    total += price;
  });

  project.cables.forEach((c: any) => {
    const len = getCableLength(c);
    const pricePerM = ITEM_PRICES.cable[c.cableType as keyof typeof ITEM_PRICES.cable] || 20;
    total += Math.ceil(len) * pricePerM;
  });

  total += project.distributors.length * ITEM_PRICES.distributor;

  PRICELIST_DATA.forEach(item => {
    const qty = pricelistQuantities[item.id] ?? 0;
    total += qty * item.pricePerUnit;
  });

  return total;
}

export function TopMenu() {
  const { project, newProject, exportProject, importProject, setBackgroundImage, removeBackgroundImage, showLayers, setShowLayers, pricelistQuantities, setIsPrinting, setShowWelcome, updateProjectSettings } = useStore();
  const language = useStore(state => state.project.settings.language) || 'CZ';
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importText, setImportText] = useState('');
  const [showPricelist, setShowPricelist] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showNorms, setShowNorms] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(false);

  const [showApiKeyDialog, setShowApiKeyDialog] = useState(false);
  const [openaiKey, setOpenaiKey] = useState(project.settings.openaiApiKey || '');
  const [geminiKey, setGeminiKey] = useState(project.settings.geminiApiKey || '');
  const [anthropicKey, setAnthropicKey] = useState(project.settings.anthropicApiKey || '');
  const [deepseekKey, setDeepseekKey] = useState(project.settings.deepseekApiKey || '');
  const [activeProvider, setActiveProvider] = useState<'openai' | 'gemini' | 'claude' | 'deepseek'>(project.settings.activeAiProvider || 'openai');
  const [showOpenaiKey, setShowOpenaiKey] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showAnthropicKey, setShowAnthropicKey] = useState(false);
  const [showDeepseekKey, setShowDeepseekKey] = useState(false);

  React.useEffect(() => {
    setOpenaiKey(project.settings.openaiApiKey || '');
    setGeminiKey(project.settings.geminiApiKey || '');
    setAnthropicKey(project.settings.anthropicApiKey || '');
    setDeepseekKey(project.settings.deepseekApiKey || '');
    setActiveProvider(project.settings.activeAiProvider || 'openai');
  }, [project.settings.openaiApiKey, project.settings.geminiApiKey, project.settings.anthropicApiKey, project.settings.deepseekApiKey, project.settings.activeAiProvider]);

  const activeLang = resolveLanguage(language);
  const tObj = getTranslation(activeLang);
  const tm = tObj.topMenu;

  const toggleHelp = () => {
    if (!showHelp) {
      setShowPricelist(false);
      setShowLayers(false);
      setShowNorms(false);
      setShowAiPanel(false);
      setShowHelp(true);
    } else {
      setShowHelp(false);
    }
  };

  const togglePricelist = () => {
    if (!showPricelist) {
      setShowHelp(false);
      setShowLayers(false);
      setShowNorms(false);
      setShowAiPanel(false);
      setShowPricelist(true);
    } else {
      setShowPricelist(false);
    }
  };

  const toggleLayers = () => {
    if (!showLayers) {
      setShowHelp(false);
      setShowPricelist(false);
      setShowNorms(false);
      setShowAiPanel(false);
      setShowLayers(true);
    } else {
      setShowLayers(false);
    }
  };

  const toggleNorms = () => {
    if (!showNorms) {
      setShowHelp(false);
      setShowPricelist(false);
      setShowLayers(false);
      setShowAiPanel(false);
      setShowNorms(true);
    } else {
      setShowNorms(false);
    }
  };

  const toggleAiPanel = () => {
    if (!showAiPanel) {
      setShowHelp(false);
      setShowPricelist(false);
      setShowLayers(false);
      setShowNorms(false);
      setShowAiPanel(true);
    } else {
      setShowAiPanel(false);
    }
  };

  const activeLayer = project.layers.find(l => l.id === project.activeLayerId) || project.layers[0];

  const handleExportJSON = () => {
    const json = exportProject();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${project.name}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportExcel = () => {
    let csv = '\uFEFF'; // BOM for Excel UTF-8 support
    
    // localized headers
    const isSk = activeLang === 'SK';
    const isEn = activeLang === 'EN';
    const isDe = activeLang === 'DE';
    const isFr = activeLang === 'FR';
    const isEs = activeLang === 'ES';
    
    let hCat = 'Kategorie';
    let hItem = 'Položka';
    let hQty = 'Množství';
    let hUnit = 'Jednotka';
    let hPrice = 'Cena za jedn.';
    let hTotal = 'Celkem';
    let hCurrency = 'Kč';
    let matAutoLabel = 'Materiál z projektu';
    let totalProjectLabel = 'Celkem za projekt:';
    
    if (isSk) {
      hCat = 'Kategória'; hItem = 'Položka'; hQty = 'Množstvo'; hUnit = 'Jednotka'; hPrice = 'Cena za jedn.'; hTotal = 'Celkom'; hCurrency = '€';
      matAutoLabel = 'Materiál z projektu'; totalProjectLabel = 'Celkom za projekt:';
    } else if (isEn) {
      hCat = 'Category'; hItem = 'Item'; hQty = 'Quantity'; hUnit = 'Unit'; hPrice = 'Unit Price'; hTotal = 'Total'; hCurrency = '$';
      matAutoLabel = 'Project Material'; totalProjectLabel = 'Project Total:';
    } else if (isDe) {
      hCat = 'Kategorie'; hItem = 'Artikel'; hQty = 'Menge'; hUnit = 'Einheit'; hPrice = 'Einzelpreis'; hTotal = 'Gesamt'; hCurrency = '€';
      matAutoLabel = 'Projektmaterial'; totalProjectLabel = 'Projektsumme:';
    } else if (isFr) {
      hCat = 'Catégorie'; hItem = 'Article'; hQty = 'Quantité'; hUnit = 'Unité'; hPrice = 'Prix unitaire'; hTotal = 'Total'; hCurrency = '€';
      matAutoLabel = 'Matériel du projet'; totalProjectLabel = 'Total du projet :';
    } else if (isEs) {
      hCat = 'Categoría'; hItem = 'Artículo'; hQty = 'Cantidad'; hUnit = 'Unidad'; hPrice = 'Precio unitario'; hTotal = 'Total'; hCurrency = '€';
      matAutoLabel = 'Material del proyecto'; totalProjectLabel = 'Total del proyecto:';
    }
    
    csv += `"${hCat}";"${hItem}";"${hQty}";"${hUnit}";"${hPrice} (${hCurrency})";"${hTotal} (${hCurrency})"\n`;

    const rate = activeLang === 'CZ' ? 1 : 25;
    const addRow = (cat: string, name: string, qty: number, unit: string, priceCzk: number) => {
      if (qty > 0) {
        const localPrice = (priceCzk / rate).toFixed(2);
        const localTotal = ((qty * priceCzk) / rate).toFixed(2);
        csv += `"${getCategoryName(cat, activeLang)}";"${name}";${qty};"${unit}";${localPrice};${localTotal}\n`;
      }
    };

    // 1. Automatické položky z projektu
    const socketCounts: any = {};
    project.sockets.forEach((s: any) => { socketCounts[s.socketType] = (socketCounts[s.socketType] || 0) + 1; });
    Object.entries(socketCounts).forEach(([type, count]) => {
      const name = `${tObj.budget.materials.socket} ${type === 'internet' ? 'LAN' : type.toUpperCase()}`;
      addRow('Materiál z projektu', name, count as number, tObj.budget.materials.pcs, ITEM_PRICES.socket[type as keyof typeof ITEM_PRICES.socket] || 200);
    });

    const switchCounts: any = {};
    project.switches.forEach((s: any) => { switchCounts[s.switchType] = (switchCounts[s.switchType] || 0) + 1; });
    Object.entries(switchCounts).forEach(([type, count]) => {
      const names = tObj.budget.materials.switchTypes || {};
      const labelStr = names[type as keyof typeof names] || type;
      const name = `${tObj.budget.materials.switch} ${labelStr}`;
      addRow('Materiál z projektu', name, count as number, tObj.budget.materials.pcs, ITEM_PRICES.switch[type as keyof typeof ITEM_PRICES.switch] || 150);
    });

    const lightCounts: any = {};
    project.lights.forEach((l: any) => { lightCounts[l.lightType] = (lightCounts[l.lightType] || 0) + 1; });
    Object.entries(lightCounts).forEach(([type, count]) => {
      const name = `${tObj.budget.materials.light} ${type.toUpperCase()}`;
      addRow('Materiál z projektu', name, count as number, tObj.budget.materials.pcs, ITEM_PRICES.light[type as keyof typeof ITEM_PRICES.light] || 400);
    });

    const cableLens: any = {};
    project.cables.forEach((c: any) => { cableLens[c.cableType] = (cableLens[c.cableType] || 0) + getCableLength(c); });
    Object.entries(cableLens).forEach(([type, len]) => {
      const name = `${tObj.budget.materials.cable} ${type}`;
      addRow('Materiál z projektu', name, Math.ceil(len as number), tObj.budget.materials.meters, ITEM_PRICES.cable[type as keyof typeof ITEM_PRICES.cable] || 20);
    });

    if (project.distributors.length > 0) {
      addRow('Materiál z projektu', tObj.budget.materials.distributor, project.distributors.length, tObj.budget.materials.pcs, ITEM_PRICES.distributor);
    }

    // 2. Ruční položky z ceníku
    PRICELIST_DATA.forEach(item => {
      const qty = pricelistQuantities[item.id] || 0;
      if (qty > 0) {
        const unitLabel = item.unit === 'ks' ? tObj.budget.materials.pcs : item.unit === 'bm' ? tObj.budget.materials.meters : item.unit;
        addRow(item.category, getTaskName(item.taskName, activeLang), qty, unitLabel, item.pricePerUnit);
      }
    });

    const totalCzk = calculateProjectTotal(project, pricelistQuantities);
    const totalLocal = (totalCzk / rate).toFixed(2);
    csv += `\n;;;;"${totalProjectLabel}";"${totalLocal} ${hCurrency}"\n`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `Cenik_${project.name}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => { const c = event.target?.result as string; if (c) importProject(c); };
    reader.readAsText(file);
    setShowImportDialog(false);
  };

  const handleBackgroundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        const img = new Image();
        img.onload = () => {
          const cw = document.querySelector('canvas')?.parentElement?.clientWidth || 800;
          const ch = document.querySelector('canvas')?.parentElement?.clientHeight || 600;
          const maxW = cw * 0.8; const maxH = ch * 0.8;
          const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1);
          setBackgroundImage({ id: generateId(), dataUrl, offsetX: -img.naturalWidth * scale / 2, offsetY: -img.naturalHeight * scale / 2, scale, opacity: 0.7 });
        };
        img.src = dataUrl;
      }
    };
    reader.readAsDataURL(file);
  };

  const createDemoRoom = () => {
    const s = useStore.getState();
    s.newProject();
    
    // 1. Exterior Walls (Load-bearing, 25cm brick)
    const w1 = { id: generateId(), start: { x: 0, y: 0 }, end: { x: 16, y: 0 }, width: 25, height: 260, type: 'load-bearing' as const, material: 'brick', category: 'wall' as const };
    const w2 = { id: generateId(), start: { x: 16, y: 0 }, end: { x: 16, y: -8 }, width: 25, height: 260, type: 'load-bearing' as const, material: 'brick', category: 'wall' as const };
    const w3 = { id: generateId(), start: { x: 16, y: -8 }, end: { x: 0, y: -8 }, width: 25, height: 260, type: 'load-bearing' as const, material: 'brick', category: 'wall' as const };
    const w4 = { id: generateId(), start: { x: 0, y: -8 }, end: { x: 0, y: 0 }, width: 25, height: 260, type: 'load-bearing' as const, material: 'brick', category: 'wall' as const };
    
    // 2. Interior Partition Walls (10cm thickness)
    const w5 = { id: generateId(), start: { x: 11, y: 0 }, end: { x: 11, y: -5 }, width: 10, height: 260, type: 'partition' as const, material: 'brick', category: 'wall' as const };
    const w6 = { id: generateId(), start: { x: 11, y: -5 }, end: { x: 16, y: -5 }, width: 10, height: 260, type: 'partition' as const, material: 'brick', category: 'wall' as const };
    const w7 = { id: generateId(), start: { x: 11, y: -5 }, end: { x: 11, y: -8 }, width: 10, height: 260, type: 'partition' as const, material: 'brick', category: 'wall' as const };
    const w8 = { id: generateId(), start: { x: 0, y: -4 }, end: { x: 5, y: -4 }, width: 10, height: 260, type: 'partition' as const, material: 'brick', category: 'wall' as const };
    const w9 = { id: generateId(), start: { x: 5, y: -4 }, end: { x: 5, y: -8 }, width: 10, height: 260, type: 'partition' as const, material: 'brick', category: 'wall' as const };
    const w10 = { id: generateId(), start: { x: 5, y: -4 }, end: { x: 11, y: -4 }, width: 10, height: 260, type: 'partition' as const, material: 'brick', category: 'wall' as const };

    const allWalls = [w1, w2, w3, w4, w5, w6, w7, w8, w9, w10];
    allWalls.forEach(w => s.addWall(w));

    // 3. Define Rooms with premium names and polygon layout
    s.addRoom({ id: generateId(), name: 'Obývací pokoj + KK', type: 'room', wallIds: [w1.id, w5.id, w10.id, w8.id, w4.id], polygon: [{ x: 0, y: 0 }, { x: 11, y: 0 }, { x: 11, y: -4 }, { x: 0, y: -4 }], centroid: { x: 5.5, y: -2 }, area: 44 });
    s.addRoom({ id: generateId(), name: 'Ložnice', type: 'room', wallIds: [w1.id, w2.id, w6.id, w5.id], polygon: [{ x: 11, y: 0 }, { x: 16, y: 0 }, { x: 16, y: -5 }, { x: 11, y: -5 }], centroid: { x: 13.5, y: -2.5 }, area: 25 });
    s.addRoom({ id: generateId(), name: 'Dětský pokoj', type: 'room', wallIds: [w10.id, w5.id, w7.id, w3.id, w9.id], polygon: [{ x: 5, y: -4 }, { x: 11, y: -4 }, { x: 11, y: -8 }, { x: 5, y: -8 }], centroid: { x: 8, y: -6 }, area: 24 });
    s.addRoom({ id: generateId(), name: 'Koupelna + WC', type: 'room', wallIds: [w6.id, w2.id, w3.id, w7.id], polygon: [{ x: 11, y: -5 }, { x: 16, y: -5 }, { x: 16, y: -8 }, { x: 11, y: -8 }], centroid: { x: 13.5, y: -6.5 }, area: 15 });
    s.addRoom({ id: generateId(), name: 'Chodba', type: 'room', wallIds: [w8.id, w9.id, w3.id, w4.id], polygon: [{ x: 0, y: -4 }, { x: 5, y: -4 }, { x: 5, y: -8 }, { x: 0, y: -8 }], centroid: { x: 2.5, y: -6 }, area: 20 });

    // 4. Doors placement
    s.addDoor({ id: generateId(), wallId: w3.id, position: 13.5, width: 90, height: 200, type: 'left', doorSwing: 'inward', category: 'door' });
    s.addDoor({ id: generateId(), wallId: w8.id, position: 2.5, width: 120, height: 200, type: 'double', doorSwing: 'inward', category: 'door' });
    s.addDoor({ id: generateId(), wallId: w5.id, position: 3.8, width: 80, height: 200, type: 'right', doorSwing: 'inward', category: 'door' });
    s.addDoor({ id: generateId(), wallId: w9.id, position: 1.2, width: 80, height: 200, type: 'left', doorSwing: 'inward', category: 'door' });
    s.addDoor({ id: generateId(), wallId: w7.id, position: 1.2, width: 80, height: 200, type: 'left', doorSwing: 'inward', category: 'door' });

    // 5. Windows placement
    s.addWindow({ id: generateId(), wallId: w1.id, position: 4, width: 180, height: 150, sillHeight: 90, type: 'standard', category: 'window' });
    s.addWindow({ id: generateId(), wallId: w1.id, position: 13.5, width: 150, height: 150, sillHeight: 90, type: 'standard', category: 'window' });
    s.addWindow({ id: generateId(), wallId: w3.id, position: 8, width: 150, height: 150, sillHeight: 90, type: 'standard', category: 'window' });

    // 6. Sockets placement
    // Obývací pokoj (Living Room)
    s.addSocket({ id: generateId(), wallId: w1.id, position: { x: 3, y: 0 }, height: 30, side: determineSide(w1, allWalls), socketType: 'double', standard: 'Schuko', ipRating: 'IP20', phase: 'L1', label: 'Z-O1', category: 'electrical', elementType: 'socket' });
    s.addSocket({ id: generateId(), wallId: w1.id, position: { x: 5, y: 0 }, height: 30, side: determineSide(w1, allWalls), socketType: 'double', standard: 'Schuko', ipRating: 'IP20', phase: 'L1', label: 'Z-O2', category: 'electrical', elementType: 'socket' });
    s.addSocket({ id: generateId(), wallId: w4.id, position: { x: 0, y: -2 }, height: 30, side: determineSide(w4, allWalls), socketType: 'double', standard: 'Schuko', ipRating: 'IP20', phase: 'L1', label: 'Z-O3', category: 'electrical', elementType: 'socket' });
    s.addSocket({ id: generateId(), wallId: w10.id, position: { x: 8, y: -4 }, height: 30, side: determineSide(w10, allWalls), socketType: 'double', standard: 'Schuko', ipRating: 'IP20', phase: 'L2', label: 'Z-O4', category: 'electrical', elementType: 'socket' });
    s.addSocket({ id: generateId(), wallId: w1.id, position: { x: 4, y: 45 }, height: 45, side: determineSide(w1, allWalls), socketType: 'tv', standard: 'Schuko', ipRating: 'IP20', phase: 'L1', label: 'TV-O1', category: 'electrical', elementType: 'socket' });
    s.addSocket({ id: generateId(), wallId: w1.id, position: { x: 4.3, y: 45 }, height: 45, side: determineSide(w1, allWalls), socketType: 'internet', standard: 'Schuko', ipRating: 'IP20', phase: 'L1', label: 'NET-O1', category: 'electrical', elementType: 'socket' });

    // Ložnice (Bedroom)
    s.addSocket({ id: generateId(), wallId: w2.id, position: { x: 16, y: -1.5 }, height: 30, side: determineSide(w2, allWalls), socketType: 'double', standard: 'Schuko', ipRating: 'IP20', phase: 'L1', label: 'Z-L1', category: 'electrical', elementType: 'socket' });
    s.addSocket({ id: generateId(), wallId: w2.id, position: { x: 16, y: -3.5 }, height: 30, side: determineSide(w2, allWalls), socketType: 'double', standard: 'Schuko', ipRating: 'IP20', phase: 'L1', label: 'Z-L2', category: 'electrical', elementType: 'socket' });
    s.addSocket({ id: generateId(), wallId: w5.id, position: { x: 11, y: -1.5 }, height: 30, side: determineSide(w5, allWalls), socketType: 'double', standard: 'Schuko', ipRating: 'IP20', phase: 'L1', label: 'Z-L3', category: 'electrical', elementType: 'socket' });

    // Dětský pokoj (Kids Room)
    s.addSocket({ id: generateId(), wallId: w3.id, position: { x: 6, y: -8 }, height: 30, side: determineSide(w3, allWalls), socketType: 'double', standard: 'Schuko', ipRating: 'IP20', phase: 'L2', label: 'Z-D1', category: 'electrical', elementType: 'socket' });
    s.addSocket({ id: generateId(), wallId: w9.id, position: { x: 5, y: -6.5 }, height: 30, side: determineSide(w9, allWalls), socketType: 'double', standard: 'Schuko', ipRating: 'IP20', phase: 'L2', label: 'Z-D2', category: 'electrical', elementType: 'socket' });

    // Koupelna (Bathroom IP44 Sockets)
    s.addSocket({ id: generateId(), wallId: w3.id, position: { x: 14, y: -8 }, height: 110, side: determineSide(w3, allWalls), socketType: 'single', standard: 'Schuko', ipRating: 'IP44', phase: 'L3', label: 'Z-B1', category: 'electrical', elementType: 'socket' });
    s.addSocket({ id: generateId(), wallId: w7.id, position: { x: 11, y: -6.5 }, height: 120, side: determineSide(w7, allWalls), socketType: 'double', standard: 'Schuko', ipRating: 'IP44', phase: 'L3', label: 'Z-B2', category: 'electrical', elementType: 'socket' });

    // Chodba (Hallway)
    s.addSocket({ id: generateId(), wallId: w9.id, position: { x: 5, y: -7.2 }, height: 30, side: determineSide(w9, allWalls), socketType: 'double', standard: 'Schuko', ipRating: 'IP20', phase: 'L1', label: 'Z-CH1', category: 'electrical', elementType: 'socket' });

    // 7. Switches placement
    s.addSwitch({ id: generateId(), wallId: w8.id, position: { x: 3.8, y: -4 }, height: 110, side: determineSide(w8, allWalls), switchType: 'type5', phase: 'L1', label: 'S-O1', category: 'electrical', elementType: 'switch' });
    s.addSwitch({ id: generateId(), wallId: w5.id, position: { x: 11, y: -4.5 }, height: 110, side: determineSide(w5, allWalls), switchType: 'type5', phase: 'L1', label: 'S-L1', category: 'electrical', elementType: 'switch' });
    s.addSwitch({ id: generateId(), wallId: w7.id, position: { x: 11, y: -5.5 }, height: 110, side: determineSide(w7, allWalls), switchType: 'type1', phase: 'L1', label: 'S-B1', category: 'electrical', elementType: 'switch' });
    s.addSwitch({ id: generateId(), wallId: w9.id, position: { x: 5, y: -4.8 }, height: 110, side: determineSide(w9, allWalls), switchType: 'type5', phase: 'L2', label: 'S-D1', category: 'electrical', elementType: 'switch' });
    s.addSwitch({ id: generateId(), wallId: w4.id, position: { x: 0, y: -6.5 }, height: 110, side: determineSide(w4, allWalls), switchType: 'type6', phase: 'L1', label: 'S-CH1', category: 'electrical', elementType: 'switch' });
    s.addSwitch({ id: generateId(), wallId: w9.id, position: { x: 5, y: -7.5 }, height: 110, side: determineSide(w9, allWalls), switchType: 'type6', phase: 'L1', label: 'S-CH2', category: 'electrical', elementType: 'switch' });

    // 8. Lights placement
    s.addLight({ id: generateId(), position: { x: 3.5, y: -2 }, height: 260, lightType: 'led', power: 80, phase: 'L1', label: 'Sv-O1', category: 'electrical', elementType: 'light' });
    s.addLight({ id: generateId(), position: { x: 8.5, y: -2 }, height: 260, lightType: 'led', power: 60, phase: 'L1', label: 'Sv-O2', category: 'electrical', elementType: 'light' });
    s.addLight({ id: generateId(), position: { x: 13.5, y: -2.5 }, height: 260, lightType: 'led', power: 45, phase: 'L1', label: 'Sv-L1', category: 'electrical', elementType: 'light' });
    s.addLight({ id: generateId(), position: { x: 13.5, y: -6.5 }, height: 260, lightType: 'led', power: 30, phase: 'L3', label: 'Sv-B1', category: 'electrical', elementType: 'light' });
    s.addLight({ id: generateId(), position: { x: 8, y: -6 }, height: 260, lightType: 'led', power: 45, phase: 'L2', label: 'Sv-D1', category: 'electrical', elementType: 'light' });
    s.addLight({ id: generateId(), position: { x: 2.5, y: -6 }, height: 260, lightType: 'led', power: 30, phase: 'L1', label: 'Sv-CH1', category: 'electrical', elementType: 'light' });

    // 9. Premium Distributor placement
    s.addDistributor({ id: generateId(), position: { x: 1.2, y: -7.8 }, wallId: w3.id, height: 150, modulesPerRow: 12, rows: 2, type: 'wall-mounted', label: 'Hlavní rozvaděč', category: 'distributor', elements: [], wires: [], circuits: [] });
  };

  const rate = activeLang === 'CZ' ? 1 : 25;
  const totalPrice = calculateProjectTotal(project, pricelistQuantities);
  const convertedTotal = totalPrice / rate;
  const formattedTotal = convertedTotal.toLocaleString(
    activeLang === 'CZ' ? 'cs-CZ' : activeLang === 'SK' ? 'sk-SK' : activeLang === 'DE' ? 'de-DE' : activeLang === 'FR' ? 'fr-FR' : activeLang === 'ES' ? 'es-ES' : 'en-US',
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }
  );

  const getAiMenuLabel = (lang: string) => {
    switch (lang) {
      case 'CZ': return 'AI a API klíče';
      case 'SK': return 'AI a API kľúče';
      case 'DE': return 'KI & API-Schlüssel';
      case 'FR': return 'IA et Clés API';
      case 'ES': return 'IA y Claves API';
      default: return 'AI & API Keys';
    }
  };

  const getAiPanelLabel = (lang: string) => {
    switch (lang) {
      case 'CZ': return 'AI Asistent';
      case 'SK': return 'AI Asistent';
      case 'DE': return 'KI-Assistent';
      case 'FR': return 'Assistant IA';
      case 'ES': return 'Asistente IA';
      default: return 'AI Assistant';
    }
  };

  const handleSaveApiKeys = () => {
    updateProjectSettings({
      openaiApiKey: openaiKey.trim(),
      geminiApiKey: geminiKey.trim(),
      anthropicApiKey: anthropicKey.trim(),
      deepseekApiKey: deepseekKey.trim(),
      activeAiProvider: activeProvider,
    });
    
    // Also save locally in localStorage as a persistent cache
    try {
      localStorage.setItem('krob_openai_api_key', openaiKey.trim());
      localStorage.setItem('krob_gemini_api_key', geminiKey.trim());
      localStorage.setItem('krob_anthropic_api_key', anthropicKey.trim());
      localStorage.setItem('krob_deepseek_api_key', deepseekKey.trim());
      localStorage.setItem('krob_active_ai_provider', activeProvider);
    } catch (e) {
      console.warn('Failed to save to localStorage', e);
    }
    
    setShowApiKeyDialog(false);
  };

  return (
    <>
      <div className="w-[52px] h-full bg-[#2D2D2D] text-[#E8E8E0] flex flex-col items-center py-3 gap-3 flex-shrink-0 rounded-tr-2xl shadow-[4px_0_24px_rgba(0,0,0,0.2)] relative z-20">
        <button
          onClick={() => {
            setShowHelp(false);
            setShowPricelist(false);
            setShowLayers(false);
            setShowWelcome(true);
          }}
          className="flex flex-col items-center gap-1 mb-1 p-2 rounded-xl hover:bg-[#3D3D3D] transition-all duration-300 w-full active:scale-95 group cursor-pointer"
          title={tm.welcomeScreen}
        >
          <Zap size={22} className="text-[#E8923C] group-hover:scale-110 transition-transform duration-300 fill-transparent group-hover:fill-[#E8923C]/20" />
          <span className="font-bold text-[9px] tracking-wide text-[#E8923C] group-hover:text-white transition-colors duration-300">KrobCAD</span>
        </button>

        <DropdownMenu modal={false} onOpenChange={(open) => {
          if (open) {
            setShowHelp(false);
            setShowPricelist(false);
            setShowLayers(false);
          }
        }}>
          <DropdownMenuTrigger asChild>
            <button className="flex flex-col items-center gap-0.5 px-1 py-2 rounded text-[10px] hover:bg-[#3D3D3D] transition-colors w-full">
              <FileText size={18} /><span>{tm.project}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="start" className="w-56 shadow-2xl print-hidden bg-[#262626] border-[#4D4D4D] text-[#E8E8E0] rounded-lg p-1 border relative z-50">
            <DropdownMenuItem className="flex items-center w-full px-3 py-2 text-sm rounded-md cursor-pointer outline-none transition-all duration-200 hover:bg-[#E8923C]/15 hover:text-[#E8923C] focus:bg-[#E8923C]/15 focus:text-[#E8923C]" onClick={newProject}>
              <FileText size={14} className="mr-3 text-[#E8923C]" />
              {tm.new}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#4D4D4D] my-1 h-[1px]" />
            <DropdownMenuItem className="flex items-center w-full px-3 py-2 text-sm rounded-md cursor-pointer outline-none transition-all duration-200 hover:bg-[#E8923C]/15 hover:text-[#E8923C] focus:bg-[#E8923C]/15 focus:text-[#E8923C]" onClick={createDemoRoom}>
              <Box size={14} className="mr-3 text-[#E8923C]" />
              Demo místnost (3+kk)
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#4D4D4D] my-1 h-[1px]" />
            <label className="flex items-center px-3 py-2 text-sm cursor-pointer transition-all duration-200 rounded-md text-[#E8E8E0] hover:bg-[#E8923C]/15 hover:text-[#E8923C] outline-none focus:bg-[#E8923C]/15 focus:text-[#E8923C]">
              <ImageIcon size={14} className="mr-3 text-[#E8923C]" />
              <span className="flex-1">{tm.bgLoad}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleBackgroundUpload} />
            </label>
            {project.backgroundImage && (
              <DropdownMenuItem className="flex items-center w-full px-3 py-2 text-sm rounded-md cursor-pointer outline-none transition-all duration-200 text-red-400 hover:bg-red-500/15 hover:text-red-500 focus:bg-red-500/15 focus:text-red-500" onClick={() => removeBackgroundImage()}>
                <Trash2 size={14} className="mr-3 text-red-500" />
                <span className="text-red-500">{tm.bgRemove}</span>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator className="bg-[#4D4D4D] my-1 h-[1px]" />
            <DropdownMenuItem className="flex items-center w-full px-3 py-2 text-sm rounded-md cursor-pointer outline-none transition-all duration-200 hover:bg-[#E8923C]/15 hover:text-[#E8923C] focus:bg-[#E8923C]/15 focus:text-[#E8923C]" onClick={() => setShowImportDialog(true)}>
              <FolderOpen size={14} className="mr-3 text-[#E8923C]" />
              {tm.load}
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center w-full px-3 py-2 text-sm rounded-md cursor-pointer outline-none transition-all duration-200 hover:bg-[#E8923C]/15 hover:text-[#E8923C] focus:bg-[#E8923C]/15 focus:text-[#E8923C]" onClick={handleExportJSON}>
              <Save size={14} className="mr-3 text-[#E8923C]" />
              {tm.save}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#4D4D4D] my-1 h-[1px]" />
            <DropdownMenuItem className="flex items-center w-full px-3 py-2 text-sm rounded-md cursor-pointer outline-none transition-all duration-200 hover:bg-[#E8923C]/15 hover:text-[#E8923C] focus:bg-[#E8923C]/15 focus:text-[#E8923C]" onClick={handleExportExcel}>
              <Receipt size={14} className="mr-3 text-[#E8923C]" />
              {tm.exportExcel}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#4D4D4D] my-1 h-[1px]" />
            <DropdownMenuItem className="flex items-center w-full px-3 py-2 text-sm rounded-md cursor-pointer outline-none transition-all duration-200 hover:bg-[#E8923C]/15 hover:text-[#E8923C] focus:bg-[#E8923C]/15 focus:text-[#E8923C]" onClick={() => {
              setIsPrinting(true);
              setTimeout(() => {
                window.print();
              }, 600);
            }}>
              <Download size={14} className="mr-3 text-[#E8923C]" />
              {tm.exportPdf}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#4D4D4D] my-1 h-[1px]" />
            <DropdownMenuItem className="flex items-center w-full px-3 py-2 text-sm rounded-md cursor-pointer outline-none transition-all duration-200 hover:bg-[#E8923C]/15 hover:text-[#E8923C] focus:bg-[#E8923C]/15 focus:text-[#E8923C]" onClick={() => setShowApiKeyDialog(true)}>
              <Key size={14} className="mr-3 text-[#E8923C]" />
              {getAiMenuLabel(language)}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <button onClick={toggleHelp} className={`flex flex-col items-center gap-0.5 px-1 py-2 rounded text-[10px] transition-colors w-full ${showHelp ? 'bg-[#E8923C] text-white' : 'hover:bg-[#3D3D3D] text-[#E8E8E0]'}`}>
          <HelpCircle size={18} /><span>{tm.help}</span>
        </button>

        <button onClick={toggleNorms} className={`flex flex-col items-center gap-0.5 px-1 py-2 rounded text-[10px] transition-colors w-full ${showNorms ? 'bg-[#E8923C] text-white' : 'hover:bg-[#3D3D3D] text-[#E8E8E0]'}`}>
          <BookOpen size={18} /><span>{tm.norms}</span>
        </button>

        <button onClick={togglePricelist} className={`flex flex-col items-center gap-0.5 px-1 py-2 rounded text-[10px] transition-colors w-full ${showPricelist ? 'bg-[#E8923C] text-white' : 'hover:bg-[#3D3D3D] text-[#E8E8E0] relative group'}`}>
          <Receipt size={18} />
          <span>{tm.budget}</span>
          <div className={`mt-1 font-bold text-[9px] px-1 rounded-sm border shadow-inner ${showPricelist ? 'text-white bg-white/20 border-white/20' : 'text-[#E8923C] bg-black/40 border-[#E8923C]/20'}`}>
            {formattedTotal} {tObj.currency}
          </div>
        </button>
        <button onClick={toggleLayers} className={`relative flex flex-col items-center gap-0.5 px-1 py-2 rounded text-[10px] transition-colors w-full ${showLayers ? 'bg-[#E8923C] text-white' : 'hover:bg-[#3D3D3D] text-[#E8E8E0]'}`}>
          <div className="relative">
            <Layers size={18} />
            {activeLayer && (
              <span
                className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full border border-[#2D2D2D]"
                style={{ backgroundColor: activeLayer.color }}
              />
            )}
          </div>
          <span>{tm.layers}</span>
        </button>

        {(project.settings.openaiApiKey || project.settings.geminiApiKey || project.settings.anthropicApiKey || project.settings.deepseekApiKey) && (
          <button onClick={toggleAiPanel} className={`flex flex-col items-center gap-0.5 px-1 py-2 rounded text-[10px] transition-colors w-full ${showAiPanel ? 'bg-[#E8923C] text-white' : 'hover:bg-[#3D3D3D] text-[#E8E8E0]'}`}>
            <Bot size={18} />
            <span>{getAiPanelLabel(language)}</span>
          </button>
        )}

        <svg className="absolute bottom-0 -right-4 w-4 h-4 text-[#2D2D2D] pointer-events-none" viewBox="0 0 24 24" fill="currentColor">
          <path d="M 0 0 A 24 24 0 0 0 24 24 L 0 24 Z" />
        </svg>
      </div>

      {/* Help / Manual Panel */}
      <HelpPanel open={showHelp} onClose={() => setShowHelp(false)} />

      {/* Norms Panel */}
      <NormsPanel open={showNorms} onClose={() => setShowNorms(false)} />

      {/* Pricelist panel */}
      <PricelistPanel open={showPricelist} onClose={() => setShowPricelist(false)} />

      {/* AI Panel */}
      <AiPanel open={showAiPanel} onClose={() => setShowAiPanel(false)} onOpenSettings={() => { setShowAiPanel(false); setShowApiKeyDialog(true); }} />

      {/* Import dialog */}
      {showImportDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-[#F8F7F2] rounded-lg shadow-xl p-6 w-[500px]">
            <h3 className="text-base font-bold text-[#2D2D2D] mb-3">Import projektu</h3>
            <input type="file" accept=".json" onChange={handleFileInput} className="block w-full text-sm mb-3" />
            <textarea value={importText} onChange={(e) => setImportText(e.target.value)} placeholder="...nebo vložte JSON" className="w-full h-32 p-2 text-xs font-mono border rounded bg-white resize-none mb-3" />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowImportDialog(false)} className="px-3 py-1.5 text-xs rounded bg-[#D4CFC3] hover:bg-[#C5C0B4]">Zrušit</button>
              <button onClick={() => { importProject(importText); setShowImportDialog(false); }} className="px-3 py-1.5 text-xs rounded bg-[#E8923C] text-white hover:bg-[#D4823C]">Importovat</button>
            </div>
          </div>
        </div>
      )}

      {/* API Key settings dialog */}
      {showApiKeyDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#242424] border border-[#404040] rounded-xl shadow-2xl p-6 w-[480px] text-[#E8E8E0] relative z-50">
            <div className="flex items-center gap-3 border-b border-[#363636] pb-4 mb-4">
              <div className="p-2 bg-[#E8923C]/10 rounded-lg text-[#E8923C]">
                <Key size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#FFFFFF]">Nastavení AI & API klíčů</h3>
                <p className="text-[11px] text-[#A6A6A6] mt-0.5">Konfigurace inteligentního asistenta KrobCAD</p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#D0D0D0] mb-5 bg-[#2A2A2A]/40 p-3 rounded-lg border border-[#333333]">
              Zadejte své vlastní API klíče pro přístup k pokročilým funkcím umělé inteligence. 
              Klíče jsou bezpečně uloženy ve vašem prohlížeči a jsou také uloženy přímo v exportovaném souboru projektu (JSON), abyste je nemuseli zadávat znovu.
            </p>

            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-[#3A3A3A] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
              {/* Unified API Key Links */}
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 p-3 bg-[#1A1A1A] border border-[#2D2D2D] rounded-xl text-[11px] justify-between items-center text-[#D0D0D0]">
                <span className="font-semibold text-[#A6A6A6]">Nemáte API klíče? Získejte je zde:</span>
                <div className="flex gap-3">
                  <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-[#E8923C] hover:text-[#D4823C] hover:underline font-medium transition-colors">OpenAI ↗</a>
                  <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-[#E8923C] hover:text-[#D4823C] hover:underline font-medium transition-colors">Gemini ↗</a>
                  <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer" className="text-[#E8923C] hover:text-[#D4823C] hover:underline font-medium transition-colors">Claude ↗</a>
                  <a href="https://platform.deepseek.com/" target="_blank" rel="noopener noreferrer" className="text-[#E8923C] hover:text-[#D4823C] hover:underline font-medium transition-colors">DeepSeek ↗</a>
                </div>
              </div>

              {/* API Keys Grid */}
              <div className="grid grid-cols-2 gap-4">
                {/* OpenAI API Key */}
                <div>
                  <label className="block text-xs font-semibold text-[#B0B0B0] mb-1.5">OpenAI API Klíč (ChatGPT)</label>
                  <div className="relative">
                    <input
                      type={showOpenaiKey ? "text" : "password"}
                      value={openaiKey}
                      onChange={(e) => setOpenaiKey(e.target.value)}
                      placeholder="sk-proj-..."
                      className="w-full bg-[#1A1A1A] border border-[#3A3A3A] focus:border-[#E8923C] rounded-lg py-2 pl-3 pr-10 text-xs font-mono outline-none text-[#FFFFFF] placeholder-[#555555] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOpenaiKey(!showOpenaiKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888888] hover:text-[#FFFFFF] transition-colors"
                    >
                      {showOpenaiKey ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                {/* Gemini API Key */}
                <div>
                  <label className="block text-xs font-semibold text-[#B0B0B0] mb-1.5">Gemini API Klíč (Google AI)</label>
                  <div className="relative">
                    <input
                      type={showGeminiKey ? "text" : "password"}
                      value={geminiKey}
                      onChange={(e) => setGeminiKey(e.target.value)}
                      placeholder="AIzaSy..."
                      className="w-full bg-[#1A1A1A] border border-[#3A3A3A] focus:border-[#E8923C] rounded-lg py-2 pl-3 pr-10 text-xs font-mono outline-none text-[#FFFFFF] placeholder-[#555555] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowGeminiKey(!showGeminiKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888888] hover:text-[#FFFFFF] transition-colors"
                    >
                      {showGeminiKey ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                {/* Anthropic Claude API Key */}
                <div>
                  <label className="block text-xs font-semibold text-[#B0B0B0] mb-1.5">Anthropic Claude API Klíč</label>
                  <div className="relative">
                    <input
                      type={showAnthropicKey ? "text" : "password"}
                      value={anthropicKey}
                      onChange={(e) => setAnthropicKey(e.target.value)}
                      placeholder="sk-ant-sid01-..."
                      className="w-full bg-[#1A1A1A] border border-[#3A3A3A] focus:border-[#E8923C] rounded-lg py-2 pl-3 pr-10 text-xs font-mono outline-none text-[#FFFFFF] placeholder-[#555555] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAnthropicKey(!showAnthropicKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888888] hover:text-[#FFFFFF] transition-colors"
                    >
                      {showAnthropicKey ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                {/* DeepSeek API Key */}
                <div>
                  <label className="block text-xs font-semibold text-[#B0B0B0] mb-1.5">DeepSeek API Klíč</label>
                  <div className="relative">
                    <input
                      type={showDeepseekKey ? "text" : "password"}
                      value={deepseekKey}
                      onChange={(e) => setDeepseekKey(e.target.value)}
                      placeholder="sk-..."
                      className="w-full bg-[#1A1A1A] border border-[#3A3A3A] focus:border-[#E8923C] rounded-lg py-2 pl-3 pr-10 text-xs font-mono outline-none text-[#FFFFFF] placeholder-[#555555] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowDeepseekKey(!showDeepseekKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888888] hover:text-[#FFFFFF] transition-colors"
                    >
                      {showDeepseekKey ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Primary AI Provider */}
              <div>
                <label className="block text-xs font-semibold text-[#B0B0B0] mb-2">Výchozí poskytovatel AI</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveProvider('openai')}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
                      activeProvider === 'openai'
                        ? 'bg-[#E8923C]/10 border-[#E8923C] text-[#E8923C]'
                        : 'bg-[#1A1A1A] border-[#3A3A3A] text-[#888888] hover:border-[#4A4A4A]'
                    }`}
                  >
                    OpenAI ChatGPT
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveProvider('gemini')}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
                      activeProvider === 'gemini'
                        ? 'bg-[#E8923C]/10 border-[#E8923C] text-[#E8923C]'
                        : 'bg-[#1A1A1A] border-[#3A3A3A] text-[#888888] hover:border-[#4A4A4A]'
                    }`}
                  >
                    Google Gemini
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveProvider('claude')}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
                      activeProvider === 'claude'
                        ? 'bg-[#E8923C]/10 border-[#E8923C] text-[#E8923C]'
                        : 'bg-[#1A1A1A] border-[#3A3A3A] text-[#888888] hover:border-[#4A4A4A]'
                    }`}
                  >
                    Anthropic Claude
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveProvider('deepseek')}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
                      activeProvider === 'deepseek'
                        ? 'bg-[#E8923C]/10 border-[#E8923C] text-[#E8923C]'
                        : 'bg-[#1A1A1A] border-[#3A3A3A] text-[#888888] hover:border-[#4A4A4A]'
                    }`}
                  >
                    DeepSeek R1/Chat
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-2 justify-end mt-6 pt-4 border-t border-[#363636]">
              <button
                onClick={() => setShowApiKeyDialog(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#333333] hover:bg-[#444444] text-[#D0D0D0] transition-colors"
              >
                Zrušit
              </button>
              <button
                onClick={handleSaveApiKeys}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#E8923C] text-white hover:bg-[#D4823C] shadow-lg shadow-[#E8923C]/20 transition-all flex items-center gap-1.5"
              >
                <Check size={14} />
                Uložit nastavení
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
