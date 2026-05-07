import type { FieldType } from '../types/project';

const PHONE_PATTERNS = ['هاتف', 'جوال', 'موبايل', 'تلفون', 'رقم التواصل', 'phone', 'mobile', 'tel'];
const EMAIL_PATTERNS = ['بريد', 'إيميل', 'email', 'ايميل', 'البريد'];
const DATE_PATTERNS  = ['تاريخ', 'date', 'يوم', 'سنة', 'ميلاد'];
const NUMBER_PATTERNS= ['رقم', 'عدد', 'كمية', 'عمر', 'سعر', 'مبلغ', 'number', 'age'];
const TEXTAREA_PATTERNS = ['تفاصيل', 'وصف', 'ملاحظات', 'شرح', 'توضيح', 'سبب', 'شكوى', 'محتوى', 'نص', 'تعليق'];
const SELECT_PATTERNS   = ['نوع', 'صنف', 'فئة', 'حالة', 'مستوى', 'تصنيف', 'جنس', 'القسم', 'الدرجة'];
const CHECKBOX_PATTERNS = ['موافقة', 'قبول', 'اشتراك', 'تأكيد'];

export function guessFieldType(arabicName: string, samples: string[] = []): FieldType {
  const name = arabicName.toLowerCase();

  if (PHONE_PATTERNS.some(p => name.includes(p))) return 'tel';
  if (EMAIL_PATTERNS.some(p => name.includes(p))) return 'email';
  if (DATE_PATTERNS.some(p  => name.includes(p))) return 'date';
  if (TEXTAREA_PATTERNS.some(p => name.includes(p))) return 'textarea';
  if (CHECKBOX_PATTERNS.some(p => name.includes(p))) return 'checkbox';

  // تحقق من العينات لاكتشاف القوائم
  if (samples.length >= 2) {
    const uniqueSamples = [...new Set(samples)];
    if (uniqueSamples.length <= 5 && uniqueSamples.length < samples.length) return 'select';
  }

  if (NUMBER_PATTERNS.some(p => name.includes(p))) return 'number';
  if (SELECT_PATTERNS.some(p => name.includes(p))) return 'select';

  // تحقق إذا كانت العينات أرقام
  if (samples.length > 0 && samples.every(s => !isNaN(Number(s)))) return 'number';

  return 'text';
}

export function arabicToJsKey(arabicName: string): string {
  const map: Record<string, string> = {
    'الاسم الكامل': 'fullName',
    'الاسم'       : 'name',
    'رقم الهاتف'  : 'phone',
    'الهاتف'      : 'phone',
    'الجوال'      : 'mobile',
    'البريد الإلكتروني': 'email',
    'البريد'      : 'email',
    'العمر'       : 'age',
    'التاريخ'     : 'date',
    'العنوان'     : 'address',
    'المدينة'     : 'city',
    'الدولة'      : 'country',
    'الجنس'       : 'gender',
    'نوع الطلب'   : 'requestType',
    'تفاصيل الطلب': 'requestDetails',
    'ملاحظات'     : 'notes',
    'الوصف'       : 'description',
  };

  if (map[arabicName]) return map[arabicName];

  // تحويل عام: أخذ الكلمات وتحويلها لـ camelCase
  const words = arabicName
    .replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FFa-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'field_' + Math.random().toString(36).slice(2, 6);

  // محاولة ترجمة الكلمات الشائعة
  const wordMap: Record<string, string> = {
    'الاسم': 'name', 'اسم': 'name',
    'رقم': 'number', 'هاتف': 'phone', 'جوال': 'mobile',
    'بريد': 'email', 'إيميل': 'email',
    'عمر': 'age', 'تاريخ': 'date',
    'عنوان': 'address', 'مدينة': 'city',
    'نوع': 'type', 'طلب': 'request',
    'تفاصيل': 'details', 'ملاحظات': 'notes',
    'وصف': 'description', 'حالة': 'status',
    'الكامل': 'full', 'الإلكتروني': 'electronic',
    'الوطنية': 'national', 'هوية': 'id',
    'مستوى': 'level', 'قسم': 'department',
    'شركة': 'company', 'مؤسسة': 'organization',
  };

  const translated = words.map((w, i) => {
    const lower = w.replace(/^ال/, '');
    const eng = wordMap[w] || wordMap[lower] || null;
    if (eng) return i === 0 ? eng : eng.charAt(0).toUpperCase() + eng.slice(1);
    return i === 0 ? 'field' : '';
  }).filter(Boolean);

  if (translated.length > 0 && translated[0] !== 'field') {
    return translated.join('');
  }

  // fallback: استخدام transliteration بسيط
  const slug = arabicName
    .replace(/\s+/g, '_')
    .replace(/[^\u0600-\u06FF\u0750-\u077Fa-zA-Z0-9_]/g, '')
    .slice(0, 20)
    || 'field';

  return 'f_' + slug.replace(/[^\w]/g, '_').slice(0, 15);
}
