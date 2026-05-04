
type Entity = 'clients' | 'products' | 'orders' | 'settings' | 'suppliers' | 'payments' | 'resi' | 'movements' | 'agenda' | 'billing_docs' | 'quick_notes';

export interface AppSettings {
  companyName: string;
  vatNumber: string;
  sdiCode: string;
  address: string;
  adminEmail: string;
  pec: string;
  logoUrl: string;
  primaryColor: string;
  currency: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  companyName: 'Ink & Print by Denise',
  vatNumber: '',
  sdiCode: '',
  address: '',
  adminEmail: 'info@inkprint.it',
  pec: '',
  logoUrl: '', // This will be set via Gemini_Generated_Image_... if provided
  primaryColor: '#4f46e5',
  currency: 'EUR'
};

export const db = {
  save: <T>(entity: Entity, data: T): void => {
    try {
      localStorage.setItem(`tonerflow_${entity}`, JSON.stringify(data));
      console.log(`[COMMIT] ${entity.toUpperCase()} saved successfully.`);
      // Dispatch a custom event to notify other components of the change
      window.dispatchEvent(new Event(`tonerflow_${entity}_updated`));
    } catch (error) {
      console.error(`[ERROR] Failed to save ${entity}:`, error);
    }
  },

  load: <T>(entity: Entity, defaultValue: T): T => {
    try {
      const stored = localStorage.getItem(`tonerflow_${entity}`);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch (error) {
      console.error(`[ERROR] Failed to load ${entity}:`, error);
      return defaultValue;
    }
  },

  getSettings: (): AppSettings => {
    return db.load<AppSettings>('settings', DEFAULT_SETTINGS);
  },

  clearAll: (): void => {
    const keys: Entity[] = ['clients', 'products', 'orders', 'suppliers', 'payments', 'resi', 'movements', 'agenda', 'billing_docs', 'quick_notes'];
    keys.forEach(key => {
      localStorage.removeItem(`tonerflow_${key}`);
      window.dispatchEvent(new Event(`tonerflow_${key}_updated`));
    });
    console.log('[RESET] ALL COLLECTIONS PURGED.');
  }
};
