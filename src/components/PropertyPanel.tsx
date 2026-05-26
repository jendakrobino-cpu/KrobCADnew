import { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { getPhaseColor, pointInPolygon, generateId, determineSide, createRoomFromWalls } from '@/lib/utils';
import type { Point2D, Wall } from '@/types';
import { Trash2, Hash, Plug, ToggleLeft, Lightbulb, ChevronDown, Search, X, ShieldAlert, AlertTriangle, Sparkles, BookOpen, CheckCircle2 } from 'lucide-react';
import { resolveLanguage } from '@/utils/translations';
import { ROOM_CATEGORIES, ALL_ROOM_TYPES, type RoomType, ROOM_NORMS, getRoomTypeFromName } from '@/utils/roomNorms';

const LOCAL_PANEL_TRANS: Record<string, Record<string, any>> = {
  CZ: {
    demoRoom: 'Demo místnost',
    help: 'Nápověda',
    project: 'Projekt',
    walls: 'Zdí',
    sockets: 'Zás.',
    switches: 'Spín.',
    lights: 'Světel',
    cables: 'Kabelů',
    distributors: 'Rozv.',
    roomsTitle: 'Místnosti',
    roomsHintTitle: 'Místnosti: ',
    roomsHintText: 'Vyberte 3+ zdi (Shift+klik), pak klikněte "Vytvořit místnost"',
    roomPlaceholder: 'Míst.',
    createRoomBtn: 'Vytvořit místnost',
    shortcutsTitle: 'Klávesové zkratky',
    helpTitle: 'Nápověda',
    helpSections: {
      shortcuts: 'Klávesové zkratky',
      rooms: 'Místnosti',
      roomsText1: '1. Vyberte 3+ zdi tvořící uzavřený prostor (Shift+klik)',
      roomsText2: '2. Klikněte "Vytvořit místnost" v panelu',
      roomsText3: '3. Pojmenujte místnost',
      doors: 'Dveře',
      doorsText1: 'Toolbar → Dveře → vyberte typ (levé, pravé, dvoukřídlé, garážové)',
      doorsText2: 'Klikněte na zeď pro vložení',
      switches: 'Spínače',
      switchesText: 'Typy: S1, S5, S6, S7, Zvonek',
      cables: 'Kabely',
      cablesText1: '1. Stiskni C, 2. Klikni start, 3. Klikni cíl',
      cablesText2: 'Zelená = zásuvky (CYKY-J 3x2.5)',
      cablesText3: 'Červená = světla/spínače (CYKY-J 3x1.5)',
      distributor: 'Rozvaděč',
      distributorText: 'Tlačítko "Rozvaděč" dole → výběr modulů',
      mobile: 'Mobil',
      mobileText1: '1 prst = kreslení/výběr',
      mobileText2: '2 prsty = posun + pinch zoom'
    },
    socketHeader: 'Zásuvka',
    switchHeader: 'Spínač',
    lightHeader: 'Světlo',
    wallHeader: 'Zeď',
    distributorHeader: 'Rozvaděč',
    doorHeader: 'Dveře',
    sketchHeader: 'Kresba',
    propType: 'Typ',
    propStandard: 'Standard',
    propHeight: 'Výška (cm)',
    propSide: 'Strana',
    propPhase: 'Fáze',
    propIp: 'IP',
    propLabel: 'Štítek',
    propWidth: 'Šířka',
    propHeightLabel: 'Výška',
    propOpening: 'Otevírání',
    propColor: 'Barva',
    propThickness: 'Tloušťka',
    propPoints: 'Bodů',
    socketTypes: {
      single: 'Jednoduchá 230V',
      double: 'Dvojitá 230V',
      triple: 'Trojitá 230V',
      quad: 'Čtyřnásobná 230V',
      tv: 'TV (koaxiální)',
      internet: 'Internet (RJ45)'
    },
    switchTypes: {
      type1: 'S1 - jednopáka',
      type5: 'S5 - sériový',
      type6: 'S6 - střídavý',
      type7: 'S7 - křížový',
      bell: 'Zvonek'
    },
    lightTypes: {
      led: 'LED',
      halogen: 'Halogen',
      fluorescent: 'Zářivka',
      fan: 'Ventilátor'
    },
    sides: {
      inside: 'Vnitřek místnosti',
      outside: 'Vnější strana'
    },
    doorTypes: {
      left: 'Levé',
      right: 'Pravé',
      double: 'Dvoukřídlé',
      garage: 'Garážové'
    },
    doorSwings: {
      inward: 'Do pokoje',
      outward: 'Ven z pokoje'
    },
    wallInfo: {
      length: 'Délka',
      thickness: 'Tloušťka',
      type: 'Typ',
      loadBearing: 'Nosná',
      partition: 'Příčka'
    },
    distributorInfo: {
      modules: 'Moduly',
      position: 'Pozice',
      editHint: 'Pro editaci klikněte na tlačítko "Rozvaděč" dole'
    },
    neutralNote: '+ N vodič, PEN vodič',
    groundNote: '+ N vodič, PEN vodič (ochranné uzemnění)',
    selectionInfo: 'Vybráno {count} prvků ({walls} zdí)',
    selectPrompt: 'Vyberte prvek pro zobrazení vlastností'
  },
  SK: {
    demoRoom: 'Demo miestnosť',
    help: 'Nápoveda',
    project: 'Projekt',
    walls: 'Stien',
    sockets: 'Zás.',
    switches: 'Spín.',
    lights: 'Svetiel',
    cables: 'Káblov',
    distributors: 'Rozv.',
    roomsTitle: 'Miestnosti',
    roomsHintTitle: 'Miestnosti: ',
    roomsHintText: 'Vyberte 3+ steny (Shift+klik), potom kliknite "Vytvoriť miestnosť"',
    roomPlaceholder: 'Miest.',
    createRoomBtn: 'Vytvoriť miestnosť',
    shortcutsTitle: 'Klávesové skratky',
    helpTitle: 'Nápoveda',
    helpSections: {
      shortcuts: 'Klávesové skratky',
      rooms: 'Miestnosti',
      roomsText1: '1. Vyberte 3+ steny tvoriace uzavretý priestor (Shift+klik)',
      roomsText2: '2. Kliknite "Vytvoriť miestnosť" v paneli',
      roomsText3: '3. Pomenujte miestnosť',
      doors: 'Dvere',
      doorsText1: 'Toolbar → Dvere → vyberte typ (ľavé, pravé, dvojkrídlové, garážové)',
      doorsText2: 'Kliknite na stenu pre vloženie',
      switches: 'Spínače',
      switchesText: 'Typy: S1, S5, S6, S7, Zvonček',
      cables: 'Káble',
      cablesText1: '1. Stlačte C, 2. Kliknite štart, 3. Kliknite cieľ',
      cablesText2: 'Zelená = zásuvky (CYKY-J 3x2.5)',
      cablesText3: 'Červená = svetlá/spínače (CYKY-J 3x1.5)',
      distributor: 'Rozvádzač',
      distributorText: 'Tlačidlo "Rozvádzač" dole → výber modulov',
      mobile: 'Mobil',
      mobileText1: '1 prst = kreslenie/výber',
      mobileText2: '2 prsty = posun + pinch zoom'
    },
    socketHeader: 'Zásuvka',
    switchHeader: 'Spínač',
    lightHeader: 'Svetlo',
    wallHeader: 'Stena',
    distributorHeader: 'Rozvádzač',
    doorHeader: 'Dvere',
    sketchHeader: 'Kresba',
    propType: 'Typ',
    propStandard: 'Štandard',
    propHeight: 'Výška (cm)',
    propSide: 'Strana',
    propPhase: 'Fáza',
    propIp: 'IP',
    propLabel: 'Štítok',
    propWidth: 'Šírka',
    propHeightLabel: 'Výška',
    propOpening: 'Otváranie',
    propColor: 'Farba',
    propThickness: 'Hrúbka',
    propPoints: 'Bodov',
    socketTypes: {
      single: 'Jednoduchá 230V',
      double: 'Dvojitá 230V',
      triple: 'Trojitá 230V',
      quad: 'Štvoritá 230V',
      tv: 'TV (koaxiálna)',
      internet: 'Internet (RJ45)'
    },
    switchTypes: {
      type1: 'S1 - jednopáka',
      type5: 'S5 - sériový',
      type6: 'S6 - striedavý',
      type7: 'S7 - krížový',
      bell: 'Zvonček'
    },
    lightTypes: {
      led: 'LED',
      halogen: 'Halogén',
      fluorescent: 'Žiarivka',
      fan: 'Ventilátor'
    },
    sides: {
      inside: 'Vnútro miestnosti',
      outside: 'Vonkajšia strana'
    },
    doorTypes: {
      left: 'Ľavé',
      right: 'Pravé',
      double: 'Dvojkrídlové',
      garage: 'Garážové'
    },
    doorSwings: {
      inward: 'Do izby',
      outward: 'Von z izby'
    },
    wallInfo: {
      length: 'Dĺžka',
      thickness: 'Hrúbka',
      type: 'Typ',
      loadBearing: 'Nosná',
      partition: 'Priečka'
    },
    distributorInfo: {
      modules: 'Moduly',
      position: 'Pozícia',
      editHint: 'Pre editáciu kliknite na tlačidlo "Rozvádzač" dole'
    },
    neutralNote: '+ N vodič, PEN vodič',
    groundNote: '+ N vodič, PEN vodič (ochranné uzemnenie)',
    selectionInfo: 'Vybraných {count} prvkov ({walls} stien)',
    selectPrompt: 'Vyberte prvok pre zobrazenie vlastností'
  },
  EN: {
    demoRoom: 'Demo Room',
    help: 'Help',
    project: 'Project',
    walls: 'Walls',
    sockets: 'Sockets',
    switches: 'Switches',
    lights: 'Lights',
    cables: 'Cables',
    distributors: 'Switchboards',
    roomsTitle: 'Rooms',
    roomsHintTitle: 'Rooms: ',
    roomsHintText: 'Select 3+ walls (Shift+click), then click "Create room"',
    roomPlaceholder: 'Room',
    createRoomBtn: 'Create room',
    shortcutsTitle: 'Keyboard Shortcuts',
    helpTitle: 'Help',
    helpSections: {
      shortcuts: 'Keyboard Shortcuts',
      rooms: 'Rooms',
      roomsText1: '1. Select 3+ walls forming an enclosed area (Shift+click)',
      roomsText2: '2. Click "Create room" in the properties panel',
      roomsText3: '3. Name the room',
      doors: 'Doors',
      doorsText1: 'Toolbar → Door → select type (left, right, double, garage)',
      doorsText2: 'Click on wall to place',
      switches: 'Switches',
      switchesText: 'Types: S1, S5, S6, S7, Bell',
      cables: 'Cables',
      cablesText1: '1. Press C, 2. Click start, 3. Click target',
      cablesText2: 'Green = Sockets (CYKY-J 3x2.5)',
      cablesText3: 'Red = Lights/switches (CYKY-J 3x1.5)',
      distributor: 'Switchboards',
      distributorText: 'Switchboard button at the bottom → select modules',
      mobile: 'Mobile',
      mobileText1: '1 finger = draw/select',
      mobileText2: '2 fingers = pan + pinch zoom'
    },
    socketHeader: 'Socket',
    switchHeader: 'Switch',
    lightHeader: 'Light',
    wallHeader: 'Wall',
    distributorHeader: 'Switchboard',
    doorHeader: 'Door',
    sketchHeader: 'Drawing',
    propType: 'Type',
    propStandard: 'Standard',
    propHeight: 'Height (cm)',
    propSide: 'Side',
    propPhase: 'Phase',
    propIp: 'IP',
    propLabel: 'Label',
    propWidth: 'Width',
    propHeightLabel: 'Height',
    propOpening: 'Opening',
    propColor: 'Color',
    propThickness: 'Thickness',
    propPoints: 'Points',
    socketTypes: {
      single: 'Single 230V Socket',
      double: 'Double 230V Socket',
      triple: 'Triple 230V Socket',
      quad: 'Quadruple 230V Socket',
      tv: 'TV Outlet (Coaxial)',
      internet: 'Internet Outlet (RJ45)'
    },
    switchTypes: {
      type1: 'S1 - single-pole',
      type5: 'S5 - series',
      type6: 'S6 - two-way',
      type7: 'S7 - intermediate',
      bell: 'Bell Button'
    },
    lightTypes: {
      led: 'LED Panel',
      halogen: 'Halogen',
      fluorescent: 'Fluorescent',
      fan: 'Ceiling Fan'
    },
    sides: {
      inside: 'Room Interior',
      outside: 'Exterior Side'
    },
    doorTypes: {
      left: 'Left Hand',
      right: 'Right Hand',
      double: 'Double Leaf',
      garage: 'Garage'
    },
    doorSwings: {
      inward: 'Inward',
      outward: 'Outward'
    },
    wallInfo: {
      length: 'Length',
      thickness: 'Thickness',
      type: 'Type',
      loadBearing: 'Load-bearing',
      partition: 'Partition'
    },
    distributorInfo: {
      neutralNote: '+ N wire, PEN wire',
      groundNote: '+ N wire, PEN wire (protective grounding)',
      modules: 'Modules',
      position: 'Position',
      editHint: 'To configure modules click the "Switchboard" button below'
    },
    neutralNote: '+ N wire, PEN wire',
    groundNote: '+ N wire, PEN wire (protective grounding)',
    selectionInfo: 'Selected {count} elements ({walls} walls)',
    selectPrompt: 'Select an element to view its properties'
  },
  DE: {
    demoRoom: 'Demo-Raum',
    help: 'Hilfe',
    project: 'Projekt',
    walls: 'Wände',
    sockets: 'Steckd.',
    switches: 'Schalt.',
    lights: 'Lichter',
    cables: 'Kabel',
    distributors: 'Verteiler',
    roomsTitle: 'Räume',
    roomsHintTitle: 'Räume: ',
    roomsHintText: 'Wählen Sie 3+ Wände aus (Umschalt+Klick), klicken Sie auf "Raum erstellen"',
    roomPlaceholder: 'Raum',
    createRoomBtn: 'Raum erstellen',
    shortcutsTitle: 'Tastenkombinationen',
    helpTitle: 'Hilfe',
    helpSections: {
      shortcuts: 'Tastenkombinationen',
      rooms: 'Räume',
      roomsText1: '1. Wählen Sie 3+ Wände aus, die einen geschlossenen Raum bilden (Umschalt+Klick)',
      roomsText2: '2. Klicken Sie im Eigenschaftsfenster auf "Raum erstellen"',
      roomsText3: '3. Benennen Sie den Raum',
      doors: 'Türen',
      doorsText1: 'Toolbar → Tür → Typ wählen (links, rechts, zweiflügelig, Garage)',
      doorsText2: 'Klicken Sie auf die Wand, um sie zu platzieren',
      switches: 'Schalter',
      switchesText: 'Typen: S1, S5, S6, S7, Klingel',
      cables: 'Kabel',
      cablesText1: '1. Drücken Sie C, 2. Start anklicken, 3. Ziel anklicken',
      cablesText2: 'Grün = Steckdosen (CYKY-J 3x2.5)',
      cablesText3: 'Rot = Licht/Schalter (CYKY-J 3x1.5)',
      distributor: 'Verteiler',
      distributorText: 'Verteiler-Taste unten → Module auswählen',
      mobile: 'Mobil',
      mobileText1: '1 Finger = Zeichnen/Auswählen',
      mobileText2: '2 Finger = Verschieben + Pinch-Zoom'
    },
    socketHeader: 'Steckdose',
    switchHeader: 'Schalter',
    lightHeader: 'Licht',
    wallHeader: 'Wand',
    distributorHeader: 'Verteiler',
    doorHeader: 'Tür',
    sketchHeader: 'Zeichnung',
    propType: 'Typ',
    propStandard: 'Standard',
    propHeight: 'Höhe (cm)',
    propSide: 'Seite',
    propPhase: 'Phase',
    propIp: 'IP',
    propLabel: 'Beschriftung',
    propWidth: 'Breite',
    propHeightLabel: 'Höhe',
    propOpening: 'Öffnung',
    propColor: 'Farbe',
    propThickness: 'Stärke',
    propPoints: 'Punkte',
    socketTypes: {
      single: 'Einfache 230V Steckdose',
      double: 'Doppelte 230V Steckdose',
      triple: 'Dreifache 230V Steckdose',
      quad: 'Vierfache 230V Steckdose',
      tv: 'TV-Anschluss (Koaxial)',
      internet: 'Internet-Anschluss (RJ45)'
    },
    switchTypes: {
      type1: 'S1 - Ausschalter',
      type5: 'S5 - Serienschalter',
      type6: 'S6 - Wechselschalter',
      type7: 'S7 - Kreuzschalter',
      bell: 'Klingeltaster'
    },
    lightTypes: {
      led: 'LED Panel',
      halogen: 'Halogen',
      fluorescent: 'Leuchtstoffröhre',
      fan: 'Lüfter'
    },
    sides: {
      inside: 'Rauminnenseite',
      outside: 'Außenseite'
    },
    doorTypes: {
      left: 'Linksöffnend',
      right: 'Rechtsöffnend',
      double: 'Zweiflügelig',
      garage: 'Garagentor'
    },
    doorSwings: {
      inward: 'Nach innen',
      outward: 'Nach außen'
    },
    wallInfo: {
      length: 'Länge',
      thickness: 'Stärke',
      type: 'Typ',
      loadBearing: 'Tragend',
      partition: 'Trennwand'
    },
    distributorInfo: {
      neutralNote: '+ N-Leiter, PEN-Leiter',
      groundNote: '+ N-Leiter, PEN-Leiter (Schutzerdung)',
      modules: 'Module',
      position: 'Position',
      editHint: 'Um Module zu konfigurieren, klicken Sie unten auf die Schaltfläche "Verteiler"'
    },
    neutralNote: '+ N-Leiter, PEN-Leiter',
    groundNote: '+ N-Leiter, PEN-Leiter (Schutzerdung)',
    selectionInfo: 'Ausgewählt {count} Elemente ({walls} Wände)',
    selectPrompt: 'Wählen Sie ein Element aus, um dessen Eigenschaften anzuzeigen'
  },
  FR: {
    demoRoom: 'Pièce Démo',
    help: 'Aide',
    project: 'Projet',
    walls: 'Murs',
    sockets: 'Prises',
    switches: 'Inter.',
    lights: 'Lampes',
    cables: 'Câbles',
    distributors: 'Tableaux',
    roomsTitle: 'Pièces',
    roomsHintTitle: 'Pièces: ',
    roomsHintText: 'Sélectionnez 3+ murs (Maj+clic), puis cliquez sur "Créer la pièce"',
    roomPlaceholder: 'Pièce',
    createRoomBtn: 'Créer la pièce',
    shortcutsTitle: 'Raccourcis Clavier',
    helpTitle: 'Aide',
    helpSections: {
      shortcuts: 'Raccourcis Clavier',
      rooms: 'Pièces',
      roomsText1: '1. Sélectionnez 3+ murs formant un espace fermé (Maj+clic)',
      roomsText2: '2. Cliquez sur "Créer la pièce" dans le panneau',
      roomsText3: '3. Nommez la pièce',
      doors: 'Portes',
      doorsText1: 'Toolbar → Porte → choisir type (gauche, droite, double, garage)',
      doorsText2: 'Cliquez sur le mur pour placer',
      switches: 'Interrupteurs',
      switchesText: 'Types: S1, S5, S6, S7, Sonnette',
      cables: 'Câbles',
      cablesText1: '1. Appuyez sur C, 2. Cliquez sur départ, 3. Cliquez sur cible',
      cablesText2: 'Vert = prises (CYKY-J 3x2.5)',
      cablesText3: 'Rouge = lampes/interrupteurs (CYKY-J 3x1.5)',
      distributor: 'Tableaux',
      distributorText: 'Bouton "Tableau" en bas → sélectionner les modules',
      mobile: 'Mobile',
      mobileText1: '1 doigt = dessiner/sélectionner',
      mobileText2: '2 doigts = panoramique + zoom pince'
    },
    socketHeader: 'Prise de courant',
    switchHeader: 'Interrupteur',
    lightHeader: 'Luminaire',
    wallHeader: 'Mur',
    distributorHeader: 'Tableau électrique',
    doorHeader: 'Porte',
    sketchHeader: 'Dessin',
    propType: 'Type',
    propStandard: 'Norme',
    propHeight: 'Hauteur (cm)',
    propSide: 'Côté',
    propPhase: 'Phase',
    propIp: 'IP',
    propLabel: 'Étiquette',
    propWidth: 'Largeur',
    propHeightLabel: 'Hauteur',
    propOpening: 'Ouverture',
    propColor: 'Couleur',
    propThickness: 'Épaisseur',
    propPoints: 'Points',
    socketTypes: {
      single: 'Prise simple 230V',
      double: 'Prise double 230V',
      triple: 'Prise triple 230V',
      quad: 'Prise quadruple 230V',
      tv: 'Prise TV (Coaxiale)',
      internet: 'Prise Internet (RJ45)'
    },
    switchTypes: {
      type1: 'S1 - simple',
      type5: 'S5 - double',
      type6: 'S6 - va-et-vient',
      type7: 'S7 - permutateur',
      bell: 'Sonnette'
    },
    lightTypes: {
      led: 'LED Panel',
      halogen: 'Halogène',
      fluorescent: 'Fluorescent',
      fan: 'Ventilateur'
    },
    sides: {
      inside: 'Intérieur de la pièce',
      outside: 'Côté extérieur'
    },
    doorTypes: {
      left: 'Gauche',
      right: 'Droite',
      double: 'Double vantail',
      garage: 'Garage'
    },
    doorSwings: {
      inward: 'Vers l\'intérieur',
      outward: 'Vers l\'extérieur'
    },
    wallInfo: {
      length: 'Longueur',
      thickness: 'Épaisseur',
      type: 'Type',
      loadBearing: 'Porteur',
      partition: 'Cloison'
    },
    distributorInfo: {
      neutralNote: '+ fil N, fil PEN',
      groundNote: '+ fil N, fil PEN (mise à la terre de protection)',
      modules: 'Modules',
      position: 'Position',
      editHint: 'Pour configurer les modules, cliquez sur le bouton "Tableau" ci-dessous'
    },
    neutralNote: '+ fil N, fil PEN',
    groundNote: '+ fil N, fil PEN (mise à la terre de protection)',
    selectionInfo: 'Sélectionné {count} éléments ({walls} murs)',
    selectPrompt: 'Sélectionnez un élément pour afficher ses propriétés'
  },
  ES: {
    demoRoom: 'Habitación Demo',
    help: 'Ayuda',
    project: 'Proyecto',
    walls: 'Paredes',
    sockets: 'Ench.',
    switches: 'Inter.',
    lights: 'Luces',
    cables: 'Cables',
    distributors: 'Cuadros',
    roomsTitle: 'Habitaciones',
    roomsHintTitle: 'Habitaciones: ',
    roomsHintText: 'Seleccione 3+ paredes (Mayús+clic), luego haga clic en "Crear habitación"',
    roomPlaceholder: 'Hab.',
    createRoomBtn: 'Crear habitación',
    shortcutsTitle: 'Atajos de Teclado',
    helpTitle: 'Ayuda',
    helpSections: {
      shortcuts: 'Atajos de Teclado',
      rooms: 'Habitaciones',
      roomsText1: '1. Seleccione 3+ paredes que formen un espacio cerrado (Mayús+clic)',
      roomsText2: '2. Haga clic en "Crear habitación" en el panel',
      roomsText3: '3. Asigne nombre a la habitación',
      doors: 'Puertas',
      doorsText1: 'Toolbar → Puerta → seleccionar tipo (izquierda, derecha, doble, garaje)',
      doorsText2: 'Haga clic en la pared para insertar',
      switches: 'Interruptores',
      switchesText: 'Tipos: S1, S5, S6, S7, Timbre',
      cables: 'Cables',
      cablesText1: '1. Presione C, 2. Clic en inicio, 3. Clic en destino',
      cablesText2: 'Verde = enchufes (CYKY-J 3x2.5)',
      cablesText3: 'Rojo = luces/interruptores (CYKY-J 3x1.5)',
      distributor: 'Cuadros',
      distributorText: 'Botón "Cuadro" abajo → seleccionar módulos',
      mobile: 'Móvil',
      mobileText1: '1 dedo = dibujar/seleccionar',
      mobileText2: '2 dedos = desplazar + pellizcar zoom'
    },
    socketHeader: 'Enchufe',
    switchHeader: 'Interruptor',
    lightHeader: 'Luz',
    wallHeader: 'Pared',
    distributorHeader: 'Cuadro de distribución',
    doorHeader: 'Puerta',
    sketchHeader: 'Dibujo',
    propType: 'Tipo',
    propStandard: 'Norma',
    propHeight: 'Altura (cm)',
    propSide: 'Lado',
    propPhase: 'Fase',
    propIp: 'IP',
    propLabel: 'Etiqueta',
    propWidth: 'Ancho',
    propHeightLabel: 'Altura',
    propOpening: 'Apertura',
    propColor: 'Color',
    propThickness: 'Espesor',
    propPoints: 'Puntos',
    socketTypes: {
      single: 'Enchufe simple 230V',
      double: 'Enchufe doble 230V',
      triple: 'Enchufe triple 230V',
      quad: 'Enchufe cuádruple 230V',
      tv: 'Toma TV (Coaxial)',
      internet: 'Toma Internet (RJ45)'
    },
    switchTypes: {
      type1: 'S1 - simple',
      type5: 'S5 - doble',
      type6: 'S6 - conmutador',
      type7: 'S7 - cruzamiento',
      bell: 'Timbre'
    },
    lightTypes: {
      led: 'LED Panel',
      halogen: 'Halógeno',
      fluorescent: 'Tubo fluorescente',
      fan: 'Ventilador'
    },
    sides: {
      inside: 'Interior de habitación',
      outside: 'Lado exterior'
    },
    doorTypes: {
      left: 'Izquierda',
      right: 'Derecha',
      double: 'Doble hoja',
      garage: 'Garaje'
    },
    doorSwings: {
      inward: 'Hacia adentro',
      outward: 'Hacia afuera'
    },
    wallInfo: {
      length: 'Longitud',
      thickness: 'Espesor',
      type: 'Tipo',
      loadBearing: 'De carga',
      partition: 'Tabique'
    },
    distributorInfo: {
      neutralNote: '+ cable N, cable PEN',
      groundNote: '+ cable N, cable PEN (conexión a tierra de protección)',
      modules: 'Módulos',
      position: 'Posición',
      editHint: 'Para configurar los módulos, haga clic en el botón "Cuadro" abajo'
    },
    neutralNote: '+ cable N, cable PEN',
    groundNote: '+ cable N, cable PEN (conexión a tierra de protección)',
    selectionInfo: 'Seleccionado {count} elementos ({walls} paredes)',
    selectPrompt: 'Seleccione un elemento para ver sus propiedades'
  }
};

// ── Determine which room a wall-mounted device belongs to by offsetting
// its position in the direction of the "inside" arrow ──
function getDeviceFacingPosition(device: { position: Point2D; wallId: string; side: 'inside' | 'outside' }, walls: Wall[]): Point2D {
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
    const testPos = getDeviceFacingPosition(element, project.walls);
    return project.rooms.find((room: any) => pointInPolygon(testPos, room.polygon)) || null;
  } else if (elementType === 'light') {
    return project.rooms.find((room: any) => pointInPolygon(element.position, room.polygon)) || null;
  }
  return null;
}

