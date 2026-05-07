import type { FieldType } from '../types/project';

// ——— أنماط الاسم ———
const PHONE_PATTERNS      = ['هاتف', 'جوال', 'موبايل', 'تلفون', 'رقم التواصل', 'phone', 'mobile', 'tel'];
const EMAIL_PATTERNS      = ['بريد', 'إيميل', 'email', 'ايميل', 'البريد'];
const URL_PATTERNS        = ['رابط', 'موقع', 'لينك', 'url', 'link', 'website', 'ويب'];
const DATE_PATTERNS       = ['تاريخ', 'date', 'يوم', 'سنة', 'ميلاد', 'انتهاء'];
const TIME_PATTERNS       = ['وقت', 'ساعة', 'موعد', 'time', 'hour'];
const NUMBER_PATTERNS     = ['رقم', 'عدد', 'كمية', 'عمر', 'سعر', 'مبلغ', 'number', 'age', 'الراتب', 'تكلفة'];
const TEXTAREA_PATTERNS   = ['تفاصيل', 'وصف', 'ملاحظات', 'شرح', 'توضيح', 'سبب', 'شكوى', 'محتوى', 'نص', 'تعليق', 'الرسالة'];
const SELECT_PATTERNS     = ['نوع', 'صنف', 'فئة', 'حالة', 'مستوى', 'تصنيف', 'جنس', 'القسم', 'الدرجة', 'المنطقة', 'الدولة'];
const RADIO_PATTERNS      = ['الجنس', 'جنس', 'النوع', 'هل', 'هل أنت'];
const MULTISELECT_PATTERNS= ['اهتمامات', 'مهارات', 'خدمات', 'منتجات', 'تخصصات'];
const CHECKBOX_PATTERNS   = ['موافقة', 'قبول', 'اشتراك', 'تأكيد', 'أوافق'];
const RATING_PATTERNS     = ['تقييم', 'رضا', 'درجة الرضا', 'rating', 'score', 'تقيم'];

