import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, ThemeMode, User, Course, Purchase, Certificate, Homework } from '../types';
import { getTranslation } from '../i18n/translations';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  theme: ThemeMode;
  toggleTheme: () => void;
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  
  // Auth
  user: User | null;
  token: string | null;
  login: (email: string, pass: string) => Promise<boolean>;
  register: (name: string, email: string, pass: string, phone?: string) => Promise<boolean>;
  logout: () => void;
  refreshUserData: () => Promise<void>;
  userPurchases: Purchase[];
  userCertificates: Certificate[];
  userHomework: Homework[];

  // Data
  courses: Course[];
  fetchCourses: () => Promise<void>;

  // UI Modals
  activeModal: 'NONE' | 'LOGIN' | 'REGISTER' | 'PAYMENT' | 'COMING_SOON' | 'COURSE_DETAIL';
  setActiveModal: (modal: 'NONE' | 'LOGIN' | 'REGISTER' | 'PAYMENT' | 'COMING_SOON' | 'COURSE_DETAIL') => void;
  selectedCourse: Course | null;
  setSelectedCourse: (course: Course | null) => void;
  openCourseDetail: (course: Course) => void;
  openPayment: (course: Course) => void;
  openComingSoon: (course: Course) => void;

  // Toasts
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Theme state
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('solder_syntax_theme') as ThemeMode;
    return saved || 'dark';
  });

  // Language state
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('solder_syntax_lang') as Language;
    return saved || 'en';
  });

  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('solder_syntax_token'));
  const [userPurchases, setUserPurchases] = useState<Purchase[]>([]);
  const [userCertificates, setUserCertificates] = useState<Certificate[]>([]);
  const [userHomework, setUserHomework] = useState<Homework[]>([]);

  // Courses
  const [courses, setCourses] = useState<Course[]>([]);

  // Modals
  const [activeModal, setActiveModal] = useState<'NONE' | 'LOGIN' | 'REGISTER' | 'PAYMENT' | 'COMING_SOON' | 'COURSE_DETAIL'>('NONE');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Sync theme with HTML root class
  useEffect(() => {
    localStorage.setItem('solder_syntax_theme', theme);
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const setLang = (newLang: Language) => {
    localStorage.setItem('solder_syntax_lang', newLang);
    setLangState(newLang);
    showToast(newLang === 'ka' ? 'ენა შეიცვალა ქართულზე 🇬🇪' : 'Language switched to English 🇬🇧', 'info');
  };

  const t = (key: string): string => {
    return getTranslation(key, lang);
  };

  const fetchCourses = async () => {
    try {
      const res = await fetch('/api/courses');
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };

  const refreshUserData = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setUserPurchases(data.purchases || []);
        setUserCertificates(data.certificates || []);
        setUserHomework(data.homework || []);
      } else {
        // invalid token
        logout();
      }
    } catch (err) {
      console.error('Error refreshing user:', err);
    }
  };

  useEffect(() => {
    fetchCourses();
    if (token) {
      refreshUserData();
    }
  }, [token]);

  const login = async (email: string, pass: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('solder_syntax_token', data.token);
        setToken(data.token);
        setUser(data.user);
        await refreshUserData();
        showToast(t('loginTitle') + ' 🎉', 'success');
        setActiveModal('NONE');
        return true;
      } else {
        showToast(data.error || 'Login failed', 'error');
        return false;
      }
    } catch (err) {
      showToast('Network error. Check backend server.', 'error');
      return false;
    }
  };

  const register = async (name: string, email: string, pass: string, phone?: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password: pass, phone })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('solder_syntax_token', data.token);
        setToken(data.token);
        setUser(data.user);
        await refreshUserData();
        showToast('Account created successfully! Welcome to Solder & Syntax 🚀', 'success');
        setActiveModal('NONE');
        return true;
      } else {
        showToast(data.error || 'Registration failed', 'error');
        return false;
      }
    } catch (err) {
      showToast('Network error during registration.', 'error');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('solder_syntax_token');
    setToken(null);
    setUser(null);
    setUserPurchases([]);
    setUserCertificates([]);
    setUserHomework([]);
    showToast('Logged out safely.', 'info');
  };

  const openCourseDetail = (course: Course) => {
    setSelectedCourse(course);
    setActiveModal('COURSE_DETAIL');
  };

  const openPayment = (course: Course) => {
    if (!user) {
      showToast('Please login or create an account before purchasing a course.', 'info');
      setSelectedCourse(course);
      setActiveModal('LOGIN');
      return;
    }
    setSelectedCourse(course);
    setActiveModal('PAYMENT');
  };

  const openComingSoon = (course: Course) => {
    setSelectedCourse(course);
    setActiveModal('COMING_SOON');
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        lang,
        setLang,
        t,
        user,
        token,
        login,
        register,
        logout,
        refreshUserData,
        userPurchases,
        userCertificates,
        userHomework,
        courses,
        fetchCourses,
        activeModal,
        setActiveModal,
        selectedCourse,
        setSelectedCourse,
        openCourseDetail,
        openPayment,
        openComingSoon,
        toasts,
        showToast,
        removeToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
