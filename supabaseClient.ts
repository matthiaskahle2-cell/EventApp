import { createClient } from '@supabase/supabase-js';

// 1. Versuche Konfiguration aus dem Browser-Speicher zu lesen (für einfache Einrichtung ohne Code-Edit)
const storedUrl = typeof window !== 'undefined' ? localStorage.getItem('sb_url') : null;
const storedKey = typeof window !== 'undefined' ? localStorage.getItem('sb_key') : null;

// 2. Fallback: Werte aus dem Code (falls der Nutzer die Datei bearbeitet hat)
const hardcodedUrl = 'HIER_SUPABASE_URL_EINFUEGEN';
const hardcodedKey = 'HIER_SUPABASE_KEY_EINFUEGEN';

// Entscheidung: Nutze gespeicherte Werte, sonst die Hardcoded-Werte
export const SUPABASE_URL = (storedUrl && storedUrl.includes('supabase')) ? storedUrl : hardcodedUrl;
export const SUPABASE_ANON_KEY = (storedKey && storedKey.length > 20) ? storedKey : hardcodedKey;

// Hilfsfunktion: Prüft ob URL gültig aussieht, um Abstürze zu vermeiden
const isValidUrl = (url: string) => {
  try {
     return url.startsWith('https://');
  } catch {
    return false;
  }
};

// Client erstellen: Wenn URL ungültig ist, erstelle einen Dummy-Client, damit die App nicht crasht
export const supabase = isValidUrl(SUPABASE_URL)
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : createClient('https://setup-needed.supabase.co', 'placeholder');

// Funktionen für die Benutzeroberfläche zum Speichern/Löschen
export const saveSupabaseConfig = (url: string, key: string) => {
    localStorage.setItem('sb_url', url.trim());
    localStorage.setItem('sb_key', key.trim());
    window.location.reload();
};

export const clearSupabaseConfig = () => {
    localStorage.removeItem('sb_url');
    localStorage.removeItem('sb_key');
    window.location.reload();
};
