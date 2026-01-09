import { Task, Staff, Area, Group, Conflict } from './types';

// Helper to check if two time ranges overlap
export const doTimesOverlap = (startA: string, endA: string, startB: string, endB: string): boolean => {
  return startA < endB && endA > startB;
};

// Main conflict detection logic
export const detectConflicts = (
  tasks: Task[],
  groups: Group[],
  staff: Staff[],
  areas: Area[],
  t?: (key: string) => string // Optional translator function
): Record<string, Conflict[]> => {
  const conflicts: Record<string, Conflict[]> = {};

  // Initialize empty array for all tasks
  tasks.forEach(t => conflicts[t.id] = []);

  for (let i = 0; i < tasks.length; i++) {
    const taskA = tasks[i];

    for (let j = i + 1; j < tasks.length; j++) {
      const taskB = tasks[j];

      // Only check tasks on the same day
      if (taskA.date !== taskB.date) continue;

      // Check time overlap
      if (doTimesOverlap(taskA.startTime, taskA.endTime, taskB.startTime, taskB.endTime)) {
        
        // 1. Staff Conflict: Is the same person in two places?
        const commonStaffIds = taskA.staffIds.filter(id => taskB.staffIds.includes(id));
        if (commonStaffIds.length > 0) {
          // Resolve IDs to Names for clarity
          const staffNames = commonStaffIds
            .map(id => staff.find(s => s.id === id)?.name || 'Unbekannt')
            .join(', ');
            
          const prefix = t ? t('conflict_staff') : 'Personal';
          const msg = `${prefix}: ${staffNames}`;
          conflicts[taskA.id].push({ type: 'STAFF', message: msg, relatedTaskIds: [taskB.id] });
          conflicts[taskB.id].push({ type: 'STAFF', message: msg, relatedTaskIds: [taskA.id] });
        }

        // 2. Area Conflict: Are two tasks in the same area?
        if (taskA.areaId === taskB.areaId) {
           // Rule Check:
           // Same Group + Same Time + Same Place = NO Conflict.
           // Different Group + Same Time + Same Place = CONFLICT.
           
           if (taskA.groupId !== taskB.groupId) {
             const areaName = areas.find(a => a.id === taskA.areaId)?.name || 'Unbekannter Ort';
             const prefix = t ? t('conflict_area') : 'Raum-Doppelbelegung';
             const msg = `${prefix}: ${areaName}`;
             conflicts[taskA.id].push({ type: 'AREA', message: msg, relatedTaskIds: [taskB.id] });
             conflicts[taskB.id].push({ type: 'AREA', message: msg, relatedTaskIds: [taskA.id] });
           }
        }
      }
    }
  }

  return conflicts;
};

export const generateId = () => Math.random().toString(36).substr(2, 9);

export const formatDateForInput = (date: Date) => date.toISOString().split('T')[0];

export const getDayName = (dateStr: string, locale: string = 'de-DE') => {
  const date = new Date(dateStr);
  return date.toLocaleDateString(locale, { weekday: 'long', day: '2-digit', month: '2-digit' });
};