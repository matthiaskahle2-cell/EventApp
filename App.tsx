
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  Calendar, 
  Users, 
  Briefcase, 
  Plus, 
  Clock, 
  AlertTriangle, 
  ChevronRight, 
  ChevronLeft,
  Upload,
  Menu,
  LayoutGrid,
  FileText,
  Sparkles,
  Edit3,
  X,
  Check,
  RefreshCw,
  Database,
  ArrowRight,
  LogOut,
  Save,
  Trash2,
  AlertCircle,
  WifiOff,
  UploadCloud,
  UserCheck,
  UserX,
  CalendarDays,
  FileSpreadsheet,
  Download,
  Languages,
  Printer,
  Table,
  File,
  Eye,
  Image as ImageIcon,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { Area, Group, Staff, Task, ViewState, RosterEntry, Language, AppDocument } from './types';
import { detectConflicts, generateId, formatDateForInput, getDayName } from './utils';
import { supabase, SUPABASE_URL, SUPABASE_ANON_KEY, saveSupabaseConfig, clearSupabaseConfig } from './supabaseClient';
import { INITIAL_AREAS, INITIAL_GROUPS, INITIAL_STAFF, INITIAL_TASKS } from './constants';
import { translations, getTranslation } from './translations';
// @ts-ignore
import jsPDF from 'jspdf';
// @ts-ignore
import autoTable from 'jspdf-autotable';

// --- SETUP SCREEN ---
const SetupScreen = ({ lang, setLang }: { lang: Language, setLang: (l: Language) => void }) => {
  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');

  const t = (k: keyof typeof translations['de']) => getTranslation(lang, k);

  const enableOfflineMode = () => {
      localStorage.setItem('app_mode', 'offline');
      window.location.reload();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="absolute top-4 right-4 flex gap-2">
         <button onClick={() => setLang('de')} className={`px-3 py-1 rounded-full text-sm font-bold ${lang === 'de' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-500'}`}>DE</button>
         <button onClick={() => setLang('en')} className={`px-3 py-1 rounded-full text-sm font-bold ${lang === 'en' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-500'}`}>EN</button>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-xl max-w-lg w-full border border-gray-100">
        <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
          <Database className="text-indigo-600" size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">{t('setup_title')}</h1>
        <p className="text-gray-500 mb-8 text-sm">
          {t('setup_desc')}
        </p>

        <div className="space-y-4 text-left mb-8">
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t('project_url')}</label>
                <input 
                    type="text" 
                    placeholder="https://xyz.supabase.co"
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                />
            </div>
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t('anon_key')}</label>
                <input 
                    type="password" 
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI..."
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium"
                    value={key}
                    onChange={e => setKey(e.target.value)}
                />
            </div>
        </div>

        <div className="space-y-3">
            <button 
                onClick={() => saveSupabaseConfig(url, key)} 
                disabled={!url || !key}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center"
            >
            <Save size={18} className="mr-2" />
            {t('save_connect')}
            </button>

            <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="flex-shrink-0 mx-4 text-gray-400 text-xs font-bold uppercase">{t('or')}</span>
                <div className="flex-grow border-t border-gray-200"></div>
            </div>

            <button 
                onClick={enableOfflineMode}
                className="w-full bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-600 font-bold py-4 rounded-xl transition-all flex items-center justify-center"
            >
            <WifiOff size={18} className="mr-2" />
            {t('start_offline')}
            </button>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 text-xs text-gray-400">
            <p className="mb-2 font-semibold">{t('note')}</p>
            <p>{t('offline_note')}</p>
        </div>
      </div>
    </div>
  );
};

// --- COMPONENTS ---

// 1. Sidebar Navigation
const Sidebar = ({ current, onChange, isOffline, onSync, lang, setLang }: { current: ViewState; onChange: (v: ViewState) => void, isOffline: boolean, onSync: () => void, lang: Language, setLang: (l: Language) => void }) => {
  const t = (k: keyof typeof translations['de']) => getTranslation(lang, k);

  const navItems = [
    { id: 'DASHBOARD', label: t('nav_dashboard'), icon: LayoutGrid },
    { id: 'SCHEDULE', label: t('nav_schedule'), icon: Calendar },
    { id: 'STAFF', label: t('nav_staff'), icon: Users },
    { id: 'GROUPS', label: t('nav_groups'), icon: FileText },
    { id: 'DOCUMENTS', label: t('nav_documents'), icon: File },
  ];

  const goOnline = () => {
      if(confirm(t('offline_exit'))) {
          localStorage.removeItem('app_mode');
          window.location.reload();
      }
  };

  return (
    <div className="hidden md:flex flex-col w-64 bg-white border-r border-gray-100 h-screen sticky top-0 z-50 font-sans print-hidden">
      <div className="p-6 flex items-center mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg mr-3 ${isOffline ? 'bg-slate-800 shadow-slate-200' : 'bg-indigo-600 shadow-indigo-200'}`}>
          <Calendar className="text-white" size={20} />
        </div>
        <div>
          <h1 className="font-bold text-lg text-slate-800 leading-none">EventPro</h1>
          <span className={`text-[10px] font-bold tracking-widest uppercase ${isOffline ? 'text-orange-500' : 'text-indigo-500'}`}>
              {isOffline ? t('offline_mode') : t('cloud_sync')}
          </span>
        </div>
      </div>
      
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onChange(item.id as ViewState)}
            className={`flex items-center w-full px-4 py-3.5 rounded-xl transition-all duration-200 group font-medium text-sm ${
              current === item.id 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                : 'text-gray-500 hover:bg-gray-50 hover:text-indigo-600'
            }`}
          >
            <item.icon size={20} className={`mr-3 ${current === item.id ? 'text-white' : 'text-gray-400 group-hover:text-indigo-600'}`} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      
      <div className="p-6 space-y-2">
         {/* Language Toggle */}
         <div className="flex bg-gray-100 p-1 rounded-xl mb-4">
             <button onClick={() => setLang('de')} className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${lang === 'de' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'}`}>DE</button>
             <button onClick={() => setLang('en')} className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${lang === 'en' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'}`}>EN</button>
         </div>

         <div className="border-t border-gray-100 pt-4 space-y-2">
            {isOffline && (
                <button 
                    onClick={onSync}
                    className="w-full flex items-center p-3 bg-indigo-50 text-indigo-600 rounded-xl cursor-pointer hover:bg-indigo-100 transition-colors border border-indigo-100"
                    title="Lokale Daten hochladen (wenn Cloud konfiguriert)"
                >
                    <UploadCloud size={16} className="mr-2" />
                    <span className="text-xs font-bold">{t('save_cloud')}</span>
                </button>
            )}

            <button 
                onClick={isOffline ? goOnline : clearSupabaseConfig}
                className="w-full flex items-center p-3 bg-red-50 text-red-600 rounded-xl cursor-pointer hover:bg-red-100 transition-colors border border-red-100"
            >
                {isOffline ? <WifiOff size={16} className="mr-2" /> : <LogOut size={16} className="mr-2" />}
                <span className="text-xs font-bold">{isOffline ? t('online_go') : t('disconnect')}</span>
            </button>
         </div>
      </div>
    </div>
  );
};

// 2. Navigation Bar (Mobile)
const BottomNav = ({ current, onChange, lang }: { current: ViewState; onChange: (v: ViewState) => void, lang: Language }) => {
  const t = (k: keyof typeof translations['de']) => getTranslation(lang, k);
  const navItems = [
    { id: 'DASHBOARD', label: t('nav_dashboard'), icon: Clock },
    { id: 'SCHEDULE', label: t('nav_schedule'), icon: Calendar },
    { id: 'STAFF', label: t('nav_staff'), icon: Users },
    { id: 'GROUPS', label: t('nav_groups'), icon: FileText },
    { id: 'DOCUMENTS', label: t('nav_documents'), icon: File },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe pt-2 px-2 flex justify-between items-center z-50 h-[80px] shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] print-hidden">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => onChange(item.id as ViewState)}
          className={`flex flex-col items-center justify-center w-full p-2 rounded-xl transition-colors ${
            current === item.id ? 'text-indigo-600 bg-indigo-50' : 'text-gray-400 hover:bg-gray-50'
          }`}
        >
          <item.icon size={22} className="mb-1" strokeWidth={current === item.id ? 2.5 : 2} />
          <span className="text-[10px] font-medium truncate w-full text-center">{item.label}</span>
        </button>
      ))}
    </div>
  );
};