// ── Socket phase selector: only L1 or L3 ──
function SocketPhaseSelector({ value, onChange, labelNote }: { value: string; onChange: (p: any) => void; labelNote: string }) {
  const phases = ['L1', 'L3'];
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1">
        {phases.map((p) => (
          <button key={p} onClick={() => onChange(p)} className={`w-7 h-6 text-[10px] font-bold rounded border transition-colors ${value === p ? 'text-white border-transparent' : 'bg-[#3D3D3D] text-[#8A8580] border-[#4D4D4D] hover:bg-[#4D4D4D]'}`} style={value === p ? { background: getPhaseColor(p) } : {}}>
            {p}
          </button>
        ))}
      </div>
      <span className="text-[10px] text-[#8A8580]">{labelNote}</span>
    </div>
  );
}

// ── Switch phase: only L1 ──
function SwitchPhaseDisplay() {
  return (
    <div className="flex items-center gap-2">
      <span className="px-2 py-1 text-[10px] font-bold rounded text-white border-transparent" style={{ background: getPhaseColor('L1') }}>L1</span>
    </div>
  );
}

// ── Light phase: only L1 with N/PEN note ──
function LightPhaseDisplay({ labelNote }: { labelNote: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="px-2 py-1 text-[10px] font-bold rounded text-white border-transparent" style={{ background: getPhaseColor('L1') }}>L1</span>
      <span className="text-[10px] text-[#8A8580]">{labelNote}</span>
    </div>
  );
}

