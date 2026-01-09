import { Area, Group, Staff, Task } from './types';

export const INITIAL_AREAS: Area[] = [
  { id: 'area1', name: 'Hotel Lobby', color: 'bg-purple-100 text-purple-800' },
  { id: 'area2', name: 'Track Blau', color: 'bg-blue-100 text-blue-800' },
  { id: 'area3', name: 'Track Grün', color: 'bg-green-100 text-green-800' },
  { id: 'area4', name: 'Dynamic Area', color: 'bg-orange-100 text-orange-800' },
  { id: 'area5', name: 'Haus am See', color: 'bg-teal-100 text-teal-800' },
];

export const INITIAL_STAFF: Staff[] = [
  { id: 'staff1', name: 'Matthias', role: 'Instructor', isAvailable: true },
  { id: 'staff2', name: 'Pat', role: 'Instructor', isAvailable: true },
  { id: 'staff3', name: 'Manuel', role: 'Logistics', isAvailable: true },
  { id: 'staff4', name: 'Dieter', role: 'Manager', isAvailable: false },
];

export const INITIAL_GROUPS: Group[] = [
  { 
    id: 'g1', 
    name: 'Gruppe Alpha', 
    arrival: '2023-10-25T14:00', 
    departure: '2023-10-28T10:00',
    participants: ['Hans Müller', 'Lisa Schmidt'] 
  },
  { 
    id: 'g2', 
    name: 'Gruppe Beta', 
    arrival: '2023-10-26T09:00', 
    departure: '2023-10-29T12:00',
    participants: ['Peter Pan', 'Wendy'] 
  },
];

const today = new Date().toISOString().split('T')[0];

export const INITIAL_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Transfer zum See',
    date: today,
    startTime: '08:45',
    endTime: '09:00',
    staffIds: ['staff1'],
    areaId: 'area1',
    groupId: 'g1',
    description: 'Abholung der Gäste'
  },
  {
    id: 't2',
    title: 'Theorie',
    date: today,
    startTime: '09:00',
    endTime: '10:00',
    staffIds: ['staff2'],
    areaId: 'area1',
    groupId: 'g1',
  },
  {
    id: 't3',
    title: 'Driving Experience',
    date: today,
    startTime: '09:00',
    endTime: '12:00',
    staffIds: ['staff1'],
    areaId: 'area2',
    groupId: 'g2', 
  },
  {
    id: 't4',
    title: 'Dynamic Area Control',
    date: today,
    startTime: '10:00',
    endTime: '12:00',
    staffIds: ['staff3'],
    areaId: 'area4',
    groupId: 'g1', 
  },
  {
    id: 't5',
    title: 'Lunch',
    date: today,
    startTime: '12:00',
    endTime: '13:00',
    staffIds: ['staff1', 'staff2', 'staff3', 'staff4'],
    areaId: 'area5',
    groupId: 'ALL',
  }
];
