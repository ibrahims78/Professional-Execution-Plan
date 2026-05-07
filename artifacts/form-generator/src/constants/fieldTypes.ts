import type { FieldType } from '../types/project';

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text       : 'نص',
  tel        : 'هاتف',
  email      : 'بريد إلكتروني',
  number     : 'رقم',
  url        : 'رابط إلكتروني',
  date       : 'تاريخ',
  time       : 'وقت',
  textarea   : 'نص طويل',
  select     : 'قائمة اختيار',
  radio      : 'أزرار اختيار',
  checkbox   : 'خانة اختيار',
  multiselect: 'اختيار متعدد',
  rating     : 'تقييم بنجوم',
};

export const FIELD_TYPE_ICONS: Record<FieldType, string> = {
  text       : '📝',
  tel        : '📱',
  email      : '📧',
  number     : '🔢',
  url        : '🔗',
  date       : '📅',
  time       : '⏰',
  textarea   : '📄',
  select     : '📋',
  radio      : '🔘',
  checkbox   : '☑️',
  multiselect: '✅',
  rating     : '⭐',
};

export const ALL_FIELD_TYPES: FieldType[] = [
  'text', 'tel', 'email', 'number', 'url',
  'date', 'time', 'textarea',
  'select', 'radio', 'checkbox', 'multiselect', 'rating',
];

/** الأنواع التي تحتاج خيارات (options) */
export const TYPES_WITH_OPTIONS: FieldType[] = ['select', 'radio', 'multiselect'];

/** الأنواع التي تحتاج min/max */
export const TYPES_WITH_RANGE: FieldType[] = ['number', 'date', 'time', 'rating'];
