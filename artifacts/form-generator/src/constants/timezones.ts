export interface TimezoneOption {
  value: string;
  label: string;
}

export const TIMEZONES: TimezoneOption[] = [
  { value: 'Asia/Damascus',    label: 'دمشق (GMT+3)' },
  { value: 'Asia/Riyadh',     label: 'الرياض (GMT+3)' },
  { value: 'Asia/Dubai',      label: 'دبي (GMT+4)' },
  { value: 'Asia/Kuwait',     label: 'الكويت (GMT+3)' },
  { value: 'Asia/Bahrain',    label: 'البحرين (GMT+3)' },
  { value: 'Asia/Qatar',      label: 'قطر (GMT+3)' },
  { value: 'Asia/Muscat',     label: 'مسقط (GMT+4)' },
  { value: 'Asia/Baghdad',    label: 'بغداد (GMT+3)' },
  { value: 'Africa/Cairo',    label: 'القاهرة (GMT+2/3)' },
  { value: 'Africa/Tunis',    label: 'تونس (GMT+1)' },
  { value: 'Africa/Algiers',  label: 'الجزائر (GMT+1)' },
  { value: 'Africa/Casablanca', label: 'الدار البيضاء (GMT+1)' },
  { value: 'Africa/Tripoli',  label: 'طرابلس (GMT+2)' },
  { value: 'Asia/Amman',      label: 'عمّان (GMT+3)' },
  { value: 'Asia/Beirut',     label: 'بيروت (GMT+3)' },
  { value: 'Asia/Jerusalem',  label: 'القدس (GMT+3)' },
  { value: 'Africa/Khartoum', label: 'الخرطوم (GMT+2)' },
  { value: 'Africa/Mogadishu', label: 'مقديشو (GMT+3)' },
  { value: 'Asia/Aden',       label: 'عدن (GMT+3)' },
  { value: 'UTC',             label: 'UTC (توقيت عالمي)' },
];
