import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DevSettings, I18nManager } from 'react-native';
import * as Updates from 'expo-updates';
import { phrases } from './phrases';

export type Locale = 'en' | 'fr' | 'ar';
let activeLocale: Locale = 'en';
export const getMobileLocale = () => activeLocale;
const dictionary = new Map(phrases.trim().split('\n').filter(Boolean).map(line => {
  const [en, fr, ar] = line.split('|');
  return [en.trim(), { fr, ar }] as const;
}));
const layoutDirectionKey = 'flowlary-layout-direction';
function applyLayoutDirection(locale: Locale) {
  const shouldBeRTL = locale === 'ar';
  I18nManager.allowRTL(shouldBeRTL);
  I18nManager.forceRTL(shouldBeRTL);
}
function reloadForLayoutDirection(onUnavailable?: () => void) {
  if (__DEV__) {
    DevSettings.reload('Apply selected language layout direction');
  } else if (Updates.isEnabled) {
    void Updates.reloadAsync().catch(() => onUnavailable?.());
  } else onUnavailable?.();
}
const extra: Record<string, [string, string]> = {
  'Delete debt?': ['Supprimer cette dette ?', 'حذف هذا الدين؟'],
  'Delete debt': ['Supprimer la dette', 'حذف الدين'],
  'Delete goal?': ['Supprimer cet objectif ?', 'حذف هذا الهدف؟'],
  'Delete goal': ['Supprimer l’objectif', 'حذف الهدف'],
  'Edit goal': ['Modifier l’objectif', 'تعديل الهدف'],
  'AI insights and chat': ['Analyses et discussion IA', 'تحليلات ومحادثة الذكاء الاصطناعي'],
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
  'Save income': ['Enregistrer le revenu', 'حفظ الدخل'],
  'Language': ['Langue', 'اللغة'],
  'Income source': ['Source du revenu', 'مصدر الدخل'],
  'Recording month': ['Mois d’enregistrement', 'شهر التسجيل'],
  'Debts': ['Dettes', 'الديون'],
  'Your financial tools.': ['Vos outils financiers.', 'أدواتك المالية.'],
  'Financial planning': ['Planification financière', 'التخطيط المالي'],
  'Monthly history': ['Historique mensuel', 'السجل الشهري'],
  'Ask Flowlary': ['Demander à Flowlary', 'اسأل فلو لاري'],
  'Recurring rules': ['Règles récurrentes', 'القواعد المتكررة'],
  'See what remains and record a payment.': ['Consultez le solde et enregistrez un paiement.', 'اطّلع على المتبقي وسجّل دفعة.'],
  'New debt': ['Nouvelle dette', 'دين جديد'],
  'No debts recorded.': ['Aucune dette enregistrée.', 'لا توجد ديون مسجلة.'],
  'Edit debt': ['Modifier la dette', 'تعديل الدين'],
  'Record payment': ['Enregistrer un paiement', 'تسجيل دفعة'],
  'Confirm payment': ['Confirmer le paiement', 'تأكيد الدفعة'],
  'Cancel': ['Annuler', 'إلغاء'],
  'Overview': ['Vue d’ensemble', 'نظرة عامة'],
  'Monthly summary': ['Résumé mensuel', 'ملخص شهري'],
  'Your recorded expenses.': ['Vos dépenses enregistrées.', 'مصاريفك المسجلة.'],
  'Review income and spending records, with dates and categories.': ['Consultez les revenus et dépenses avec leurs dates et catégories.', 'راجع سجلات الدخل والمصاريف مع التواريخ والفئات.'],
  'Recorded money added to your monthly balance.': ['Revenus ajoutés à votre solde mensuel.', 'الدخل المسجل والمضاف إلى رصيدك الشهري.'],
  'Each expense reduces your available balance.': ['Chaque dépense réduit votre solde disponible.', 'كل مصروف يقلل رصيدك المتاح.'],
  'No income recorded yet.': ['Aucun revenu enregistré.', 'لم يتم تسجيل أي دخل بعد.'],
  'No expenses yet.': ['Aucune dépense pour le moment.', 'لا توجد مصاريف بعد.'],
  'No spending recorded this month.': ['Aucune dépense enregistrée ce mois-ci.', 'لم يتم تسجيل مصاريف هذا الشهر.'],
  'Includes': ['Comprend', 'يشمل'],
  'carried from earlier months': ['reporté des mois précédents', 'مرحّل من الأشهر السابقة'],
  'Monthly net': ['Solde net du mois', 'صافي الشهر'],
  'Saved from income': ['Épargné sur les revenus', 'المتبقي من الدخل'],
  'total': ['au total', 'الإجمالي'],
  'Savings goals': ['Objectifs d’épargne', 'أهداف الادخار'],
  'Track progress toward your targets.': ['Suivez la progression vers vos objectifs.', 'تابع تقدمك نحو أهدافك.'],
  'New goal': ['Nouvel objectif', 'هدف جديد'],
  'Contribution': ['Versement', 'مساهمة'],
  'Add contribution': ['Ajouter un versement', 'إضافة مساهمة'],
  'complete': ['terminé', 'مكتمل'],
  'remaining to reach your target': ['restant pour atteindre votre objectif', 'متبقي للوصول إلى هدفك'],
  'Target date': ['Date cible', 'التاريخ المستهدف'],
  'Goal name': ['Nom de l’objectif', 'اسم الهدف'],
  'Deadline YYYY-MM-DD': ['Échéance AAAA-MM-JJ', 'الموعد النهائي سنة-شهر-يوم'],
  'Target amount': ['Montant cible', 'المبلغ المستهدف'],
  'Amount': ['Montant', 'المبلغ'],
  'Monthly budgets': ['Budgets mensuels', 'الميزانيات الشهرية'],
  'spent of': ['dépensé sur', 'مصروف من'],
  'remaining': ['restant', 'متبقي'],
  'of limit used': ['du plafond utilisé', 'من الحد المستخدم'],
  'Edit limit': ['Modifier la limite', 'تعديل الحد'],
  'Add budget': ['Ajouter un budget', 'إضافة ميزانية'],
  'remaining of': ['restant sur', 'متبقي من'],
  'repaid': ['remboursé', 'تم سداده'],
  'Monthly payment': ['Mensualité', 'القسط الشهري'],
  'Due day': ['Jour d’échéance', 'يوم الاستحقاق'],
  'New budget': ['Nouveau budget', 'ميزانية جديدة'],
  'Edit budget': ['Modifier le budget', 'تعديل الميزانية'],
  'Debt payment': ['Paiement de dette', 'دفعة الدين'],
  'Enter a valid amount within the remaining balance.': ['Saisissez un montant valide inférieur au solde restant.', 'أدخل مبلغًا صحيحًا لا يتجاوز الرصيد المتبقي.'],
  'Saved.': ['Enregistré.', 'تم الحفظ.'],
  'Recorded income and spending over six months.': ['Revenus et dépenses enregistrés sur six mois.', 'الدخل والمصاريف المسجلة خلال ستة أشهر.'],
  'Six month totals': ['Totaux sur six mois', 'إجمالي ستة أشهر'],
  'Income': ['Revenu', 'الدخل'],
  'Expenses': ['Dépenses', 'المصاريف'],
  'Net flow': ['Flux net', 'صافي التدفق'],
  'Net flow compares this period’s income with expenses. Your carried available balance is shown in Overview.': ['Le flux net compare les revenus et dépenses de la période. Le solde disponible reporté apparaît dans la vue d’ensemble.', 'يقارن صافي التدفق بين دخل الفترة ومصاريفها. يظهر رصيدك المتاح المرحّل في النظرة العامة.'],
  'of income remained after recorded spending': ['des revenus restants après les dépenses enregistrées', 'من الدخل المتبقي بعد المصاريف المسجلة'],
  'No income was recorded for this month': ['Aucun revenu enregistré ce mois-ci', 'لم يتم تسجيل دخل هذا الشهر'],
  'AI insights': ['Analyses IA', 'تحليلات الذكاء الاصطناعي'],
  'Worth a look': ['À surveiller', 'يستحق الانتباه'],
  'Suggestion': ['Suggestion', 'اقتراح'],
  'Explore your recorded finances.': ['Explorez vos finances enregistrées.', 'استكشف سجلاتك المالية.'],
  'Ask about your finances…': ['Posez une question sur vos finances…', 'اسأل عن أمورك المالية…'],
  'Send': ['Envoyer', 'إرسال'],
  'Thinking…': ['Réflexion…', 'جارٍ التفكير…'],
  'Preview mode shows sample data. Connect your account to use the live copilot.': ['Le mode aperçu affiche des données exemples. Connectez votre compte pour utiliser l’assistant.', 'يعرض وضع المعاينة بيانات تجريبية. اربط حسابك لاستخدام المساعد.'],
  'Planning values do not credit your balance. Record received pay as income.': ['Les prévisions ne modifient pas votre solde. Enregistrez le salaire reçu comme revenu.', 'قيم التخطيط لا تضيف إلى رصيدك. سجّل الراتب المستلم كدخل.'],
  'Expected salary': ['Salaire prévu', 'الراتب المتوقع'],
  'Pay day': ['Jour de paie', 'يوم الراتب'],
  'Planning balance': ['Solde prévisionnel', 'الرصيد المخطط'],
  'Frequency': ['Fréquence', 'التكرار'],
  'Save salary setup': ['Enregistrer le salaire prévu', 'حفظ إعداد الراتب'],
  'Preview data': ['Données d’aperçu', 'بيانات تجريبية'],
  'Backend configured': ['Serveur configuré', 'الخادم متصل'],
  'Sample data stays in memory and resets when the app restarts.': ['Les données exemples sont en mémoire et réinitialisées au redémarrage.', 'تبقى البيانات التجريبية في الذاكرة وتُعاد عند تشغيل التطبيق مجددًا.'],
  'Currency': ['Devise', 'العملة'],
  'Account': ['Compte', 'الحساب'],
  'Update ready': ['Mise à jour prête', 'التحديث جاهز'],
  'A newer Flowlary update has been downloaded.': ['Une mise à jour récente de Flowlary a été téléchargée.', 'تم تنزيل إصدار أحدث من Flowlary.'],
  'Restart': ['Redémarrer', 'إعادة التشغيل'],
  'Preview': ['Aperçu', 'معاينة'],
  'PREVIEW': ['APERÇU', 'معاينة'],
  'Notes': ['Notes', 'ملاحظات'],
  'Recorded on the first day of the selected month.': ['Enregistré le premier jour du mois choisi.', 'يُسجل في اليوم الأول من الشهر المحدد.'],
  'Preview mode · changes stay in memory.': ['Mode aperçu · les changements restent en mémoire.', 'وضع المعاينة · تبقى التغييرات في الذاكرة.'],
  'Edit this expense.': ['Modifier cette dépense.', 'عدّل هذا المصروف.'],
  'Record a variable expense for today.': ['Enregistrer une dépense variable pour aujourd’hui.', 'سجّل مصروفًا متغيرًا لهذا اليوم.'],
  'Loading expense…': ['Chargement de la dépense…', 'جارٍ تحميل المصروف…'],
  'Description': ['Description', 'الوصف'],
  'Category': ['Catégorie', 'الفئة'],
  'Receipt': ['Reçu', 'الإيصال'],
  'optional': ['facultatif', 'اختياري'],
  'No savings goals yet.': ['Aucun objectif d’épargne pour le moment.', 'لا توجد أهداف ادخار بعد.'],
  'No income recorded.': ['Aucun revenu enregistré.', 'لا يوجد دخل مسجل.'],
  'No recurring rules yet.': ['Aucune règle récurrente pour le moment.', 'لا توجد قواعد متكررة بعد.'],
  'Active': ['Active', 'نشط'],
  'Paused': ['En pause', 'متوقف مؤقتًا'],
  'Next': ['Suivant', 'التالي'],
  'New rule': ['Nouvelle règle', 'قاعدة جديدة'],
  'New recurring rule': ['Nouvelle règle récurrente', 'قاعدة متكررة جديدة'],
  'Pause': ['Mettre en pause', 'إيقاف مؤقت'],
  'Resume': ['Reprendre', 'استئناف'],
  'Delete': ['Supprimer', 'حذف'],
  'Try again': ['Réessayer', 'حاول مجددًا'],
  'Data source': ['Source des données', 'مصدر البيانات'],
  'Currency display follows your selected app language.': ['La devise affichée suit la langue choisie dans l’application.', 'تتغير العملة المعروضة حسب لغة التطبيق المختارة.'],
  'Live account access needs mobile sign-in. Until that is connected, keep the app in preview mode.': ['L’accès au compte nécessite une connexion mobile. En attendant, utilisez le mode aperçu.', 'يتطلب الوصول إلى الحساب تسجيل الدخول من الهاتف. استخدم وضع المعاينة حتى يتوفر ذلك.'],
  'Previous month': ['Mois précédent', 'الشهر السابق'],
  'Next month': ['Mois suivant', 'الشهر التالي'],
  'e.g. Groceries': ['Ex. courses', 'مثال: مشتريات البقالة'],
  'e.g. Salary or freelance': ['Ex. salaire ou travail indépendant', 'مثال: راتب أو عمل حر'],
  'Add a note': ['Ajouter une note', 'أضف ملاحظة'],
  'Income amount': ['Montant du revenu', 'مبلغ الدخل'],
  'Income notes': ['Notes sur le revenu', 'ملاحظات الدخل'],
  'Payment amount': ['Montant du paiement', 'مبلغ الدفعة'],
  'Debt payment amount': ['Montant du remboursement', 'مبلغ سداد الدين'],
  'Source': ['Source', 'المصدر'],
  'Next date YYYY-MM-DD': ['Prochaine date AAAA-MM-JJ', 'التاريخ التالي سنة-شهر-يوم'],
  'Update expense': ['Modifier la dépense', 'تعديل المصروف'],
  'Delete this expense?': ['Supprimer cette dépense ?', 'هل تريد حذف هذا المصروف؟'],
  'Confirm deletion': ['Confirmer la suppression', 'تأكيد الحذف'],
  'Edit expense': ['Modifier la dépense', 'تعديل المصروف'],
  'Delete expense': ['Supprimer la dépense', 'حذف المصروف'],
  'Edit income': ['Modifier le revenu', 'تعديل الدخل'],
  'Delete income?': ['Supprimer ce revenu ?', 'حذف هذا الدخل؟'],
  'Save changes': ['Enregistrer les modifications', 'حفظ التغييرات'],
  'Total amount': ['Montant total', 'المبلغ الإجمالي'],
  'Remaining amount': ['Montant restant', 'المبلغ المتبقي'],
  'Interest rate': ['Taux d’intérêt', 'معدل الفائدة'],
  'Lender': ['Prêteur', 'المُقرض'],
  'Next:': ['Prochaine échéance :', 'التالي:'],
  'expense': ['dépense', 'مصروف'],
  'income': ['revenu', 'دخل'],
  'This field is required.': ['Ce champ est obligatoire.', 'هذا الحقل مطلوب.'],
  'Check the amount, goal name and deadline.': ['Vérifiez le montant, le nom et la date limite.', 'تحقق من المبلغ واسم الهدف والموعد النهائي.'],
  'Enter a description, positive amount and valid date.': ['Saisissez une description, un montant positif et une date valide.', 'أدخل وصفًا ومبلغًا موجبًا وتاريخًا صحيحًا.'],
  'Check the salary, pay day and planning balance.': ['Vérifiez le salaire, le jour de paie et le solde prévisionnel.', 'تحقق من الراتب ويوم استلامه والرصيد المخطط.'],
  'Enter a positive amount no greater than the remaining debt.': ['Saisissez un montant positif qui ne dépasse pas la dette restante.', 'أدخل مبلغًا موجبًا لا يتجاوز الدين المتبقي.'],
  'Unable to load income.': ['Impossible de charger les revenus.', 'تعذر تحميل الدخل.'],
  'Unable to save income.': ['Impossible d’enregistrer le revenu.', 'تعذر حفظ الدخل.'],
  'Delete this income?': ['Supprimer ce revenu ?', 'حذف هذا الدخل؟'],
  'Income deleted.': ['Revenu supprimé.', 'تم حذف الدخل.'],
  'Income updated.': ['Revenu modifié.', 'تم تعديل الدخل.'],
  'Update available': ['Mise à jour disponible', 'يتوفر تحديث'],
  'A newer version is ready to install.': ['Une nouvelle version est prête à installer.', 'إصدار جديد جاهز للتثبيت.'],
  'Download the APK to install the latest version.': ['Téléchargez l’APK pour installer la dernière version.', 'نزّل ملف APK لتثبيت أحدث إصدار.'],
  'Download': ['Télécharger', 'تنزيل'],
  'Check for updates': ['Rechercher des mises à jour', 'التحقق من وجود تحديثات'],
  'Income and expenses': ['Revenus et dépenses', 'الدخل والمصاريف'],
  'Email': ['E-mail', 'البريد الإلكتروني'],
  'Name': ['Nom', 'الاسم'],
  'Use your Flowlary account to open your live financial data.': ['Connectez-vous à Flowlary pour accéder à vos données financières.', 'سجّل الدخول إلى Flowlary للوصول إلى بياناتك المالية.'],
  'Create a Flowlary account to sync your finances.': ['Créez un compte Flowlary pour synchroniser vos finances.', 'أنشئ حساب Flowlary لمزامنة بياناتك المالية.'],
  'Create an account': ['Créer un compte', 'إنشاء حساب'],
  'Already have an account? Sign in': ['Vous avez déjà un compte ? Connectez-vous', 'لديك حساب بالفعل؟ سجّل الدخول'],
  'Your name': ['Votre nom', 'اسمك'],
  'At least 8 characters': ['8 caractères minimum', '8 أحرف على الأقل'],
  'Signing in…': ['Connexion…', 'جارٍ تسجيل الدخول…'],
  'Creating account…': ['Création du compte…', 'جارٍ إنشاء الحساب…'],
  'Password must be at least 8 characters.': ['Le mot de passe doit contenir au moins 8 caractères.', 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.'],
};
type Value = { locale: Locale; setLocale: (l: Locale) => void; t: (text: string) => string };
const Context = createContext<Value>({ locale: 'en', setLocale: () => {}, t: text => text });
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('en');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    void AsyncStorage.getItem('flowlary-locale').then(async value => {
      if (!mounted) return;
      const initial: Locale = value === 'en' || value === 'fr' || value === 'ar' ? value : 'en';
      activeLocale = initial;
      setLocale(initial);
      const direction = initial === 'ar' ? 'rtl' : 'ltr';
      const appliedDirection = await AsyncStorage.getItem(layoutDirectionKey);
      if (appliedDirection !== direction) {
        applyLayoutDirection(initial);
        await AsyncStorage.setItem(layoutDirectionKey, direction);
        reloadForLayoutDirection(() => setReady(true));
      } else setReady(true);
    }).catch(() => {
      if (!mounted) return;
      activeLocale = 'en';
      setReady(true);
    });
    return () => { mounted = false; };
  }, []);
  function changeLocale(value: Locale) {
    setLocale(value);
    activeLocale = value;
    void AsyncStorage.setItem('flowlary-locale', value).then(async () => {
      const direction = value === 'ar' ? 'rtl' : 'ltr';
      const appliedDirection = await AsyncStorage.getItem(layoutDirectionKey);
      if (appliedDirection !== direction) {
        applyLayoutDirection(value);
        await AsyncStorage.setItem(layoutDirectionKey, direction);
        reloadForLayoutDirection();
      }
    });
  }
  function t(text: string) {
    if (locale === 'en') return text;
    const leading = text.match(/^\s*/)?.[0] ?? '';
    const trailing = text.match(/\s*$/)?.[0] ?? '';
    const key = text.slice(leading.length, text.length - trailing.length || undefined);
    const translated = extra[key]?.[locale === 'fr' ? 0 : 1] ?? dictionary.get(key)?.[locale] ?? key;
    return leading + translated + trailing;
  }
  if (!ready) return null;
  return <Context.Provider value={{ locale, setLocale: changeLocale, t }}>{children}</Context.Provider>;
}
export const useMobileLocale = () => useContext(Context);
