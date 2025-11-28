// Living Apps API Service
// Implementiert alle API-Calls mit korrekter Fehlerbehandlung

import type {
  Uebung,
  Workout,
  Ernaehrung,
  WorkoutLog,
  Ziel,
  Koerperdaten,
} from '@/types/fitness';

// WICHTIG: API_BASE_URL nutzt Vite Proxy!
const API_BASE_URL = '/api/rest';
const API_KEY = 'cdQUjGh0Q0CmY6IxiHZq2yp8NLAX3aXC';

// App IDs aus Metadaten
const APP_IDS = {
  UEBUNGEN: '6914a7e259d98c952771c809',
  WORKOUTS: '6914a7e7b773d677cf3838c1',
  ERNAEHRUNG: '6914a7e8078cdd936a7fe8bf',
  WORKOUT_LOGS: '6914a7e8154ee0268140a731',
  ZIELE: '6914a7ead630b6a1488ff831',
  KOERPERDATEN: '6914a7e9764e7bbbd63bbd93',
};

// Generic API Call Funktion
async function callLivingAppsAPI(method: string, endpoint: string, data?: any) {
  const url = `${API_BASE_URL}${endpoint}`;

  const options: RequestInit = {
    method,
    headers: {
      'X-API-KEY': API_KEY,
      'Content-Type': 'application/json',
    },
  };

  if (data && (method === 'POST' || method === 'PATCH' || method === 'PUT')) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Living Apps API Error (${response.status}): ${errorText}`);
  }

  return response.json();
}

// Helper: Extrahiert record_id aus applookup URL
// WICHTIG: Null-safe für optionale applookup Felder!
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  const parts = url.split('/');
  return parts[parts.length - 1];
}

// Helper: Erstellt vollständige URL für applookup Felder
export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

// ===============================================
// Übungen API
// ===============================================

export const UebungenAPI = {
  async getAll(): Promise<Uebung[]> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.UEBUNGEN}/records`);
    return Object.entries(data).map(([record_id, record]: [string, any]) => ({
      record_id,
      createdat: record.createdat,
      updatedat: record.updatedat,
      fields: record.fields,
    }));
  },

  async getById(recordId: string): Promise<Uebung> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.UEBUNGEN}/records/${recordId}`);
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  },

  async create(fields: Uebung['fields']): Promise<Uebung> {
    const data = await callLivingAppsAPI('POST', `/apps/${APP_IDS.UEBUNGEN}/records`, fields);
    const recordId = Object.keys(data)[0];
    return {
      record_id: recordId,
      createdat: data[recordId].createdat,
      updatedat: data[recordId].updatedat,
      fields: data[recordId].fields,
    };
  },

  async update(recordId: string, fields: Partial<Uebung['fields']>): Promise<Uebung> {
    const data = await callLivingAppsAPI('PATCH', `/apps/${APP_IDS.UEBUNGEN}/records/${recordId}`, fields);
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  },

  async delete(recordId: string): Promise<void> {
    await callLivingAppsAPI('DELETE', `/apps/${APP_IDS.UEBUNGEN}/records/${recordId}`);
  },
};

// ===============================================
// Workouts API
// ===============================================

export const WorkoutsAPI = {
  async getAll(): Promise<Workout[]> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.WORKOUTS}/records`);
    return Object.entries(data).map(([record_id, record]: [string, any]) => ({
      record_id,
      createdat: record.createdat,
      updatedat: record.updatedat,
      fields: record.fields,
    }));
  },

  async getById(recordId: string): Promise<Workout> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.WORKOUTS}/records/${recordId}`);
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  },

  async create(fields: Workout['fields']): Promise<Workout> {
    const data = await callLivingAppsAPI('POST', `/apps/${APP_IDS.WORKOUTS}/records`, fields);
    const recordId = Object.keys(data)[0];
    return {
      record_id: recordId,
      createdat: data[recordId].createdat,
      updatedat: data[recordId].updatedat,
      fields: data[recordId].fields,
    };
  },

  async update(recordId: string, fields: Partial<Workout['fields']>): Promise<Workout> {
    const data = await callLivingAppsAPI('PATCH', `/apps/${APP_IDS.WORKOUTS}/records/${recordId}`, fields);
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  },

  async delete(recordId: string): Promise<void> {
    await callLivingAppsAPI('DELETE', `/apps/${APP_IDS.WORKOUTS}/records/${recordId}`);
  },
};

// ===============================================
// Ernährung API
// ===============================================

export const ErnaehrungAPI = {
  async getAll(): Promise<Ernaehrung[]> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.ERNAEHRUNG}/records`);
    return Object.entries(data).map(([record_id, record]: [string, any]) => ({
      record_id,
      createdat: record.createdat,
      updatedat: record.updatedat,
      fields: record.fields,
    }));
  },

  async getById(recordId: string): Promise<Ernaehrung> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.ERNAEHRUNG}/records/${recordId}`);
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  },

  async create(fields: Ernaehrung['fields']): Promise<Ernaehrung> {
    const data = await callLivingAppsAPI('POST', `/apps/${APP_IDS.ERNAEHRUNG}/records`, fields);
    const recordId = Object.keys(data)[0];
    return {
      record_id: recordId,
      createdat: data[recordId].createdat,
      updatedat: data[recordId].updatedat,
      fields: data[recordId].fields,
    };
  },

  async update(recordId: string, fields: Partial<Ernaehrung['fields']>): Promise<Ernaehrung> {
    const data = await callLivingAppsAPI('PATCH', `/apps/${APP_IDS.ERNAEHRUNG}/records/${recordId}`, fields);
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  },

  async delete(recordId: string): Promise<void> {
    await callLivingAppsAPI('DELETE', `/apps/${APP_IDS.ERNAEHRUNG}/records/${recordId}`);
  },
};

// ===============================================
// Workout-Logs API
// ===============================================

export const WorkoutLogsAPI = {
  async getAll(): Promise<WorkoutLog[]> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.WORKOUT_LOGS}/records`);
    return Object.entries(data).map(([record_id, record]: [string, any]) => ({
      record_id,
      createdat: record.createdat,
      updatedat: record.updatedat,
      fields: record.fields,
    }));
  },

  async getById(recordId: string): Promise<WorkoutLog> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.WORKOUT_LOGS}/records/${recordId}`);
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  },

  async create(fields: WorkoutLog['fields']): Promise<WorkoutLog> {
    const data = await callLivingAppsAPI('POST', `/apps/${APP_IDS.WORKOUT_LOGS}/records`, fields);
    const recordId = Object.keys(data)[0];
    return {
      record_id: recordId,
      createdat: data[recordId].createdat,
      updatedat: data[recordId].updatedat,
      fields: data[recordId].fields,
    };
  },

  async update(recordId: string, fields: Partial<WorkoutLog['fields']>): Promise<WorkoutLog> {
    const data = await callLivingAppsAPI('PATCH', `/apps/${APP_IDS.WORKOUT_LOGS}/records/${recordId}`, fields);
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  },

  async delete(recordId: string): Promise<void> {
    await callLivingAppsAPI('DELETE', `/apps/${APP_IDS.WORKOUT_LOGS}/records/${recordId}`);
  },
};

// ===============================================
// Ziele API
// ===============================================

export const ZieleAPI = {
  async getAll(): Promise<Ziel[]> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.ZIELE}/records`);
    return Object.entries(data).map(([record_id, record]: [string, any]) => ({
      record_id,
      createdat: record.createdat,
      updatedat: record.updatedat,
      fields: record.fields,
    }));
  },

  async getById(recordId: string): Promise<Ziel> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.ZIELE}/records/${recordId}`);
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  },

  async create(fields: Ziel['fields']): Promise<Ziel> {
    const data = await callLivingAppsAPI('POST', `/apps/${APP_IDS.ZIELE}/records`, fields);
    const recordId = Object.keys(data)[0];
    return {
      record_id: recordId,
      createdat: data[recordId].createdat,
      updatedat: data[recordId].updatedat,
      fields: data[recordId].fields,
    };
  },

  async update(recordId: string, fields: Partial<Ziel['fields']>): Promise<Ziel> {
    const data = await callLivingAppsAPI('PATCH', `/apps/${APP_IDS.ZIELE}/records/${recordId}`, fields);
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  },

  async delete(recordId: string): Promise<void> {
    await callLivingAppsAPI('DELETE', `/apps/${APP_IDS.ZIELE}/records/${recordId}`);
  },
};

// ===============================================
// Körperdaten API
// ===============================================

export const KoerperdatenAPI = {
  async getAll(): Promise<Koerperdaten[]> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.KOERPERDATEN}/records`);
    return Object.entries(data).map(([record_id, record]: [string, any]) => ({
      record_id,
      createdat: record.createdat,
      updatedat: record.updatedat,
      fields: record.fields,
    }));
  },

  async getById(recordId: string): Promise<Koerperdaten> {
    const data = await callLivingAppsAPI('GET', `/apps/${APP_IDS.KOERPERDATEN}/records/${recordId}`);
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  },

  async create(fields: Koerperdaten['fields']): Promise<Koerperdaten> {
    const data = await callLivingAppsAPI('POST', `/apps/${APP_IDS.KOERPERDATEN}/records`, fields);
    const recordId = Object.keys(data)[0];
    return {
      record_id: recordId,
      createdat: data[recordId].createdat,
      updatedat: data[recordId].updatedat,
      fields: data[recordId].fields,
    };
  },

  async update(recordId: string, fields: Partial<Koerperdaten['fields']>): Promise<Koerperdaten> {
    const data = await callLivingAppsAPI('PATCH', `/apps/${APP_IDS.KOERPERDATEN}/records/${recordId}`, fields);
    return {
      record_id: recordId,
      createdat: data.createdat,
      updatedat: data.updatedat,
      fields: data.fields,
    };
  },

  async delete(recordId: string): Promise<void> {
    await callLivingAppsAPI('DELETE', `/apps/${APP_IDS.KOERPERDATEN}/records/${recordId}`);
  },
};

// Export App IDs für externe Verwendung
export { APP_IDS };
