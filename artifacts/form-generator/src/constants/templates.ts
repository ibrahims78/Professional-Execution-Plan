import type { FormField } from '../types/project';
import { v4 as uuid } from 'uuid';

export interface Template {
  id       : string;
  name     : string;
  icon     : string;
  orgName  : string;
  fields   : FormField[];
}

const makeField = (
  arabicName: string,
  jsKey: string,
  type: FormField['type'],
  required = true,
  options: string[] = [],
  step = 1,
): FormField => ({
  id         : uuid(),
  arabicName,
  jsKey,
  excelCol   : '',
  type,
  placeholder: '',
  description: '',
  required,
  hidden     : false,
  options,
  validation : required ? ['required'] : [],
  step,
});

export const TEMPLATES: Template[] = [
  {
    id     : 'clinic',
    name   : 'عيادة طبية',
    icon   : '🏥',
    orgName: 'العيادة الطبية',
    fields : [
      makeField('الاسم الكامل', 'fullName', 'text'),
      makeField('رقم الهاتف', 'phone', 'tel'),
      makeField('البريد الإلكتروني', 'email', 'email', false),
      makeField('العمر', 'age', 'number'),
      makeField('الجنس', 'gender', 'select', true, ['ذكر', 'أنثى']),
      makeField('نوع الزيارة', 'visitType', 'select', true, ['كشف جديد', 'متابعة', 'استشارة']),
      makeField('الشكوى الرئيسية', 'complaint', 'textarea'),
    ],
  },
  {
    id     : 'government',
    name   : 'جهة حكومية',
    icon   : '🏛️',
    orgName: 'الجهة الحكومية',
    fields : [
      makeField('الاسم الكامل', 'fullName', 'text'),
      makeField('رقم الهوية الوطنية', 'nationalId', 'text'),
      makeField('رقم الهاتف', 'phone', 'tel'),
      makeField('البريد الإلكتروني', 'email', 'email', false),
      makeField('نوع الطلب', 'requestType', 'select', true, ['شهادة', 'تصريح', 'استفسار', 'شكوى']),
      makeField('تفاصيل الطلب', 'details', 'textarea'),
    ],
  },
  {
    id     : 'education',
    name   : 'مؤسسة تعليمية',
    icon   : '🎓',
    orgName: 'المؤسسة التعليمية',
    fields : [
      makeField('اسم الطالب', 'studentName', 'text'),
      makeField('رقم الهاتف', 'phone', 'tel'),
      makeField('البريد الإلكتروني', 'email', 'email'),
      makeField('الصف الدراسي', 'grade', 'select', true, ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس']),
      makeField('نوع الطلب', 'requestType', 'select', true, ['تسجيل', 'شهادة', 'انتقال', 'استفسار']),
      makeField('ملاحظات', 'notes', 'textarea', false),
    ],
  },
  {
    id     : 'customer_service',
    name   : 'خدمة عملاء',
    icon   : '🏢',
    orgName: 'الشركة',
    fields : [
      makeField('الاسم الكامل', 'fullName', 'text'),
      makeField('رقم الهاتف', 'phone', 'tel'),
      makeField('البريد الإلكتروني', 'email', 'email'),
      makeField('رقم العميل', 'customerId', 'text', false),
      makeField('نوع الطلب', 'requestType', 'select', true, ['شكوى', 'استفسار', 'طلب دعم', 'اقتراح']),
      makeField('وصف المشكلة', 'description', 'textarea'),
      makeField('مستوى الأولوية', 'priority', 'select', true, ['منخفضة', 'متوسطة', 'عالية', 'عاجلة']),
    ],
  },
];
