// TypeScript Types für Fitness & Ernährungs-Tracker
// Generiert aus Living Apps Metadaten

// Base Record Type (alle Living Apps Records haben diese Felder)
export interface BaseRecord {
  record_id: string;
  createdat: string;
  updatedat: string | null;
}

// Übungen App
export interface Uebung extends BaseRecord {
  fields: {
    name: string;
    muskelgruppe: 'brust' | 'ruecken' | 'beine' | 'schultern' | 'bizeps' | 'trizeps' | 'bauch' | 'ganzkoerper';
    equipment: 'langhantel' | 'kurzhantel' | 'maschine' | 'kabelzug' | 'bodyweight' | 'kettlebell' | 'resistance_band' | 'sonstiges';
    schwierigkeitsgrad: 'anfaenger' | 'fortgeschritten' | 'experte';
  };
}

// Workouts App
export interface Workout extends BaseRecord {
  fields: {
    datum: string; // date/date format: YYYY-MM-DD
    typ: 'push' | 'pull' | 'beine' | 'ganzkoerper' | 'oberkoerper' | 'unterkoerper' | 'cardio' | 'sonstiges';
    dauer_minuten: number;
    stimmung: 'schlecht' | 'okay' | 'gut' | 'brutal';
    rest_day: boolean;
  };
}

// Ernährung App
export interface Ernaehrung extends BaseRecord {
  fields: {
    datum: string; // date/date format: YYYY-MM-DD
    mahlzeit_typ: 'fruehstueck' | 'snack' | 'mittagessen' | 'abendessen' | 'pre_workout' | 'post_workout' | 'sonstiges';
    beschreibung: string;
    kalorien: number;
    protein: number;
    carbs: number;
    fett: number;
  };
}

// Workout-Logs App
export interface WorkoutLog extends BaseRecord {
  fields: {
    workout: string | null; // applookup URL zu Workouts (kann null sein!)
    uebung: string | null; // applookup URL zu Übungen (kann null sein!)
    satz_nummer: number;
    gewicht: number;
    wiederholungen: number;
    rpe: 'rpe_1' | 'rpe_2' | 'rpe_3' | 'rpe_4' | 'rpe_5' | 'rpe_6' | 'rpe_7' | 'rpe_8' | 'rpe_9' | 'rpe_10';
  };
}

// Ziele App
export interface Ziel extends BaseRecord {
  fields: {
    taeglich_kalorien: number;
    taeglich_protein: number;
    trainingstage_pro_woche: number;
    schlaf_ziel_stunden: number;
    status: 'aktiv' | 'erreicht' | 'verworfen';
    notizen: string;
  };
}

// Körperdaten App
export interface Koerperdaten extends BaseRecord {
  fields: {
    datum: string; // date/date format: YYYY-MM-DD
    gewicht_kg: number;
    kfa_geschaetzt: number;
    brustumfang: number;
    taillenumfang: number;
    hueftumfang: number;
    armumfang: number;
    beinumfang: number;
    notizen: string;
  };
}

// Lookup Data Mappings für UI-Anzeige
export const MUSKELGRUPPE_LABELS: Record<string, string> = {
  brust: 'Brust',
  ruecken: 'Rücken',
  beine: 'Beine',
  schultern: 'Schultern',
  bizeps: 'Bizeps',
  trizeps: 'Trizeps',
  bauch: 'Bauch',
  ganzkoerper: 'Ganzkörper',
};

export const EQUIPMENT_LABELS: Record<string, string> = {
  langhantel: 'Langhantel',
  kurzhantel: 'Kurzhantel',
  maschine: 'Maschine',
  kabelzug: 'Kabelzug',
  bodyweight: 'Bodyweight',
  kettlebell: 'Kettlebell',
  resistance_band: 'Resistance Band',
  sonstiges: 'Sonstiges',
};

export const SCHWIERIGKEIT_LABELS: Record<string, string> = {
  anfaenger: 'Anfänger',
  fortgeschritten: 'Fortgeschritten',
  experte: 'Experte',
};

export const TRAININGSTYP_LABELS: Record<string, string> = {
  push: 'Push',
  pull: 'Pull',
  beine: 'Beine',
  ganzkoerper: 'Ganzkörper',
  oberkoerper: 'Oberkörper',
  unterkoerper: 'Unterkörper',
  cardio: 'Cardio',
  sonstiges: 'Sonstiges',
};

export const STIMMUNG_LABELS: Record<string, string> = {
  schlecht: 'Schlecht',
  okay: 'Okay',
  gut: 'Gut',
  brutal: 'Brutal',
};

export const MAHLZEIT_TYP_LABELS: Record<string, string> = {
  fruehstueck: 'Frühstück',
  snack: 'Snack',
  mittagessen: 'Mittagessen',
  abendessen: 'Abendessen',
  pre_workout: 'Pre-Workout',
  post_workout: 'Post-Workout',
  sonstiges: 'Sonstiges',
};

export const RPE_LABELS: Record<string, string> = {
  rpe_1: '1 - Sehr leicht',
  rpe_2: '2',
  rpe_3: '3',
  rpe_4: '4',
  rpe_5: '5 - Mittel',
  rpe_6: '6',
  rpe_7: '7',
  rpe_8: '8',
  rpe_9: '9',
  rpe_10: '10 - Maximal',
};

export const STATUS_LABELS: Record<string, string> = {
  aktiv: 'Aktiv',
  erreicht: 'Erreicht',
  verworfen: 'Verworfen',
};
