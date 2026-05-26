import type { LanguageCode } from './translations';

export interface RoomType {
  id: string;
  names: Record<LanguageCode, string>;
  profile: 'living' | 'bathroom' | 'kitchen' | 'utility' | 'corridor' | 'outdoor';
}

export interface RoomCategory {
  id: string;
  names: Record<LanguageCode, string>;
  rooms: RoomType[];
}

export const ROOM_CATEGORIES: RoomCategory[] = [
  {
    id: 'living',
    names: {
      CZ: 'Obytné & Společenské',
      SK: 'Obytné & Spoločenské',
      EN: 'Living & Social',
      DE: 'Wohnen & Gesellschaft',
      FR: 'Séjour & Loisirs',
      ES: 'Estar y Ocio'
    },
    rooms: [
      {
        id: 'living_room',
        names: { CZ: 'Obývací pokoj', SK: 'Obývacia izba', EN: 'Living Room', DE: 'Wohnzimmer', FR: 'Salon', ES: 'Salón' },
        profile: 'living'
      },
      {
        id: 'bedroom',
        names: { CZ: 'Ložnice', SK: 'Spálňa', EN: 'Bedroom', DE: 'Schlafzimmer', FR: 'Chambre', ES: 'Dormitorio' },
        profile: 'living'
      },
      {
        id: 'kids_room',
        names: { CZ: 'Dětský pokoj', SK: 'Detská izba', EN: 'Children\'s Room', DE: 'Kinderzimmer', FR: 'Chambre d\'enfant', ES: 'Habitación infantil' },
        profile: 'living'
      },
      {
        id: 'office',
        names: { CZ: 'Pracovna / Kancelář', SK: 'Pracovňa / Kancelária', EN: 'Study / Office', DE: 'Arbeitszimmer / Büro', FR: 'Bureau', ES: 'Estudio / Oficina' },
        profile: 'living'
      },
      {
        id: 'dining_room',
        names: { CZ: 'Jídelna', SK: 'Jedáleň', EN: 'Dining Room', DE: 'Esszimmer', FR: 'Salle à manger', ES: 'Comedor' },
        profile: 'living'
      },
      {
        id: 'guest_room',
        names: { CZ: 'Hostinský pokoj', SK: 'Hosťovská izba', EN: 'Guest Room', DE: 'Gästezimmer', FR: 'Chambre d\'amis', ES: 'Habitación de invitados' },
        profile: 'living'
      },
      {
        id: 'wardrobe',
        names: { CZ: 'Šatna', SK: 'Šatník', EN: 'Walk-in Closet', DE: 'Ankleidezimmer', FR: 'Dressing', ES: 'Vestidor' },
        profile: 'living'
      },
      {
        id: 'library',
        names: { CZ: 'Knihovna', SK: 'Knižnica', EN: 'Library', DE: 'Bibliothek', FR: 'Bibliothèque', ES: 'Biblioteca' },
        profile: 'living'
      },
      {
        id: 'game_room',
        names: { CZ: 'Herna', SK: 'Herňa', EN: 'Game Room', DE: 'Spielzimmer', FR: 'Salle de jeux', ES: 'Sala de juegos' },
        profile: 'living'
      },
      {
        id: 'home_cinema',
        names: { CZ: 'Domácí kino', SK: 'Domáce kino', EN: 'Home Cinema', DE: 'Heimkino', FR: 'Cinéma maison', ES: 'Cine en casa' },
        profile: 'living'
      }
    ]
  },
  {
    id: 'hygiene',
    names: {
      CZ: 'Hygiena & Zdraví',
      SK: 'Hygiena & Zdravie',
      EN: 'Hygiene & Wellness',
      DE: 'Hygiene & Wellness',
      FR: 'Hygiène & Bien-être',
      ES: 'Higiene y Bienestar'
    },
    rooms: [
      {
        id: 'bathroom',
        names: { CZ: 'Koupelna', SK: 'Kúpeľňa', EN: 'Bathroom', DE: 'Badezimmer', FR: 'Salle de bain', ES: 'Cuarto de baño' },
        profile: 'bathroom'
      },
      {
        id: 'toilet',
        names: { CZ: 'Samostatné WC', SK: 'Samostatné WC', EN: 'Separate Toilet', DE: 'Gäste-WC', FR: 'Toilettes', ES: 'Aseo / WC' },
        profile: 'bathroom'
      },
      {
        id: 'bathroom_toilet',
        names: { CZ: 'Koupelna s WC', SK: 'Kúpeľňa s WC', EN: 'Bathroom with Toilet', DE: 'Bad mit WC', FR: 'Salle de bain avec WC', ES: 'Baño con WC' },
        profile: 'bathroom'
      },
      {
        id: 'sauna',
        names: { CZ: 'Sauna', SK: 'Sauna', EN: 'Sauna', DE: 'Sauna', FR: 'Sauna', ES: 'Sauna' },
        profile: 'bathroom'
      },
      {
        id: 'laundry',
        names: { CZ: 'Prádelna', SK: 'Práčovňa', EN: 'Laundry Room', DE: 'Waschküche', FR: 'Buanderie', ES: 'Lavadero' },
        profile: 'bathroom'
      },
      {
        id: 'wellness',
        names: { CZ: 'Domácí wellness', SK: 'Domáce wellness', EN: 'Home Wellness', DE: 'Home Wellness', FR: 'Espace Bien-être', ES: 'Wellness doméstico' },
        profile: 'bathroom'
      }
    ]
  },
  {
    id: 'food',
    names: {
      CZ: 'Příprava & Stravování',
      SK: 'Príprava & Stravovanie',
      EN: 'Food & Culinary',
      DE: 'Küche & Vorrat',
      FR: 'Cuisine & Repas',
      ES: 'Cocina y Despensa'
    },
    rooms: [
      {
        id: 'kitchen',
        names: { CZ: 'Kuchyně', SK: 'Kuchyňa', EN: 'Kitchen', DE: 'Küche', FR: 'Cuisine', ES: 'Cocina' },
        profile: 'kitchen'
      },
      {
        id: 'kitchenette',
        names: { CZ: 'Kuchyňský kout', SK: 'Kuchynský kút', EN: 'Kitchenette', DE: 'Kochnische', FR: 'Coin cuisine', ES: 'Cocina americana' },
        profile: 'kitchen'
      },
      {
        id: 'pantry',
        names: { CZ: 'Spíž / Komora', SK: 'Špajza / Komora', EN: 'Pantry / Larder', DE: 'Speisekammer', FR: 'Garde-manger', ES: 'Despensa' },
        profile: 'corridor'
      },
      {
        id: 'cellar',
        names: { CZ: 'Sklep', SK: 'Pivnica', EN: 'Cellar', DE: 'Keller', FR: 'Cave', ES: 'Sótano / Bodega' },
        profile: 'corridor'
      },
      {
        id: 'wine_cellar',
        names: { CZ: 'Vinotéka', SK: 'Vinotéka', EN: 'Wine Cellar', DE: 'Weinkeller', FR: 'Cave à vin', ES: 'Bodega de vinos' },
        profile: 'corridor'
      }
    ]
  },
  {
    id: 'technical',
    names: {
      CZ: 'Technické & Hospodářské',
      SK: 'Technické & Hospodárske',
      EN: 'Technical & Utility',
      DE: 'Technik & Wirtschaft',
      FR: 'Technique & Services',
      ES: 'Técnico y Servicios'
    },
    rooms: [
      {
        id: 'corridor',
        names: { CZ: 'Chodba / Předsíň', SK: 'Chodba / Predsieň', EN: 'Corridor / Hallway', DE: 'Flur / Diele', FR: 'Couloir / Entrée', ES: 'Pasillo / Recibidor' },
        profile: 'corridor'
      },
      {
        id: 'vestibule',
        names: { CZ: 'Zádveří', SK: 'Zádverie', EN: 'Vestibule', DE: 'Windfang', FR: 'Sas d\'entrée', ES: 'Vestíbulo / Zaguán' },
        profile: 'corridor'
      },
      {
        id: 'garage',
        names: { CZ: 'Garáž', SK: 'Garáž', EN: 'Garage', DE: 'Garage', FR: 'Garage', ES: 'Garaje' },
        profile: 'utility'
      },
      {
        id: 'technical',
        names: { CZ: 'Technická místnost', SK: 'Technická miestnosť', EN: 'Technical Room', DE: 'Technikraum', FR: 'Local technique', ES: 'Cuarto técnico' },
        profile: 'utility'
      },
      {
        id: 'boiler_room',
        names: { CZ: 'Kotelna', SK: 'Kotolňa', EN: 'Boiler Room', DE: 'Heizungsraum', FR: 'Chaufferie', ES: 'Sala de calderas' },
        profile: 'utility'
      },
      {
        id: 'workshop',
        names: { CZ: 'Dílna', SK: 'Dielňa', EN: 'Workshop', DE: 'Werkstatt', FR: 'Atelier', ES: 'Taller' },
        profile: 'utility'
      },
      {
        id: 'server_room',
        names: { CZ: 'Serverovna', SK: 'Serverovňa', EN: 'Server Room', DE: 'Serverraum', FR: 'Salle serveur', ES: 'Sala de servidores' },
        profile: 'utility'
      },
      {
        id: 'attic',
        names: { CZ: 'Půda', SK: 'Podkrovie', EN: 'Attic', DE: 'Dachboden', FR: 'Grenier', ES: 'Desván / Altillo' },
        profile: 'corridor'
      },
      {
        id: 'broom_closet',
        names: { CZ: 'Úklidová komora', SK: 'Upratovací kabinet', EN: 'Broom Closet', DE: 'Abstellraum', FR: 'Débarras', ES: 'Cuarto de limpieza' },
        profile: 'corridor'
      }
    ]
  },
  {
    id: 'outdoor',
    names: {
      CZ: 'Venkovní prostory',
      SK: 'Vonkajšie priestory',
      EN: 'Outdoor Areas',
      DE: 'Außenbereiche',
      FR: 'Espaces extérieurs',
      ES: 'Zonas exteriores'
    },
    rooms: [
      {
        id: 'terrace',
        names: { CZ: 'Terasa', SK: 'Terasa', EN: 'Terrace', DE: 'Terrasse', FR: 'Terrasse', ES: 'Terraza' },
        profile: 'outdoor'
      },
      {
        id: 'balcony',
        names: { CZ: 'Balkón', SK: 'Balkón', EN: 'Balcony', DE: 'Balkon', FR: 'Balcon', ES: 'Balcón' },
        profile: 'outdoor'
      },
      {
        id: 'loggia',
        names: { CZ: 'Lodžie', SK: 'Lodžia', EN: 'Loggia', DE: 'Loggia', FR: 'Loggia', ES: 'Logia' },
        profile: 'outdoor'
      },
      {
        id: 'winter_garden',
        names: { CZ: 'Zimní zahrada', SK: 'Zimná záhrada', EN: 'Winter Garden', DE: 'Wintergarten', FR: 'Jardin d\'hiver', ES: 'Jardín de invierno' },
        profile: 'outdoor'
      },
      {
        id: 'garden_shed',
        names: { CZ: 'Zahradní domek', SK: 'Záhradný domček', EN: 'Garden Shed', DE: 'Gartenhaus', FR: 'Abri de jardin', ES: 'Caseta de jardín' },
        profile: 'outdoor'
      },
      {
        id: 'carport',
        names: { CZ: 'Kryté stání', SK: 'Prístrešok pre auto', EN: 'Carport', DE: 'Carport', FR: 'Abri voiture', ES: 'Cobertizo / Carport' },
        profile: 'outdoor'
      }
    ]
  }
];

