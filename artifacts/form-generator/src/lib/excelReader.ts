import * as XLSX from 'xlsx';
import { guessFieldType, arabicToJsKey } from './fieldGuesser';
import { v4 as uuid } from 'uuid';
import type { FormField } from '../types/project';

export interface ExcelReadResult {
  sheetName         : string;
  totalColumns      : number;
  fields            : FormField[];
  warnings          : string[];
  suggestedSheetName: string;
}

const AUTO_COLUMNS = [
  'رقم الطلب', 'تاريخ الإرسال', 'وقت الإرسال',
  'الحالة', 'ملاحظات المسؤول', 'تاريخ آخر تحديث',
  'حالة', 'الحالة الحالية',
];

export async function readExcelFile(file: File): Promise<ExcelReadResult> {
  const buffer   = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellText: true });

  if (!workbook.SheetNames.length) {
    throw new Error('الملف لا يحتوي على ورقات بيانات');
  }

  const warnings  : string[] = [];
  const sheetName  = workbook.SheetNames[0];
  const worksheet  = workbook.Sheets[sheetName];

  if (!worksheet['!ref']) {
    throw new Error('الملف فارغ أو لا يحتوي على بيانات');
  }

  const range   = XLSX.utils.decode_range(worksheet['!ref']);
  const fields  : FormField[] = [];
  const usedKeys: Set<string> = new Set();

  for (let col = range.s.c; col <= range.e.c; col++) {
    const cell = worksheet[XLSX.utils.encode_cell({ r: 0, c: col })];
    if (!cell?.v) {
      warnings.push(`العمود ${XLSX.utils.encode_col(col)}: لا يوجد عنوان — تم تجاهله`);
      continue;
    }

    const arabicName = String(cell.v).trim();

    const isAutoCol = AUTO_COLUMNS.some(ac =>
      arabicName.includes(ac.split(' ')[0]) && arabicName.length < 20
    );

    if (isAutoCol) {
      warnings.push(`"${arabicName}": سيُضاف تلقائياً بواسطة n8n — تم تجاهله`);
      continue;
    }

    let jsKey    = arabicToJsKey(arabicName);
    let counter  = 2;
    while (usedKeys.has(jsKey)) jsKey = `${jsKey}${counter++}`;
    usedKeys.add(jsKey);

    const samples: string[] = [];
    for (let row = 1; row <= Math.min(5, range.e.r); row++) {
      const sc = worksheet[XLSX.utils.encode_cell({ r: row, c: col })];
      if (sc?.v) samples.push(String(sc.v));
    }

    fields.push({
      id         : uuid(),
      arabicName,
      jsKey,
      excelCol   : XLSX.utils.encode_col(col),
      type       : guessFieldType(arabicName, samples),
      placeholder: '',
      description: '',
      required   : true,
      hidden     : false,
      options    : [],
      validation : ['required'],
      step       : 1,
    });
  }

  if (fields.length === 0) {
    throw new Error('لم يتم العثور على حقول صالحة في الملف');
  }

  return {
    sheetName,
    totalColumns      : range.e.c - range.s.c + 1,
    fields,
    warnings,
    suggestedSheetName: `سجل الطلبات — ${sheetName}`,
  };
}