// ── Searchable Categorized Room Selector Dropdown ──
function RoomSelectorDropdown({
  room,
  activeLang,
  updateRoom,
  placeholder
}: {
  room: any;
  activeLang: any;
  updateRoom: (id: string, u: any) => void;
  placeholder: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Close dropdown on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(`.room-dropdown-${room.id}`)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen, room.id]);

  const filteredCategories = ROOM_CATEGORIES.map(category => {
    const matchedRooms = category.rooms.filter(r => {
      const nameInLang = r.names[activeLang] || '';
      return (
        nameInLang.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
    return { ...category, rooms: matchedRooms };
  }).filter(category => category.rooms.length > 0);

  const handleSelect = (rType: RoomType) => {
    const localizedName = rType.names[activeLang] || rType.names.EN || rType.names.CZ;
    updateRoom(room.id, { name: localizedName, type: rType.id });
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div className={`relative flex-1 room-dropdown-${room.id}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between bg-[#2D2D2D] text-[#E8E8E0] text-[10px] rounded px-1.5 py-1 border border-[#4D4D4D] hover:border-[#E8923C] transition-all outline-none text-left"
      >
        <span className="truncate">{room.name || placeholder}</span>
        <ChevronDown size={10} className="text-[#8A8580] ml-1 flex-shrink-0" />
      </button>

      {isOpen && (
        <div className="absolute right-0 left-0 mt-1 bg-[#252522] border border-[#3D3D3B] rounded-xl shadow-2xl p-2 z-[200] flex flex-col min-w-[200px]">
          {/* Search box */}
          <div className="relative flex items-center mb-1.5 shrink-0">
            <Search size={10} className="absolute left-2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeLang === 'CZ' ? 'Vyhledat...' : activeLang === 'SK' ? 'Vyhľadať...' : activeLang === 'DE' ? 'Suchen...' : activeLang === 'FR' ? 'Rechercher...' : activeLang === 'ES' ? 'Buscar...' : 'Search...'}
              className="w-full bg-[#1E1E1C] text-[#E8E8E0] text-[10px] pl-6 pr-5 py-1 rounded border border-[#3D3D3B] outline-none focus:border-[#E8923C] transition-colors"
              autoFocus
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 text-[#8A8580] hover:text-[#E8E8E0] p-0.5"
              >
                <X size={8} />
              </button>
            )}
          </div>

          {/* List grouped by category */}
          <div className="overflow-y-auto max-h-[180px] space-y-2 pr-1 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-[#4D4D4D] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
            {filteredCategories.length > 0 ? (
              filteredCategories.map(category => (
                <div key={category.id} className="space-y-0.5">
                  <div className="text-[8px] font-bold text-[#E8923C] uppercase tracking-wider px-1 mb-0.5">
                    {category.names[activeLang] || category.names.EN}
                  </div>
                  {category.rooms.map(r => (
                    <button
                      key={r.id}
                      onClick={() => handleSelect(r)}
                      className={`w-full text-left px-1.5 py-0.5 text-[9px] rounded transition-colors text-slate-300 hover:bg-[#3D3D3D] hover:text-[#E8923C] ${room.type === r.id ? 'bg-[#3D3D3D] text-[#E8923C] font-semibold' : ''}`}
                    >
                      {r.names[activeLang] || r.names.EN}
                    </button>
                  ))}
                </div>
              ))
            ) : (
              <div className="text-[9px] text-slate-500 text-center py-2">
                {activeLang === 'CZ' ? 'Bez výsledků' : activeLang === 'SK' ? 'Bez výsledkov' : 'No matches'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Room-Specific Safety Guidelines Card ──
function RoomNormsCard({
  element,
  elementType,
  project,
  activeLang
}: {
  element: any;
  elementType: 'socket' | 'switch' | 'light';
  project: any;
  activeLang: any;
}) {
  const room = getElementRoom(element, elementType, project);
  if (!room) {
    return (
      <div className="bg-[#242422]/60 border border-[#353533] rounded-lg p-2 mt-2 text-[9px] text-[#8A8580] flex items-center gap-1.5">
        <AlertTriangle size={10} className="text-[#8A8580] flex-shrink-0 animate-pulse" />
        <span>
          {activeLang === 'CZ'
            ? 'Prvek neleží v místnosti. Pro aktivaci norem jej přesuňte do místnosti.'
            : activeLang === 'SK'
              ? 'Prvok neleží v miestnosti. Pre aktiváciu noriem ho presuňte do miestnosti.'
              : 'Element is not in a room. Place it inside a room to see local norms.'}
        </span>
      </div>
    );
  }

  // Resolve room profile
  let profile: 'living' | 'bathroom' | 'kitchen' | 'utility' | 'corridor' | 'outdoor' = 'living';

  // Try stable room type
  const roomType = room.type || getRoomTypeFromName(room.name);
  if (roomType) {
    const matched = ALL_ROOM_TYPES.find(rt => rt.id === roomType);
    if (matched) {
      profile = matched.profile;
    }
  }

  const norms = ROOM_NORMS[profile]?.[activeLang as any] || ROOM_NORMS[profile]?.EN;
  if (!norms) return null;

  return (
    <div className="bg-[#1E1E1C] border border-[#3D3D3B] rounded-xl p-2.5 mt-3 space-y-2 hover:border-[#E8923C]/50 transition-colors shadow-inner">
      <div className="flex items-start gap-1.5">
        <div className="p-1 rounded-lg bg-[#E8923C]/10 text-[#E8923C] shrink-0 mt-0.5">
          <BookOpen size={11} />
        </div>
        <div className="min-w-0">
          <h4 className="text-[10px] font-bold text-[#E8E8E0] leading-tight">
            {norms.title} ({room.name})
          </h4>
          <span className="text-[8px] text-[#E8923C] font-mono leading-none block mt-0.5">
            {norms.standard}
          </span>
        </div>
      </div>

      <ul className="space-y-1 pl-1">
        {norms.points.map((pt, i) => (
          <li key={i} className="text-[9px] text-[#A6A29E] leading-relaxed flex items-start gap-1">
            <span className="text-[#E8923C] shrink-0 mt-1">▪</span>
            <span>{pt}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface NumericPropertyInputProps {
  value: number;
  unit: string;
  min: number;
  max: number;
  onChange: (val: number) => void;
}

function NumericPropertyInput({ value, unit, min, max, onChange }: NumericPropertyInputProps) {
  const [localVal, setLocalVal] = useState(value.toString());

  useEffect(() => {
    setLocalVal(value.toString());
  }, [value]);

  const commit = () => {
    let num = parseFloat(localVal);
    if (isNaN(num)) {
      setLocalVal(value.toString());
      return;
    }
    num = Math.max(min, Math.min(num, max));
    setLocalVal(num.toString());
    onChange(num);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      commit();
    } else if (e.key === 'Escape') {
      setLocalVal(value.toString());
    }
  };

  return (
    <div className="flex items-center gap-1 w-full">
      <div className="relative flex-1">
        <input
          type="text"
          value={localVal}
          onChange={(e) => setLocalVal(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded pl-2 pr-8 py-1 border border-[#4D4D4D]"
        />
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-[#8A8580] font-semibold select-none">
          {unit}
        </span>
      </div>
      <button
        onClick={commit}
        className="bg-[#E8923C] hover:bg-[#D4823C] text-white rounded p-1 flex items-center justify-center transition-colors h-[24px] w-[24px]"
      >
        <span className="text-xs font-bold font-sans">✓</span>
      </button>
    </div>
  );
}

export function PropertyPanel() {
  const { project, selectedIds, updateSocket, updateSwitch, updateLight, removeSocket, removeSwitch, removeLight, updateWall, removeWall, updateDoor, removeDoor, updateRoom, addRoom, removeRoom, updateSketch, removeSketch, updateWindow, removeWindow } = useStore();
  const [showHelp, setShowHelp] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const language = useStore(state => state.project.settings.language) || 'CZ';
  const activeLang = resolveLanguage(language);
  const t = LOCAL_PANEL_TRANS[activeLang] || LOCAL_PANEL_TRANS.CZ;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const selectedWalls = project.walls.filter((w) => selectedIds.includes(w.id));
  const canCreateRoom = selectedWalls.length >= 3;

  // Room creation button - always visible when 3+ walls selected
  const RoomCreateButton = () => (
    canCreateRoom ? (
      <button
        onClick={() => {
          const result = createRoomFromWalls(selectedWalls);
          if (result) {
            addRoom({
              id: generateId(),
              name: '',
              type: 'room',
              wallIds: selectedWalls.map((w) => w.id),
              polygon: result.polygon,
              centroid: result.centroid,
              area: result.area,
            });
          }
        }}
        className="w-full bg-[#E8923C] hover:bg-[#D4823C] text-white text-[10px] font-semibold rounded py-1.5 px-2 transition-colors"
      >
        {t.createRoomBtn} ({selectedWalls.length} {t.walls.toLowerCase()})
      </button>
    ) : null
  );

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
  };;

  if (selectedIds.length === 0) {
    // Compute device counts for each stored room
    const roomStats = project.rooms.map((room) => {
      const sockets = project.sockets.filter((s) => {
        const testPos = getDeviceFacingPosition(s, project.walls);
        return pointInPolygon(testPos, room.polygon);
      }).length;
      const switches = project.switches.filter((s) => {
        const testPos = getDeviceFacingPosition(s, project.walls);
        return pointInPolygon(testPos, room.polygon);
      }).length;
      const lights = project.lights.filter((l) => pointInPolygon(l.position, room.polygon)).length;
      return { ...room, sockets, switches, lights };
    });

    return (
      <div className="p-2 space-y-2">
        <RoomCreateButton />
        {/* Actions: Demo + Help — mobile only */}
        {isMobile && (
          <div className="space-y-1.5">
            <button onClick={createDemoRoom} className="w-full bg-[#4A90D9] hover:bg-[#3A7BC8] text-white text-[10px] font-semibold rounded py-1.5 px-2 transition-colors">
              {t.demoRoom}
            </button>
            <button onClick={() => setShowHelp(true)} className="w-full bg-[#E8923C] hover:bg-[#D4823C] text-white text-[10px] font-semibold rounded py-1.5 px-2 transition-colors">
              {t.help}
            </button>
          </div>
        )}

        <h3 className="text-[10px] font-bold text-[#E8E8E0] uppercase tracking-wider mb-1">{t.project}</h3>
        <div className="space-y-1 text-[10px]">
          <div className="flex justify-between text-[#8A8580]"><span>{t.walls}</span><span className="text-[#E8E8E0]">{project.walls.length}</span></div>
          <div className="flex justify-between text-[#8A8580]"><span>{t.sockets}</span><span className="text-[#E8E8E0]">{project.sockets.length}</span></div>
          <div className="flex justify-between text-[#8A8580]"><span>{t.switches}</span><span className="text-[#E8E8E0]">{project.switches.length}</span></div>
          <div className="flex justify-between text-[#8A8580]"><span>{t.lights}</span><span className="text-[#E8E8E0]">{project.lights.length}</span></div>
          <div className="flex justify-between text-[#8A8580]"><span>{t.cables}</span><span className="text-[#E8E8E0]">{project.cables.length}</span></div>
          <div className="flex justify-between text-[#8A8580]"><span>{t.distributors}</span><span className="text-[#E8E8E0]">{project.distributors.length}</span></div>
        </div>

        {/* Room creation hint */}
        <div className="bg-[#3D3D3D] rounded p-1.5 text-[9px] text-[#8A8580] mt-1">
          <span className="text-[#E8923C] font-semibold">{t.roomsHintTitle}</span>
          {t.roomsHintText}
        </div>

        {/* Rooms list with device counts */}
        {roomStats.length > 0 && (
          <div className="mt-2 pt-2 border-t border-[#4D4D4D]">
            <h3 className="text-[10px] font-bold text-[#E8923C] uppercase tracking-wider mb-1">{t.roomsTitle}</h3>
            <div className="space-y-1.5">
              {roomStats.map((room, idx) => (
                <div key={room.id} className="bg-[#3D3D3D] rounded p-1.5 space-y-1">
                  <div className="flex items-center gap-1">
                    <Hash size={10} className="text-[#E8923C] flex-shrink-0" />
                    <RoomSelectorDropdown
                      room={room}
                      activeLang={language}
                      updateRoom={updateRoom}
                      placeholder={`${t.roomPlaceholder} ${idx + 1}`}
                    />
                    <button onClick={() => removeRoom(room.id)} className="text-[#8A8580] hover:text-red-400 flex-shrink-0"><Trash2 size={10} /></button>
                  </div>
                  <div className="flex items-center gap-0.5 text-[9px] text-[#8A8580] flex-wrap">
                    <span className="text-[#E8E8E0]">{room.area.toFixed(1)}m²</span>
                    <span className="mx-0.5">·</span>
                    <Plug size={8} className="text-[#4CAF50]" />
                    <span>{room.sockets}</span>
                    <span className="mx-0.5">·</span>
                    <ToggleLeft size={8} className="text-[#4A90D9]" />
                    <span>{room.switches}</span>
                    <span className="mx-0.5">·</span>
                    <Lightbulb size={8} className="text-[#F9A825]" />
                    <span>{room.lights}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Help modal */}
        {showHelp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="bg-[#2D2D2D] rounded-lg shadow-xl w-full max-w-sm max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between p-3 border-b border-[#4D4D4D]">
                <span className="text-sm font-bold text-[#E8E8E0]">{t.helpTitle}</span>
                <button onClick={() => setShowHelp(false)} className="text-[#8A8580] hover:text-[#E8E8E0]">&times;</button>
              </div>
              <div className="p-3 text-[10px] text-[#8A8580] space-y-1.5">
                <p className="font-semibold text-[#E8E8E0] border-b border-[#4D4D4D] pb-0.5">{t.helpSections.shortcuts}</p>
                <p>V, Esc = {resolveLanguage(language) === 'CZ' ? 'Výběr' : resolveLanguage(language) === 'SK' ? 'Výber' : 'Select'}</p>
                <p>Z = {resolveLanguage(language) === 'CZ' || resolveLanguage(language) === 'SK' ? 'Zeď / Stena' : 'Wall'}</p>
                <p>Q = {resolveLanguage(language) === 'CZ' || resolveLanguage(language) === 'SK' ? 'Zásuvka' : 'Socket'}</p>
                <p>W = {resolveLanguage(language) === 'CZ' || resolveLanguage(language) === 'SK' ? 'Spínač / Vypínač' : 'Switch'}</p>
                <p>E = {resolveLanguage(language) === 'CZ' || resolveLanguage(language) === 'SK' ? 'Světlo / Svetlo' : 'Light'}</p>
                <p>R = {resolveLanguage(language) === 'CZ' || resolveLanguage(language) === 'SK' ? 'Rozvaděč' : 'Switchboard'}</p>
                <p>C = {resolveLanguage(language) === 'CZ' || resolveLanguage(language) === 'SK' ? 'Kabel / Kábel' : 'Cable'}</p>
                <p>D = {resolveLanguage(language) === 'CZ' || resolveLanguage(language) === 'SK' ? 'Dveře / Dvere' : 'Door'}</p>
                <p>O = {resolveLanguage(language) === 'CZ' || resolveLanguage(language) === 'SK' ? 'Okno' : 'Window'}</p>
                <p>Del = {resolveLanguage(language) === 'CZ' || resolveLanguage(language) === 'SK' ? 'Smazat' : 'Delete'}</p>

                <p className="font-semibold text-[#E8E8E0] border-b border-[#4D4D4D] pb-0.5 pt-1">{t.helpSections.rooms}</p>
                <p>{t.helpSections.roomsText1}</p>
                <p>{t.helpSections.roomsText2}</p>
                <p>{t.helpSections.roomsText3}</p>

                <p className="font-semibold text-[#E8E8E0] border-b border-[#4D4D4D] pb-0.5 pt-1">{t.helpSections.doors}</p>
                <p>{t.helpSections.doorsText1}</p>
                <p>{t.helpSections.doorsText2}</p>

                <p className="font-semibold text-[#E8E8E0] border-b border-[#4D4D4D] pb-0.5 pt-1">{t.helpSections.switches}</p>
                <p>{t.helpSections.switchesText}</p>

                <p className="font-semibold text-[#E8E8E0] border-b border-[#4D4D4D] pb-0.5 pt-1">{t.helpSections.cables}</p>
                <p>{t.helpSections.cablesText1}</p>
                <p>{t.helpSections.cablesText2}</p>
                <p>{t.helpSections.cablesText3}</p>

                <p className="font-semibold text-[#E8E8E0] border-b border-[#4D4D4D] pb-0.5 pt-1">{t.helpSections.distributor}</p>
                <p>{t.helpSections.distributorText}</p>

                <p className="font-semibold text-[#E8E8E0] border-b border-[#4D4D4D] pb-0.5 pt-1">{t.helpSections.mobile}</p>
                <p>{t.helpSections.mobileText1}</p>
                <p>{t.helpSections.mobileText2}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const selectedId = selectedIds[0];

  // Socket
  const socket = project.sockets.find((s) => s.id === selectedId);
  if (socket) return (
    <div className="p-3 space-y-3">
      <RoomCreateButton />
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-[#E8923C]">{t.socketHeader} {socket.label}</h3>
        <button onClick={() => removeSocket(socket.id)} className="text-[#8A8580] hover:text-red-400"><Trash2 size={14} /></button>
      </div>
      <PropertyRow label={t.propType}>
        <select value={socket.socketType} onChange={(e) => updateSocket(socket.id, { socketType: e.target.value as any })} className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded px-2 py-1 border border-[#4D4D4D]">
          <option value="single">{t.socketTypes.single}</option>
          <option value="double">{t.socketTypes.double}</option>
          <option value="triple">{t.socketTypes.triple}</option>
          <option value="quad">{t.socketTypes.quad}</option>
          <option value="tv">{t.socketTypes.tv}</option>
          <option value="internet">{t.socketTypes.internet}</option>
        </select>
      </PropertyRow>
      <PropertyRow label={t.propHeightLabel}>
        <NumericPropertyInput
          value={socket.height}
          unit="cm"
          min={5}
          max={300}
          onChange={(val) => updateSocket(socket.id, { height: val })}
        />
      </PropertyRow>
      <PropertyRow label={t.propSide}>
        <select value={socket.side} onChange={(e) => updateSocket(socket.id, { side: e.target.value as 'inside' | 'outside' })} className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded px-2 py-1 border border-[#4D4D4D]">
          <option value="inside">{t.sides.inside}</option>
          <option value="outside">{t.sides.outside}</option>
        </select>
      </PropertyRow>
      <PropertyRow label={t.propPhase}><SocketPhaseSelector value={socket.phase} onChange={(p) => updateSocket(socket.id, { phase: p })} labelNote={t.neutralNote} /></PropertyRow>
      <PropertyRow label={t.propIp}><input value={socket.ipRating} onChange={(e) => updateSocket(socket.id, { ipRating: e.target.value })} className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded px-2 py-1 border border-[#4D4D4D]" /></PropertyRow>
      <PropertyRow label={t.propLabel}><input value={socket.label} onChange={(e) => updateSocket(socket.id, { label: e.target.value })} className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded px-2 py-1 border border-[#4D4D4D]" /></PropertyRow>
      <RoomNormsCard element={socket} elementType="socket" project={project} activeLang={language} />
    </div>
  );

  // Switch
  const sw = project.switches.find((s) => s.id === selectedId);
  if (sw) return (
    <div className="p-3 space-y-3">
      <RoomCreateButton />
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-[#E8923C]">{t.switchHeader} {sw.label}</h3>
        <button onClick={() => removeSwitch(sw.id)} className="text-[#8A8580] hover:text-red-400"><Trash2 size={14} /></button>
      </div>
      <PropertyRow label={t.propType}>
        <select value={sw.switchType} onChange={(e) => updateSwitch(sw.id, { switchType: e.target.value as any })} className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded px-2 py-1 border border-[#4D4D4D]">
          <option value="type1">{t.switchTypes.type1}</option>
          <option value="type5">{t.switchTypes.type5}</option>
          <option value="type6">{t.switchTypes.type6}</option>
          <option value="type7">{t.switchTypes.type7}</option>
          <option value="bell">{t.switchTypes.bell}</option>
        </select>
      </PropertyRow>
      <PropertyRow label={t.propHeightLabel}>
        <NumericPropertyInput
          value={sw.height}
          unit="cm"
          min={5}
          max={300}
          onChange={(val) => updateSwitch(sw.id, { height: val })}
        />
      </PropertyRow>
      <PropertyRow label={t.propSide}>
        <select value={sw.side} onChange={(e) => updateSwitch(sw.id, { side: e.target.value as 'inside' | 'outside' })} className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded px-2 py-1 border border-[#4D4D4D]">
          <option value="inside">{t.sides.inside}</option>
          <option value="outside">{t.sides.outside}</option>
        </select>
      </PropertyRow>
      <PropertyRow label={t.propPhase}><SwitchPhaseDisplay /></PropertyRow>
      <PropertyRow label={t.propLabel}><input value={sw.label} onChange={(e) => updateSwitch(sw.id, { label: e.target.value })} className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded px-2 py-1 border border-[#4D4D4D]" /></PropertyRow>
      <RoomNormsCard element={sw} elementType="switch" project={project} activeLang={language} />
    </div>
  );

  // Light
  const light = project.lights.find((l) => l.id === selectedId);
  if (light) return (
    <div className="p-3 space-y-3">
      <RoomCreateButton />
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-[#E8923C]">{t.lightHeader} {light.label}</h3>
        <button onClick={() => removeLight(light.id)} className="text-[#8A8580] hover:text-red-400"><Trash2 size={14} /></button>
      </div>
      <PropertyRow label={t.propType}>
        <select value={light.lightType} onChange={(e) => updateLight(light.id, { lightType: e.target.value as any })} className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded px-2 py-1 border border-[#4D4D4D]">
          <option value="led">{t.lightTypes.led}</option>
          <option value="halogen">{t.lightTypes.halogen}</option>
          <option value="fluorescent">{t.lightTypes.fluorescent}</option>
          <option value="fan">{t.lightTypes.fan}</option>
        </select>
      </PropertyRow>
      <PropertyRow label={resolveLanguage(language) === 'CZ' ? 'Výkon' : resolveLanguage(language) === 'SK' ? 'Výkon' : resolveLanguage(language) === 'DE' ? 'Leistung' : resolveLanguage(language) === 'FR' ? 'Puissance' : resolveLanguage(language) === 'ES' ? 'Potencia' : 'Power'}>
        <NumericPropertyInput
          value={light.power}
          unit="W"
          min={1}
          max={2000}
          onChange={(val) => updateLight(light.id, { power: val })}
        />
      </PropertyRow>
      <PropertyRow label={t.propHeightLabel}>
        <NumericPropertyInput
          value={light.height}
          unit="cm"
          min={5}
          max={400}
          onChange={(val) => updateLight(light.id, { height: val })}
        />
      </PropertyRow>
      <PropertyRow label={t.propPhase}><LightPhaseDisplay labelNote={t.groundNote} /></PropertyRow>
      <PropertyRow label={t.propLabel}><input value={light.label} onChange={(e) => updateLight(light.id, { label: e.target.value })} className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded px-2 py-1 border border-[#4D4D4D]" /></PropertyRow>
      <RoomNormsCard element={light} elementType="light" project={project} activeLang={language} />
    </div>
  );

  // Wall
  const wall = project.walls.find((w) => w.id === selectedId);
  if (wall) return (
    <div className="p-3 space-y-3">
      <RoomCreateButton />
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-[#E8923C]">{t.wallHeader}</h3>
        <button onClick={() => removeWall(wall.id)} className="text-[#8A8580] hover:text-red-400"><Trash2 size={14} /></button>
      </div>
      <PropertyRow label={t.wallInfo.length}>
        <NumericPropertyInput
          value={Math.round(getWallLengthCm(wall))}
          unit="cm"
          min={10}
          max={2000}
          onChange={(newLengthCm) => {
            const dx = wall.end.x - wall.start.x;
            const dy = wall.end.y - wall.start.y;
            const currentLenM = Math.hypot(dx, dy);
            if (currentLenM > 0) {
              const newLenM = newLengthCm / 100;
              const ux = dx / currentLenM;
              const uy = dy / currentLenM;
              const newEnd = {
                x: wall.start.x + ux * newLenM,
                y: wall.start.y + uy * newLenM
              };
              updateWall(wall.id, { end: newEnd });
            }
          }}
        />
      </PropertyRow>
      <PropertyRow label={t.wallInfo.thickness}>
        <NumericPropertyInput
          value={wall.width}
          unit="cm"
          min={5}
          max={100}
          onChange={(newWidth) => updateWall(wall.id, { width: newWidth })}
        />
      </PropertyRow>
      <PropertyRow label={t.wallInfo.type}>
        <select value={wall.type} onChange={(e) => updateWall(wall.id, { type: e.target.value as any })} className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded px-2 py-1 border border-[#4D4D4D]">
          <option value="load-bearing">{t.wallInfo.loadBearing}</option>
          <option value="partition">{t.wallInfo.partition}</option>
        </select>
      </PropertyRow>
    </div>
  );

  // Distributor
  const dist = project.distributors.find((d) => d.id === selectedId);
  if (dist) return (
    <div className="p-3 space-y-3">
      <RoomCreateButton />
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-[#E8923C]">{dist.label}</h3>
      </div>
      <div className="text-xs text-[#8A8580] space-y-1">
        <p>{t.distributorInfo.modules}: <span className="text-[#E8E8E0]">{dist.modulesPerRow} x {dist.rows}</span></p>
        <p>{t.distributorInfo.position}: <span className="text-[#E8E8E0]">{dist.position.x.toFixed(2)}, {dist.position.y.toFixed(2)}</span></p>
        <p className="text-[#E8923C] mt-2">{t.distributorInfo.editHint}</p>
      </div>
    </div>
  );

  // Door
  const door = project.doors.find((d) => d.id === selectedId);
  if (door) return (
    <div className="p-3 space-y-3">
      <RoomCreateButton />
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-[#E8923C]">{t.doorHeader}</h3>
        <button onClick={() => removeDoor(door.id)} className="text-[#8A8580] hover:text-red-400"><Trash2 size={14} /></button>
      </div>
      <PropertyRow label={t.propType}>
        <select value={door.type} onChange={(e) => updateDoor(door.id, { type: e.target.value })} className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded px-2 py-1 border border-[#4D4D4D]">
          <option value="left">{t.doorTypes.left}</option>
          <option value="right">{t.doorTypes.right}</option>
          <option value="double">{t.doorTypes.double}</option>
          <option value="garage">{t.doorTypes.garage}</option>
        </select>
      </PropertyRow>
      <PropertyRow label={t.propOpening}>
        <select value={door.doorSwing} onChange={(e) => updateDoor(door.id, { doorSwing: e.target.value as 'inward' | 'outward' })} className="w-full bg-[#3D3D3D] text-[#E8E8E0] text-xs rounded px-2 py-1 border border-[#4D4D4D]">
          <option value="inward">{t.doorSwings.inward}</option>
          <option value="outward">{t.doorSwings.outward}</option>
        </select>
      </PropertyRow>
      <PropertyRow label={t.propWidth}>
        <NumericPropertyInput
          value={door.width}
          unit="cm"
          min={30}
          max={300}
          onChange={(newWidth) => {
            const diffM = (door.width - newWidth) / 200;
            const wall = project?.walls?.find(w => w.id === door.wallId);
            let nextPos = door.position + diffM;
            if (wall) {
              const wallLen = Math.hypot(wall.end.x - wall.start.x, wall.end.y - wall.start.y);
              const maxPos = wallLen - (newWidth / 100);
              nextPos = Math.max(0, Math.min(nextPos, maxPos));
            } else {
              nextPos = Math.max(0, nextPos);
            }
            updateDoor(door.id, { width: newWidth, position: nextPos });
          }}
        />
      </PropertyRow>
      <PropertyRow label={t.propHeightLabel}>
        <NumericPropertyInput
          value={door.height}
          unit="cm"
          min={100}
          max={300}
          onChange={(val) => updateDoor(door.id, { height: val })}
        />
      </PropertyRow>
    </div>
  );

  // Window
  const win = project.windows?.find((w) => w.id === selectedId);
  if (win) return (
    <div className="p-3 space-y-3">
      <RoomCreateButton />
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-[#E8923C]">{t.windowHeader || 'Okno'}</h3>
        <button onClick={() => removeWindow(win.id)} className="text-[#8A8580] hover:text-red-400"><Trash2 size={14} /></button>
      </div>
      <PropertyRow label={t.propWidth}>
        <NumericPropertyInput
          value={win.width}
          unit="cm"
          min={30}
          max={300}
          onChange={(newWidth) => {
            const diffM = (win.width - newWidth) / 200;
            const wall = project?.walls?.find(w => w.id === win.wallId);
            let nextPos = win.position + diffM;
            if (wall) {
              const wallLen = Math.hypot(wall.end.x - wall.start.x, wall.end.y - wall.start.y);
              const maxPos = wallLen - (newWidth / 100);
              nextPos = Math.max(0, Math.min(nextPos, maxPos));
            } else {
              nextPos = Math.max(0, nextPos);
            }
            updateWindow(win.id, { width: newWidth, position: nextPos });
          }}
        />
      </PropertyRow>
      <PropertyRow label={t.propHeightLabel}>
        <NumericPropertyInput
          value={win.height}
          unit="cm"
          min={30}
          max={300}
          onChange={(val) => updateWindow(win.id, { height: val })}
        />
      </PropertyRow>
    </div>
  );

  // Sketch
  const sketch = (project.sketches || []).find((s) => s.id === selectedId);
  if (sketch) return (
    <div className="p-3 space-y-3">
      <RoomCreateButton />
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-[#E8923C]">{t.sketchHeader}</h3>
        <button onClick={() => removeSketch(sketch.id)} className="text-[#8A8580] hover:text-red-400"><Trash2 size={14} /></button>
      </div>
      <PropertyRow label={t.propColor}>
        <div className="flex gap-1 flex-wrap">
          {['#2D2D2D', '#C44D3E', '#4A90D9', '#5B9A3D', '#E8923C', '#8A8580'].map((c) => (
            <button
              key={c}
              onClick={() => updateSketch(sketch.id, { color: c })}
              className={`w-5 h-5 rounded-full border-2 ${sketch.color === c ? 'border-[#E8923C] scale-110' : 'border-transparent'}`}
              style={{ background: c }}
            />
          ))}
        </div>
      </PropertyRow>
      <PropertyRow label={t.propThickness}>
        <div className="flex gap-1">
          {[2, 4, 6, 8].map((w) => (
            <button
              key={w}
              onClick={() => updateSketch(sketch.id, { width: w })}
              className={`text-[10px] px-1.5 py-0.5 rounded ${sketch.width === w ? 'bg-[#E8923C] text-white' : 'bg-[#3D3D3D] text-[#8A8580]'}`}
            >
              {w}px
            </button>
          ))}
        </div>
      </PropertyRow>
      <div className="text-[10px] text-[#8A8580]">
        <p>{t.propPoints}: {sketch.points.length}</p>
      </div>
    </div>
  );

  return (
    <div className="p-2 space-y-2">
      <RoomCreateButton />
      <p className="text-xs text-[#8A8580]">
        {t.selectionInfo.replace('{count}', selectedIds.length.toString()).replace('{walls}', selectedWalls.length.toString())}
      </p>
      <p className="text-xs text-[#8A8580]">{t.selectPrompt}</p>
    </div>
  );
}

function PropertyRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-[10px] text-[#8A8580] block mb-0.5">{label}</label>
      {children}
    </div>
  );
}

function getWallLengthCm(wall: any): number { return Math.round(Math.hypot(wall.end.x - wall.start.x, wall.end.y - wall.start.y) * 100); }
