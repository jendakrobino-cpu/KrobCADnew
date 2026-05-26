import { useState, useEffect } from 'react';
import { X, HelpCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { useStore } from '../store/useStore';
import { resolveLanguage } from '../utils/translations';

interface Props {
  open: boolean;
  onClose: () => void;
}

const MANUAL_TRANSLATIONS: Record<string, any> = {
  CZ: {
    title: "Uživatelský návod",
    closeBtn: "Zavřít",
    tabs: {
      step1: "1. Jak začít (Základní postup)",
      step2: "2. Klávesové zkratky a Ovládání",
      step3: "3. Režimy Zobrazení a Schémata",
      step4: "4. Nastavení a Vizualizace (Menu)",
      step5: "5. Soubory, Ceník a Import podkladu",
    },
    guide1: [
      "Sleduj Dynamic Island: Nahoře v liště (vedle šipky) vyjíždí dynamická nápověda. Jakmile zvolíš jakýkoliv nástroj, ihned ti poradí, co máš dělat (např. \"Klikněte na počáteční bod zdi\").",
      "Zdi a Místnosti (Z): Nakresli půdorys zdí. Místnost pak vytvoříš tak, že v režimu Výběr (V) podržíš klávesu SHIFT a postupně naklikáš všechny zdi, které mají danou místnost obklopovat.",
      "Dveře (D) a Okna (O): Přikládají se na zdi. Centrují se přesně pod tvůj kurzor.",
      "Elektroinstalace: Vkládej zásuvky (Q) a spínače (W) na zdi. Automaticky se otočí do místnosti. Pro změnu strany na ně dvakrát klikni.",
      "Propojení Kabelů (C): Klikni na první a pak na druhé zařízení. Kabely se chytrým způsobem propojují.",
      "Malování (B): Volná tužka pro schodiště nebo poznámky. Lze přichytávat k mřížce."
    ],
    guide2: {
      shortcuts: "Klávesové zkratky",
      shortcutsDesc: "Rychlý přehled pro efektivní ovládání programu:",
      dragDesc: "Táhnutí levým tlačítkem na volné ploše — posun plátna (Pan).",
      delDesc: "Tlačítko Smazat na liště — maže ihned vybrané prvky, jinak zapne gumu."
    },
    guide3: {
      desc1: "Plný (Stavební) vs. Rozvod (Přehled): Tlačítko dole uprostřed. Rozvod skryje zdi a ukáže pravoúhlé (ortogonální) profesionální vedení kabelů ve svazcích dle aktuálních norem.",
      desc2: "Schéma (Tlačítko 2): Přepne celou aplikaci z půdorysu do tabulkového náhledu schématu, kde je seznam všech zásuvek, spínačů a rozvaděčů.",
      circuits: "Barvy okruhů v režimu Rozvod:",
      cSockets: "Zásuvky (230V)",
      cLights: "Světla/Spínače",
      cLan: "LAN",
      cTv: "TV/Koax"
    },
    guide4: {
      desc1: "Vpravo nahoře pod ikonou Ozubeného kolečka najdeš speciální nastavení:",
      items: [
        "Tmavý režim plátna: Přepne pozadí z bílé na elegantní tmavě šedou (chrání oči při noční práci). Automaticky se přizpůsobí i rohy aplikace a schéma.",
        "Zobrazit štítky prvků: Umožňuje jedním kliknutím skrýt všechny texty na plátně (např. S-L1) pro naprosto čistý a nerušený vizuál, ideální pro export klientovi.",
        "Zvýrazněné kabely: Pokud potřebuješ kabeláž vizuálně vypíchnout (např. pro tisk), tato volba udělá všechny čáry rozvodů mnohem tlustší a výraznější.",
        "Mřížka a přichytávání: Upraví velikost gridu (5, 10, 20 cm) a možnost přichytávání k uzlům mřížky."
      ]
    },
    guide5: {
      items: [
        "Ceník (Levý panel): Po kliknutí na Ceník se vygeneruje automatický rozpočet vycházející z prvků v plánu a délky kabelů. Lze v něm ručně přidávat další materiál (např. sádru, lišty).",
        "Export do Excelu: V menu Soubor > Export Ceníku (CSV/Excel) si můžeš tento kompletní rozpočet stáhnout jako tabulku. Excel si s ní hravě poradí.",
        "Podklad z obrázku: V menu Soubor > Import podkladu můžeš nahrát existující půdorys (JPG/PNG). Bude svítit průhledně na pozadí, takže přes něj snadno obkreslíš zdi a elektroinstalaci.",
        "Ukládání: Soubor > Uložit (JSON) ti stáhne celý projekt do počítače. Kdykoliv ho můžeš přes Otevřít (JSON) znovu načíst."
      ]
    }
  },
  SK: {
    title: "Užívateľský návod",
    closeBtn: "Zavrieť",
    tabs: {
      step1: "1. Ako začať (Základný postup)",
      step2: "2. Klávesové skratky a Ovládanie",
      step3: "3. Režimy Zobrazenia a Schémy",
      step4: "4. Nastavenia a Vizualizácia (Menu)",
      step5: "5. Súbory, Cenník a Import podkladu",
    },
    guide1: [
      "Sleduj Dynamic Island: Hore v lište (vedľa šípky) vychádza dynamická nápoveda. Akonáhle zvolíš akýkoľvek nástroj, ihneď ti poradí, čo máš robiť (napr. \"Kliknite na počiatočný bod steny\").",
      "Steny a Miestnosti (Z): Nakresli pôdorys stien. Miestnosť potom vytvoríš tak, že v režime Výber (V) podržíš kláves SHIFT a postupne naklikáš všetky steny, ktoré majú danú mietnosť obklopovať.",
      "Dvere (D) a Okná (O): Prikladajú sa na steny. Centrujú sa presne pod tvoj kurzor.",
      "Elektroinštalácia: Vkladaj zásuvky (Q) a spínače (W) na steny. Automaticky se otočia do miestnosti. Pre zmenu strany na ne dvakrát klikni.",
      "Prepojenie Káblov (C): Klikni na prvé a potom na druhé zariadenie. Káble sa chytrým spôsobom prepojujú.",
      "Maľovanie (B): Voľná ceruzka pre schodisko alebo poznámky. Možno prichytávať k mriežke."
    ],
    guide2: {
      shortcuts: "Klávesové skratky",
      shortcutsDesc: "Rýchly prehľad pre efektívne ovládanie programu:",
      dragDesc: "Ťahanie ľavým tlačidlom na voľnej ploche — posun plátna (Pan).",
      delDesc: "Tlačidlo Zmazať na lište — maže ihneď vybrané prvky, inak zapne gumu."
    },
    guide3: {
      desc1: "Plný (Stavebný) vs. Rozvod (Prehľad): Tlačidlo dole uprostred. Rozvod skryje steny a ukáže pravouhlé (ortogonálne) profesionálne vedenie káblov vo zväzkoch podľa aktuálnych noriem.",
      desc2: "Schéma (Tlačidlo 2): Prepne celú aplikáciu z pôdorysu do tabuľkového náhľadu schémy, kde je zoznam všetkých zásuviek, spínačov a rozvádzačov.",
      circuits: "Farby okruhov v režime Rozvod:",
      cSockets: "Zásuvky (230V)",
      cLights: "Svetlá/Spínače",
      cLan: "LAN",
      cTv: "TV/Koax"
    },
    guide4: {
      desc1: "Vpravo hore pod ikonou Ozubeného kolieska nájdeš špeciálne nastavenia:",
      items: [
        "Tmavý režim plátna: Prepne pozadie z bielej na elegantnú tmavo sivú (chráni oči pri nočnej práci). Automaticky sa prispôsobí aj rohy aplikácie a schéma.",
        "Zobraziť štítky prvkov: Umožňuje jedným kliknutím skryť všetky texty na plátne (napr. S-L1) pre úplne čistý a nerušený vizuál, ideálny pre export klientovi.",
        "Zvýraznené káble: Ak potrebuješ kabeláž vizuálne vypichnúť (napr. pre tlač), táto voľba urobí všetky čiary rozvodov oveľa hrubšie a výraznejšie.",
        "Mriežka a prichytávanie: Upraví veľkosť gridu (5, 10, 20 cm) a možnosť prichytávania k uzlom mriežky."
      ]
    },
    guide5: {
      items: [
        "Cenník (Ľavý panel): Po kliknutí na Cenník sa vygeneruje automatický rozpočet vychádzajúci z prvkov v pláne a dĺžky káblov. Možno v ňom ručne pridávať ďalší materiál (napr. sadru, lišty).",
        "Export do Excelu: V menu Projekt > Stiahnuť súpis materiálu (Excel/CSV) si môžeš tento kompletný rozpočet stiahnuť ako tabuľku.",
        "Podklad z obrázku: V menu Projekt > Nahrať plánok v pozadí môžeš nahrať existujúci pôdorys (JPG/PNG) a jednoducho cez neho obkresliť steny.",
        "Ukladanie: Uložiť projekt (JSON) ti stiahne celý projekt do počítača. Kedykoľvek ho môžeš cez Nahrať projekt (JSON) znova načítať."
      ]
    }
  },
  EN: {
    title: "User Manual",
    closeBtn: "Close",
    tabs: {
      step1: "1. How to Start (Basic Steps)",
      step2: "2. Keyboard Shortcuts & Controls",
      step3: "3. View Modes & Schematics",
      step4: "4. Settings & Visualization (Menu)",
      step5: "5. Files, Pricelist & Floorplan Import",
    },
    guide1: [
      "Watch the Dynamic Island: At the top toolbar (next to the arrow), a dynamic guide appears. As soon as you select any tool, it immediately advises you what to do (e.g., \"Click on the wall start point\").",
      "Walls and Rooms (Z): Draw the wall layouts. To create a room, go to Select mode (V), hold the SHIFT key and click all bounding walls surrounding that room area.",
      "Doors (D) and Windows (O): Attach directly to walls. They center precisely under your cursor.",
      "Electrical Fixtures: Place sockets (Q) and switches (W) on walls. They automatically face inside the room. Double-click them to flip their orientation side.",
      "Cable Connections (C): Click the first and then the second device. Cables connect intelligently.",
      "Painting (B): Freehand pencil for stairs or custom annotations. Snaps to grid nodes."
    ],
    guide2: {
      shortcuts: "Keyboard Shortcuts",
      shortcutsDesc: "Quick reference guide for efficient operation:",
      dragDesc: "Left-click and drag on empty space — Pan the canvas.",
      delDesc: "Delete button on toolbar — deletes selected elements, or activates eraser."
    },
    guide3: {
      desc1: "Full (Architectural) vs. Wiring (Overview): Middle bottom toggle. Overview hides walls and displays orthogonal professional wiring bundled in conduits according to regulations.",
      desc2: "Schematics (Button 2): Switches the whole application layout to a tabular schematic listing all circuits, breakers, sockets and switches.",
      circuits: "Circuit colors in Overview mode:",
      cSockets: "Sockets (230V)",
      cLights: "Lights/Switches",
      cLan: "LAN",
      cTv: "TV/Coax"
    },
    guide4: {
      desc1: "Top right corner cogwheel Settings dropdown offers custom visualization preferences:",
      items: [
        "Dark Canvas Mode: Switches background from white to elegant dark gray (saves eyes during night design). Automatically transforms schematics and sidebar borders.",
        "Show Labels: Instantly hides or shows all technical markings (e.g. S-L1) for a clean visual, perfect for client print-outs.",
        "Highlighted Cables: Makes cable lines thicker and highly vibrant, ideal for visual clarity or paper prints.",
        "Grid & Snapping: Adjusts grid size (5, 10, 20 cm) and snaps elements to nodes."
      ]
    },
    guide5: {
      items: [
        "Material List (Left drawer): Displays the automated material list and pricing based on project canvas elements and cable lengths. Supports custom items (e.g. plaster, trunking).",
        "Excel/CSV Export: File > Download Material List (Excel/CSV) exports the bill of materials seamlessly to Excel.",
        "Background Floorplan: File > Load Background Floorplan lets you upload an existing blueprint (JPG/PNG) to trace walls and components over it easily.",
        "Save/Load: Save Project (JSON) downloads the project file to local drive, letting you restore it later with Load Project (JSON)."
      ]
    }
  },
  DE: {
    title: "Benutzerhandbuch",
    closeBtn: "Schließen",
    tabs: {
      step1: "1. Erste Schritte (Grundlagen)",
      step2: "2. Tastaturkürzel & Steuerung",
      step3: "3. Ansichtsmodi & Schaltpläne",
      step4: "4. Einstellungen & Visualisierung",
      step5: "5. Dateien, Preisliste & Hintergrundplan",
    },
    guide1: [
      "Achten Sie auf Dynamic Island: In der oberen Leiste erscheint eine dynamische Anleitung. Sobald Sie ein Werkzeug auswählen, erhalten Sie Anweisungen (z. B. \"Klicken Sie auf den Wandanfangspunkt\").",
      "Wände und Räume (Z): Zeichnen Sie den Grundriss. Einen Raum erstellen Sie, indem Sie im Auswahlmodus (V) die SHIFT-Taste gedrückt halten und alle Wände des Raumes anklicken.",
      "Türen (D) und Fenster (O): Werden direkt an Wänden platziert und zentrieren sich unter dem Mauszeiger.",
      "Elektroinstallation: Platzieren Sie Steckdosen (Q) und Schalter (W) auf Wänden. Sie drehen sich automatisch in den Raum. Doppelklilck ändert die Ausrichtungsseite.",
      "Kabelverbindungen (C): Klicken Sie auf das erste und dann auf das zweite Gerät. Die Kabel verbinden sich automatisch.",
      "Malwerkzeug (B): Freihandstift für Treppen oder Skizzen. Lässt sich am Raster ausrichten."
    ],
    guide2: {
      shortcuts: "Tastaturkurzbefehle",
      shortcutsDesc: "Kurzübersicht für effiziente Steuerung:",
      dragDesc: "Linksklick und Ziehen auf freier Fläche — Verschiebt die Zeichenfläche (Pan).",
      delDesc: "Löschen-Symbol in Werkzeugleiste — Löscht gewählte Elemente oder aktiviert Radiergummi."
    },
    guide3: {
      desc1: "Bauzeichnung vs. Stromkreis-Übersicht: Umschalter unten in der Mitte. Stromkreis-Übersicht blendet Wände aus und zeigt rechtwinklige Leitungsverlegung in normgerechten Trassen.",
      desc2: "Stromlaufplan (Taste 2): Wechselt in eine übersichtliche tabellarische Listung aller Stromkreise, Schutzschalter und Verbraucher.",
      circuits: "Stromkreis-Farben in Übersicht:",
      cSockets: "Steckdosen (230V)",
      cLights: "Lichter/Schalter",
      cLan: "LAN / Netzwerk",
      cTv: "TV/Koax"
    },
    guide4: {
      desc1: "Rechts oben unter dem Zahnrad-Symbol finden Sie spezielle Darstellungseinstellungen:",
      items: [
        "Dunkler Canvas-Modus: Schaltet Hintergrund auf dunkles Anthrazit um (schont die Augen bei Nachtarbeit). Passt alle Ränder und Tabellen an.",
        "Elementbeschriftungen anzeigen: Blendet technische Beschriftungen (z. B. S-L1) per Klick aus, um eine saubere Präsentationszeichnung zu erhalten.",
        "Hervorgehobene Kabel: Zeichnet Kabelverbindungen dicker und kontrastreicher, ideal zum Drucken.",
        "Rastergröße & Fangen: Ändert das Rastermaß (5, 10, 20 cm) und aktiviert den Rasterfang."
      ]
    },
    guide5: {
      items: [
        "Preisliste (Linke Seitenleiste): Generiert vollautomatisch eine Materialliste basierend auf den eingezeichneten Elementen und Leitungswegen.",
        "Excel-Export: Projekt > Materialliste herunterladen (Excel/CSV) exportiert das gesamte Dokument direkt.",
        "Hintergrundplan laden: Projekt > Hintergrundplan laden ermöglicht das Hochladen eines Grundrisses (JPG/PNG) zum einfachen Nachzeichnen.",
        "Speichern/Laden: Projekt speichern (JSON) sichert Ihre Arbeit lokal. Sie können sie jederzeit wieder laden."
      ]
    }
  },
  FR: {
    title: "Manuel d'utilisation",
    closeBtn: "Fermer",
    tabs: {
      step1: "1. Comment commencer (Bases)",
      step2: "2. Raccourcis clavier & Contrôles",
      step3: "3. Modes d'affichage & Schémas",
      step4: "4. Paramètres & Visualisation",
      step5: "5. Fichiers, Tarifs & Import d'arrière-plan",
    },
    guide1: [
      "Suivez le Dynamic Island: Dans la barre supérieure, une aide dynamique s'affiche. Dès que vous sélectionnez un outil, elle vous guide (ex: \"Cliquez sur le point de départ du mur\").",
      "Murs et Pièces (Z): Dessinez les murs. Créez une pièce en mode Sélection (V) en maintenant SHIFT enfoncé et en cliquant sur tous les murs entourant la pièce.",
      "Portes (D) et Fenêtres (O): S'insèrent sur les murs et se centrent sous le curseur.",
      "Équipements électriques: Placez des prises (Q) et interrupteurs (W) sur les murs. Ils s'orientent vers la pièce. Double-cliquez pour inverser le sens.",
      "Raccordement de câbles (C): Cliquez sur le premier puis le second appareil. Les câbles se connectent intelligemment.",
      "Dessin libre (B): Crayon à main levée pour escaliers ou annotations. Aimanté sur la grille."
    ],
    guide2: {
      shortcuts: "Raccourcis Clavier",
      shortcutsDesc: "Guide de référence pour plus de rapidité :",
      dragDesc: "Clic gauche et glisser sur zone vide — Déplace le plan (Pan).",
      delDesc: "Icône Corbeille de la barre d'outils — Supprime l'élément sélectionné ou active la gomme."
    },
    guide3: {
      desc1: "Plan Architectural vs. Plan de Câblage: Bouton bas milieu. Câblage masque les murs et affiche le cheminement orthogonal des conduits selon les normes.",
      desc2: "Schéma Unifilaire (Bouton 2): Bascule l'application en vue tabulaire listant tous les disjoncteurs, circuits et terminaux.",
      circuits: "Code couleur des circuits en mode Câblage :",
      cSockets: "Prises (230V)",
      cLights: "Lumières/Commandes",
      cLan: "LAN / RJ45",
      cTv: "TV / Coaxial"
    },
    guide4: {
      desc1: "En haut à droite sous la roue crantée (Options), configurez vos préférences de dessin :",
      items: [
        "Mode sombre du plan: Fond gris anthracite protégeant la vue en conception de nuit. Aligne le thème du schéma et des bordures.",
        "Afficher les étiquettes: Cache les désignations techniques (ex. S-L1) pour un rendu épuré prêt à l'impression client.",
        "Câbles en surbrillance: Épaissit les lignes de câblage pour une lecture optimale à l'écran ou au traçage papier.",
        "Grille & Aimant: Ajuste le pas de grille (5, 10, 20 cm) et active le magnétisme."
      ]
    },
    guide5: {
      items: [
        "Liste de matériel (Seitenleiste gauche): Estime automatiquement le quantitatif et le coût selon le plan et la longueur de fils.",
        "Export Excel/CSV: Projet > Télécharger la liste de matériel (Excel/CSV) pour l'éditer sous Microsoft Excel.",
        "Fond de plan: Projet > Charger un plan en arrière-plan importe un plan d'architecte (JPG/PNG) pour le décalquer.",
        "Enregistrer/Charger: Enregistrer le projet (JSON) télécharge le fichier localement pour retravailler plus tard."
      ]
    }
  },
  ES: {
    title: "Manual de usuario",
    closeBtn: "Cerrar",
    tabs: {
      step1: "1. Cómo empezar (Procedimiento)",
      step2: "2. Atajos de teclado & Control",
      step3: "3. Modos de vista & Esquemas",
      step4: "4. Ajustes & Visualización (Menú)",
      step5: "5. Archivos, Presupuesto & Importación",
    },
    guide1: [
      "Siga el Dynamic Island: En la barra superior, aparece una guía dinámica. Tan pronto como seleccione cualquier herramienta, le aconsejará qué hacer (ej. \"Haga clic en el punto inicial de la pared\").",
      "Paredes y Habitaciones (Z): Dibuje la distribución. Cree una estancia yendo al modo Selección (V), manteniendo SHIFT y haciendo clic en todas las paredes que la rodean.",
      "Puertas (D) y Ventanas (O): Se acoplan a las paredes y se centran bajo el cursor.",
      "Mecanismos eléctricos: Coloque tomas (Q) e interruptores (W) en las paredes. Se orientan hacia dentro de la habitación. Doble clic para cambiar el sentido.",
      "Conexión de cables (C): Haga clic en el primer y luego en el segundo elemento. Los cables se conectan automáticamente de forma óptima.",
      "Herramienta lápiz (B): Dibujo libre para escaleras o notas. Se ajusta a los nodos del grid."
    ],
    guide2: {
      shortcuts: "Atajos de Teclado",
      shortcutsDesc: "Resumen de comandos rápidos para agilizar el trabajo:",
      dragDesc: "Arrastrar con botón izquierdo sobre zona vacía — Desplaza la vista del plano (Pan).",
      delDesc: "Botón Eliminar de la barra — Borra los elementos seleccionados o activa la goma de borrar."
    },
    guide3: {
      desc1: "Plano Arquitectónico vs. Trazado de Cables: Interruptor inferior. Trazado oculta paredes y dibuja canalizaciones ortogonales en canaleta o tubo según la norma.",
      desc2: "Esquema Unifilar (Botón 2): Muestra todo el listado de circuitos, magnetotérmicos, diferenciales y cargas asociadas.",
      circuits: "Colores de canalización en modo Trazado:",
      cSockets: "Tomas de fuerza (230V)",
      cLights: "Alumbrado/Mandos",
      cLan: "Red / LAN",
      cTv: "TV / Coaxial"
    },
    guide4: {
      desc1: "Arriba a la derecha bajo el engranaje (Opciones) puede personalizar la visualización técnica:",
      items: [
        "Modo oscuro de plano: Fondo gris oscuro antirreflejo para trabajo nocturno. Modifica las tablas y contornos.",
        "Mostrar etiquetas: Oculta códigos identificativos de elementos (ej. S-L1) para planos de presentación final limpios.",
        "Cables resaltados: Aumenta el grosor de las líneas de circuitos para una óptima impresión en papel.",
        "Grid y Atracción: Modifica el paso de cuadrícula (5, 10, 20 cm) y activa la atracción magnética a nodos."
      ]
    },
    guide5: {
      items: [
        "Presupuesto (Lateral izquierdo): Calcula de forma automática la valoración económica de mecanismos y metros de tubo/cable.",
        "Exportación Excel: Proyecto > Descargar lista de materiales (Excel/CSV) para generar el archivo editable de mediciones.",
        "Plano de fondo: Proyecto > Cargar plano de fondo carga un croquis (JPG/PNG) para calcar muros encima.",
        "Guardar/Cargar: Guardar proyecto (JSON) descarga el archivo del plano a su ordenador para poder restaurarlo con Cargar."
      ]
    }
  }
};

export default function HelpPanel({ open, onClose }: Props) {
  const [shouldRender, setShouldRender] = useState(open);
  const [animClass, setAnimClass] = useState('');

  const project = useStore((state) => state.project);
  const activeLangCode = resolveLanguage(project.settings.language);

  const mt = MANUAL_TRANSLATIONS[activeLangCode] || MANUAL_TRANSLATIONS.CZ;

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

  if (!shouldRender) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-start justify-start p-0 overflow-hidden pointer-events-none">
      <div
        className={cn(
          "relative left-[68px] top-[20px] w-[520px] max-w-[calc(100vw-80px)] h-[calc(100vh-40px)] max-h-[calc(100vh-40px)]",
          "bg-[#1E1E1C]/95 backdrop-blur-md border border-[#3D3D3B] rounded-3xl shadow-2xl",
          "flex flex-col pointer-events-auto",
          animClass
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#3D3D3B] bg-[#252522] rounded-t-3xl shrink-0">
          <div className="flex items-center gap-2">
            <HelpCircle size={18} className="text-[#E8923C]" />
            <h2 className="text-sm font-bold text-[#E8E8E0]">{mt.title}</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-full transition-colors shrink-0 text-slate-400 hover:bg-[#3D3D3B] hover:text-white">
            <X size={18} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 p-4 space-y-3 text-[#B0ACA5] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-[#4D4D4D] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent text-xs">
          
          {/* Collapsible Manual Guides */}
          <details className="bg-[#252522] border border-[#3D3D3B] rounded-xl group overflow-hidden open:bg-[#1E1E1C]">
            <summary className="flex items-center px-4 py-3 font-bold text-[#E8E8E0] cursor-pointer hover:text-[#E8923C] transition-colors list-none">
              <span className="text-[#E8923C] mr-3 text-base">🚀</span> <span className="text-xs">{mt.tabs.step1}</span>
              <span className="ml-auto text-[#8A8580] group-open:rotate-180 transition-transform text-xs">▼</span>
            </summary>
            <div className="px-4 pb-4 space-y-3 text-xs border-t border-[#3D3D3B] pt-3 mt-1">
              {mt.guide1.map((txt: string, idx: number) => (
                <p key={idx} className="flex items-start gap-2">
                  <span className="text-[#E8923C] font-bold">{idx + 1}.</span>
                  <span>{txt}</span>
                </p>
              ))}
            </div>
          </details>

          <details className="bg-[#252522] border border-[#3D3D3B] rounded-xl group overflow-hidden open:bg-[#1E1E1C]">
            <summary className="flex items-center px-4 py-3 font-bold text-[#E8E8E0] cursor-pointer hover:text-[#E8923C] transition-colors list-none">
              <span className="text-[#E8923C] mr-3 text-base">⌨️</span> <span className="text-xs">{mt.tabs.step2}</span>
              <span className="ml-auto text-[#8A8580] group-open:rotate-180 transition-transform text-xs">▼</span>
            </summary>
            <div className="px-4 pb-4 border-t border-[#3D3D3B] pt-3 mt-1 text-xs space-y-3">
              <p className="font-semibold text-[#E8E8E0]">{mt.guide2.shortcutsDesc}</p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-2 font-mono">
                <p><kbd className="px-1.5 py-0.5 bg-[#141413] border border-[#3D3D3B] rounded text-[#E8923C] text-2xs">V</kbd> {activeLangCode === 'CZ' ? 'Výběr' : activeLangCode === 'SK' ? 'Výber' : 'Select'}</p>
                <p><kbd className="px-1.5 py-0.5 bg-[#141413] border border-[#3D3D3B] rounded text-[#E8923C] text-2xs">B</kbd> {activeLangCode === 'CZ' ? 'Malování' : activeLangCode === 'SK' ? 'Maľovanie' : 'Paint'}</p>
                <p><kbd className="px-1.5 py-0.5 bg-[#141413] border border-[#3D3D3B] rounded text-[#E8923C] text-2xs">Z</kbd> {activeLangCode === 'CZ' ? 'Zeď' : activeLangCode === 'SK' ? 'Stena' : 'Wall'}</p>
                <p><kbd className="px-1.5 py-0.5 bg-[#141413] border border-[#3D3D3B] rounded text-[#E8923C] text-2xs">C</kbd> {activeLangCode === 'CZ' ? 'Kabel' : activeLangCode === 'SK' ? 'Kábel' : 'Cable'}</p>
                <p><kbd className="px-1.5 py-0.5 bg-[#141413] border border-[#3D3D3B] rounded text-[#E8923C] text-2xs">D / O</kbd> {activeLangCode === 'CZ' ? 'Dveře / Okno' : activeLangCode === 'SK' ? 'Dvere / Okno' : 'Door / Window'}</p>
                <p><kbd className="px-1.5 py-0.5 bg-[#141413] border border-[#3D3D3B] rounded text-[#E8923C] text-2xs">Q / W</kbd> {activeLangCode === 'CZ' ? 'Zásuvka / Spínač' : activeLangCode === 'SK' ? 'Zásuvka / Spínač' : 'Socket / Switch'}</p>
                <p><kbd className="px-1.5 py-0.5 bg-[#141413] border border-[#3D3D3B] rounded text-[#E8923C] text-2xs">E / R</kbd> {activeLangCode === 'CZ' ? 'Světlo / Rozvaděč' : activeLangCode === 'SK' ? 'Svetlo / Rozvádzač' : 'Light / Switchboard'}</p>
                <p><kbd className="px-1.5 py-0.5 bg-[#141413] border border-[#3D3D3B] rounded text-[#E8923C] text-2xs">Del</kbd> {activeLangCode === 'CZ' ? 'Smazat' : activeLangCode === 'SK' ? 'Zmazať' : 'Delete'}</p>
              </div>
              <ul className="space-y-1.5 list-disc pl-4 text-[#B0ACA5]">
                <li>{mt.guide2.dragDesc}</li>
                <li>{mt.guide2.delDesc}</li>
              </ul>
            </div>
          </details>

          <details className="bg-[#252522] border border-[#3D3D3B] rounded-xl group overflow-hidden open:bg-[#1E1E1C]">
            <summary className="flex items-center px-4 py-3 font-bold text-[#E8E8E0] cursor-pointer hover:text-[#E8923C] transition-colors list-none">
              <span className="text-[#E8923C] mr-3 text-base">⚡</span> <span className="text-xs">{mt.tabs.step3}</span>
              <span className="ml-auto text-[#8A8580] group-open:rotate-180 transition-transform text-xs">▼</span>
            </summary>
            <div className="px-4 pb-4 border-t border-[#3D3D3B] pt-3 mt-1 space-y-3 text-xs">
              <p>{mt.guide3.desc1}</p>
              <p>{mt.guide3.desc2}</p>
              <p><strong>{mt.guide3.circuits}</strong> <br />
                <span className="inline-flex flex-wrap gap-1.5 mt-2">
                  <span className="bg-[#C44D3E]/20 text-[#C44D3E] px-2 py-0.5 rounded border border-[#C44D3E]/30 text-2xs">{mt.guide3.cSockets}</span>
                  <span className="bg-[#4A90D9]/20 text-[#4A90D9] px-2 py-0.5 rounded border border-[#4A90D9]/30 text-2xs">{mt.guide3.cLights}</span>
                  <span className="bg-[#E8923C]/20 text-[#E8923C] px-2 py-0.5 rounded border border-[#E8923C]/30 text-2xs">{mt.guide3.cLan}</span>
                  <span className="bg-[#5B9A3D]/20 text-[#5B9A3D] px-2 py-0.5 rounded border border-[#5B9A3D]/30 text-2xs">{mt.guide3.cTv}</span>
                </span>
              </p>
            </div>
          </details>

          <details className="bg-[#252522] border border-[#3D3D3B] rounded-xl group overflow-hidden open:bg-[#1E1E1C]">
            <summary className="flex items-center px-4 py-3 font-bold text-[#E8E8E0] cursor-pointer hover:text-[#E8923C] transition-colors list-none">
              <span className="text-[#E8923C] mr-3 text-base">⚙️</span> <span className="text-xs">{mt.tabs.step4}</span>
              <span className="ml-auto text-[#8A8580] group-open:rotate-180 transition-transform text-xs">▼</span>
            </summary>
            <div className="px-4 pb-4 border-t border-[#3D3D3B] pt-3 mt-1 space-y-3 text-xs">
              <p>{mt.guide4.desc1}</p>
              <ul className="space-y-2 list-disc pl-4">
                {mt.guide4.items.map((item: string, idx: number) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </details>

          <details className="bg-[#252522] border border-[#3D3D3B] rounded-xl group overflow-hidden open:bg-[#1E1E1C]">
            <summary className="flex items-center px-4 py-3 font-bold text-[#E8E8E0] cursor-pointer hover:text-[#E8923C] transition-colors list-none">
              <span className="text-[#E8923C] mr-3 text-base">📁</span> <span className="text-xs">{mt.tabs.step5}</span>
              <span className="ml-auto text-[#8A8580] group-open:rotate-180 transition-transform text-xs">▼</span>
            </summary>
            <div className="px-4 pb-4 border-t border-[#3D3D3B] pt-3 mt-1 space-y-3 text-xs">
              <ul className="space-y-2 list-disc pl-4">
                {mt.guide5.items.map((item: string, idx: number) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </details>

        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#3D3D3B] bg-[#1E1E1C] rounded-b-3xl flex justify-end gap-2 shrink-0">
          <button onClick={onClose} className="px-4 py-2 rounded-xl font-medium transition-colors bg-[#3D3D3B] text-white hover:bg-[#4D4D4B]">
            {mt.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
