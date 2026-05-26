import { cn, pointInPolygon } from '../lib/utils';
import { useStore } from '../store/useStore';
import { X, ChevronDown, Plus, Minus, Receipt, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getTranslation, resolveLanguage } from '@/utils/translations';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface PriceItem {
  id: string;
  category: string;
  taskName: string;
  unit: string;
  pricePerUnit: number;
}

export const PRICELIST_DATA: PriceItem[] = [
  { id: '1', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání drážky v ytongu (do šíře 30mm, do hl.30mm)', unit: 'bm', pricePerUnit: 56 },
  { id: '2', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání drážky v ytongu (do šíře 50mm, do hl.40mm)', unit: 'bm', pricePerUnit: 69 },
  { id: '3', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání drážky v ytongu (do šíře 100mm, do hl.40mm)', unit: 'bm', pricePerUnit: 100 },
  { id: '4', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání drážky v ytongu (do šíře 200mm, do hl.40mm)', unit: 'bm', pricePerUnit: 131 },
  { id: '5', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání drážky v cihlové stěně (do šíře 30mm, do hl.30mm)', unit: 'bm', pricePerUnit: 69 },
  { id: '6', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání drážky v cihlové stěně (do šíře 50mm, do hl.40mm)', unit: 'bm', pricePerUnit: 81 },
  { id: '7', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání drážky v cihlové stěně (do šíře 100mm, do hl.40mm)', unit: 'bm', pricePerUnit: 119 },
  { id: '8', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání drážky v cihlové stěně (do šíře 200mm, do hl.40mm)', unit: 'bm', pricePerUnit: 150 },
  { id: '9', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání drážky v betonu (do šíře 30mm, do hl.30mm)', unit: 'bm', pricePerUnit: 94 },
  { id: '10', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání drážky v betonu (do šíře 50mm, do hl.40mm)', unit: 'bm', pricePerUnit: 125 },
  { id: '11', category: 'Sekání šliců (drážek) a kapes', taskName: 'Výřez drážek + sekání šlicu v betonu (do šíře 30mm, do hl.30mm)', unit: 'bm', pricePerUnit: 138 },
  { id: '12', category: 'Sekání šliců (drážek) a kapes', taskName: 'Výřez drážek + sekání šlicu v betonu (do šíře 50mm, do hl.40mm)', unit: 'bm', pricePerUnit: 188 },
  { id: '13', category: 'Sekání šliců (drážek) a kapes', taskName: 'Výřez drážek + sekání šlicu v betonu (do šíře 100mm, do hl.40mm)', unit: 'bm', pricePerUnit: 238 },
  { id: '14', category: 'Sekání šliců (drážek) a kapes', taskName: 'Výřez drážek + sekání šlicu v betonu (do šíře 200mm, do hl.40mm)', unit: 'bm', pricePerUnit: 288 },
  { id: '15', category: 'Sekání šliců (drážek) a kapes', taskName: 'Rozměření a vykroužení kapsy pro krabici v ytongu (pr.72mm)', unit: 'ks', pricePerUnit: 75 },
  { id: '16', category: 'Sekání šliců (drážek) a kapes', taskName: 'Rozměření a vykroužení kapsy pro krabici v ytongu (do pr.150mm)', unit: 'ks', pricePerUnit: 100 },
  { id: '17', category: 'Sekání šliců (drážek) a kapes', taskName: 'Rozměření a vykroužení kapsy pro krabici v cihle (pr.72mm)', unit: 'ks', pricePerUnit: 88 },
  { id: '18', category: 'Sekání šliců (drážek) a kapes', taskName: 'Rozměření a vykroužení kapsy pro krabici v cihle (do pr.150mm)', unit: 'ks', pricePerUnit: 119 },
  { id: '19', category: 'Sekání šliců (drážek) a kapes', taskName: 'Rozměření a vykroužení kapsy pro krabici v betonu (pr.72mm)', unit: 'ks', pricePerUnit: 125 },
  { id: '20', category: 'Sekání šliců (drážek) a kapes', taskName: 'Rozměření a vykroužení kapsy pro krabici v betonu (do pr.150mm)', unit: 'ks', pricePerUnit: 163 },
  { id: '21', category: 'Sekání šliců (drážek) a kapes', taskName: 'Rozměření a vykroužení kapsy pro krabici v železobetonu (pr.72mm)', unit: 'ks', pricePerUnit: 188 },
  { id: '22', category: 'Sekání šliců (drážek) a kapes', taskName: 'Rozměření a vykroužení kapsy pro krabici v železobetonu (do pr.150mm)', unit: 'ks', pricePerUnit: 231 },
  { id: '23', category: 'Sekání šliců (drážek) a kapes', taskName: 'Rozměření a vykroužení kapsy pro krabici v sádrokartonu (pr.72mm)', unit: 'ks', pricePerUnit: 50 },
  { id: '24', category: 'Sekání šliců (drážek) a kapes', taskName: 'Rozměření a vykroužení kapsy pro krabici v sádrokartonu (do pr.150mm)', unit: 'ks', pricePerUnit: 56 },
  { id: '25', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání kapsy pro rozvaděč v ytongu (do vel.400x500mm, do hl 100mm)', unit: 'ks', pricePerUnit: 494 },
  { id: '26', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání kapsy pro rozvaděč v ytongu (do vel.600x1000mm, do hl 100mm)', unit: 'ks', pricePerUnit: 769 },
  { id: '27', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání kapsy pro rozvaděč v cihle (do vel.400x500mm, do hl 100mm)', unit: 'ks', pricePerUnit: 544 },
  { id: '28', category: 'Sekání šliců (drážek) a kapes', taskName: 'Sekání kapsy pro rozvaděč v cihle (do vel.600x1000mm, do hl 100mm)', unit: 'ks', pricePerUnit: 856 },
  { id: '29', category: 'Sekání šliců (drážek) a kapes', taskName: 'Výřez otvoru pro rozvaděč v sádrokartonu (do vel.400x500mm)', unit: 'ks', pricePerUnit: 106 },
  { id: '30', category: 'Sekání šliců (drážek) a kapes', taskName: 'Výřez otvoru pro rozvaděč v sádrokartonu (do vel.600x1000mm)', unit: 'ks', pricePerUnit: 163 },

  { id: '31', category: 'Krabice', taskName: 'Osazení krabice do zděné konstrukce vč.sádrování', unit: 'ks', pricePerUnit: 34 },
  { id: '32', category: 'Krabice', taskName: 'Osazení krabice do sádrokartonu', unit: 'ks', pricePerUnit: 24 },
  { id: '33', category: 'Krabice', taskName: 'Osazení dvojité krabice do sádrokartonu', unit: 'ks', pricePerUnit: 29 },
  { id: '34', category: 'Krabice', taskName: 'Osazení trojité krabice do sádrokartonu', unit: 'ks', pricePerUnit: 35 },
  { id: '35', category: 'Krabice', taskName: 'Osazení čtyřnásobné krabice do sádrokartonu', unit: 'ks', pricePerUnit: 40 },
  { id: '36', category: 'Krabice', taskName: 'Osazení pětinásobné krabice do sádrokartonu', unit: 'ks', pricePerUnit: 47 },
  { id: '37', category: 'Krabice', taskName: 'Zapojení vodičů v propojovací krabici', unit: 'ks', pricePerUnit: 33 },
  { id: '38', category: 'Krabice', taskName: 'Zavíčkování krabice', unit: 'ks', pricePerUnit: 4 },

  { id: '39', category: 'Tahání kabelů', taskName: 'Tahání kabelu "CYKY do 3x 2,5mm" ve zdech vč.sádrování', unit: 'bm', pricePerUnit: 33 },
  { id: '40', category: 'Tahání kabelů', taskName: 'Tahání kabelu "CYKY do 3x 2,5mm" v sádrokartonu', unit: 'bm', pricePerUnit: 30 },
  { id: '41', category: 'Tahání kabelů', taskName: 'Tahání kabelu "CYKY do 3x 2,5mm" volně (uchycené plast.pásky)', unit: 'bm', pricePerUnit: 32 },
  { id: '42', category: 'Tahání kabelů', taskName: 'Tahání kabelu "CYKY do 3x 2,5mm" (v ocelových žlabech, v lištách)', unit: 'bm', pricePerUnit: 25 },
  { id: '43', category: 'Tahání kabelů', taskName: 'Tahání kabelu "CYKY do 3x 2,5mm" v ohebných trubkách', unit: 'bm', pricePerUnit: 29 },
  { id: '44', category: 'Tahání kabelů', taskName: 'Tahání kabelu "CYKY do 5x 2,5mm" ve zdech vč.sádrování', unit: 'bm', pricePerUnit: 38 },
  { id: '45', category: 'Tahání kabelů', taskName: 'Tahání kabelu "CYKY do 5x 2,5mm" v sádrokartonu', unit: 'bm', pricePerUnit: 35 },
  { id: '46', category: 'Tahání kabelů', taskName: 'Tahání kabelu "CYKY do 4x 10mm" (cihla, sdk, žlaby)', unit: 'bm', pricePerUnit: 55 },
  { id: '47', category: 'Tahání kabelů', taskName: 'Tahání zemnícího drátu ve zdech včetně sádrování', unit: 'bm', pricePerUnit: 29 },
  { id: '48', category: 'Tahání kabelů', taskName: 'Tahání zemnícího drátu v sádrokartonu', unit: 'bm', pricePerUnit: 24 },
  { id: '49', category: 'Tahání kabelů', taskName: 'Tahání zemnícího drátu volně', unit: 'bm', pricePerUnit: 22 },
  { id: '50', category: 'Tahání kabelů', taskName: 'Tahání kabelu koax ve zdech včetně sádrování', unit: 'bm', pricePerUnit: 29 },
  { id: '51', category: 'Tahání kabelů', taskName: 'Tahání kabelu koax v sádrokartonu', unit: 'bm', pricePerUnit: 24 },
  { id: '52', category: 'Tahání kabelů', taskName: 'Tahání kabelu koax volně', unit: 'bm', pricePerUnit: 22 },
  { id: '53', category: 'Tahání kabelů', taskName: 'Tahání kabelu UTP ve zdech včetně sádrování', unit: 'bm', pricePerUnit: 29 },
  { id: '54', category: 'Tahání kabelů', taskName: 'Tahání kabelu UTP v sádrokartonu', unit: 'bm', pricePerUnit: 24 },
  { id: '55', category: 'Tahání kabelů', taskName: 'Tahání kabelu UTP volně', unit: 'bm', pricePerUnit: 22 },

  { id: '56', category: 'Rozvaděče', taskName: 'Osazení rozvaděče do zdi vč.sádrování (do vel.400x500mm)', unit: 'ks', pricePerUnit: 615 },
  { id: '57', category: 'Rozvaděče', taskName: 'Osazení rozvaděče do zdi vč.sádrování (do vel.600x1000mm)', unit: 'ks', pricePerUnit: 922 },
  { id: '58', category: 'Rozvaděče', taskName: 'Osazení rozvaděče na zeď (do vel.400x500mm)', unit: 'ks', pricePerUnit: 423 },
  { id: '59', category: 'Rozvaděče', taskName: 'Osazení rozvaděče na zeď (do vel.600x1000mm)', unit: 'ks', pricePerUnit: 635 },
  { id: '60', category: 'Rozvaděče', taskName: 'Osazení rozvaděče do sádrokartonu (do vel.400x500mm)', unit: 'ks', pricePerUnit: 492 },
  { id: '61', category: 'Rozvaděče', taskName: 'Osazení rozvaděče do sádrokartonu (do vel.600x1000mm)', unit: 'ks', pricePerUnit: 737 },
  { id: '62', category: 'Rozvaděče', taskName: 'Zapojení jednofázového jističe v rozvaděči vč.okolních propojů', unit: 'ks', pricePerUnit: 232 },
  { id: '63', category: 'Rozvaděče', taskName: 'Zapojení třífázového jističe v rozvaděči vč.okolních propojů', unit: 'ks', pricePerUnit: 457 },
  { id: '64', category: 'Rozvaděče', taskName: 'Zapojení jednofázového proudového chrániče v rozvaděči vč.okolních propojů', unit: 'ks', pricePerUnit: 322 },
  { id: '65', category: 'Rozvaděče', taskName: 'Zapojení třífázového proudového chrániče v rozvaděči vč.okolních propojů', unit: 'ks', pricePerUnit: 475 },
  { id: '66', category: 'Rozvaděče', taskName: 'Zapojení hlavního vypínače v rozvaděči včetně okolních propojů', unit: 'ks', pricePerUnit: 350 },
  { id: '67', category: 'Rozvaděče', taskName: 'Zapojení zvonku v rozvaděči', unit: 'ks', pricePerUnit: 165 },

  { id: '68', category: 'Zapojení zásuvek, vypínačů', taskName: 'Osazení a zapojení zásuvky, dvojzásuvky', unit: 'ks', pricePerUnit: 108 },
  { id: '69', category: 'Zapojení zásuvek, vypínačů', taskName: 'Osazení a zapojení spínače (1pól) 10A/250V', unit: 'ks', pricePerUnit: 90 },
  { id: '70', category: 'Zapojení zásuvek, vypínačů', taskName: 'Osazení a zapojení přepínače (sériový, střídavý) 10A/250V', unit: 'ks', pricePerUnit: 99 },
  { id: '71', category: 'Zapojení zásuvek, vypínačů', taskName: 'Osazení a zapojení přepínače (křížový) 10A/250V', unit: 'ks', pricePerUnit: 109 },
  { id: '72', category: 'Zapojení zásuvek, vypínačů', taskName: 'Osazení a zapojení přepínače (dvojitý sériový) 10A/250V', unit: 'ks', pricePerUnit: 128 },
  { id: '73', category: 'Zapojení zásuvek, vypínačů', taskName: 'Osazení a zapojení zásuvky TV+R+SAT', unit: 'ks', pricePerUnit: 148 },

  { id: '74', category: 'Ostatní', taskName: 'Zapojení stavebního rozvaděče', unit: 'kpl', pricePerUnit: 563 },
  { id: '75', category: 'Ostatní', taskName: 'Uložení ohebné trubky ve zdi do pr.25mm vč. sádrování', unit: 'bm', pricePerUnit: 34 },
  { id: '76', category: 'Ostatní', taskName: 'Uložení ohebné trubky ve zdi do pr.50mm vč. sádrování', unit: 'bm', pricePerUnit: 42 },
  { id: '77', category: 'Ostatní', taskName: 'Montáž ochranné trubky nástěnné', unit: 'bm', pricePerUnit: 34 },
  { id: '78', category: 'Ostatní', taskName: 'Montáž plastové lišty (o rozměru do 20x30mm)', unit: 'bm', pricePerUnit: 33 },
  { id: '79', category: 'Ostatní', taskName: 'Montáž plastové lišty (o rozměru do 30x60mm)', unit: 'bm', pricePerUnit: 39 },
  { id: '80', category: 'Ostatní', taskName: 'Montáž plastového žlabu (o rozměru do 50x100mm)', unit: 'bm', pricePerUnit: 44 },
  { id: '81', category: 'Ostatní', taskName: 'Montáž ocelového žlabu uchyceného na závitové tyči', unit: 'bm', pricePerUnit: 63 },
  { id: '82', category: 'Ostatní', taskName: 'Přesun materiálu (pokud není připraven v patře realizace)', unit: 'hod', pricePerUnit: 257 },

  { id: '83', category: 'Kompletace', taskName: 'Přikotvení, sestavení a zapojení žárovkového svítidla', unit: 'ks', pricePerUnit: 294 },
  { id: '84', category: 'Kompletace', taskName: 'Přikotvení, sestavení a zapojení zářivkového svítidla', unit: 'ks', pricePerUnit: 350 },
  { id: '85', category: 'Kompletace', taskName: 'Přikotvení, sestavení a zapojení leddiodového pásku včetně lišty a difuzoru', unit: 'bm', pricePerUnit: 207 },
  { id: '86', category: 'Kompletace', taskName: 'Zapojení trafa', unit: 'ks', pricePerUnit: 122 },
  { id: '87', category: 'Kompletace', taskName: 'Montáž objímky se žárovkou', unit: 'ks', pricePerUnit: 44 },
  { id: '88', category: 'Kompletace', taskName: 'Přikotvení, sestavení a zapojení bodového svítidla', unit: 'ks', pricePerUnit: 144 },
  { id: '89', category: 'Kompletace', taskName: 'Zapojení digestoře', unit: 'ks', pricePerUnit: 483 },
  { id: '90', category: 'Kompletace', taskName: 'Zapojení ventilátoru', unit: 'ks', pricePerUnit: 483 },
  { id: '91', category: 'Kompletace', taskName: 'Zapojení elektrické varné desky', unit: 'ks', pricePerUnit: 483 }
];

export const getCableLength = (cable: any) => {
  if (!cable.path || cable.path.length < 2) return 0;
  let len = 0;
  for (let i = 0; i < cable.path.length - 1; i++) {
    const a = cable.path[i];
    const b = cable.path[i + 1];
    len += Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
  }
  return len;
};

export const ITEM_PRICES = {
  socket: { single: 165, double: 245, triple: 385, quad: 515, tv: 225, internet: 195 },
  switch: { type1: 125, type5: 165, type6: 145, type7: 185, bell: 135 },
  light: { led: 450, halogen: 350, incandescent: 150, fluorescent: 300, fan: 1250 },
  cable: {
    'CYKY-J 3x1.5': 18, 'CYKY-J 3x2.5': 26, 'CYKY-J 5x2.5': 36,
    'CYKY-J 5x1.5': 24, 'CYKY-J 4x1.5': 22, 'CYKY-J 4x2.5': 32,
    'CYKY-J 3x4': 45, 'CYKY-J 5x4': 65, 'CYKY-J 3x6': 75,
    'UTP Cat 6': 16, 'Koax 75Ω': 14
  },
  distributor: 2850
};

export const getCategoryName = (cat: string, lang: string) => {
  const trans: Record<string, Record<string, string>> = {
    CZ: {
      'Sekání šliců (drážek) a kapes': 'Sekání šliců (drážek) a kapes',
      'Krabice': 'Krabice',
      'Tahání kabelů': 'Tahání kabelů',
      'Rozvaděče': 'Rozvaděče',
      'Zapojení zásuvek, vypínačů': 'Zapojení zásuvek, vypínačů',
      'Ostatní': 'Ostatní',
      'Kompletace': 'Kompletace'
    },
    SK: {
      'Sekání šliců (drážek) a kapes': 'Sekanie drážok a vreciek',
      'Krabice': 'Krabice',
      'Tahání kabelů': 'Ťahanie káblov',
      'Rozvaděče': 'Rozvodnice',
      'Zapojení zásuvek, vypínačů': 'Zapojenie zásuviek, vypínov',
      'Ostatní': 'Ostatné',
      'Kompletace': 'Kompletizácia'
    },
    EN: {
      'Sekání šliců (drážek) a kapes': 'Chasing grooves & pockets',
      'Krabice': 'Boxes & enclosures',
      'Tahání kabelů': 'Cable pulling',
      'Rozvaděče': 'Switchboards',
      'Zapojení zásuvek, vypínačů': 'Wiring sockets & switches',
      'Ostatní': 'Others',
      'Kompletace': 'Assembly & fitting'
    },
    DE: {
      'Sekání šliců (drážek) a kapes': 'Schlitze- & Taschenfräsen',
      'Krabice': 'Dosen installation',
      'Tahání kabelů': 'Kabelverlegung',
      'Rozvaděče': 'Verteiler',
      'Zapojení zásuvek, vypínačů': 'Anschluss Steckdosen & Schalter',
      'Ostatní': 'Sonstiges',
      'Kompletace': 'Endmontage'
    },
    FR: {
      'Sekání šliců (drážek) a kapes': 'Saignées et encastrements',
      'Krabice': 'Boîtes d\'encastrement',
      'Tahání kabelů': 'Tirage de câbles',
      'Rozvaděče': 'Tableaux électriques',
      'Zapojení zásuvek, vypínačů': 'Câblage prises & interrupteurs',
      'Ostatní': 'Autres',
      'Kompletace': 'Pose & appareillage'
    },
    ES: {
      'Sekání šliců (drážek) a kapes': 'Ranurado y cajetines',
      'Krabice': 'Cajas de empotrar',
      'Tahání kabelů': 'Tendido de cables',
      'Rozvaděče': 'Cuadros de distribución',
      'Zapojení zásuvek, vypínačů': 'Conexión de enchufes e interruptores',
      'Ostatní': 'Otros',
      'Kompletace': 'Montaje final'
    }
  };
  return trans[lang]?.[cat] || cat;
};

export const getTaskName = (taskName: string, lang: string) => {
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

export default function PricelistPanel({ open, onClose }: Props) {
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
      }, 320);
      return () => clearTimeout(timer);
    }
  }, [open, shouldRender]);

  const { project, pricelistQuantities, updatePricelistQuantity, updateProjectSettings } = useStore();

  const language = useStore(state => state.project.settings.language) || 'CZ';
  const activeLang = resolveLanguage(language);
  const tObj = getTranslation(activeLang);
  const budgetTrans = tObj.budget;

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const includeLabor = project.settings.includeLabor !== false;

  useEffect(() => {
    // Inicializovat automatické sekce jako otevřené pro maximální přehlednost
    setExpandedSections({
      [budgetTrans.materialAuto]: true,
      'automatic_labor': true
    });
  }, [budgetTrans.materialAuto]);

  const toggleSection = (sectionKey: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }));
  };

  if (!shouldRender) return null;

  // Currency rate and symbols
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

  const projectItems: { name: string, qty: number, unit: string, price: number }[] = [];

  // Sockets
  const socketCounts: any = {};
  project.sockets.forEach(s => { socketCounts[s.socketType] = (socketCounts[s.socketType] || 0) + 1; });
  Object.entries(socketCounts).forEach(([type, count]) => {
    projectItems.push({
      name: `${budgetTrans.materials.socket} ${type === 'internet' ? 'LAN' : type.toUpperCase()}`,
      qty: count as number,
      unit: budgetTrans.materials.pcs,
      price: ITEM_PRICES.socket[type as keyof typeof ITEM_PRICES.socket] || 200
    });
  });

  // Switches
  const switchCounts: any = {};
  project.switches.forEach(s => { switchCounts[s.switchType] = (switchCounts[s.switchType] || 0) + 1; });
  Object.entries(switchCounts).forEach(([type, count]) => {
    const names = budgetTrans.materials.switchTypes || {};
    const labelStr = names[type as keyof typeof names] || type;
    projectItems.push({
      name: `${budgetTrans.materials.switch} ${labelStr}`,
      qty: count as number,
      unit: budgetTrans.materials.pcs,
      price: ITEM_PRICES.switch[type as keyof typeof ITEM_PRICES.switch] || 150
    });
  });

  // Lights
  const lightCounts: any = {};
  project.lights.forEach(l => { lightCounts[l.lightType] = (lightCounts[l.lightType] || 0) + 1; });
  Object.entries(lightCounts).forEach(([type, count]) => {
    projectItems.push({
      name: `${budgetTrans.materials.light} ${type.toUpperCase()}`,
      qty: count as number,
      unit: budgetTrans.materials.pcs,
      price: ITEM_PRICES.light[type as keyof typeof ITEM_PRICES.light] || 400
    });
  });

  // Cables
  const cableLens: any = {};
  project.cables.forEach(c => { cableLens[c.cableType] = (cableLens[c.cableType] || 0) + getCableLength(c); });
  Object.entries(cableLens).forEach(([type, len]) => {
    projectItems.push({
      name: `${budgetTrans.materials.cable} ${type}`,
      qty: Math.ceil(len as number),
      unit: budgetTrans.materials.meters,
      price: ITEM_PRICES.cable[type as keyof typeof ITEM_PRICES.cable] || 20
    });
  });

  // Distributors
  if (project.distributors.length > 0) {
    projectItems.push({
      name: budgetTrans.materials.distributor,
      qty: project.distributors.length,
      unit: budgetTrans.materials.pcs,
      price: ITEM_PRICES.distributor
    });
  }

  const projectTotal = projectItems.reduce((sum, item) => sum + (item.qty * item.price), 0);

  // Automatický výpočet cen práce na základě prvků na plátně a cen z cenikyremesel.cz:
  const totalCableLength = project.cables.reduce((sum, c) => sum + getCableLength(c), 0);
  const cableLengthMeters = Math.ceil(totalCableLength);

  const socketCount = project.sockets.filter(s => s.socketType !== 'tv' && s.socketType !== 'internet').length;
  const tvInternetCount = project.sockets.filter(s => s.socketType === 'tv' || s.socketType === 'internet').length;
  const switchCount = project.switches.length;
  const lightCount = project.lights.length;
  const distributorCount = project.distributors.length;
  const distributorModules = project.distributors.reduce((sum, d) => sum + (d.elements ? d.elements.length : 0), 0) || (distributorCount * 12);

  const laborItems: { name: string; qty: number; unit: string; price: number; code: string }[] = [];

  if (cableLengthMeters > 0) {
    // 1. Drážkování v cihle (cena 69 Kč/bm)
    laborItems.push({
      code: 'grooving',
      name: activeLang === 'CZ' ? 'Sekání drážky v cihlové stěně (do 30x30mm)' : activeLang === 'SK' ? 'Sekanie drážky v tehlovej stene (do 30x30mm)' : 'Chasing grooves in brick wall (up to 30x30mm)',
      qty: cableLengthMeters,
      unit: budgetTrans.materials.meters,
      price: 69
    });

    // 2. Tahání kabelů ve zdech vč. sádrování (cena 33 Kč/bm)
    laborItems.push({
      code: 'pulling',
      name: activeLang === 'CZ' ? 'Tahání kabelu CYKY ve zdech vč. sádrování' : activeLang === 'SK' ? 'Ťahanie kábla CYKY v stenách vrátane sadrovania' : 'CYKY cable pulling in walls incl. plastering',
      qty: cableLengthMeters,
      unit: budgetTrans.materials.meters,
      price: 33
    });
  }

  // Celkový počet krabic (zásuvky + vypínače + TV/LAN)
  const totalBoxes = socketCount + tvInternetCount + switchCount;
  if (totalBoxes > 0) {
    // 3. Vykroužení krabic v cihle (cena 88 Kč/ks)
    laborItems.push({
      code: 'box_drilling',
      name: activeLang === 'CZ' ? 'Vykroužení kapsy pro krabici v cihle (pr. 72mm)' : activeLang === 'SK' ? 'Vykruženie otvoru pre krabicu v tehle (pr. 72mm)' : 'Drilling wall box pocket in brick (dia. 72mm)',
      qty: totalBoxes,
      unit: budgetTrans.materials.pcs,
      price: 88
    });

    // 4. Osazení krabic (cena 34 Kč/ks)
    laborItems.push({
      code: 'box_fitting',
      name: activeLang === 'CZ' ? 'Osazení krabice do zděné stěny vč. sádrování' : activeLang === 'SK' ? 'Osadenie krabice do murovanej steny vrátane sadrovania' : 'Fitting box in masonry wall incl. plastering',
      qty: totalBoxes,
      unit: budgetTrans.materials.pcs,
      price: 34
    });
  }

  // 5. Zapojení zásuvek (cena 108 Kč/ks)
  if (socketCount > 0) {
    laborItems.push({
      code: 'socket_wiring',
      name: activeLang === 'CZ' ? 'Osazení a zapojení zásuvky 230V' : activeLang === 'SK' ? 'Osadenie a zapojenie zásuvky 230V' : 'Installing & wiring 230V socket outlet',
      qty: socketCount,
      unit: budgetTrans.materials.pcs,
      price: 108
    });
  }

  // 6. Zapojení TV a internetových zásuvek (cena 148 Kč/ks)
  if (tvInternetCount > 0) {
    laborItems.push({
      code: 'tv_internet_wiring',
      name: activeLang === 'CZ' ? 'Osazení a zapojení slaboproudé zásuvky (TV, LAN)' : activeLang === 'SK' ? 'Osadenie a zapojenie slaboprúdej zásuvky (TV, LAN)' : 'Installing & wiring low-voltage socket (TV, LAN)',
      qty: tvInternetCount,
      unit: budgetTrans.materials.pcs,
      price: 148
    });
  }

  // 7. Zapojení spínačů (cena 90 Kč/ks)
  if (switchCount > 0) {
    laborItems.push({
      code: 'switch_wiring',
      name: activeLang === 'CZ' ? 'Osazení a zapojení spínače / vypínače' : activeLang === 'SK' ? 'Osadenie a zapojenie spínača / vypínača' : 'Installing & wiring light switch',
      qty: switchCount,
      unit: budgetTrans.materials.pcs,
      price: 90
    });
  }

  // 8. Zapojení svítidel (cena 294 Kč/ks)
  if (lightCount > 0) {
    laborItems.push({
      code: 'light_wiring',
      name: activeLang === 'CZ' ? 'Sestavení, montáž a zapojení svítidla' : activeLang === 'SK' ? 'Zostavenie, montáž a zapojenie svietidla' : 'Assembling, mounting & wiring luminaire',
      qty: lightCount,
      unit: budgetTrans.materials.pcs,
      price: 294
    });
  }

  // 9. Osazení rozvaděče (cena 615 Kč/ks)
  if (distributorCount > 0) {
    laborItems.push({
      code: 'distributor_fitting',
      name: activeLang === 'CZ' ? 'Osazení rozvaděče do zdi vč. sádrování' : activeLang === 'SK' ? 'Osadenie rozvodnice do steny vrátane sadrovania' : 'Fitting switchboard into wall incl. plastering',
      qty: distributorCount,
      unit: budgetTrans.materials.pcs,
      price: 615
    });

    // 10. Zapojení jističů v rozvaděči (cena 232 Kč/ks)
    if (distributorModules > 0) {
      laborItems.push({
        code: 'breaker_wiring',
        name: activeLang === 'CZ' ? 'Zapojení jističe / chrániče v rozvaděči vč. propojení' : activeLang === 'SK' ? 'Zapojenie ističa / chrániča v rozvodnici vrátane prepojenia' : 'Wiring circuit breaker / RCD in switchboard',
        qty: distributorModules,
        unit: budgetTrans.materials.pcs,
        price: 232
      });
    }
  }

  const laborTotal = laborItems.reduce((sum, item) => sum + (item.qty * item.price), 0);

  const updateQuantity = (id: string, delta: number) => {
    const newQty = Math.max(0, (pricelistQuantities[id] ?? 0) + delta);
    updatePricelistQuantity(id, newQty);
  };

  const totalPrice = projectTotal + PRICELIST_DATA.reduce((sum, item) => {
    const qty = pricelistQuantities[item.id] ?? 0;
    return sum + (qty * item.pricePerUnit);
  }, 0) + (includeLabor ? laborTotal : 0);

  const categories = Array.from(new Set(PRICELIST_DATA.map(item => item.category)));
  const itemsByCategory: Record<string, PriceItem[]> = {};

  categories.forEach(cat => {
    itemsByCategory[cat] = PRICELIST_DATA.filter(item => item.category === cat);
  });

  // Multilingual CSV download function
  const downloadCsv = () => {
    const csvRows = [];
    
    // Headers in localized languages
    const isSk = activeLang === 'SK';
    const isEn = activeLang === 'EN';
    const isDe = activeLang === 'DE';
    const isFr = activeLang === 'FR';
    const isEs = activeLang === 'ES';
    
    let hItem = 'Položka';
    let hUnit = 'Jednotka';
    let hPrice = 'Cena/j.';
    let hTotal = 'Celkem';
    
    if (isSk) { hItem = 'Položka'; hUnit = 'Jedn.'; hPrice = 'Cena/j.'; hTotal = 'Celkom'; }
    else if (isEn) { hItem = 'Item'; hUnit = 'Unit'; hPrice = 'Price/u'; hTotal = 'Total'; }
    else if (isDe) { hItem = 'Artikel'; hUnit = 'Einheit'; hPrice = 'Preis/Einh.'; hTotal = 'Gesamt'; }
    else if (isFr) { hItem = 'Article'; hUnit = 'Unité'; hPrice = 'Prix/u'; hTotal = 'Total'; }
    else if (isEs) { hItem = 'Artículo'; hUnit = 'Unidad'; hPrice = 'Precio/u'; hTotal = 'Total'; }
    
    csvRows.push([hItem, hUnit, hPrice, hTotal].join(','));
    
    projectItems.forEach(item => {
      csvRows.push([
        `"${item.name}"`,
        item.unit,
        (item.price / rate).toFixed(2),
        ((item.qty * item.price) / rate).toFixed(2)
      ].join(','));
    });
    
    PRICELIST_DATA.forEach(item => {
      const qty = pricelistQuantities[item.id] ?? 0;
      if (qty > 0) {
        csvRows.push([
          `"${getTaskName(item.taskName, activeLang)}"`,
          item.unit,
          (item.pricePerUnit / rate).toFixed(2),
          ((qty * item.pricePerUnit) / rate).toFixed(2)
        ].join(','));
      }
    });

    if (includeLabor) {
      laborItems.forEach(item => {
        csvRows.push([
          `"${item.name}"`,
          item.unit,
          (item.price / rate).toFixed(2),
          ((item.qty * item.price) / rate).toFixed(2)
        ].join(','));
      });
    }
    
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + csvRows.map(e => e).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `budget_${project.name || 'project'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-start justify-start p-0 overflow-hidden pointer-events-none">
      {/* Panel container - floating Apple sheet */}
      <div
        className={cn(
          "relative left-[68px] top-[20px] w-[650px] max-w-[calc(100vw-80px)] h-[calc(100vh-40px)] max-h-[calc(100vh-40px)]",
          "bg-[#1E1E1C]/95 backdrop-blur-md border border-[#3D3D3B] rounded-3xl shadow-2xl",
          "flex flex-col pointer-events-auto",
          animClass
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#3D3D3B] bg-[#252522] rounded-t-3xl shrink-0">
          <div className="flex items-center gap-6 flex-1">
            <div className="flex items-center gap-2">
              <Receipt size={18} className="text-[#E8923C]" />
              <h2 className="text-sm font-bold text-[#E8E8E0]">{budgetTrans.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-300">{budgetTrans.total}</span>
              <span className="text-base font-bold text-orange-500">{convertPrice(totalPrice)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={downloadCsv} title={budgetTrans.downloadCsv} className="p-2 rounded-full transition-colors text-slate-400 hover:bg-[#3D3D3B] hover:text-white mr-1">
              <Download size={18} />
            </button>
            <button onClick={onClose} className="p-1 rounded-full transition-colors text-slate-400 hover:bg-[#3D3D3B] hover:text-white">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Labor cost toggle bar */}
        <div className="px-6 py-3 border-b border-[#2D2D2C] bg-[#252522] flex items-center justify-between shrink-0">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-[#E8E8E0]">
              {activeLang === 'CZ' ? 'Zahrnout cenu za elektrikářské práce' : activeLang === 'SK' ? 'Zahrnúť cenu za elektrikárske práce' : 'Include Electrician Labor Pricing'}
            </span>
            <span className="text-[10px] text-[#8E8E93]">
              {activeLang === 'CZ' ? 'Automatický výpočet montáže dle cenikyremesel.cz' : activeLang === 'SK' ? 'Automatický výpočet montáže podľa cenikyremesel.cz' : 'Automatic labor calculation based on cenikyremesel.cz'}
            </span>
          </div>
          <button
            onClick={() => updateProjectSettings({ includeLabor: !includeLabor })}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
              includeLabor ? "bg-[#E8923C]" : "bg-[#3D3D3B]"
            )}
          >
            <span
              className={cn(
                "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                includeLabor ? "translate-x-5" : "translate-x-0"
              )}
            />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-[#4D4D4D] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
          <div className="px-6 py-4 space-y-2">

            {/* Project Auto-Calculated Items */}
            <div className="mb-4">
              <button
                onClick={() => toggleSection(budgetTrans.materialAuto)}
                className={cn(
                  "w-full flex items-center gap-2 px-4 py-3 rounded-xl transition-colors mb-2 text-left",
                  expandedSections[budgetTrans.materialAuto]
                    ? "bg-[#3D3D3B] text-orange-400 font-bold"
                    : "bg-[#252522] hover:bg-[#3D3D3B] text-white"
                )}
              >
                <ChevronDown
                  size={18}
                  className={cn(
                    "transition-transform shrink-0",
                    expandedSections[budgetTrans.materialAuto] ? "rotate-180 text-orange-400" : "text-slate-400"
                  )}
                />
                <span className="font-bold flex-1 text-xs">{budgetTrans.materialAuto}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500 text-white font-bold">{projectItems.length} {budgetTrans.itemsCount}</span>
              </button>

              {expandedSections[budgetTrans.materialAuto] && (
                <div className="overflow-hidden rounded-xl border border-orange-900/30 bg-[#141413] mb-4 shadow-sm">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#2D2D2C] bg-orange-950/10">
                        <th className="text-left px-4 py-2 font-semibold text-orange-200">{budgetTrans.colItem}</th>
                        <th className="text-center px-4 py-2 font-semibold w-20 text-orange-200">{budgetTrans.colUnit}</th>
                        <th className="text-right px-4 py-2 font-semibold w-24 text-orange-200">{budgetTrans.colPrice}</th>
                        <th className="text-right px-4 py-2 font-semibold w-32 text-orange-200">{budgetTrans.colTotal}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projectItems.map((item, idx) => (
                        <tr key={idx} className="border-b border-[#2D2D2C] last:border-0 hover:bg-orange-950/5 transition-colors">
                          <td className="px-4 py-2.5 font-medium text-slate-300">{item.name}</td>
                          <td className="px-4 py-2.5 text-center text-[#8A8580]">{item.qty} {item.unit}</td>
                          <td className="px-4 py-2.5 text-right text-[#8A8580]">{convertPrice(item.price)}</td>
                          <td className="px-4 py-2.5 text-right font-bold text-orange-400">{convertPrice(item.qty * item.price)}</td>
                        </tr>
                      ))}
                      <tr className="bg-orange-950/20">
                        <td colSpan={3} className="px-4 py-2.5 text-right font-bold text-slate-300">
                          {activeLang === 'CZ' ? 'Mezisoučet materiálu:' : activeLang === 'SK' ? 'Medzisúčet materiálu:' : activeLang === 'DE' ? 'Zwischensumme Material:' : activeLang === 'FR' ? 'Sous-total matériel :' : activeLang === 'ES' ? 'Subtotal material:' : 'Material subtotal:'}
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-base text-orange-400">{convertPrice(projectTotal)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Automatic Electrician Labor Pricing Section */}
            {includeLabor && laborItems.length > 0 && (
              <div className="mb-4">
                <button
                  onClick={() => toggleSection('automatic_labor')}
                  className={cn(
                    "w-full flex items-center gap-2 px-4 py-3 rounded-xl transition-colors mb-2 text-left",
                    expandedSections['automatic_labor']
                      ? "bg-[#3D3D3B] text-blue-400 font-bold"
                      : "bg-[#252522] hover:bg-[#3D3D3B] text-white"
                  )}
                >
                  <ChevronDown
                    size={18}
                    className={cn(
                      "transition-transform shrink-0",
                      expandedSections['automatic_labor'] ? "rotate-180 text-blue-400" : "text-slate-400"
                    )}
                  />
                  <span className="font-bold flex-1 text-xs">
                    {activeLang === 'CZ' ? 'Automatická cena práce elektrikáře' : activeLang === 'SK' ? 'Automatická cena práce elektrikára' : 'Automatically calculated electrician labor'}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500 text-white font-bold">{laborItems.length} {budgetTrans.itemsCount}</span>
                </button>

                {expandedSections['automatic_labor'] && (
                  <div className="overflow-hidden rounded-xl border border-blue-900/30 bg-[#141413] mb-4 shadow-sm">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-[#2D2D2C] bg-blue-950/10">
                          <th className="text-left px-4 py-2 font-semibold text-blue-200">{budgetTrans.colItem}</th>
                          <th className="text-center px-4 py-2 font-semibold w-20 text-blue-200">{budgetTrans.colUnit}</th>
                          <th className="text-right px-4 py-2 font-semibold w-24 text-blue-200">{budgetTrans.colPrice}</th>
                          <th className="text-right px-4 py-2 font-semibold w-32 text-blue-200">{budgetTrans.colTotal}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {laborItems.map((item, idx) => (
                          <tr key={idx} className="border-b border-[#2D2D2C] last:border-0 hover:bg-blue-950/5 transition-colors">
                            <td className="px-4 py-2.5 font-medium text-slate-300 text-xs">{item.name}</td>
                            <td className="px-4 py-2.5 text-center text-[#8A8580] text-xs">{item.qty} {item.unit}</td>
                            <td className="px-4 py-2.5 text-right text-[#8A8580] text-xs">{convertPrice(item.price)}</td>
                            <td className="px-4 py-2.5 text-right font-bold text-blue-400 text-xs">{convertPrice(item.qty * item.price)}</td>
                          </tr>
                        ))}
                        <tr className="bg-blue-950/20">
                          <td colSpan={3} className="px-4 py-2.5 text-right font-bold text-slate-300 text-xs">
                            {activeLang === 'CZ' ? 'Mezisoučet práce (auto):' : activeLang === 'SK' ? 'Medzisúčet práce (auto):' : 'Labor subtotal (auto):'}
                          </td>
                          <td className="px-4 py-2.5 text-right font-bold text-base text-blue-400 text-xs">{convertPrice(laborTotal)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            <div className="h-px w-full my-4 bg-[#3D3D3B]" />
            <h3 className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              {activeLang === 'CZ' ? 'Práce a montáž (Manuální výběr)' : activeLang === 'SK' ? 'Práce a montáž (Manuálny výber)' : activeLang === 'DE' ? 'Arbeit & Montage (Manuelle Auswahl)' : activeLang === 'FR' ? 'Travaux & main d\'œuvre (Sélection manuelle)' : activeLang === 'ES' ? 'Trabajo y montaje (Selección manual)' : 'Labor & Assembly (Manual Selection)'}
            </h3>

            {categories.map(category => (
              <div key={category} className="mb-2">
                <button
                  onClick={() => toggleSection(category)}
                  className={cn(
                    "w-full flex items-center gap-2 px-4 py-3 rounded-xl transition-colors mb-2 text-left",
                    expandedSections[category]
                      ? "bg-[#3D3D3B] text-blue-400 font-bold"
                      : "bg-[#252522] hover:bg-[#3D3D3B] text-white"
                  )}
                >
                  <ChevronDown
                    size={18}
                    className={cn(
                      "transition-transform shrink-0",
                      expandedSections[category] ? "rotate-180 text-blue-400" : "text-slate-400"
                    )}
                  />
                  <span className="font-medium flex-1 text-xs">{getCategoryName(category, activeLang)}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#1A1A1A] text-slate-400 border border-[#3D3D3B]">{itemsByCategory[category].length} {budgetTrans.itemsCount}</span>
                </button>
                {expandedSections[category] && (
                  <div className="overflow-hidden rounded-xl border border-[#3D3D3B] bg-[#141413]">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-[#3D3D3B] bg-[#252522]">
                          <th className="text-left px-4 py-3 font-semibold text-slate-300">
                            {activeLang === 'CZ' ? 'Popis úkonu' : activeLang === 'SK' ? 'Popis úkonu' : activeLang === 'DE' ? 'Aufgabenbeschreibung' : activeLang === 'FR' ? 'Description de la tâche' : activeLang === 'ES' ? 'Descripción del trabajo' : 'Task description'}
                          </th>
                          <th className="text-center px-4 py-3 font-semibold w-20 text-slate-300">
                            {activeLang === 'CZ' ? 'Jednotka' : activeLang === 'SK' ? 'Jednotka' : activeLang === 'DE' ? 'Einheit' : activeLang === 'FR' ? 'Unité' : activeLang === 'ES' ? 'Unidad' : 'Unit'}
                          </th>
                          <th className="text-right px-4 py-3 font-semibold w-32 text-slate-300">{budgetTrans.colPrice}</th>
                          <th className="text-right px-4 py-3 font-semibold text-slate-300">
                            {activeLang === 'CZ' ? 'Počítadlo' : activeLang === 'SK' ? 'Počítadlo' : activeLang === 'DE' ? 'Menge' : activeLang === 'FR' ? 'Compteur' : activeLang === 'ES' ? 'Contador' : 'Counter'}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {itemsByCategory[category].map((item, idx) => (
                          <tr
                            key={item.id}
                            className={cn(
                              "transition-colors",
                              idx % 2 === 0 ? "bg-[#141413]" : "bg-[#1C1C1B]",
                              "hover:bg-[#252522]",
                              idx < itemsByCategory[category].length - 1 ? "border-b border-[#2D2D2C]" : ""
                            )}
                          >
                            <td className="px-4 py-3 text-slate-300 text-xs">{getTaskName(item.taskName, activeLang)}</td>
                            <td className="px-4 py-3 text-center text-[#8A8580] text-xs">
                              {item.unit === 'ks' ? budgetTrans.materials.pcs : item.unit === 'bm' ? budgetTrans.materials.meters : item.unit}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-blue-400 text-xs">{convertPrice(item.pricePerUnit)}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-3">
                                <div className="flex flex-col gap-1">
                                  <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 rounded-full bg-[#E8923C] hover:bg-[#D4823C] text-white flex items-center justify-center transition-colors shadow-md"><Plus size={14} /></button>
                                  <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 rounded-full bg-[#E8923C] hover:bg-[#D4823C] text-white flex items-center justify-center transition-colors shadow-md"><Minus size={14} /></button>
                                </div>
                                <div className="text-right min-w-[70px]">
                                  <div className="text-xs font-semibold text-slate-300">
                                    {(pricelistQuantities[item.id] ?? 0)} {item.unit === 'ks' ? budgetTrans.materials.pcs : item.unit === 'bm' ? budgetTrans.materials.meters : item.unit}
                                  </div>
                                  <div className="text-xs font-bold text-blue-400">{convertPrice((pricelistQuantities[item.id] ?? 0) * item.pricePerUnit)}</div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#3D3D3B] bg-[#1E1E1C] rounded-b-3xl flex justify-end gap-2 shrink-0">
          <button onClick={onClose} className="px-4 py-2 rounded-xl font-medium transition-colors bg-[#3D3D3B] text-white hover:bg-[#4D4D4B]">
            {activeLang === 'CZ' ? 'Zavřít' : activeLang === 'SK' ? 'Zavrieť' : activeLang === 'DE' ? 'Schließen' : activeLang === 'FR' ? 'Fermer' : activeLang === 'ES' ? 'Cerrar' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