export function guessFieldType(arabicName: string, samples: string[] = []): FieldType {
  const name = arabicName.toLowerCase().trim();

  // ترتيب الكشف: من الأكثر تحديداً إلى الأعم
  if (PHONE_PATTERNS.some(p => name.includes(p)))       return 'tel';
  if (EMAIL_PATTERNS.some(p => name.includes(p)))       return 'email';
  if (URL_PATTERNS.some(p => name.includes(p)))         return 'url';
  if (RATING_PATTERNS.some(p => name.includes(p)))      return 'rating';
  if (TIME_PATTERNS.some(p => name.includes(p)))        return 'time';
  if (DATE_PATTERNS.some(p => name.includes(p)))        return 'date';
  if (CHECKBOX_PATTERNS.some(p => name.includes(p)))    return 'checkbox';
  if (MULTISELECT_PATTERNS.some(p => name.includes(p))) return 'multiselect';
  if (RADIO_PATTERNS.some(p => name.includes(p))) {
    return 'radio';  // راديو للخيارات الثنائية مثل الجنس
  }
  if (TEXTAREA_PATTERNS.some(p => name.includes(p)))    return 'textarea';

  // كشف ذكي من العيّنات
  if (samples.length >= 2) {
    const uniqueSamples = [...new Set(samples.map(s => s.trim()))];

    // كشف روابط
    if (uniqueSamples.some(s => /^https?:\/\//i.test(s))) return 'url';

    // كشف وقت hh:mm
    if (uniqueSamples.every(s => /^\d{1,2}:\d{2}(:\d{2})?$/.test(s))) return 'time';

    // كشف تاريخ من القيمة
    if (uniqueSamples.every(s => /^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(s))) return 'date';

    // كشف قائمة مكررة = select أو radio
    if (uniqueSamples.length <= 5 && uniqueSamples.length < samples.length) {
      return uniqueSamples.length <= 3 ? 'radio' : 'select';
    }

    // إذا كل العيّنات TRUE/FALSE → checkbox
    if (uniqueSamples.every(s => ['true','false','نعم','لا','yes','no'].includes(s.toLowerCase()))) {
      return 'checkbox';
    }

    // إذا كل العيّنات أرقام صغيرة (1-10) → rating محتمل
    if (
      uniqueSamples.every(s => /^\d+$/.test(s)) &&
      uniqueSamples.every(s => +s >= 1 && +s <= 10)
    ) {
      return 'rating';
    }
  }

  if (NUMBER_PATTERNS.some(p => name.includes(p))) return 'number';
  if (SELECT_PATTERNS.some(p => name.includes(p))) return 'select';

  // إذا كل العيّنات أرقام
  if (samples.length > 0 && samples.every(s => !isNaN(Number(s)) && s.trim() !== '')) return 'number';

  return 'text';
}

export function arabicToJsKey(arabicName: string): string {
  const map: Record<string, string> = {
    'الاسم الكامل'        : 'fullName',
    'الاسم'              : 'name',
    'رقم الهاتف'          : 'phone',
    'الهاتف'             : 'phone',
    'الجوال'             : 'mobile',
    'البريد الإلكتروني'   : 'email',
    'البريد'             : 'email',
    'العمر'              : 'age',
    'التاريخ'            : 'date',
    'تاريخ الميلاد'       : 'birthDate',
    'العنوان'            : 'address',
    'المدينة'            : 'city',
    'الدولة'             : 'country',
    'الجنس'              : 'gender',
    'نوع الطلب'           : 'requestType',
    'تفاصيل الطلب'        : 'requestDetails',
    'ملاحظات'            : 'notes',
    'الوصف'              : 'description',
    'الموقع الإلكتروني'   : 'website',
    'الرابط'             : 'url',
    'وقت الموعد'          : 'appointmentTime',
    'الموعد'             : 'appointmentTime',
    'التقييم'            : 'rating',
    'مستوى الرضا'         : 'satisfactionRating',
    'رقم الهوية'          : 'nationalId',
    'المسمى الوظيفي'      : 'jobTitle',
    'القسم'              : 'department',
    'الشركة'             : 'company',
  };

  if (map[arabicName]) return map[arabicName];

  const wordMap: Record<string, string> = {
    'الاسم': 'name',   'اسم': 'name',
    'رقم': 'number',   'هاتف': 'phone',   'جوال': 'mobile',
    'بريد': 'email',   'إيميل': 'email',
    'عمر': 'age',      'تاريخ': 'date',   'وقت': 'time',
    'عنوان': 'address','مدينة': 'city',
    'نوع': 'type',     'طلب': 'request',
    'تفاصيل': 'details','ملاحظات': 'notes',
    'وصف': 'description','حالة': 'status',
    'الكامل': 'full',  'الإلكتروني': 'electronic',
    'هوية': 'id',      'مستوى': 'level',
    'قسم': 'department','شركة': 'company',
    'تقييم': 'rating', 'رضا': 'satisfaction',
    'رابط': 'url',     'موقع': 'website',
    'مهارات': 'skills','اهتمامات': 'interests',
  };

  const words = arabicName
    .replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FFa-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'field_' + Math.random().toString(36).slice(2, 6);

  const translated = words.map((w, i) => {
    const lower = w.replace(/^ال/, '');
    const eng = wordMap[w] || wordMap[lower] || null;
    if (eng) return i === 0 ? eng : eng.charAt(0).toUpperCase() + eng.slice(1);
    return i === 0 ? 'field' : '';
  }).filter(Boolean);

  if (translated.length > 0 && translated[0] !== 'field') {
    return translated.join('');
  }

  const slug = arabicName
    .replace(/\s+/g, '_')
    .replace(/[^\u0600-\u06FF\u0750-\u077Fa-zA-Z0-9_]/g, '')
    .slice(0, 20) || 'field';

  return 'f_' + slug.replace(/[^\w]/g, '_').slice(0, 15);
}
