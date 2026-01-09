
export interface Staff {
  id: string;
  name: string;
  role: string;
  // isAvailable is deprecated in favor of Roster based logic, but kept for legacy/default
  isAvailable: boolean; 
}

export interface Area {
  id: string;
  name: string;
  color: string; // Tailwind color class for badges (e.g., 'bg-blue-500')
}

export interface Group {
  id: string;
  name: string;
  arrival: string; // ISO Date String
  departure: string; // ISO Date String
  participants: string[];
  // New fields for customizable lists
  customColumns?: string[]; // e.g. ["Car Nr.", "Transponder", "Points"]
  participantData?: Record<string, Record<string, string>>; // Key: Participant Name, Value: { "Car Nr.": "19", ... }
  listTitle?: string; // Custom title for the list view/PDF (default: "Teilnehmerliste")
}

export interface Task {
  id: string;
  title: string;
  startTime: string; // ISO String or "HH:mm" if specific to a day
  endTime: string;   // ISO String or "HH:mm"
  date: string;      // "YYYY-MM-DD"
  staffIds: string[];
  areaId: string;
  groupId: string | 'ALL'; // Specific group or 'All Groups'
  description?: string;
}

export interface RosterEntry {
  date: string; // "YYYY-MM-DD"
  staffId: string;
}

export interface Conflict {
  type: 'STAFF' | 'AREA' | 'GROUP';
  message: string;
  relatedTaskIds: string[];
}

export interface AppDocument {
  id: string;
  name: string;
  type: 'GLOBAL' | 'DAILY';
  date?: string; // Only required if type is DAILY
  data: string; // Base64 string of the image
  size: number;
}

export type ViewState = 'DASHBOARD' | 'SCHEDULE' | 'GROUPS' | 'STAFF' | 'DOCUMENTS';

export type Language = 'de' | 'en';
