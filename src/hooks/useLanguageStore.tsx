import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supportedLanguages = ['en', 'fr', 'ar', 'de', 'it'];

const translations = {
  en: {
    // Navigation
    'Home': 'Home',
    'Upload': 'Upload',
    'Advice': 'Advice',
    'Profile': 'Profile',
    'Settings': 'Settings',
    
    // Auth
    'welcome': 'Welcome',
    'login': 'Login',
    'register': 'Register',
    'email': 'Email',
    'password': 'Password',
    'name': 'Name',
    'signin': 'Sign In',
    'signup': 'Sign Up',
    'logout': 'Logout',
    
    // Home
    'good_morning': 'Good morning',
    'today_activity': 'Today\'s Activity',
    'appointments': 'Appointments',
    'your_reports': 'Your Reports',
    'see_all': 'See all',
    
    // Upload
    'upload_report': 'Upload Report',
    'take_photo': 'Take Photo',
    'choose_from_gallery': 'Choose from Gallery',
    'processing': 'Processing...',
    
    // Health Advice
    'health_advice': 'Health Advice',
    'personalized_recommendations': 'Personalized Recommendations',
    'based_on_reports': 'Based on your recent reports',
    
    // Profile
    'my_profile': 'My Profile',
    'health_data': 'Health Data',
    'language': 'Language',
    'premium': 'Premium',
    'weight': 'Weight',
    'height': 'Height',
    'age': 'Age',
    
    // Lab Values
    'glucose': 'Glucose',
    'cholesterol': 'Cholesterol',
    'hemoglobin': 'Hemoglobin',
    'creatinine': 'Creatinine',
    'normal': 'Normal',
    'high': 'High',
    'low': 'Low',
    
    // Status
    'loading': 'Loading...',
    'error': 'Error',
    'success': 'Success',
    'no_reports': 'No reports yet',
    'upload_first_report': 'Upload your first medical report to get started',
  },
  
  fr: {
    // Navigation
    'Home': 'Accueil',
    'Upload': 'Télécharger',
    'Advice': 'Conseils',
    'Profile': 'Profil',
    'Settings': 'Paramètres',
    
    // Auth
    'welcome': 'Bienvenue',
    'login': 'Connexion',
    'register': 'Inscription',
    'email': 'E-mail',
    'password': 'Mot de passe',
    'name': 'Nom',
    'signin': 'Se connecter',
    'signup': 'S\'inscrire',
    'logout': 'Déconnexion',
    
    // Home
    'good_morning': 'Bonjour',
    'today_activity': 'Activité d\'aujourd\'hui',
    'appointments': 'Rendez-vous',
    'your_reports': 'Vos rapports',
    'see_all': 'Voir tout',
    
    // Upload
    'upload_report': 'Télécharger un rapport',
    'take_photo': 'Prendre une photo',
    'choose_from_gallery': 'Choisir dans la galerie',
    'processing': 'Traitement en cours...',
    
    // Health Advice
    'health_advice': 'Conseils santé',
    'personalized_recommendations': 'Recommandations personnalisées',
    'based_on_reports': 'Basé sur vos rapports récents',
    
    // Profile
    'my_profile': 'Mon profil',
    'health_data': 'Données de santé',
    'language': 'Langue',
    'premium': 'Premium',
    'weight': 'Poids',
    'height': 'Taille',
    'age': 'Âge',
    
    // Lab Values
    'glucose': 'Glucose',
    'cholesterol': 'Cholestérol',
    'hemoglobin': 'Hémoglobine',
    'creatinine': 'Créatinine',
    'normal': 'Normal',
    'high': 'Élevé',
    'low': 'Faible',
    
    // Status
    'loading': 'Chargement...',
    'error': 'Erreur',
    'success': 'Succès',
    'no_reports': 'Aucun rapport',
    'upload_first_report': 'Téléchargez votre premier rapport médical pour commencer',
  },
  
  ar: {
    // Navigation
    'Home': 'الرئيسية',
    'Upload': 'رفع',
    'Advice': 'نصائح',
    'Profile': 'الملف الشخصي',
    'Settings': 'الإعدادات',
    
    // Auth
    'welcome': 'مرحبا',
    'login': 'تسجيل الدخول',
    'register': 'تسجيل',
    'email': 'البريد الإلكتروني',
    'password': 'كلمة المرور',
    'name': 'الاسم',
    'signin': 'تسجيل الدخول',
    'signup': 'إنشاء حساب',
    'logout': 'تسجيل الخروج',
    
    // Home
    'good_morning': 'صباح الخير',
    'today_activity': 'نشاط اليوم',
    'appointments': 'المواعيد',
    'your_reports': 'تقاريرك',
    'see_all': 'عرض الكل',
    
    // Upload
    'upload_report': 'رفع تقرير',
    'take_photo': 'التقاط صورة',
    'choose_from_gallery': 'اختيار من المعرض',
    'processing': 'جاري المعالجة...',
    
    // Health Advice
    'health_advice': 'نصائح صحية',
    'personalized_recommendations': 'توصيات شخصية',
    'based_on_reports': 'بناء على تقاريرك الحديثة',
    
    // Profile
    'my_profile': 'ملفي الشخصي',
    'health_data': 'البيانات الصحية',
    'language': 'اللغة',
    'premium': 'مميز',
    'weight': 'الوزن',
    'height': 'الطول',
    'age': 'العمر',
    
    // Lab Values
    'glucose': 'الجلوكوز',
    'cholesterol': 'الكوليسترول',
    'hemoglobin': 'الهيموجلوبين',
    'creatinine': 'الكرياتينين',
    'normal': 'طبيعي',
    'high': 'مرتفع',
    'low': 'منخفض',
    
    // Status
    'loading': 'جاري التحميل...',
    'error': 'خطأ',
    'success': 'نجح',
    'no_reports': 'لا توجد تقارير',
    'upload_first_report': 'قم برفع أول تقرير طبي للبدء',
  },
  
  de: {
    // Navigation
    'Home': 'Startseite',
    'Upload': 'Hochladen',
    'Advice': 'Beratung',
    'Profile': 'Profil',
    'Settings': 'Einstellungen',
    
    // Auth
    'welcome': 'Willkommen',
    'login': 'Anmelden',
    'register': 'Registrieren',
    'email': 'E-Mail',
    'password': 'Passwort',
    'name': 'Name',
    'signin': 'Anmelden',
    'signup': 'Registrieren',
    'logout': 'Abmelden',
    
    // Home
    'good_morning': 'Guten Morgen',
    'today_activity': 'Heutige Aktivität',
    'appointments': 'Termine',
    'your_reports': 'Ihre Berichte',
    'see_all': 'Alle anzeigen',
    
    // Upload
    'upload_report': 'Bericht hochladen',
    'take_photo': 'Foto aufnehmen',
    'choose_from_gallery': 'Aus Galerie auswählen',
    'processing': 'Wird verarbeitet...',
    
    // Health Advice
    'health_advice': 'Gesundheitsberatung',
    'personalized_recommendations': 'Personalisierte Empfehlungen',
    'based_on_reports': 'Basierend auf Ihren letzten Berichten',
    
    // Profile
    'my_profile': 'Mein Profil',
    'health_data': 'Gesundheitsdaten',
    'language': 'Sprache',
    'premium': 'Premium',
    'weight': 'Gewicht',
    'height': 'Größe',
    'age': 'Alter',
    
    // Lab Values
    'glucose': 'Glukose',
    'cholesterol': 'Cholesterin',
    'hemoglobin': 'Hämoglobin',
    'creatinine': 'Kreatinin',
    'normal': 'Normal',
    'high': 'Hoch',
    'low': 'Niedrig',
    
    // Status
    'loading': 'Wird geladen...',
    'error': 'Fehler',
    'success': 'Erfolg',
    'no_reports': 'Keine Berichte',
    'upload_first_report': 'Laden Sie Ihren ersten medizinischen Bericht hoch, um zu beginnen',
  },
  
  it: {
    // Navigation
    'Home': 'Home',
    'Upload': 'Carica',
    'Advice': 'Consigli',
    'Profile': 'Profilo',
    'Settings': 'Impostazioni',
    
    // Auth
    'welcome': 'Benvenuto',
    'login': 'Accedi',
    'register': 'Registrati',
    'email': 'Email',
    'password': 'Password',
    'name': 'Nome',
    'signin': 'Accedi',
    'signup': 'Registrati',
    'logout': 'Esci',
    
    // Home
    'good_morning': 'Buongiorno',
    'today_activity': 'Attività di oggi',
    'appointments': 'Appuntamenti',
    'your_reports': 'I tuoi referti',
    'see_all': 'Vedi tutti',
    
    // Upload
    'upload_report': 'Carica referto',
    'take_photo': 'Scatta foto',
    'choose_from_gallery': 'Scegli dalla galleria',
    'processing': 'Elaborazione...',
    
    // Health Advice
    'health_advice': 'Consigli sanitari',
    'personalized_recommendations': 'Raccomandazioni personalizzate',
    'based_on_reports': 'Basato sui tuoi referti recenti',
    
    // Profile
    'my_profile': 'Il mio profilo',
    'health_data': 'Dati sanitari',
    'language': 'Lingua',
    'premium': 'Premium',
    'weight': 'Peso',
    'height': 'Altezza',
    'age': 'Età',
    
    // Lab Values
    'glucose': 'Glucosio',
    'cholesterol': 'Colesterolo',
    'hemoglobin': 'Emoglobina',
    'creatinine': 'Creatinina',
    'normal': 'Normale',
    'high': 'Alto',
    'low': 'Basso',
    
    // Status
    'loading': 'Caricamento...',
    'error': 'Errore',
    'success': 'Successo',
    'no_reports': 'Nessun referto',
    'upload_first_report': 'Carica il tuo primo referto medico per iniziare',
  },
};

type Language = 'en' | 'fr' | 'ar' | 'de' | 'it';
type TranslationKey = keyof typeof translations.en;

interface LanguageContextType {
  language: Language;
  changeLanguage: (lang: Language) => void;
  translate: (key: TranslationKey) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('language');
      if (savedLanguage && supportedLanguages.includes(savedLanguage)) {
        setLanguage(savedLanguage as Language);
      }
    } catch (error) {
      console.error('Error loading language:', error);
    }
  };

  const changeLanguage = async (lang: Language) => {
    if (supportedLanguages.includes(lang)) {
      setLanguage(lang);
      try {
        await AsyncStorage.setItem('language', lang);
      } catch (error) {
        console.error('Error saving language:', error);
      }
    }
  };

  const translate = (key: TranslationKey): string => {
    return translations[language]?.[key] || translations.en[key] || key;
  };

  const isRTL = language === 'ar';

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, translate, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguageStore = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguageStore must be used within LanguageProvider');
  }
  return context;
};