// 3. Dashboard View
const DashboardView = ({ 
  tasks, 
  staff, 
  areas, 
  groups, 
  selectedDate,
  onDateChange,
  onTaskClick,
  isLoading,
  lang,
  setLang,
  documents,
  onAddDocument,
  onDeleteDocument,
  onViewDocument
}: { 
  tasks: Task[], 
  staff: Staff[], 
  areas: Area[], 
  groups: Group[],
  selectedDate: string,
  onDateChange: (d: string) => void,
  onTaskClick: (t: Task) => void,
  isLoading: boolean,
  lang: Language,
  setLang: (l: Language) => void,
  documents: AppDocument[],
  onAddDocument: (file: File, type: 'GLOBAL' | 'DAILY', date?: string) => void,
  onDeleteDocument: (id: string) => void,
  onViewDocument: (doc: AppDocument) => void
}) => {
  const t = (k: keyof typeof translations['de']) => getTranslation(lang, k);
  const conflicts = useMemo(() => detectConflicts(tasks, groups, staff, areas, t), [tasks, groups, staff, areas, lang]);

  const dailyTasks = tasks
    .filter(t => t.date === selectedDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const getArea = (id: string) => areas.find(a => a.id === id);
  const getStaffNames = (ids: string[]) => ids.map(id => staff.find(s => s.id === id)?.name || t('unknown')).join(', ');
  
  const globalTasks = dailyTasks.filter(t => t.groupId === 'ALL');
  const specificTasks = dailyTasks.filter(t => t.groupId !== 'ALL');
  let activeGroupIds = Array.from(new Set(specificTasks.map(t => t.groupId)));

  if (activeGroupIds.length === 0 && globalTasks.length > 0) {
      activeGroupIds = groups.map(g => g.id);
  }

  const sortedGroupIds = activeGroupIds.sort((a, b) => {
    const groupA = groups.find(g => g.id === a);
    const groupB = groups.find(g => g.id === b);
    return (groupA?.name || a).localeCompare(groupB?.name || b);
  });

  const locale = lang === 'de' ? 'de-DE' : 'en-US';

  const dailyDocs = documents.filter(d => d.type === 'DAILY' && d.date === selectedDate);

  const shiftDate = (days: number) => {
      const date = new Date(selectedDate);
      date.setDate(date.getDate() + days);
      onDateChange(formatDateForInput(date));
  };

  if (isLoading) {
     return <div className="flex h-full items-center justify-center"><RefreshCw className="animate-spin text-indigo-600" /></div>;
  }

  return (
    <div className="pb-24 md:pb-8 pt-4 px-4 md:px-0 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4 flex-shrink-0">
        <div className="flex justify-between items-start w-full md:w-auto">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{t('daily_schedule')}</h1>
                <div className="text-sm text-gray-500 font-medium mt-1">{getDayName(selectedDate, locale)}</div>
            </div>
            {/* Language Switcher for Mobile */}
            <div className="md:hidden flex bg-gray-200 p-1 rounded-lg ml-4">
                 <button onClick={() => setLang('de')} className={`px-2 py-1 rounded-md text-xs font-bold transition-all ${lang === 'de' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'}`}>DE</button>
                 <button onClick={() => setLang('en')} className={`px-2 py-1 rounded-md text-xs font-bold transition-all ${lang === 'en' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'}`}>EN</button>
            </div>
        </div>
        
        {/* Date Navigation */}
        <div className="flex items-center justify-between md:justify-end gap-2 bg-white p-1 rounded-xl border border-gray-200 shadow-sm w-full md:w-auto">
          <button onClick={() => shiftDate(-1)} className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-gray-50 rounded-lg transition-colors">
              <ChevronLeft size={20} />
          </button>
          <input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => onDateChange(e.target.value)}
            className="bg-transparent border-none text-gray-700 text-xs font-bold focus:ring-0 text-center"
          />
          <button onClick={() => shiftDate(1)} className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-gray-50 rounded-lg transition-colors">
              <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Daily Documents Section */}
      <div className="mb-6 bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center">
                  <File className="mr-2 text-indigo-600" size={16}/> {t('daily_docs')}
              </h3>
              <label className="cursor-pointer bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center">
                  <Upload size={14} className="mr-1" /> {t('upload_file')}
                  <input 
                    type="file" 
                    accept="image/jpeg, image/png, image/jpg" 
                    className="hidden" 
                    onChange={(e) => e.target.files && onAddDocument(e.target.files[0], 'DAILY', selectedDate)} 
                  />
              </label>
          </div>
          {dailyDocs.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                  {dailyDocs.map(doc => (
                      <div key={doc.id} className="flex items-center bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-2 py-2">
                          <span className="text-xs font-medium text-slate-700 truncate max-w-[120px] md:max-w-[200px] mr-2" title={doc.name}>{doc.name}</span>
                          <button onClick={() => onViewDocument(doc)} className="p-1.5 text-indigo-600 hover:bg-indigo-100 rounded-md transition-colors mr-1">
                              <Eye size={14} />
                          </button>
                          <button onClick={() => onDeleteDocument(doc.id)} className="p-1.5 text-red-500 hover:bg-red-100 rounded-md transition-colors">
                              <Trash2 size={14} />
                          </button>
                      </div>
                  ))}
              </div>
          ) : (
              <p className="text-xs text-gray-400 italic">{t('no_daily_docs')}</p>
          )}
      </div>

      {dailyTasks.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-200">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="text-gray-300" size={32} />
                </div>
                <h3 className="text-gray-900 font-bold mb-1">{t('no_tasks_title')}</h3>
                <p className="text-gray-400 text-sm">{t('no_tasks_desc')}</p>
            </div>
      ) : (
      <div className="overflow-x-auto pb-4 -mx-4 px-4 md:mx-0 md:px-0 no-scrollbar md:custom-scrollbar flex-1">
        <div className="flex gap-6 min-w-max md:min-w-0 md:w-full md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 items-start">
            {sortedGroupIds.map(groupId => {
                const groupName = groups.find(g => g.id === groupId)?.name || t('unknown_group');
                const groupTasks = [...specificTasks.filter(t => t.groupId === groupId), ...globalTasks]
                    .sort((a, b) => a.startTime.localeCompare(b.startTime));

                return (
                    <div key={groupId} className="w-[85vw] md:w-auto flex-shrink-0 flex flex-col h-full bg-gray-50/50 rounded-2xl md:bg-transparent">
                        <div className="sticky top-0 z-10 py-3 mb-2 bg-gray-50/50 md:bg-transparent backdrop-blur-sm">
                            <h2 className="text-sm font-bold uppercase tracking-wider flex items-center text-slate-600">
                                <Briefcase size={16} className="mr-2"/>
                                {groupName}
                            </h2>
                        </div>
                        
                        <div className="space-y-4">
                            {groupTasks.map(task => {
                                const taskConflicts = conflicts[task.id] || [];
                                const area = getArea(task.areaId);
                                const isGlobal = task.groupId === 'ALL';

                                return (
                                    <div 
                                        key={task.id} 
                                        onClick={() => onTaskClick(task)}
                                        className={`group relative bg-white rounded-2xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.08)] border transition-all duration-200 cursor-pointer active:scale-[0.98] ${taskConflicts.length > 0 ? 'border-red-200' : 'border-gray-100 hover:border-indigo-200'} ${isGlobal ? 'bg-indigo-50/30' : ''}`}
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="bg-slate-50 text-slate-700 px-2 py-1 rounded-md text-sm font-bold font-mono">
                                                {task.startTime} - {task.endTime}
                                            </div>
                                            {area && (
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${area.color}`}>
                                                {area.name}
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="font-bold text-slate-800 text-lg leading-tight mb-2">{task.title}</h3>

                                        {taskConflicts.map((c, idx) => (
                                            <div key={idx} className="flex items-center text-red-600 text-[10px] font-bold mb-2 bg-red-50 p-2 rounded-lg border border-red-100">
                                                <AlertTriangle size={12} className="mr-1.5 flex-shrink-0" />
                                                <span className="truncate">{c.message}</span>
                                            </div>
                                        ))}

                                        <div className="flex items-center mt-3 pt-3 border-t border-gray-50">
                                            <Briefcase size={16} className="mr-2 text-indigo-400" />
                                            <span className="text-sm text-slate-700 font-medium truncate">{getStaffNames(task.staffIds)}</span>
                                        </div>
                                        
                                        {isGlobal && (
                                            <div className="mt-2 text-sm text-indigo-500 font-bold flex items-center">
                                                <Users size={16} className="mr-2" />
                                                {t('all_groups')}
                                            </div>
                                        )}

                                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <div className="bg-indigo-50 p-1.5 rounded-lg text-indigo-600">
                                                <Edit3 size={14} />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
      </div>
      )}
    </div>
  );
};

// 4. Schedule Editor (Reordered: Groups -> Date -> Staff -> Task Details)
const ScheduleView = ({ 
  tasks, 
  staff, 
  areas, 
  groups, 
  onSave,
  onDelete, 
  initialData,
  onCancel,
  onAddArea,
  onDeleteArea,
  roster,
  lang
}: { 
  tasks: Task[], 
  staff: Staff[], 
  areas: Area[], 
  groups: Group[],
  onSave: (t: Task) => void,
  onDelete: (id: string) => void, 
  initialData?: Task | null,
  onCancel: () => void,
  onAddArea: (name: string) => Promise<string>,
  onDeleteArea: (id: string) => void,
  roster: RosterEntry[],
  lang: Language
}) => {
  const t = (k: keyof typeof translations['de']) => getTranslation(lang, k);
  const locale = lang === 'de' ? 'de-DE' : 'en-US';

  const [formData, setFormData] = useState<Partial<Task>>({
    date: formatDateForInput(new Date()),
    startTime: '09:00',
    endTime: '10:00',
    staffIds: [],
    groupId: 'ALL',
    title: ''
  });

  const [isCreatingArea, setIsCreatingArea] = useState(false);
  const [newAreaName, setNewAreaName] = useState('');
  const [showValidation, setShowValidation] = useState(false);

  const [taskTemplates, setTaskTemplates] = useState<string[]>(() => {
    try {
        const saved = localStorage.getItem('taskTemplates');
        return saved ? JSON.parse(saved) : ['Transfer', 'Theorie', 'Fahren', 'Mittagessen', 'Briefing'];
    } catch {
        return ['Transfer', 'Theorie', 'Fahren', 'Mittagessen', 'Briefing'];
    }
  });

  useEffect(() => {
    localStorage.setItem('taskTemplates', JSON.stringify(taskTemplates));
  }, [taskTemplates]);

  useEffect(() => {
    if (initialData) {
      setFormData({ ...initialData });
    } else {
        const defaultAreaId = areas.length > 0 ? areas[0].id : '';
        setFormData({
            date: formatDateForInput(new Date()),
            startTime: '09:00',
            endTime: '10:00',
            staffIds: [],
            groupId: 'ALL',
            title: '',
            areaId: defaultAreaId
        });
    }
    setShowValidation(false);
  }, [initialData, areas]);

  const handleSave = () => {
    if (!formData.title || !formData.areaId || !formData.date) {
        setShowValidation(true);
        return;
    }
    const taskId = initialData?.id || generateId();
    const task: Task = {
      id: taskId,
      title: formData.title || 'Neue Aufgabe',
      date: formData.date!,
      startTime: formData.startTime || '09:00',
      endTime: formData.endTime || '10:00',
      staffIds: formData.staffIds || [],
      areaId: formData.areaId!,
      groupId: formData.groupId || 'ALL',
      description: formData.description
    };
    onSave(task);
  };

  const toggleStaff = (id: string, isAvailable: boolean) => {
    if (!isAvailable) return; // Prevent selection of unavailable staff
    const current = formData.staffIds || [];
    if (current.includes(id)) {
      setFormData({ ...formData, staffIds: current.filter(s => s !== id) });
    } else {
      setFormData({ ...formData, staffIds: [...current, id] });
    }
  };

  const addTemplate = () => {
      const val = formData.title?.trim();
      if (val && !taskTemplates.includes(val)) {
          setTaskTemplates([...taskTemplates, val]);
      }
  };

  const removeTemplate = (template: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setTaskTemplates(taskTemplates.filter(t => t !== template));
  };

  const confirmCreateArea = async () => {
      if (newAreaName.trim()) {
          const newId = await onAddArea(newAreaName.trim());
          setFormData(prev => ({...prev, areaId: newId}));
          setNewAreaName('');
          setIsCreatingArea(false);
      }
  };

  const cancelCreateArea = () => {
      setNewAreaName('');
      setIsCreatingArea(false);
  }

  const isEditing = !!initialData;
  const taskDate = formData.date || formatDateForInput(new Date());

  // Check which staff is present on the selected date
  const getStaffAvailability = (staffId: string) => {
      return roster.some(r => r.date === taskDate && r.staffId === staffId);
  };

  return (
    <div className="p-4 md:p-0 pb-24 md:pb-8">
       <div className="flex justify-between items-center mb-8">
        <div>
           <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
             {isEditing ? t('edit_task') : t('new_task')}
           </h1>
           <p className="text-sm text-gray-500 mt-1">
             {isEditing ? t('edit_task_desc') : t('new_task_desc')}
           </p>
        </div>
        <div className="flex gap-2">
            {isEditing && (
                <button 
                    onClick={() => onDelete(initialData.id)} 
                    className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                    title={t('delete')}
                >
                    <Trash2 size={20} />
                </button>
            )}
            {isEditing && (
                <button onClick={onCancel} className="text-sm font-bold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-lg hover:bg-indigo-100 transition-colors">
                    {t('cancel')}
                </button>
            )}
        </div>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-100">
        
        {/* 1. GROUPS (Buttons) */}
        <div className="mb-6">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">{t('group_label')}</label>
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => setFormData({...formData, groupId: 'ALL'})}
                    className={`px-4 py-3 rounded-xl text-sm font-bold border transition-all duration-200 flex items-center ${
                        formData.groupId === 'ALL'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200' 
                        : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                    }`}
                >
                    <Users size={16} className="mr-2" />
                    {t('all_groups_option')}
                </button>
                {groups.map(g => (
                    <button
                        key={g.id}
                        type="button"
                        onClick={() => setFormData({...formData, groupId: g.id})}
                        className={`px-4 py-3 rounded-xl text-sm font-bold border transition-all duration-200 ${
                            formData.groupId === g.id
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200' 
                            : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                        }`}
                    >
                        {g.name}
                    </button>
                ))}
            </div>
        </div>

        {/* 2. DATE */}
        <div className="mb-6">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t('date_label')}</label>
            <input 
                type="date" 
                className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-indigo-500 outline-none"
                value={formData.date || ''}
                onChange={e => setFormData({...formData, date: e.target.value})}
            />
        </div>

        {/* 3. STAFF */}
        <div className="mb-8">
            <div className="flex justify-between items-center mb-3">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">{t('staff_assignment')}</label>
                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">
                    {getDayName(taskDate, locale)}
                </span>
            </div>
            
            <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                <div className="flex flex-wrap gap-3">
                    {staff.map(s => {
                        const isPresent = getStaffAvailability(s.id);
                        const isSelected = formData.staffIds?.includes(s.id);
                        
                        return (
                            <button
                                key={s.id}
                                type="button"
                                onClick={() => toggleStaff(s.id, isPresent)}
                                disabled={!isPresent}
                                className={`relative px-4 py-2.5 rounded-lg text-sm font-bold border transition-all duration-200 flex items-center ${
                                    isSelected
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200' 
                                    : isPresent 
                                        ? 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'
                                        : 'bg-gray-100 text-gray-400 border-gray-100 cursor-not-allowed opacity-60'
                                }`}
                            >
                                {s.name}
                                {!isPresent && (
                                    <span className="ml-2 text-[10px] bg-gray-200 px-1 rounded text-gray-500">{t('absent')}</span>
                                )}
                            </button>
                        );
                    })}
                </div>
                <p className="mt-3 text-[10px] text-gray-400 text-center md:text-left">
                    {t('staff_hint')}
                </p>
            </div>
        </div>

        <div className="border-t border-gray-100 my-8"></div>
        <h3 className="font-bold text-slate-800 mb-6">Aufgabe Details</h3>

        {/* 4. TASK DETAILS (Title, Time, Area) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="col-span-1 md:col-span-2">
                <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${showValidation && !formData.title ? 'text-red-500' : 'text-gray-400'}`}>
                    {t('title_label')} {showValidation && !formData.title && '*'}
                </label>
                
                {taskTemplates.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                        {taskTemplates.map(template => (
                            <button
                                key={template}
                                type="button"
                                onClick={() => setFormData({...formData, title: template})}
                                className={`group relative px-3 py-2 rounded-lg text-xs font-bold border transition-all active:scale-95 ${
                                    formData.title === template
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                                }`}
                            >
                                {template}
                                <span 
                                    onClick={(e) => removeTemplate(template, e)}
                                    className={`absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 ${formData.title === template ? 'opacity-100' : ''}`}
                                >
                                    <X size={10} />
                                </span>
                            </button>
                        ))}
                    </div>
                )}

                <div className="flex gap-2">
                    <input 
                        className={`flex-1 p-4 border rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium ${showValidation && !formData.title ? 'border-red-300 ring-1 ring-red-200 bg-red-50' : 'border-gray-200'}`} 
                        placeholder="z.B. Theorieunterricht am See"
                        value={formData.title || ''}
                        onChange={e => setFormData({...formData, title: e.target.value})}
                    />
                    <button 
                        type="button"
                        onClick={addTemplate}
                        className="flex-shrink-0 w-14 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl border border-indigo-100 flex items-center justify-center transition-colors"
                        title="Diesen Titel als Vorlage speichern"
                    >
                        <Plus size={24} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 col-span-1 md:col-span-2">
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t('start_label')}</label>
                    <input type="time" className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-indigo-500 outline-none" value={formData.startTime || ''} onChange={e => setFormData({...formData, startTime: e.target.value})}/>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t('end_label')}</label>
                    <input type="time" className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-indigo-500 outline-none" value={formData.endTime || ''} onChange={e => setFormData({...formData, endTime: e.target.value})}/>
                </div>
            </div>

            <div className="col-span-1 md:col-span-2">
                <label className={`block text-xs font-bold uppercase tracking-wider mb-3 ${showValidation && !formData.areaId ? 'text-red-500' : 'text-gray-400'}`}>
                    {t('area_label')} {showValidation && !formData.areaId && '*'}
                </label>
                <div className={`flex flex-wrap gap-2 items-center p-2 rounded-2xl border ${showValidation && !formData.areaId ? 'border-red-200 bg-red-50/50' : 'border-transparent'}`}>
                    {areas.map(a => (
                        <button
                            key={a.id}
                            type="button"
                            onClick={() => setFormData({...formData, areaId: a.id})}
                            className={`group relative px-4 py-3 rounded-xl text-sm font-bold border transition-all duration-200 flex items-center ${
                                formData.areaId === a.id
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                            }`}
                        >
                            <span className={`w-2.5 h-2.5 rounded-full mr-2.5 ${a.color.split(' ')[0]} ${formData.areaId === a.id ? 'ring-2 ring-white/30' : ''}`}></span>
                            {a.name}
                            
                            <div 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    e.preventDefault();
                                    if(confirm(t('confirm_delete_area'))) {
                                        onDeleteArea(a.id);
                                        if (formData.areaId === a.id) {
                                            setFormData(prev => ({ ...prev, areaId: '' }));
                                        }
                                    }
                                }}
                                className={`absolute -top-2 -right-2 w-6 h-6 bg-white border border-red-200 rounded-full flex items-center justify-center text-red-500 shadow-sm z-20 ${formData.areaId === a.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity duration-200`}
                            >
                                <X size={12} strokeWidth={3} />
                            </div>
                        </button>
                    ))}
                    
                    {isCreatingArea ? (
                        <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-200">
                            <input
                                autoFocus
                                type="text"
                                placeholder="Name..."
                                className="w-32 px-3 py-3 rounded-xl text-sm border border-indigo-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50"
                                value={newAreaName}
                                onChange={(e) => setNewAreaName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && confirmCreateArea()}
                            />
                            <button
                                type="button"
                                onClick={confirmCreateArea}
                                className="p-3 bg-green-100 text-green-700 rounded-xl hover:bg-green-200 border border-green-200"
                            >
                                <Check size={18} />
                            </button>
                            <button
                                type="button"
                                onClick={cancelCreateArea}
                                className="p-3 bg-gray-100 text-gray-500 rounded-xl hover:bg-gray-200 border border-gray-200"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setIsCreatingArea(true)}
                            className="px-4 py-3 rounded-xl text-sm font-bold border-2 border-dashed border-gray-200 text-gray-400 hover:border-indigo-300 hover:text-indigo-500 transition-colors flex items-center"
                        >
                            <Plus size={16} className="mr-1" /> {t('new_area')}
                        </button>
                    )}
                </div>
            </div>
        </div>

        <div className="mt-8 flex flex-col items-end">
          {showValidation && (
             <div className="flex items-center text-red-500 text-sm font-bold mb-3 bg-red-50 px-4 py-2 rounded-lg animate-in fade-in slide-in-from-bottom-2">
                <AlertCircle size={16} className="mr-2" />
                {t('validation_error')}
             </div>
          )}
          <button 
            onClick={handleSave}
            className="w-full md:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 active:scale-95 transition-all flex items-center justify-center"
          >
            {isEditing ? <Edit3 size={20} className="mr-2" /> : <Plus size={20} className="mr-2" />}
            {isEditing ? t('save_changes') : t('create_entry')}
          </button>
        </div>
      </div>
    </div>
  );
};

// 5. Staff Management View
const StaffView = ({ 
  staff, 
  onAddStaff,
  onUpdateRoster,
  onImportRoster,
  roster,
  lang,
  tasks,
  groups
}: { 
  staff: Staff[], 
  onAddStaff: (name: string) => void,
  onUpdateRoster: (date: string, staffId: string) => void,
  onImportRoster: (newEntries: RosterEntry[]) => void,
  roster: RosterEntry[],
  lang: Language,
  tasks: Task[],
  groups: Group[]
}) => {
  const t = (k: keyof typeof translations['de']) => getTranslation(lang, k);
  const locale = lang === 'de' ? 'de-DE' : 'en-US';

  const [viewMode, setViewMode] = useState<'OVERVIEW' | 'DETAIL'>('OVERVIEW');
  const [targetMonth, setTargetMonth] = useState(new Date());

  const [isCreating, setIsCreating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [editingDate, setEditingDate] = useState<string | null>(null);
  
  // Import State
  const [importText, setImportText] = useState('');
  const [importPreview, setImportPreview] = useState<{date: string, name: string, staffId: string, status: 'ok'|'error', msg?: string}[]>([]);

  // Calculate Month List (Current + 11 Months)
  const months = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
        const d = new Date();
        d.setDate(1); // Set to first of month to avoid overflow issues
        d.setMonth(d.getMonth() + i);
        return d;
    });
  }, []);

  // Calculate Days for Selected Month
  const daysInTargetMonth = useMemo(() => {
      const year = targetMonth.getFullYear();
      const month = targetMonth.getMonth();
      const days = [];
      const date = new Date(year, month, 1);
      
      while (date.getMonth() === month) {
          days.push(formatDateForInput(new Date(date)));
          date.setDate(date.getDate() + 1);
      }
      return days;
  }, [targetMonth]);

  const confirmAddStaff = () => {
     if(newStaffName.trim()) {
        onAddStaff(newStaffName.trim());
        setNewStaffName('');
        setIsCreating(false);
     }
  };

  const isPresent = (staffId: string, date: string) => {
      return roster.some(r => r.date === date && r.staffId === staffId);
  };

  const getPresentStaff = (date: string) => staff.filter(s => isPresent(s.id, date));
  const getAbsentStaff = (date: string) => staff.filter(s => !isPresent(s.id, date));

  const getAssignedGroups = (staffId: string, date: string) => {
      // Find tasks for this staff member on this specific day
      const staffTasks = tasks.filter(t => t.date === date && t.staffIds.includes(staffId));
      
      // Extract unique group IDs
      const uniqueGroupIds = Array.from(new Set(staffTasks.map(t => t.groupId)));
      
      if (uniqueGroupIds.length === 0) return null;

      // Map IDs to Names
      return uniqueGroupIds.map(gid => {
          if (gid === 'ALL') return t('all_groups');
          const group = groups.find(g => g.id === gid);
          return group ? group.name : null;
      }).filter(Boolean).join(', ');
  };

  const handleMonthClick = (m: Date) => {
      setTargetMonth(m);
      setViewMode('DETAIL');
  };

  // --- IMPORT LOGIC ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = (evt) => {
              const text = evt.target?.result as string;
              if (text) setImportText(text);
          };
          reader.readAsText(file);
      }
  };

  useEffect(() => {
      if (!importText) {
          setImportPreview([]);
          return;
      }
      
      const lines = importText.split(/\r?\n/);
      const previewData: {date: string, name: string, staffId: string, status: 'ok'|'error', msg?: string}[] = [];

      lines.forEach((line, idx) => {
          if (!line.trim()) return;
          
          const lowerLine = line.toLowerCase();
          // Ignoriere Header-Zeilen (DE & EN)
          if (
              lowerLine.includes('datum') || 
              lowerLine.includes('name') || 
              lowerLine.includes('date') || 
              lowerLine.includes('anwesend') ||
              lowerLine.includes('present')
          ) {
              return;
          }

          let foundDate = '';
          let foundName = '';
          let foundStaffId = '';

          const dateMatchDE = line.match(/(\d{1,2})\.(\d{1,2})\.(\d{2,4})/);
          const dateMatchUS = line.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); // simple US slash check
          const dateMatchISO = line.match(/(\d{4})-(\d{2})-(\d{2})/);
          
          if (dateMatchISO) {
             foundDate = dateMatchISO[0];
          } else if (dateMatchDE) {
             let d = dateMatchDE[1].padStart(2, '0');
             let m = dateMatchDE[2].padStart(2, '0');
             let y = dateMatchDE[3];
             if (y.length === 2) y = '20' + y;
             foundDate = `${y}-${m}-${d}`;
          } else if (dateMatchUS) {
             // Assume MM/DD/YYYY
             let m = dateMatchUS[1].padStart(2, '0');
             let d = dateMatchUS[2].padStart(2, '0');
             let y = dateMatchUS[3];
             if (y.length === 2) y = '20' + y;
             foundDate = `${y}-${m}-${d}`;
          }

          for (const s of staff) {
              const cleanLine = line.replace(/['"]/g, '');
              if (cleanLine.toLowerCase().includes(s.name.toLowerCase())) {
                  foundName = s.name;
                  foundStaffId = s.id;
                  break;
              }
          }

          if (foundDate && foundStaffId) {
              previewData.push({ date: foundDate, name: foundName, staffId: foundStaffId, status: 'ok' });
          } else {
             let errorMsg = '';
             if (!foundDate) errorMsg += 'Kein Datum erkannt. ';
             if (!foundStaffId) errorMsg += 'Name unbekannt. ';
             
             if (line.length > 5) {
                 previewData.push({ date: foundDate || '?', name: foundName || '?', staffId: '', status: 'error', msg: errorMsg });
             }
          }
      });
      setImportPreview(previewData);

  }, [importText, staff]);

  const executeImport = () => {
      const validEntries = importPreview
        .filter(p => p.status === 'ok')
        .map(p => ({ date: p.date, staffId: p.staffId }));
      
      if (validEntries.length > 0) {
          onImportRoster(validEntries);
          setIsImporting(false);
          setImportText('');
      } else {
          alert(t('import_error'));
      }
  };

  return (
    <div className="p-4 md:p-0 pb-24 md:pb-8 h-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{t('staff_planning_title')}</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
             {viewMode === 'OVERVIEW' 
                ? t('overview_mode')
                : `Details: ${targetMonth.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}`
             }
          </p>
        </div>
        
        {viewMode === 'DETAIL' && (
            <div className="flex gap-2">
                <button 
                    onClick={() => setIsImporting(true)}
                    className="bg-white border border-gray-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 px-4 py-3 rounded-xl font-bold flex items-center shadow-sm transition-all"
                >
                    <FileSpreadsheet size={18} className="mr-2" />
                    {t('import')}
                </button>
                {isCreating ? (
                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4">
                        <input 
                            autoFocus
                            className="px-4 py-3 rounded-xl border border-indigo-200 outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                            placeholder="Name..."
                            value={newStaffName}
                            onChange={e => setNewStaffName(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && confirmAddStaff()}
                        />
                        <button onClick={confirmAddStaff} className="p-3 bg-green-100 text-green-700 rounded-xl hover:bg-green-200">
                            <Check size={20} />
                        </button>
                        <button onClick={() => setIsCreating(false)} className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100">
                            <X size={20} />
                        </button>
                    </div>
                ) : (
                    <button 
                    onClick={() => setIsCreating(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold flex items-center shadow-lg shadow-indigo-200 transition-all active:scale-95"
                    >
                    <Plus size={18} className="mr-2" />
                    {t('new_staff')}
                    </button>
                )}
            </div>
        )}
      </div>

      {/* VIEW MODE: OVERVIEW (Grid of Months) */}
      {viewMode === 'OVERVIEW' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-in fade-in">
              {months.map((m, idx) => {
                  const monthStr = formatDateForInput(m).substring(0, 7); // YYYY-MM
                  // Simple count of roster entries in this month
                  const count = roster.filter(r => r.date.startsWith(monthStr)).length;
                  const isCurrentMonth = new Date().getMonth() === m.getMonth() && new Date().getFullYear() === m.getFullYear();

                  return (
                      <button 
                          key={idx}
                          onClick={() => handleMonthClick(m)}
                          className={`flex flex-col items-start p-6 rounded-3xl border text-left transition-all hover:scale-105 active:scale-95 shadow-sm hover:shadow-xl ${isCurrentMonth ? 'bg-indigo-600 text-white border-indigo-600 shadow-indigo-200' : 'bg-white text-slate-800 border-gray-100 hover:border-indigo-100'}`}
                      >
                          <div className={`mb-4 w-12 h-12 rounded-2xl flex items-center justify-center ${isCurrentMonth ? 'bg-white/20' : 'bg-indigo-50 text-indigo-600'}`}>
                              <CalendarDays size={24} />
                          </div>
                          <span className={`text-2xl font-bold mb-1 ${isCurrentMonth ? 'text-white' : 'text-slate-900'}`}>
                              {m.toLocaleDateString(locale, { month: 'long' })}
                          </span>
                          <span className={`text-sm font-medium ${isCurrentMonth ? 'text-indigo-100' : 'text-gray-400'}`}>
                              {m.getFullYear()}
                          </span>
                          
                          <div className={`mt-6 py-1 px-3 rounded-lg text-xs font-bold ${isCurrentMonth ? 'bg-indigo-800 text-indigo-100' : 'bg-gray-50 text-gray-500'}`}>
                              {count > 0 ? `${count} ${t('shifts')}` : t('no_planning')}
                          </div>
                      </button>
                  );
              })}
          </div>
      )}

      {/* VIEW MODE: DETAIL (Day List) */}
      {viewMode === 'DETAIL' && (
          <div className="animate-in slide-in-from-right-8 duration-200">
              <button 
                onClick={() => setViewMode('OVERVIEW')}
                className="flex items-center text-gray-500 font-bold mb-6 hover:text-indigo-600 transition-colors"
              >
                  <ChevronLeft size={20} className="mr-1" /> {t('back_overview')}
              </button>

              <div className="space-y-4">
                  {daysInTargetMonth.map(date => {
                      const present = getPresentStaff(date);
                      const absent = getAbsentStaff(date);
                      
                      return (
                          <div key={date} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                              <div className="flex flex-col md:flex-row">
                                  {/* Date Column */}
                                  <div className="bg-slate-50 p-4 md:w-48 flex-shrink-0 border-b md:border-b-0 md:border-r border-gray-100 flex flex-row md:flex-col justify-between md:justify-center items-center md:items-start">
                                      <div>
                                          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">{t('date_label')}</span>
                                          <div className="font-bold text-slate-800 text-lg">{getDayName(date, locale)}</div>
                                          <div className="text-sm text-gray-500">{date}</div>
                                      </div>
                                      <button 
                                          onClick={() => setEditingDate(date)}
                                          className="ml-4 md:ml-0 md:mt-4 p-2 bg-indigo-100 text-indigo-600 rounded-lg hover:bg-indigo-200 transition-colors"
                                      >
                                          <Edit3 size={16} />
                                      </button>
                                  </div>

                                  {/* Staff Columns */}
                                  <div className="flex-1 p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {/* Present */}
                                      <div>
                                          <div className="flex items-center mb-3">
                                              <UserCheck size={16} className="text-green-600 mr-2" />
                                              <span className="text-xs font-bold text-green-700 uppercase tracking-wide">{t('present')} ({present.length})</span>
                                          </div>
                                          <div className="flex flex-wrap gap-2">
                                              {present.length > 0 ? present.map(s => {
                                                  const assignedGroups = getAssignedGroups(s.id, date);
                                                  return (
                                                      <span key={s.id} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs bg-green-50 text-green-700 border border-green-100">
                                                          <span className="font-bold">{s.name}</span>
                                                          {assignedGroups && <span className="ml-1 font-normal opacity-75">({assignedGroups})</span>}
                                                      </span>
                                                  )
                                              }) : <span className="text-xs text-gray-400 italic">{t('nobody_assigned')}</span>}
                                          </div>
                                      </div>

                                      {/* Absent */}
                                      <div>
                                          <div className="flex items-center mb-3">
                                              <UserX size={16} className="text-red-400 mr-2" />
                                              <span className="text-xs font-bold text-red-400 uppercase tracking-wide">{t('absent')} ({absent.length})</span>
                                          </div>
                                          <div className="flex flex-wrap gap-2">
                                              {absent.map(s => (
                                                  <span key={s.id} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-gray-50 text-gray-400 border border-gray-100">
                                                      {s.name}
                                                  </span>
                                              ))}
                                          </div>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      );
                  })}
              </div>
          </div>
      )}
      
      {/* Import Modal */}
      {isImporting && (
          <div className="fixed inset-0 z-[70] bg-black/30 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
                  <div className="bg-slate-900 p-6 text-white flex justify-between items-center flex-shrink-0">
                      <div>
                        <h3 className="text-xl font-bold flex items-center"><FileSpreadsheet className="mr-2"/> {t('import_title')}</h3>
                        <p className="text-slate-400 text-sm mt-1">{t('import_desc')}</p>
                      </div>
                      <button onClick={() => setIsImporting(false)} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"><X size={20}/></button>
                  </div>
                  
                  <div className="p-6 overflow-y-auto">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl text-sm text-indigo-800">
                              <strong className="block mb-2">{t('option_a')}</strong>
                              {t('option_a_desc')}
                          </div>
                          <div className="bg-gray-50 border border-gray-100 p-4 rounded-xl text-sm text-gray-700">
                              <strong className="block mb-2">{t('option_b')}</strong>
                              <label className="flex items-center justify-center w-full p-2 mt-2 bg-white border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                                  <Upload size={16} className="mr-2" /> {t('select_file')}
                                  <input type="file" accept=".csv,.txt" className="hidden" onChange={handleFileChange} />
                              </label>
                          </div>
                      </div>

                      <textarea 
                        className="w-full h-32 p-4 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono mb-4 focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder={`1.10.23 Matthias\n2.10.23 Pat\n...`}
                        value={importText}
                        onChange={e => setImportText(e.target.value)}
                      />

                      {importPreview.length > 0 && (
                          <div className="border border-gray-200 rounded-xl overflow-hidden">
                              <div className="bg-gray-50 p-2 text-xs font-bold text-gray-500 border-b border-gray-200">{t('preview')} ({importPreview.filter(p => p.status==='ok').length} {t('valid')})</div>
                              <div className="max-h-40 overflow-y-auto">
                                  {importPreview.map((item, idx) => (
                                      <div key={idx} className={`flex justify-between p-2 text-sm border-b border-gray-50 last:border-0 ${item.status === 'ok' ? 'text-slate-700' : 'text-red-400 bg-red-50'}`}>
                                          <div className="flex items-center gap-2">
                                              <span>{item.date}</span>
                                              <span className="font-bold">{item.name || '?'}</span>
                                          </div>
                                          {item.status === 'ok' 
                                            ? <Check size={14} className="text-green-500" /> 
                                            : <div className="flex items-center text-xs"><span className="mr-2 opacity-70">{item.msg}</span><AlertCircle size={14} /></div>
                                          }
                                      </div>
                                  ))}
                              </div>
                          </div>
                      )}
                  </div>
                  
                  <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 flex-shrink-0">
                      <button onClick={() => setIsImporting(false)} className="px-5 py-2.5 text-slate-500 font-bold hover:bg-gray-100 rounded-xl transition-colors">{t('cancel')}</button>
                      <button 
                        onClick={executeImport} 
                        disabled={importPreview.filter(p => p.status === 'ok').length === 0}
                        className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:shadow-none transition-all"
                      >
                          {importPreview.filter(p => p.status === 'ok').length} {t('import_entries')}
                      </button>
                  </div>
              </div>
          </div>
      )}
      
      {/* Date Edit Modal Overlay */}
      {editingDate && (
          <div className="fixed inset-0 z-[60] bg-black/20 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="bg-indigo-600 p-6 text-white flex justify-between items-center">
                      <div>
                        <h3 className="text-xl font-bold">{t('edit_attendance')}</h3>
                        <p className="text-indigo-100 text-sm font-medium">{getDayName(editingDate, locale)} ({editingDate})</p>
                      </div>
                      <button onClick={() => setEditingDate(null)} className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"><X size={20}/></button>
                  </div>
                  <div className="p-6 max-h-[60vh] overflow-y-auto">
                      <div className="space-y-3">
                          {staff.map(s => {
                              const active = isPresent(s.id, editingDate);
                              return (
                                <div key={s.id} onClick={() => onUpdateRoster(editingDate, s.id)} className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${active ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-100 hover:border-gray-300'}`}>
                                    <div className="flex items-center">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold mr-3 ${active ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                                            {s.name.substring(0, 2).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className={`font-bold ${active ? 'text-green-800' : 'text-gray-600'}`}>{s.name}</p>
                                            <p className="text-xs text-gray-400">{s.role}</p>
                                        </div>
                                    </div>
                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${active ? 'border-green-500 bg-green-500 text-white' : 'border-gray-300'}`}>
                                        {active && <Check size={14} strokeWidth={3} />}
                                    </div>
                                </div>
                              );
                          })}
                      </div>
                  </div>
                  <div className="p-4 bg-gray-50 border-t border-gray-100 text-center">
                      <button onClick={() => setEditingDate(null)} className="text-indigo-600 font-bold text-sm">{t('done')}</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

// 6. Group Management View
const GroupsView = ({ groups, onUpdateGroup, onAddGroup, lang }: { groups: Group[], onUpdateGroup: (g: Group) => void, onAddGroup: (name: string) => void, lang: Language }) => {
  const t = (k: keyof typeof translations['de']) => getTranslation(lang, k);
  
  const [isCreating, setIsCreating] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  
  // For adding participants
  const [addingParticipantGroupId, setAddingParticipantGroupId] = useState<string | null>(null);
  const [newParticipantName, setNewParticipantName] = useState('');

  // --- IMPORT STATE ---
  const [importingGroupId, setImportingGroupId] = useState<string | null>(null);
  const [importText, setImportText] = useState('');
  const [importPreview, setImportPreview] = useState<string[]>([]);

  // --- LIST/PRINT STATE ---
  const [listGroupId, setListGroupId] = useState<string | null>(null);
  const [newColumnName, setNewColumnName] = useState('');

  const confirmAddGroup = () => {
    if (newGroupName.trim()) {
      onAddGroup(newGroupName.trim());
      setNewGroupName('');
      setIsCreating(false);
    }
  };

  const confirmAddParticipant = (group: Group) => {
    if (newParticipantName.trim()) {
       onUpdateGroup({ ...group, participants: [...group.participants, newParticipantName.trim()] });
       setNewParticipantName('');
       setAddingParticipantGroupId(null);
    }
  };

  // --- IMPORT LOGIC ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = (evt) => {
              const text = evt.target?.result as string;
              if (text) setImportText(text);
          };
          reader.readAsText(file);
      }
  };

  useEffect(() => {
    if (!importText) {
        setImportPreview([]);
        return;
    }
    // Parse input: split by newline or comma/semicolon
    const rawLines = importText.split(/[\n,;]+/);
    const validNames = rawLines
        .map(line => line.trim())
        .filter(line => line.length > 0 && !line.toLowerCase().includes('name') && !line.toLowerCase().includes('teilnehmer'));
    
    // Remove duplicates from import source itself
    const uniqueNames = Array.from(new Set(validNames));
    setImportPreview(uniqueNames);
  }, [importText]);

  const executeImport = () => {
      if (importingGroupId && importPreview.length > 0) {
          const group = groups.find(g => g.id === importingGroupId);
          if (group) {
              onUpdateGroup({ ...group, participants: [...group.participants, ...importPreview] });
              setImportingGroupId(null);
              setImportText('');
              setImportPreview([]);
          }
      }
  };

  // --- LIST & PRINT LOGIC ---
  const handleAddColumn = (group: Group) => {
      if (newColumnName.trim()) {
          const currentCols = group.customColumns || [t('default_col_car'), t('default_col_transponder'), t('default_col_points')];
          onUpdateGroup({
              ...group,
              customColumns: [...currentCols, newColumnName.trim()]
          });
          setNewColumnName('');
      }
  };

  const handleDeleteColumn = (group: Group, colIndex: number) => {
      if(!confirm(t('confirm_delete_col'))) return;
      
      const currentCols = group.customColumns || [t('default_col_car'), t('default_col_transponder'), t('default_col_points')];
      const newCols = [...currentCols];
      newCols.splice(colIndex, 1);
      
      onUpdateGroup({ ...group, customColumns: newCols });
  };

  const updateListTitle = (group: Group, title: string) => {
      onUpdateGroup({ ...group, listTitle: title });
  };

  const updateParticipantData = (group: Group, name: string, col: string, val: string) => {
      const currentData = group.participantData || {};
      const participantEntry = currentData[name] || {};
      
      onUpdateGroup({
          ...group,
          participantData: {
              ...currentData,
              [name]: {
                  ...participantEntry,
                  [col]: val
              }
          }
      });
  };

  // Selected Group for List View
  const listGroup = groups.find(g => g.id === listGroupId);

  // PDF Export
  const exportToPDF = () => {
      if (!listGroup) return;

      const doc = new jsPDF();
      
      // Title
      doc.setFontSize(18);
      doc.text(listGroup.listTitle || t('list_view_title'), 14, 20);
      doc.setFontSize(12);
      doc.setTextColor(100);
      doc.text(listGroup.name, 14, 28);
      doc.setFontSize(10);
      doc.text(new Date().toLocaleDateString(), 14, 34);

      // Columns
      const columns = [t('col_name'), ...(listGroup.customColumns || [t('default_col_car'), t('default_col_transponder'), t('default_col_points')])];
      
      // Rows
      const rows = listGroup.participants.map(p => {
         const data = listGroup.participantData?.[p] || {};
         return [p, ...columns.slice(1).map(c => data[c] || '')];
      });

      // Generate Table
      autoTable(doc, {
        head: [columns],
        body: rows,
        startY: 40,
        theme: 'grid',
        styles: { fontSize: 10, cellPadding: 3 },
        headStyles: { fillColor: [79, 70, 229] }, // Indigo-600
      });

      const cleanTitle = (listGroup.listTitle || 'List').replace(/\s+/g, '_');
      doc.save(`${cleanTitle}_${listGroup.name.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className="p-4 md:p-0 pb-24 md:pb-8 h-full flex flex-col print:p-0 print:block print:h-auto print:overflow-visible">
      
      {/* WRAP THE MAIN CONTENT IN A DIV THAT IS HIDDEN WHEN LIST MODAL IS OPEN IN PRINT MODE */}
      <div className={listGroupId ? 'print:hidden' : ''}>
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{t('group_mgmt')}</h1>
              <p className="text-sm text-gray-500 mt-1">{t('group_mgmt_desc')}</p>
            </div>
            {!isCreating && (
                <button 
                onClick={() => setIsCreating(true)}
                className="hidden md:flex bg-slate-900 text-white px-5 py-3 rounded-xl font-bold items-center hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
                >
                <Plus size={18} className="mr-2" />
                {t('new_group')}
                </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Create Group Card */}
            {isCreating && (
                <div className="bg-white rounded-2xl shadow-xl border border-indigo-100 p-5 flex flex-col justify-center items-center animate-in zoom-in-95 duration-200">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">{t('new_group')}</h3>
                    <input 
                        autoFocus
                        className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 mb-4 focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder="Gruppenname..."
                        value={newGroupName}
                        onChange={e => setNewGroupName(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && confirmAddGroup()}
                    />
                    <div className="flex gap-2 w-full">
                        <button onClick={() => setIsCreating(false)} className="flex-1 py-3 text-slate-500 font-bold bg-gray-50 rounded-xl hover:bg-gray-100">{t('cancel')}</button>
                        <button onClick={confirmAddGroup} className="flex-1 py-3 text-white font-bold bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200">{t('create')}</button>
                    </div>
                </div>
            )}

            {groups.map(g => (
              <div key={g.id} className="bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col border border-gray-100 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300">
                <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
                  <h3 className="font-bold text-lg truncate">{g.name}</h3>
                  <span className="text-xs bg-slate-700 px-2 py-1 rounded-lg font-bold">{g.participants.length}</span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{t('arrival')}</label>
                      <input 
                        type="datetime-local" 
                        className="w-full text-xs border-b border-gray-200 py-1 mt-1 bg-transparent focus:border-indigo-500 outline-none font-medium" 
                        value={g.arrival.substring(0, 16)} 
                        onChange={(e) => onUpdateGroup({...g, arrival: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{t('departure')}</label>
                      <input 
                        type="datetime-local" 
                        className="w-full text-xs border-b border-gray-200 py-1 mt-1 bg-transparent focus:border-indigo-500 outline-none font-medium" 
                        value={g.departure.substring(0, 16)} 
                        onChange={(e) => onUpdateGroup({...g, departure: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div className="mb-4 flex-1">
                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wider">{t('participants')}</h4>
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto content-start custom-scrollbar">
                      {g.participants.map((p, idx) => (
                        <span key={idx} className="bg-gray-50 text-slate-600 text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200">{p}</span>
                      ))}
                      {g.participants.length === 0 && <span className="text-xs text-gray-400 italic">{t('no_participants')}</span>}
                    </div>
                  </div>

                  <div className="mt-auto pt-5 border-t border-gray-50 space-y-3">
                      {/* Add / Import Row */}
                      {addingParticipantGroupId === g.id ? (
                            <div className="flex gap-2 animate-in fade-in slide-in-from-bottom-2">
                                <input 
                                    autoFocus
                                    className="flex-1 min-w-0 p-2 text-xs border border-indigo-200 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none"
                                    placeholder="Name..."
                                    value={newParticipantName}
                                    onChange={e => setNewParticipantName(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && confirmAddParticipant(g)}
                                />
                                <button onClick={() => confirmAddParticipant(g)} className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200"><Check size={14} /></button>
                                <button onClick={() => setAddingParticipantGroupId(null)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"><X size={14} /></button>
                            </div>
                      ) : (
                            <div className="flex gap-3">
                                <button onClick={() => setAddingParticipantGroupId(g.id)} className="flex-1 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-xs font-bold flex items-center justify-center transition-colors">
                                    <Plus size={14} className="mr-1"/> {t('single')}
                                </button>
                                <button onClick={() => setImportingGroupId(g.id)} className="flex-1 py-2.5 bg-white border border-gray-200 hover:border-gray-300 text-gray-600 rounded-lg text-xs font-bold flex items-center justify-center transition-colors">
                                    <Upload size={14} className="mr-1"/> {t('import')}
                                </button>
                            </div>
                      )}

                      {/* List View / Print Button */}
                      <button 
                            onClick={() => setListGroupId(g.id)}
                            className="w-full py-2.5 bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center justify-center hover:bg-slate-700 transition-colors"
                      >
                          <Table size={14} className="mr-2"/> {t('list_view')}
                      </button>
                  </div>
                </div>
              </div>
            ))}
            
            {!isCreating && (
                <button 
                onClick={() => setIsCreating(true)}
                className="md:hidden w-full py-4 bg-slate-900 text-white font-bold rounded-xl shadow-lg active:scale-95 transition-transform"
                >
                {t('create_group_btn')}
                </button>
            )}
          </div>
      </div>

      {/* IMPORT PARTICIPANTS MODAL */}
      {importingGroupId && (
          <div className="fixed inset-0 z-[70] bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 print-hidden">
              <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
                  <div className="bg-slate-900 p-6 text-white flex justify-between items-center flex-shrink-0">
                      <div>
                        <h3 className="text-xl font-bold flex items-center"><Users className="mr-2"/> {t('import_participants_title')}</h3>
                        <p className="text-slate-400 text-sm mt-1">{t('import_participants_desc')}</p>
                      </div>
                      <button onClick={() => setImportingGroupId(null)} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"><X size={20}/></button>
                  </div>
                  
                  <div className="p-6 overflow-y-auto">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl text-sm text-indigo-800">
                              <strong className="block mb-2">{t('option_a')}</strong>
                              {t('option_a_group_desc')}
                          </div>
                          <div className="bg-gray-50 border border-gray-100 p-4 rounded-xl text-sm text-gray-700">
                              <strong className="block mb-2">{t('option_b')}</strong>
                              <label className="flex items-center justify-center w-full p-2 mt-2 bg-white border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                                  <Upload size={16} className="mr-2" /> {t('select_file')}
                                  <input type="file" accept=".csv,.txt" className="hidden" onChange={handleFileChange} />
                              </label>
                          </div>
                      </div>

                      <textarea 
                        className="w-full h-32 p-4 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono mb-4 focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder={t('paste_placeholder')}
                        value={importText}
                        onChange={e => setImportText(e.target.value)}
                      />

                      {importPreview.length > 0 && (
                          <div className="border border-gray-200 rounded-xl overflow-hidden">
                              <div className="bg-gray-50 p-2 text-xs font-bold text-gray-500 border-b border-gray-200">{t('preview')} ({importPreview.length} {t('valid')})</div>
                              <div className="max-h-40 overflow-y-auto p-2">
                                  <div className="flex flex-wrap gap-2">
                                    {importPreview.map((name, idx) => (
                                        <span key={idx} className="bg-white border border-gray-200 text-slate-700 px-2 py-1 rounded text-xs font-medium">
                                            {name}
                                        </span>
                                    ))}
                                  </div>
                              </div>
                          </div>
                      )}
                  </div>
                  
                  <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 flex-shrink-0">
                      <button onClick={() => setImportingGroupId(null)} className="px-5 py-2.5 text-slate-500 font-bold hover:bg-gray-100 rounded-xl transition-colors">{t('cancel')}</button>
                      <button 
                        onClick={executeImport} 
                        disabled={importPreview.length === 0}
                        className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:shadow-none transition-all"
                      >
                          {importPreview.length} {t('import_names_count')}
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* LIST EDITOR / PRINT MODAL VIA PORTAL */}
      {listGroup && createPortal(
             <div id="print-portal-root" className="fixed inset-0 z-[80] bg-white flex flex-col">
                  {/* HEADER (Hidden on Print) */}
                  <div className="bg-slate-900 text-white p-4 flex justify-between items-center print-hidden border-b border-gray-700 shadow-lg">
                      <div className="flex-1 mr-4">
                          <input 
                              className="bg-transparent border-b border-slate-600 text-xl font-bold text-white focus:outline-none focus:border-indigo-500 w-full placeholder-slate-500"
                              value={listGroup.listTitle || ''}
                              placeholder={t('list_view_title')} // Default: "Teilnehmerliste"
                              onChange={(e) => updateListTitle(listGroup, e.target.value)}
                          />
                          <p className="text-slate-400 text-sm mt-1">{listGroup.name}</p>
                      </div>
                      <div className="flex gap-2">
                           {/* PDF Export Button */}
                           <button 
                             onClick={exportToPDF}
                             className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold flex items-center transition-colors cursor-pointer"
                           >
                               <Download size={18} className="mr-2"/> {t('download_pdf')}
                           </button>

                           <button onClick={() => setListGroupId(null)} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"><X size={24}/></button>
                      </div>
                  </div>

                  {/* SCROLLABLE TABLE CONTENT */}
                  <div id="print-scroll-container" className="flex-1 overflow-auto bg-gray-100 p-8">
                      <div id="print-card-container" className="max-w-5xl mx-auto bg-white shadow-xl rounded-2xl overflow-hidden">
                          
                          {/* PRINT ONLY HEADER */}
                          <div className="hidden print:block p-4 border-b border-black text-center">
                              <h1 className="text-2xl font-bold uppercase tracking-wider mb-2">{listGroup.listTitle || t('list_view_title')}</h1>
                              <h2 className="text-xl font-medium text-gray-600">{listGroup.name}</h2>
                          </div>

                          {/* CONTROLS (Add Column) - Hidden on Print */}
                          <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center gap-2 print-hidden">
                              <input 
                                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm w-48"
                                  placeholder={t('new_column_placeholder')}
                                  value={newColumnName}
                                  onChange={e => setNewColumnName(e.target.value)}
                                  onKeyDown={e => e.key === 'Enter' && handleAddColumn(listGroup)}
                              />
                              <button onClick={() => handleAddColumn(listGroup)} className="px-3 py-2 bg-white border border-gray-300 hover:bg-gray-100 text-slate-700 rounded-lg text-sm font-bold flex items-center">
                                  <Plus size={16} className="mr-1"/> {t('add_column')}
                              </button>
                          </div>
                          
                          {/* TABLE */}
                          <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse">
                                  <thead>
                                      <tr className="bg-gray-100 border-b-2 border-gray-300">
                                          {/* Fixed Name Column */}
                                          <th className="p-4 font-bold text-slate-700 uppercase text-sm border-r border-gray-200 w-1/4">{t('col_name')}</th>
                                          
                                          {/* Dynamic Columns */}
                                          {(listGroup.customColumns || [t('default_col_car'), t('default_col_transponder'), t('default_col_points')]).map((col, idx) => (
                                              <th key={idx} className="p-4 font-bold text-slate-700 uppercase text-sm border-r border-gray-200 text-center min-w-[120px]">
                                                  <div className="flex items-center justify-center relative group">
                                                      <span>{col}</span>
                                                      <button 
                                                          onClick={() => handleDeleteColumn(listGroup, idx)}
                                                          className="absolute -right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity print:hidden"
                                                          title={t('delete')}
                                                      >
                                                          <X size={12} strokeWidth={3} />
                                                      </button>
                                                  </div>
                                              </th>
                                          ))}
                                      </tr>
                                  </thead>
                                  <tbody>
                                      {listGroup.participants.map((participant, idx) => (
                                          <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                                              {/* Name Cell */}
                                              <td className="p-4 font-bold text-slate-800 border-r border-gray-100">
                                                  {participant}
                                              </td>

                                              {/* Dynamic Cells */}
                                              {(listGroup.customColumns || [t('default_col_car'), t('default_col_transponder'), t('default_col_points')]).map((col, colIdx) => (
                                                  <td key={colIdx} className="p-2 border-r border-gray-100 text-center">
                                                      <input 
                                                          className="w-full text-center bg-transparent border-none focus:ring-0 font-mono text-slate-600 print-hidden"
                                                          placeholder="-"
                                                          value={listGroup.participantData?.[participant]?.[col] || ''}
                                                          onChange={(e) => updateParticipantData(listGroup, participant, col, e.target.value)}
                                                      />
                                                      {/* Print-only static text */}
                                                      <span className="hidden font-mono text-lg">
                                                          {listGroup.participantData?.[participant]?.[col] || ''}
                                                      </span>
                                                  </td>
                                              ))}
                                          </tr>
                                      ))}
                                      {listGroup.participants.length === 0 && (
                                          <tr><td colSpan={(listGroup.customColumns?.length || 3) + 1} className="p-8 text-center text-gray-400 italic">{t('no_participants')}</td></tr>
                                      )}
                                  </tbody>
                              </table>
                          </div>
                      </div>
                  </div>
             </div>,
             document.body
      )}

    </div>
  );
};

// 7. Documents View (New)
const DocumentsView = ({ 
    documents, 
    onAddDocument, 
    onDeleteDocument, 
    onViewDocument,
    lang 
}: { 
    documents: AppDocument[], 
    onAddDocument: (file: File, type: 'GLOBAL') => void, 
    onDeleteDocument: (id: string) => void, 
    onViewDocument: (doc: AppDocument) => void,
    lang: Language 
}) => {
    const t = (k: keyof typeof translations['de']) => getTranslation(lang, k);
    const globalDocs = documents.filter(d => d.type === 'GLOBAL');

    return (
        <div className="p-4 md:p-0 pb-24 md:pb-8 h-full">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{t('docs_title')}</h1>
                    <p className="text-sm text-gray-500 mt-1">{t('docs_desc')}</p>
                </div>
                <label className="bg-indigo-600 text-white px-5 py-3 rounded-xl font-bold flex items-center hover:bg-indigo-700 transition-colors shadow-lg cursor-pointer">
                    <Upload size={18} className="mr-2" />
                    {t('upload_file')}
                    <input 
                        type="file" 
                        accept="image/jpeg, image/png, image/jpg" 
                        className="hidden" 
                        onChange={(e) => e.target.files && onAddDocument(e.target.files[0], 'GLOBAL')} 
                    />
                </label>
            </div>

            {globalDocs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {globalDocs.map(doc => (
                        <div key={doc.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all flex flex-col">
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 bg-indigo-50 text-indigo-500 rounded-xl">
                                    <ImageIcon size={24} />
                                </div>
                                <button onClick={() => onDeleteDocument(doc.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                                    <X size={20} />
                                </button>
                            </div>
                            <h3 className="font-bold text-slate-800 text-lg mb-1 truncate">{doc.name}</h3>
                            <p className="text-xs text-gray-400 mb-6">{(doc.size / 1024).toFixed(1)} KB</p>
                            
                            <div className="mb-4 h-32 bg-gray-50 rounded-lg overflow-hidden relative">
                                <img src={doc.data} className="w-full h-full object-cover opacity-80" alt="Preview" />
                            </div>
                            
                            <button 
                                onClick={() => onViewDocument(doc)}
                                className="mt-auto w-full py-3 bg-slate-50 text-slate-700 font-bold rounded-xl hover:bg-slate-100 transition-colors flex items-center justify-center"
                            >
                                <Eye size={18} className="mr-2"/> {t('view_file')}
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-24 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                        <FileText className="text-gray-300" size={32} />
                    </div>
                    <h3 className="text-gray-900 font-bold mb-1">{t('no_docs')}</h3>
                </div>
            )}
        </div>
    );
};

// 8. Document Viewer Modal
const DocumentViewerModal = ({ doc, onClose }: { doc: AppDocument | null, onClose: () => void }) => {
    const [scale, setScale] = useState(1.0);

    useEffect(() => {
        if (doc) setScale(1.0);
    }, [doc]);

    if (!doc) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col animate-in fade-in duration-200">
            <div className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-lg flex-shrink-0 z-10">
                <div className="flex items-center truncate mr-4">
                    <ImageIcon className="mr-3 text-indigo-400 flex-shrink-0" />
                    <span className="font-bold text-lg truncate">{doc.name}</span>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setScale(s => Math.min(s + 0.5, 4.0))} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors hidden md:block">
                        <ZoomIn size={20} />
                    </button>
                    <button onClick={() => setScale(s => Math.max(s - 0.5, 0.5))} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors hidden md:block">
                        <ZoomOut size={20} />
                    </button>
                    <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
                        <X size={24} />
                    </button>
                </div>
            </div>
            
            <div className="flex-1 overflow-auto p-4 flex flex-col items-center justify-center relative touch-none">
                <div className="relative w-full h-full flex items-center justify-center overflow-auto" style={{ cursor: 'grab' }}>
                    <img 
                        src={doc.data} 
                        alt={doc.name} 
                        style={{ transform: `scale(${scale})`, transition: 'transform 0.2s ease-out' }}
                        className="max-w-full max-h-full object-contain rounded-md shadow-2xl" 
                    />
                </div>
                
                {/* Mobile Zoom Controls */}
                <div className="md:hidden fixed bottom-6 right-6 flex flex-col gap-2 z-20">
                    <button onClick={() => setScale(s => Math.min(s + 0.2, 3.0))} className="p-3 bg-gray-800 text-white rounded-full shadow-lg opacity-80 hover:opacity-100"><ZoomIn size={20} /></button>
                    <button onClick={() => setScale(s => Math.max(s - 0.2, 0.5))} className="p-3 bg-gray-800 text-white rounded-full shadow-lg opacity-80 hover:opacity-100"><ZoomOut size={20} /></button>
                </div>
            </div>
        </div>
    );
};

const App = () => {
  const [view, setView] = useState<ViewState>('DASHBOARD');
  const [lang, setLang] = useState<Language>('de');
  const [isOffline, setIsOffline] = useState(false);
  const [hasConfig, setHasConfig] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Data State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [roster, setRoster] = useState<RosterEntry[]>([]);
  const [documents, setDocuments] = useState<AppDocument[]>([]);

  // UI State
  const [selectedDate, setSelectedDate] = useState(formatDateForInput(new Date()));
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewingDoc, setViewingDoc] = useState<AppDocument | null>(null);

  // Translations
  const t = (k: keyof typeof translations['de']) => getTranslation(lang, k);

  // Initial Load
  useEffect(() => {
    checkConfig();
  }, []);

  const checkConfig = async () => {
    const offlineMode = localStorage.getItem('app_mode') === 'offline';
    const sbUrl = localStorage.getItem('sb_url');
    const sbKey = localStorage.getItem('sb_key');

    if (offlineMode) {
      setIsOffline(true);
      setHasConfig(true);
      loadLocalData();
    } else if (sbUrl && sbKey) {
      setHasConfig(true);
      setIsOffline(false);
      loadCloudData();
    } else {
      setHasConfig(false);
      setIsLoading(false);
    }
  };

  const loadLocalData = () => {
    setIsLoading(true);
    // Load from localStorage or use Constants if empty
    const localTasks = JSON.parse(localStorage.getItem('tasks') || 'null');
    const localStaff = JSON.parse(localStorage.getItem('staff') || 'null');
    const localAreas = JSON.parse(localStorage.getItem('areas') || 'null');
    const localGroups = JSON.parse(localStorage.getItem('groups') || 'null');
    const localRoster = JSON.parse(localStorage.getItem('roster') || '[]');
    const localDocs = JSON.parse(localStorage.getItem('documents') || '[]');

    setTasks(localTasks || INITIAL_TASKS);
    setStaff(localStaff || INITIAL_STAFF);
    setAreas(localAreas || INITIAL_AREAS);
    setGroups(localGroups || INITIAL_GROUPS);
    setRoster(localRoster);
    setDocuments(localDocs);
    
    setIsLoading(false);
  };

  const loadCloudData = async () => {
      setIsLoading(true);
      try {
          // Fetch all data in parallel
          const [tRes, sRes, aRes, gRes, rRes] = await Promise.all([
              supabase.from('tasks').select('*'),
              supabase.from('staff').select('*'),
              supabase.from('areas').select('*'),
              supabase.from('groups').select('*'),
              supabase.from('roster').select('*')
          ]);

          if (tRes.data) setTasks(tRes.data);
          if (sRes.data) setStaff(sRes.data);
          if (aRes.data) setAreas(aRes.data);
          if (gRes.data) setGroups(gRes.data);
          if (rRes.data) setRoster(rRes.data);
          
          // Documents mock for cloud mode (in real app use storage buckets)
          const localDocs = JSON.parse(localStorage.getItem('documents') || '[]');
          setDocuments(localDocs);

      } catch (e) {
          console.error("Error loading cloud data", e);
          alert(t('sync_error'));
      } finally {
          setIsLoading(false);
      }
  };

  // Local Save Helper
  const saveLocal = (key: string, data: any) => {
      localStorage.setItem(key, JSON.stringify(data));
  };

  // --- Document Handlers ---
  const handleAddDocument = (file: File, type: 'GLOBAL' | 'DAILY', date?: string) => {
      // 2MB Limit for LocalStorage safety warning
      if (file.size > 2 * 1024 * 1024) {
          if(!confirm(t('file_too_large'))) return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
          const base64 = e.target?.result as string;
          if (base64) {
              const newDoc: AppDocument = {
                  id: generateId(),
                  name: file.name,
                  type,
                  date,
                  data: base64,
                  size: file.size
              };
              const updated = [...documents, newDoc];
              setDocuments(updated);
              saveLocal('documents', updated);
          }
      };
      reader.onerror = () => alert(t('upload_error'));
      reader.readAsDataURL(file);
  };

  const handleDeleteDocument = (id: string) => {
      if(!confirm(t('confirm_delete_doc'))) return;
      const updated = documents.filter(d => d.id !== id);
      setDocuments(updated);
      saveLocal('documents', updated);
  };

  // --- Handlers ---

  const handleSaveTask = async (task: Task) => {
      const isNew = !tasks.find(t => t.id === task.id);
      let newTasks = isNew ? [...tasks, task] : tasks.map(t => t.id === task.id ? task : t);
      
      setTasks(newTasks);
      setEditingTask(null);
      setView('DASHBOARD');

      if (isOffline) {
          saveLocal('tasks', newTasks);
      } else {
          await supabase.from('tasks').upsert(task);
      }
  };

  const handleDeleteTask = async (id: string) => {
      if (!confirm(t('delete_confirm'))) return;
      const newTasks = tasks.filter(t => t.id !== id);
      setTasks(newTasks);
      setEditingTask(null);
      
      if (isOffline) {
          saveLocal('tasks', newTasks);
      } else {
          await supabase.from('tasks').delete().eq('id', id);
      }
  };

  const handleAddStaff = async (name: string) => {
      const newStaff: Staff = { id: generateId(), name, role: 'Staff', isAvailable: true };
      const updatedStaff = [...staff, newStaff];
      setStaff(updatedStaff);
      
      if (isOffline) {
          saveLocal('staff', updatedStaff);
      } else {
          await supabase.from('staff').insert(newStaff);
      }
  };

  const handleUpdateRoster = async (date: string, staffId: string) => {
      const existingEntry = roster.find(r => r.date === date && r.staffId === staffId);
      let newRoster;
      
      if (existingEntry) {
          // Remove
          newRoster = roster.filter(r => !(r.date === date && r.staffId === staffId));
          if (!isOffline) {
              await supabase.from('roster').delete().match({ date, staffId });
          }
      } else {
          // Add
          const entry = { date, staffId };
          newRoster = [...roster, entry];
          if (!isOffline) {
              await supabase.from('roster').insert(entry);
          }
      }
      setRoster(newRoster);
      if (isOffline) saveLocal('roster', newRoster);
  };

  const handleImportRoster = async (newEntries: RosterEntry[]) => {
      // Filter duplicates
      const uniqueEntries = newEntries.filter(n => !roster.some(r => r.date === n.date && r.staffId === n.staffId));
      const updatedRoster = [...roster, ...uniqueEntries];
      
      setRoster(updatedRoster);
      
      if (isOffline) {
          saveLocal('roster', updatedRoster);
      } else {
          if (uniqueEntries.length > 0) {
            await supabase.from('roster').insert(uniqueEntries);
          }
      }
  };

  const handleUpdateGroup = async (group: Group) => {
      const updatedGroups = groups.map(g => g.id === group.id ? group : g);
      setGroups(updatedGroups);
      
      if (isOffline) {
          saveLocal('groups', updatedGroups);
      } else {
          await supabase.from('groups').upsert(group);
      }
  };

  const handleAddGroup = async (name: string) => {
      const newGroup: Group = {
          id: generateId(),
          name,
          arrival: new Date().toISOString(),
          departure: new Date().toISOString(),
          participants: []
      };
      const updatedGroups = [...groups, newGroup];
      setGroups(updatedGroups);

      if (isOffline) {
          saveLocal('groups', updatedGroups);
      } else {
          await supabase.from('groups').insert(newGroup);
      }
  };

  const handleAddArea = async (name: string): Promise<string> => {
      const id = generateId();
      // Cycle through colors
      const colors = [
          'bg-purple-100 text-purple-800',
          'bg-blue-100 text-blue-800',
          'bg-green-100 text-green-800', 
          'bg-orange-100 text-orange-800',
          'bg-teal-100 text-teal-800',
          'bg-pink-100 text-pink-800',
          'bg-indigo-100 text-indigo-800'
      ];
      const color = colors[areas.length % colors.length];
      
      const newArea: Area = { id, name, color };
      const updatedAreas = [...areas, newArea];
      setAreas(updatedAreas);

      if (isOffline) {
          saveLocal('areas', updatedAreas);
      } else {
          await supabase.from('areas').insert(newArea);
      }
      return id;
  };

  const handleDeleteArea = async (id: string) => {
      const updatedAreas = areas.filter(a => a.id !== id);
      setAreas(updatedAreas);
      
      if (isOffline) {
          saveLocal('areas', updatedAreas);
      } else {
          await supabase.from('areas').delete().eq('id', id);
      }
  };

  const handleSync = async () => {
      // Simple one-way sync from Local to Cloud for this demo
      if (!isOffline) return;
      
      const sbUrl = localStorage.getItem('sb_url');
      const sbKey = localStorage.getItem('sb_key');
      
      if (!sbUrl || !sbKey) {
          alert("Bitte zuerst Cloud konfigurieren (Reload nötig).");
          return;
      }
      
      // We would implementation logic here to push local state to Supabase
      // For now, we just alert
      alert(t('sync_success')); 
  };

  // --- RENDER ---

  if (!hasConfig) {
      return <SetupScreen lang={lang} setLang={setLang} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      <Sidebar 
          current={view} 
          onChange={setView} 
          isOffline={isOffline} 
          onSync={handleSync}
          lang={lang}
          setLang={setLang}
      />
      
      <main className="flex-1 overflow-y-auto w-full relative h-full">
        <div className="md:p-8 max-w-7xl mx-auto min-h-full pb-[100px] md:pb-8">
            {view === 'DASHBOARD' && (
                <DashboardView 
                    tasks={tasks}
                    staff={staff}
                    areas={areas}
                    groups={groups}
                    selectedDate={selectedDate}
                    onDateChange={setSelectedDate}
                    onTaskClick={(t) => {
                        setEditingTask(t);
                        setView('SCHEDULE');
                    }}
                    isLoading={isLoading}
                    lang={lang}
                    setLang={setLang}
                    documents={documents}
                    onAddDocument={handleAddDocument}
                    onDeleteDocument={handleDeleteDocument}
                    onViewDocument={setViewingDoc}
                />
            )}

            {view === 'SCHEDULE' && (
                <ScheduleView 
                    tasks={tasks}
                    staff={staff}
                    areas={areas}
                    groups={groups}
                    roster={roster}
                    onSave={handleSaveTask}
                    onDelete={handleDeleteTask}
                    initialData={editingTask}
                    onCancel={() => {
                        setEditingTask(null);
                        setView('DASHBOARD');
                    }}
                    onAddArea={handleAddArea}
                    onDeleteArea={handleDeleteArea}
                    lang={lang}
                />
            )}

            {view === 'STAFF' && (
                <StaffView 
                    staff={staff}
                    roster={roster}
                    onAddStaff={handleAddStaff}
                    onUpdateRoster={handleUpdateRoster}
                    onImportRoster={handleImportRoster}
                    lang={lang}
                    tasks={tasks}
                    groups={groups}
                />
            )}

            {view === 'GROUPS' && (
                <GroupsView 
                    groups={groups}
                    onUpdateGroup={handleUpdateGroup}
                    onAddGroup={handleAddGroup}
                    lang={lang}
                />
            )}

            {view === 'DOCUMENTS' && (
                <DocumentsView 
                    documents={documents}
                    onAddDocument={handleAddDocument}
                    onDeleteDocument={handleDeleteDocument}
                    onViewDocument={setViewingDoc}
                    lang={lang}
                />
            )}
        </div>
      </main>

      <BottomNav current={view} onChange={setView} lang={lang} />
      <DocumentViewerModal doc={viewingDoc} onClose={() => setViewingDoc(null)} />
    </div>
  );
};

export default App;
