import { createContext, useContext, useState, type ReactNode } from 'react';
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
  function t(text: string) {
    if (locale === 'en') return text;
    return extra[text]?.[locale === 'fr' ? 0 : 1] ?? dictionary.get(text)?.[locale] ?? text;
  }
  return <Context.Provider value={{ locale, setLocale, t }}>{children}</Context.Provider>;
}
export const useMobileLocale = () => useContext(Context);