export const ALL_ROOM_TYPES: RoomType[] = ROOM_CATEGORIES.flatMap(c => c.rooms);

// Fallback search to find type by parsed string (case-insensitive localized name matching)
export const getRoomTypeFromName = (name: string): string | null => {
  if (!name) return null;
  const cleanName = name.trim().toLowerCase();
  
  // Direct match in English IDs or active names
  const match = ALL_ROOM_TYPES.find(rt => 
    rt.id.toLowerCase() === cleanName ||
    Object.values(rt.names).some(val => val.toLowerCase() === cleanName)
  );
  
  if (match) return match.id;
  
  // Partial match checks
  if (cleanName.includes('koupel') || cleanName.includes('kúpeľ') || cleanName.includes('bath') || cleanName.includes('baño') || cleanName.includes('bain') || cleanName.includes('bad')) {
    return 'bathroom';
  }
  if (cleanName.includes('kuchyn') || cleanName.includes('kuchyň') || cleanName.includes('kitchen') || cleanName.includes('cocin') || cleanName.includes('cuis')) {
    return 'kitchen';
  }
  if (cleanName.includes('wc') || cleanName.includes('toal') || cleanName.includes('toilet') || cleanName.includes('aseo')) {
    return 'toilet';
  }
  if (cleanName.includes('ložnic') || cleanName.includes('spálň') || cleanName.includes('bed') || cleanName.includes('schlaf') || cleanName.includes('chamb') || cleanName.includes('dorm')) {
    return 'bedroom';
  }
  if (cleanName.includes('chodb') || cleanName.includes('hall') || cleanName.includes('corr') || cleanName.includes('pasill') || cleanName.includes('coul')) {
    return 'corridor';
  }
  if (cleanName.includes('garáž') || cleanName.includes('garaz') || cleanName.includes('garag')) {
    return 'garage';
  }
  if (cleanName.includes('teras') || cleanName.includes('terr') || cleanName.includes('balk') || cleanName.includes('balc')) {
    return 'terrace';
  }
  
  return null;
};

