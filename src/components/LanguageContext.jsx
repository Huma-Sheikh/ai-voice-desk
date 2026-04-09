import React, { createContext, useState, useContext, useEffect } from 'react';

const LanguageContext = createContext();

const DEFAULT_LANGUAGE = 'en';

const translations = {
  en: {
    dashboard: 'Dashboard',
    agents: 'AI Agents',
    calls: 'Calls',
    callSimulator: 'Call Simulator',
    integrations: 'Integrations',
    calendar: 'Calendar',
    settings: 'Settings',
    knowledge: 'Knowledge Base',
    appointments: 'Appointments',
    leads: 'Leads',
    analytics: 'Analytics',
    billing: 'Billing',
    logout: 'Logout',
    voiceLibrary: 'Voice Library',
    demoGallery: 'Demo Gallery',
    actions: 'Actions',
    phoneNumbers: 'Phone Numbers',
    subAccounts: 'Sub-Accounts',
    search: 'Search',
    collapse: 'Collapse',
    totalCalls: 'Total Calls',
    completed: 'Completed',
    transferred: 'Transferred',
    failed: 'Failed',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    create: 'Create',
    add: 'Add',
    remove: 'Remove',
    loading: 'Loading...',
    noData: 'No data available',
    agentAnalytics: 'Agent Analytics',
    knowledgeManager: 'Knowledge Manager',
    channels: 'Channels',
    abTesting: 'A/B Testing'
  },
  fr: {
    dashboard: 'Tableau de bord',
    agents: 'Agents IA',
    calls: 'Appels',
    callSimulator: 'Simulateur d\'appels',
    integrations: 'Intégrations',
    calendar: 'Calendrier',
    settings: 'Paramètres',
    knowledge: 'Base de connaissances',
    appointments: 'Rendez-vous',
    leads: 'Leads',
    analytics: 'Analytique',
    billing: 'Facturation',
    logout: 'Déconnexion',
    voiceLibrary: 'Bibliothèque vocale',
    demoGallery: 'Galerie de démos',
    actions: 'Actions',
    phoneNumbers: 'Numéros de téléphone',
    subAccounts: 'Sous-comptes',
    search: 'Rechercher',
    collapse: 'Réduire',
    totalCalls: 'Total des appels',
    completed: 'Terminé',
    transferred: 'Transféré',
    failed: 'Échoué',
    save: 'Enregistrer',
    cancel: 'Annuler',
    delete: 'Supprimer',
    edit: 'Modifier',
    create: 'Créer',
    add: 'Ajouter',
    remove: 'Retirer',
    loading: 'Chargement...',
    noData: 'Aucune donnée disponible',
    agentAnalytics: 'Analyse des Agents',
    knowledgeManager: 'Gestionnaire de Connaissances',
    channels: 'Canaux',
    abTesting: 'Tests A/B'
  },
  de: {
    dashboard: 'Dashboard',
    agents: 'KI-Agenten',
    calls: 'Anrufe',
    callSimulator: 'Anruf-Simulator',
    integrations: 'Integrationen',
    calendar: 'Kalender',
    settings: 'Einstellungen',
    knowledge: 'Wissensdatenbank',
    appointments: 'Termine',
    leads: 'Leads',
    analytics: 'Analytik',
    billing: 'Abrechnung',
    logout: 'Abmelden',
    voiceLibrary: 'Stimmen-Bibliothek',
    demoGallery: 'Demo-Galerie',
    actions: 'Aktionen',
    phoneNumbers: 'Telefonnummern',
    subAccounts: 'Unterkonten',
    search: 'Suchen',
    collapse: 'Einklappen',
    totalCalls: 'Anrufe gesamt',
    completed: 'Abgeschlossen',
    transferred: 'Weitergeleitet',
    failed: 'Fehlgeschlagen',
    save: 'Speichern',
    cancel: 'Abbrechen',
    delete: 'Löschen',
    edit: 'Bearbeiten',
    create: 'Erstellen',
    add: 'Hinzufügen',
    remove: 'Entfernen',
    loading: 'Laden...',
    noData: 'Keine Daten verfügbar',
    agentAnalytics: 'Agentenanalyse',
    knowledgeManager: 'Wissensmanager',
    channels: 'Kanäle',
    abTesting: 'A/B-Tests'
  },
  ar: {
    dashboard: 'لوحة التحكم',
    agents: 'وكلاء ذكيين',
    calls: 'المكالمات',
    callSimulator: 'محاكي المكالمات',
    integrations: 'التكاملات',
    calendar: 'التقويم',
    settings: 'الإعدادات',
    knowledge: 'قاعدة المعرفة',
    appointments: 'المواعيد',
    leads: 'العملاء المحتملين',
    analytics: 'التحليلات',
    billing: 'الفواتير',
    logout: 'تسجيل الخروج',
    voiceLibrary: 'مكتبة الأصوات',
    demoGallery: 'معرض العروض',
    actions: 'الإجراءات',
    phoneNumbers: 'أرقام الهاتف',
    subAccounts: 'الحسابات الفرعية',
    search: 'بحث',
    collapse: 'طي',
    totalCalls: 'إجمالي المكالمات',
    completed: 'مكتمل',
    transferred: 'محول',
    failed: 'فشل',
    save: 'حفظ',
    cancel: 'إلغاء',
    delete: 'حذف',
    edit: 'تعديل',
    create: 'إنشاء',
    add: 'إضافة',
    remove: 'إزالة',
    loading: 'جاري التحميل...',
    noData: 'لا توجد بيانات',
    agentAnalytics: 'تحليلات الوكلاء',
    knowledgeManager: 'مدير المعرفة',
    channels: 'القنوات',
    abTesting: 'اختبار A/B'
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('language') || DEFAULT_LANGUAGE;
    }
    return DEFAULT_LANGUAGE;
  });

  const setLanguage = (lang) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('language', lang);
      // Also update document direction for RTL languages
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    }
    setLanguageState(lang);
  };

  // Set initial direction
  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    }
  }, [language]);

  const t = (key) => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, translations, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    // Return default values instead of throwing to prevent crash
    return {
      language: DEFAULT_LANGUAGE,
      setLanguage: () => {},
      translations,
      t: (key) => translations[DEFAULT_LANGUAGE]?.[key] || key
    };
  }
  return context;
}

// Standalone t function for components that need translations
export function t(key) {
  if (typeof window !== 'undefined') {
    const lang = localStorage.getItem('language') || DEFAULT_LANGUAGE;
    return translations[lang]?.[key] || translations['en']?.[key] || key;
  }
  return key;
}