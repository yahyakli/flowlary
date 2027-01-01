import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { I18nManager } from 'react-native';
import { phrases } from './phrases';

export type Locale = 'en' | 'fr' | 'ar';
const dictionary = new Map(phrases.trim().split('\n').filter(Boolean).map(line => {
  const [en, fr, ar] = line.split('|');
  return [en.trim(), { fr, ar }] as const;
}));
const extra: Record<string, [string, string]> = {
  'Your overview': ['Votre aperçu', 'نظرتك العامة'],
  'Available balance': ['Solde disponible', 'الرصيد المتاح'],
  'Record income': ['Enregistrer un revenu', 'تسجيل دخل'],
  'Manage income': ['Gérer les revenus', 'إدارة الدخل'],
  'Add expense': ['Ajouter une dépense', 'إضافة مصروف'],
  'Salary setup': ['Configuration du salaire', 'إعداد الراتب'],
  'Spending breakdown': ['Répartition des dépenses', 'توزيع المصاريف'],
  'View activity': ['Voir les opérations', 'عرض العمليات'],
  'Activity': ['Activité', 'النشاط'],
  'Goals': ['Objectifs', 'الأهداف'],
  'More': ['Plus', 'المزيد'],
  'Settings': ['Paramètres', 'الإعدادات'],
  'Income': ['Revenu', 'الدخل'],
  'Save income': ['Enregistrer le revenu', 'حفظ الدخل'],
  'Cancel': ['Annuler', 'إلغاء'],
  'Language': ['Langue', 'اللغة'],
  'Income source': ['Source du revenu', 'مصدر الدخل'],
  'Recording month': ['Mois d’enregistrement', 'شهر التسجيل'],
};
type Value = { locale: Locale; setLocale: (l: Locale) => void; t: (text: string) => string };
const Context = createContext<Value>({ locale: 'en', setLocale: () => {}, t: text => text });
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => { void AsyncStorage.getItem('flowlary-locale').then(value => {
    if (value === 'en' || value === 'fr' || value === 'ar') setLocale(value);
  }); }, []);
  function changeLocale(value: Locale) {
    setLocale(value);
    void AsyncStorage.setItem('flowlary-locale', value);
    I18nManager.allowRTL(value === 'ar');
    if (I18nManager.isRTL !== (value === 'ar')) I18nManager.forceRTL(value === 'ar');
  }
  function t(text: string) {
    if (locale === 'en') return text;
    return extra[text]?.[locale === 'fr' ? 0 : 1] ?? dictionary.get(text)?.[locale] ?? text;
  }
  return <Context.Provider value={{ locale, setLocale: changeLocale, t }}>{children}</Context.Provider>;
}
export const useMobileLocale = () => useContext(Context);