export interface LocalizedNorms {
  title: string;
  standard: string;
  points: string[];
}

export const ROOM_NORMS: Record<'living' | 'bathroom' | 'kitchen' | 'utility' | 'corridor' | 'outdoor', Record<LanguageCode, LocalizedNorms>> = {
  bathroom: {
    CZ: {
      title: 'Koupelnové předpisy a ochranné zóny',
      standard: 'ČSN 33 2000-7-701 ed. 2',
      points: [
        'Zóny 0, 1 a 2: Žádné zásuvky ani spínače 230V zde nesmí být umístěny.',
        'Zóna 3 (min. 60 cm od vany/sprchy): Zásuvky jsou povoleny pouze při ochraně doplňkovým proudovým chráničem (RCD ≤ 30 mA).',
        'Výška instalace: Zásuvky a spínače se doporučují ve výšce 120 cm od čisté podlahy.',
        'Krytí IP: Pro zónu 3 se doporučuje minimálně IP44 (se samočinně zavíracím víčkem) při hrozbě stříkající vody.',
        'Spínače osvětlení: Doporučuje se instalovat spínače vně koupelny u dveří.'
      ]
    },
    SK: {
      title: 'Kúpeľňové predpisy a ochranné zóny',
      standard: 'STN 33 2000-7-701 ed. 2',
      points: [
        'Zóny 0, 1 a 2: Žiadne zásuvky ani spínače 230V tu nesmú byť umiestnené.',
        'Zóna 3 (min. 60 cm od vane/sprchy): Zásuvky sú povolené iba pri ochrane doplnkovým prúdovým chráničom (RCD ≤ 30 mA).',
        'Výška inštalácie: Zásuvky a spínače sa odporúčajú vo výške 120 cm od čistej podlahy.',
        'Krytie IP: Pre zónu 3 sa odporúča minimálne IP44 (so samočinne zatváracím viečkom) pri hrozbe striekajúcej vody.',
        'Spínače osvetlenia: Odporúča sa inštalovať spínače mimo kúpeľne pri dverách.'
      ]
    },
    EN: {
      title: 'Bathroom Regulations & Protection Zones',
      standard: 'CENELEC HD 60364-7-701 / BS 7671',
      points: [
        'Zones 0, 1 and 2: No standard 230V sockets or switches are allowed inside these areas.',
        'Zone 3 (min. 60 cm from bathtub/shower edge): Sockets are permitted only if protected by a 30mA residual current device (RCD).',
        'Mounting height: Sockets and switches are recommended at 120 cm above the finished floor level.',
        'IP Rating: A minimum of IP44 (splash-proof with self-closing cover) is recommended in Zone 3.',
        'Light switches: It is highly recommended to place switches outside the bathroom near the entrance doors.'
      ]
    },
    DE: {
      title: 'Badezimmer-Vorschriften & Schutzbereiche',
      standard: 'DIN VDE 0100-701 / ÖVE/ÖNORM E 8001',
      points: [
        'Bereiche 0, 1 und 2: Keine Standard-230V-Steckdosen oder Schalter sind in diesen Zonen zulässig.',
        'Bereich 3 (min. 60 cm vom Wannenrand): Steckdosen sind nur zulässig, wenn sie durch einen RCD (FI-Schutzschalter ≤ 30 mA) geschützt sind.',
        'Installationshöhe: Schalter und Steckdosen werden auf 120 cm über dem fertigen Fußboden empfohlen.',
        'IP-Schutzart: Mindestens IP44 (Spritzwasserschutz mit Klappdeckel) wird für Steckdosen im Bad dringend empfohlen.',
        'Lichtschalter: Es wird empfohlen, Lichtschalter außerhalb des Badezimmers direkt neben der Tür zu installieren.'
      ]
    },
    FR: {
      title: 'Réglementations de Salle de Bain & Volumes de Sécurité',
      standard: 'NF C 15-100 Section 701',
      points: [
        'Volumes 0, 1 et 2: Aucun interrupteur ni prise de courant 230V n\'est autorisé dans ces espaces.',
        'Hors Volume (min. 60 cm de la baignoire): Les prises sont autorisées uniquement si protégées par un disjoncteur différentiel 30 mA (DDR).',
        'Hauteur d\'installation: Recommandée à 120 cm du sol fini.',
        'Indice de protection: Indice minimal IP44 requis pour les appareillages en milieu humide.',
        'Interrupteurs: Il est conseillé de positionner les commandes d\'éclairage à l\'extérieur de la pièce.'
      ]
    },
    ES: {
      title: 'Normativa para Baños y Volúmenes de Protección',
      standard: 'UNE 20460-7-701 / REBT ITC-BT-27',
      points: [
        'Volúmenes 0, 1 y 2: Prohibido instalar bases de enchufe o interruptores convencionales de 230V.',
        'Fuera de volumen (a más de 60 cm de la bañera): Permitidos enlazados obligatoriamente a un interruptor diferencial de alta sensibilidad (RCD ≤ 30 mA).',
        'Altura de montaje: Altura recomendada de 120 cm sobre el suelo terminado.',
        'Grado IP: Protección mínima IP44 para garantizar seguridad frente a proyecciones de agua.',
        'Interruptores generales: Se recomienda encarecidamente situarlos en el exterior, junto al acceso.'
      ]
    }
  },
  kitchen: {
    CZ: {
      title: 'Předpisy pro kuchyňské linky a spotřebiče',
      standard: 'ČSN 33 2130 ed. 3',
      points: [
        'Pracovní plocha: Zásuvky nad kuchyňskou linkou se instalují ve výšce 110 až 120 cm od čisté podlahy.',
        'Dřez a sporák: Žádné zásuvky ani spínače nesmí být umístěny přímo nad varnou deskou nebo dřezem.',
        'Odstup od vody: Zásuvka musí ležet alespoň 20 cm od okraje dřezu (při výšce do 120 cm). Pod dřezem se doporučuje krytí IP44.',
        'Výkonné spotřebiče: Myčka, trouba, mikrovlnná trouba a varná deska musí mít samostatně jištěné přívody s vlastními jističi.',
        'Třífázové připojení: Varné desky 400V vyžadují sporákovou přípojku (sporákovou kombinaci).'
      ]
    },
    SK: {
      title: 'Predpisy pre kuchynské linky a spotrebiče',
      standard: 'STN 33 2130 ed. 3',
      points: [
        'Pracovná plocha: Zásuvky nad kuchynskou linkou sa inštalujú vo výške 110 až 120 cm od čistej podlahy.',
        'Drez a sporák: Žiadne zásuvky ani spínače nesmú byť umiestnené priamo nad varnou doskou alebo drezom.',
        'Odstup od vody: Zásuvka musí ležať aspoň 20 cm od okraja drezu (pri výške do 120 cm). Pod drezom sa odporúča krytie IP44.',
        'Výkonné spotrebiče: Umývačka, rúra, mikrovlnná rúra a varná doska musia mať samostatne istené prívody s vlastnými ističmi.',
        'Trojfázové pripojenie: Varné dosky 400V vyžadujú sporákovú prípojku.'
      ]
    },
    EN: {
      title: 'Kitchen Countertop & Appliance Regulations',
      standard: 'CENELEC HD 60364 / BS 7671',
      points: [
        'Countertop sockets: Sockets above the kitchen worktop should be installed at 110 to 120 cm above finished floor level.',
        'Sinks & Hobs: Sockets or switches must not be placed directly above the hob (cooker) or the kitchen sink.',
        'Water clearance: Keep a minimum lateral distance of 20 cm from the outer edge of the sink basin.',
        'High-load appliances: Large appliances (dishwasher, oven, microwave, induction) must have dedicated separate circuits.',
        '400V connection: Induction hobs usually require a three-phase connection with a dedicated cooker switch box.'
      ]
    },
    DE: {
      title: 'Küchen-Arbeitsplatten & Geräte-Vorschriften',
      standard: 'DIN VDE 0100-550',
      points: [
        'Arbeitsplatte: Steckdosen über der Arbeitsplatte werden idealerweise auf 115 cm bis 120 cm über dem Fußboden installiert.',
        'Spüle & Kochfeld: Steckdosen oder Schalter dürfen niemals direkt über Kochfeldern oder Spülbecken angebracht werden.',
        'Wasserabstand: Ein Mindestabstand von 20 cm seitlich zum Spülbeckenrand ist einzuhalten.',
        'Großgeräte: Geschirrspüler, Backofen und Mikrowelle benötigen separat abgesicherte Stromkreise.',
        'Elektroherd: Für Kochfelder (400V Dreiphasenwechselstrom) ist eine Herdanschlussdose vorzusehen.'
      ]
    },
    FR: {
      title: 'Réglementations de Cuisine & Plans de Travail',
      standard: 'NF C 15-100 Section 10',
      points: [
        'Plan de travail: Les socles de prises de courant doivent être installés à une hauteur comprise entre 110 cm et 120 cm du sol.',
        'Évier & Plaque de cuisson: Interdiction stricte d\'installer des prises électriques au-dessus des plaques et de l\'évier.',
        'Proximité d\'eau: Maintenir un écart minimal de 20 cm sur les côtés de la cuve de l\'évier.',
        'Gros électroménager: Lave-vaisselle, four, et plaques de cuisson nécessitent des circuits spécialisés et dédiés.',
        'Raccordement 400V: Raccordement spécifique requis pour les tables d\'induction de forte puissance.'
      ]
    },
    ES: {
      title: 'Reglamento para Cocinas y Encimeras',
      standard: 'UNE 20460 / REBT ITC-BT-25',
      points: [
        'Bases sobre encimera: Las tomas de corriente sobre la bancada de cocina se instalan a una altura de 110 a 120 cm.',
        'Fregaderos y placas: Queda prohibida la colocación de tomas de corriente e interruptores directamente sobre fuegos o fregaderos.',
        'Distancia al fregadero: Respetar una distancia mínima de 20 cm respecto a los bordes exteriores del fregadero.',
        'Electrodomésticos de gran consumo: Horno, vitrocerámica, lavavajillas y lavadora precisan circuitos dedicados independientes (C3, C4, C5).',
        'Placa trifásica: Las vitrocerámicas de gran potencia requieren tomas de corriente específicas o borneros protegidos.'
      ]
    }
  },
  living: {
    CZ: {
      title: 'Instalace v obytných a pobytových místnostech',
      standard: 'ČSN 33 2130 ed. 3 / ČSN 33 2000-5-52',
      points: [
        'Výška zásuvek: Zásuvky pro obecné účely se umisťují ve výšce 20 až 30 cm od podlahy (střed přístroje).',
        'Výška spínačů: Vypínače se instalují u vchodu do místnosti na straně kliky dveří ve výšce 100 až 110 cm (ergonomická výška).',
        'Dětská bezpečnost: V dětských pokojích a ložnicích se doporučuje používat výhradně zásuvky s bezpečnostními clonkami (bezpečnostní zásuvky).',
        'Počet zásuvek: Pro běžný obývací pokoj se doporučuje alespoň 1 dvojzásuvka na každé 4 metry obvodu stěny.'
      ]
    },
    SK: {
      title: 'Inštalácia v obytných a pobytových miestnostiach',
      standard: 'STN 33 2130 ed. 3',
      points: [
        'Výška zásuviek: Zásuvky pre všeobecné účely sa umiestňujú vo výške 20 až 30 cm od podlahy (stred prístroja).',
        'Výška spínačov: Vypínače sa inštalujú pri vchode do miestnosti na strane kľučky dverí vo výške 100 až 110 cm (ergonomická výška).',
        'Detská bezpečnosť: V detských izbách a spálňach sa odporúča používať výhradne zásuvky s bezpečnostnými clonkami.',
        'Počet zásuviek: Pre bežnú obývaciu izbu sa odporúča aspoň 1 dvojzásuvka na každé 4 metre obvodu steny.'
      ]
    },
    EN: {
      title: 'Standard Living Areas Electrical Layout',
      standard: 'CENELEC HD 60364 / BS 7671',
      points: [
        'Socket heights: General-use outlets are typically installed between 20 to 30 cm above the finished floor level.',
        'Switch heights: Light switches are placed near the entrance on the handle side of the door at 100 to 110 cm height.',
        'Child protection: Outlets in bedrooms and children\'s rooms must have safety shutters (tamper-resistant sockets).',
        'Outlet counts: Ensure sufficient outlets (at least one double socket per 4-5 meters of wall perimeter) to prevent extension cord hazards.'
      ]
    },
    DE: {
      title: 'Elektroinstallation in Wohn- und Schlafräumen',
      standard: 'DIN 18015-2 / DIN VDE 0100-550',
      points: [
        'Steckdosenhöhe: Steckdosen für den allgemeinen Gebrauch werden standardmäßig auf 30 cm über dem fertigen Fußboden montiert.',
        'Schalterhöhe: Lichtschalter werden neben der Tür auf der Klinkenseite auf 105 cm (Steuerhöhe) platziert.',
        'Kindersicherheit: In Kinderzimmern sollten Steckdosen mit integriertem erhöhten Berührungsschutz (Shutter) verbaut werden.',
        'Ausstattungswert: Laut DIN 18015 werden für Wohnzimmer (Mindestanforderung) mindestens 4 Steckdosenkombinationen empfohlen.'
      ]
    },
    FR: {
      title: 'Installation dans les Pièces de Vie & Séjours',
      standard: 'NF C 15-100 Section 10',
      points: [
        'Hauteur des prises: Les prises de courant confort doivent être à une hauteur minimale de 25 cm au-dessus du sol.',
        'Hauteur interrupteurs: Commandes d\'éclairage situées entre 90 cm et 130 cm, généralement à 110 cm à l\'entrée.',
        'Sécurité enfants: Toutes les prises de courant doivent obligatoirement être à obturateurs pour protéger les plus jeunes.',
        'Nombre de socles: Le séjour doit comporter au moins 5 prises de courant pour une surface inférieure à 28m².'
      ]
    },
    ES: {
      title: 'Instalaciones en Zonas Comunes y Dormitorios',
      standard: 'UNE 20460 / REBT ITC-BT-25',
      points: [
        'Altura de enchufes: Las tomas de uso general se sitúan habitualmente a una altura de 20 a 30 cm del suelo acabado.',
        'Altura de interruptores: Los mecanismos de encendido se colocan junto al acceso, al lado de la manilla, a 100-110 cm.',
        'Seguridad infantil: En habitaciones infantiles es obligatorio el uso de bases de enchufe con protección infantil integrada.',
        'Número mínimo: Para un salón medio se prescribe un mínimo de 3 a 5 tomas de corriente independientes (circuito C1).'
      ]
    }
  },
  utility: {
    CZ: {
      title: 'Technické prostory, garáže a dílny',
      standard: 'ČSN 33 2000-7-705 / ČSN 33 2130',
      points: [
        'Zvýšené krytí: Pro garáže, dílny a kotelny se důrazně vyžadují zásuvky a spínače s krytím alespoň IP44 (ochrana proti prachu a stříkající vodě).',
        'Výška instalace: Zásuvky se doporučuje montovat výše, obvykle 110 až 120 cm nad podlahou, k ochraně před mechanickým poškozením a vodou.',
        'Třífázové spotřebiče: Stroje v dílně (400V) vyžadují samostatný třífázový obvod s dedikovaným jističem a příslušným proudovým chráničem.',
        'Nabíjení aut (EV): Garáže by měly mít přípravu na wallbox na samostatném kabelovém přívodu.'
      ]
    },
    SK: {
      title: 'Technické priestory, garáže a dielne',
      standard: 'STN 33 2000-7-705 / STN 33 2130',
      points: [
        'Zvýšené krytie: Pre garáže, dielne a kotolne sa dôrazne vyžadujú zásuvky a spínače s krytím aspoň IP44 (ochrana proti prachu a striekajúcej vode).',
        'Výška inštalácie: Zásuvky sa odporúča montovať vyššie, zvyčajne 110 až 120 cm nad podlahou, k ochrane pred mechanickým poškodením a vodou.',
        'Trojfázové spotrebiče: Stroje v dielni (400V) vyžadujú samostatný trojfázový obvod s dedikovaným ističom a prislúchajúcim prúdovým chráničom.',
        'Nabíjanie áut (EV): Garáže by mali mať prípravu na wallbox na samostatnom káblovom prívode.'
      ]
    },
    EN: {
      title: 'Technical Rooms, Garages & Workshops',
      standard: 'CENELEC HD 60364 / BS 7671',
      points: [
        'Ingress Protection: Technical spaces, garages, and workshops require a minimum of IP44 rating for sockets and switches due to dust/humidity.',
        'Mounting height: Outlets are best installed at 110 to 120 cm height to safeguard against physical impacts and moisture pooling.',
        'Heavy equipment: 3-phase machinery (400V) requires a dedicated 3-pole breaker and an appropriate RCD (Type B for motor speed controllers).',
        'EV Charger preparation: Garages should feature dedicated thick supply cabling to support future wallboxes (charging stations).'
      ]
    },
    DE: {
      title: 'Technikräume, Garagen und Werkstätten',
      standard: 'DIN VDE 0100-550',
      points: [
        'Erhöhter Schutz: In Garagen, Kellern und Werkstätten müssen Steckdosen und Schalter mindestens in IP44 (spritzwassergeschützt) ausgeführt sein.',
        'Installationshöhe: Eine Montagehöhe von 110 cm bis 120 cm schützt Steckdosen vor Feuchtigkeit auf dem Boden und Stößen.',
        'Drehstrom (400V): Für Kreissägen oder Werkzeuge sind CEE-Steckdosen an einem separat gesicherten Drehstromkreis anzuschließen.',
        'E-Mobilität: In der Garage sollte eine Zuleitung für eine Wallbox (separat abgesichert mit FI Typ A-EV oder Typ B) eingeplant werden.'
      ]
    },
    FR: {
      title: 'Locaux Techniques, Garages & Ateliers',
      standard: 'NF C 15-100 Section 10',
      points: [
        'Indice de protection: L\'utilisation d\'appareillage étanche (minimum IP44 ou IP55 IK08) est obligatoire dans les garages et ateliers.',
        'Hauteur d\'installation: Montage conseillé entre 110 cm et 120 cm du sol pour une protection mécanique accrue.',
        'Machines triphasées: Les prises industrielles 400V doivent être câblées sur des circuits dédiés avec disjoncteurs adaptés.',
        'Véhicules électriques: Prévoir un circuit spécifique direct depuis le tableau pour la recharge (borne de recharge ou prise renforcée).'
      ]
    },
    ES: {
      title: 'Locales Técnicos, Garajes y Talleres',
      standard: 'UNE 20460 / REBT ITC-BT-29 / BT-52',
      points: [
        'Protección estanca: Los garajes y talleres requieren obligatoriamente mecanismos con protección mínima IP44 / IK07 frente a polvo y humedad.',
        'Altura de colocación: Se aconseja elevar las bases de enchufe a 110-120 cm para evitar daños por golpes o humedades bajas.',
        'Tomas de fuerza: Las herramientas trifásicas (400V) precisan tomas industriales conectadas a magnetotérmicos exclusivos.',
        'Vehículo eléctrico: Prever la instalación del circuito específico (C12 - Esquema de recarga de vehículos eléctricos según ITC-BT-52).'
      ]
    }
  },
  corridor: {
    CZ: {
      title: 'Chodby, schodiště a komory',
      standard: 'ČSN 33 2130 ed. 3',
      points: [
        'Zásuvka pro úklid: Na chodbě se doporučuje alespoň 1 úklidová zásuvka ve výšce 20-30 cm poblíž vstupu.',
        'Spínače u vstupů: Osvětlení chodby a schodiště musí být spínatelné ze všech vchodů a konců (pomocí přepínačů řazení 6 nebo křížových 7).',
        'Orientační světla: Doporučuje se instalovat nouzové orientační osvětlení či pohybové senzory (PIR) pro automatické spínání.',
        'Komory a spíže: Světlo v komoře se doporučuje spínat vypínačem umístěným vně komory u dveří.'
      ]
    },
    SK: {
      title: 'Chodby, schodištia a komory',
      standard: 'STN 33 2130 ed. 3',
      points: [
        'Zásuvka pre upratovanie: Na chodbe sa odporúča aspoň 1 upratovacia zásuvka vo výške 20-30 cm v blízkosti vstupu.',
        'Spínače pri vstupoch: Osvetlenie chodby a schodišťa musí byť spínateľné zo všetkých vchodov a koncov (prepínače radenia 6 alebo 7).',
        'Orientačné svetlá: Odporúča sa inštalovať núdzové orientačné osvetlenie či pohybové senzory (PIR) pre automatické spínanie.',
        'Komory a špajzy: Svetlo v komore sa odporúča spínať vypínačom umiestneným mimo komory pri dverách.'
      ]
    },
    EN: {
      title: 'Corridors, Staircases & Larders',
      standard: 'CENELEC HD 60364 / BS 7671',
      points: [
        'Cleaning socket: Place at least one socket close to the main door at 20-30 cm height, dedicated for vacuum cleaner use.',
        'Multi-way switching: Corridors and stairs must feature two-way (SPDT) or intermediate switching at every door/level.',
        'Safety lighting: Hallways benefit greatly from motion-sensor activated orientation path lighting.',
        'Pantry lighting: Larder and closet lights are best operated with switches placed outside the door frame.'
      ]
    },
    DE: {
      title: 'Flure, Treppenhäuser und Speisekammern',
      standard: 'DIN 18015-2',
      points: [
        'Staubsauger-Steckdose: Im Flur sollte mindestens eine Steckdose in Bodennähe (30 cm) für Staubsauger eingeplant werden.',
        'Wechselschaltung: Flur- und Treppenhausbeleuchtungen müssen von jedem Zugang aus schaltbar sein (Wechsel- oder Kreuzschaltung).',
        'Orientierungslicht: Bewegungsmelder (PIR-Sensoren) erhöhen die Sicherheit auf Fluren und sparen Energie.',
        'Speisekammern: Schalter für kleine Abstellräume sollten aus Ergonomiegründen an der Außenwand neben der Tür sitzen.'
      ]
    },
    FR: {
      title: 'Couloirs, Escaliers & Celliers',
      standard: 'NF C 15-100 Section 10',
      points: [
        'Prise de nettoyage: Il est fortement préconisé d\'implanter une prise d\'aspirateur à hauteur de 25 cm dans le couloir principal.',
        'Va-et-vient: L\'éclairage des couloirs et escaliers doit pouvoir être commandé depuis chaque extrémité (circuits va-et-vient).',
        'Détection automatique: L\'installation de détecteurs de présence est idéale pour la sécurité nocturne dans les zones de passage.',
        'Débarras: L\'interrupteur commandant l\'éclairage intérieur est conseillé à l\'extérieur du local.'
      ]
    },
    ES: {
      title: 'Pasillos, Escaleras y Despensas',
      standard: 'UNE 20460 / REBT ITC-BT-25',
      points: [
        'Toma de limpieza: Se prescribe la colocación de al menos una toma de corriente auxiliar en pasillos de paso a 20-30 cm.',
        'Conmutación múltiple: La iluminación de pasillos y escaleras debe controlarse desde todos los accesos (conmutados y cruzamientos).',
        'Detector de presencia: Los sensores de movimiento incrementan la eficiencia energética y la comodidad en zonas de tránsito.',
        'Despensas y trasteros: Se aconseja colocar el interruptor de encendido en el exterior del cuarto, al lado de la puerta.'
      ]
    }
  },
  outdoor: {
    CZ: {
      title: 'Venkovní prostory, terasy a balkóny',
      standard: 'ČSN 33 2000-7-708 / ČSN 33 2130',
      points: [
        'Vysoké krytí: Veškerá venkovní svítidla, zásuvky a spínače musí mít krytí minimálně IP44, u nechráněných míst až IP55/IP65.',
        'Bezpečnostní chránič: Všechny venkovní zásuvky musí být zapojeny přes proudový chránič s citlivostí 30 mA.',
        'Výška nad terénem: Zásuvky se instalují ve výšce min. 60 cm nad zemí k ochraně před sněhem a stříkající vodou.',
        'Centrální vypínání: Zásuvky na terasách je vhodné spínat vypínačem umístěným uvnitř domu pro možnost odpojení (ochrana proti krádeži proudu).'
      ]
    },
    SK: {
      title: 'Vonkajšie priestory, terasy a balkóny',
      standard: 'STN 33 2000-7-708 / STN 33 2130',
      points: [
        'Vysoké krytie: Všetky vonkajšie svietidlá, zásuvky a spínače musia mať krytie minimálne IP44, u nechránených miest až IP55/IP65.',
        'Bezpečnostný chránič: Všetky vonkajšie zásuvky musia byť zapojené cez prúdový chránič s citlivosťou 30 mA.',
        'Výška nad terénom: Zásuvky sa inštalujú vo výške min. 60 cm nad zemou k ochrane pred snehom a striekajúcou vodou.',
        'Centrálne vypínanie: Zásuvky na terasách je vhodné spínať vypínačom umiestneným vo vnútri domu (ochrana proti krádeži prúdu).'
      ]
    },
    EN: {
      title: 'Outdoor Installations, Terraces & Balconies',
      standard: 'CENELEC HD 60364-7-708 / BS 7671',
      points: [
        'High IP Rating: All outdoor devices, sockets, and lamps must be rated min. IP44 (IP55/IP66 for directly exposed areas).',
        'RCD Protection: Outdoor sockets must be supplied via a 30mA high-sensitivity RCD to avoid earth leakage shock.',
        'Installation height: Place sockets at least 60 cm above the ground to protect against rain splashes and snow accumulation.',
        'Indoor control switch: Terraces sockets are best switched from an internal switch inside the house to prevent power theft.'
      ]
    },
    DE: {
      title: 'Außenanlagen, Terrassen und Balkone',
      standard: 'DIN VDE 0100-737 / DIN VDE 0100-410',
      points: [
        'Witterungsschutz: Alle Steckdosen und Schalter im Außenbereich müssen mindestens IP44 spritzwassergeschützt (mit Klappdeckel) sein.',
        'FI-Schutz: Jede Steckdose im Außenbereich muss zwingend über einen hochempfindlichen FI-Schutzschalter (RCD ≤ 30 mA) abgesichert sein.',
        'Mindesthöhe: Steckdosen im Garten müssen mindestens 60 cm über dem Erdreich installiert werden (Schneeschutz).',
        'Allpolige Abschaltung: Außensteckdosen sollten von innen abschaltbar sein, um unbefugte Stromentnahme im Urlaub zu verhindern.'
      ]
    },
    FR: {
      title: 'Installations Extérieures, Terrasses & Balcons',
      standard: 'NF C 15-100 Section 10',
      points: [
        'Haute étanchéité: Matériel extérieur avec indice de protection minimal IP44 requis (IP55 ou IP66 en cas d\'exposition directe à la pluie).',
        'Disjoncteur différentiel: Protection différentielle 30 mA obligatoire sur tous les départs extérieurs.',
        'Hauteur par rapport au sol: Prises fixées à une hauteur minimale de 60 cm pour limiter les risques de projection d\'eau ou de neige.',
        'Coupure de sécurité: Commande d\'allumage/extinction des prises extérieures depuis l\'intérieur pour éviter les utilisations abusives.'
      ]
    },
    ES: {
      title: 'Instalaciones Exteriores, Terrazas y Balcones',
      standard: 'UNE 20460 / REBT ITC-BT-30',
      points: [
        'Índice de protección elevado: Todos los mecanismos, tomas e iluminación exterior deben tener grado estanco mínimo IP54 / IP65.',
        'Protección Diferencial: Obligatoria alimentación a través de diferencial independiente de alta sensibilidad (RCD ≤ 30 mA).',
        'Altura sobre el terreno: Fijar las bases a una altura mínima de 60 cm sobre el nivel del suelo para evitar salpicaduras y humedades.',
        'Corte bipolar: Se aconseja colocar interruptores de corte en el interior del inmueble para controlar la corriente exterior.'
      ]
    }
  }
};
