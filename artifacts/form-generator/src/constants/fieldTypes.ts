import type { FieldType } from '../types/project';

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text    : 'نص',
  tel     : 'هاتف',
  email   : 'بريد إلكتروني',
  number  : 'رقم',
  date    : 'تاريخ',
  textarea: 'نص طويل',
  select  : 'قائمة اختيار',
  checkbox: 'خانة اختيار',
};

export const FIELD_TYPE_ICONS: Record<FieldType, string> = {
  text    : '📝',
  tel     : '📱',
  email   : '📧',
  number  : '🔢',
  date    : '📅',
  textarea: '📄',
  select  : '📋',
  checkbox: '☑️',
};

export const ALL_FIELD_TYPES: FieldType[] = [
  'text', 'tel', 'email', 'number', 'date', 'textarea', 'select', 'checkbox'
];
