import { v4 as uuid } from 'uuid';
import type { N8nNode } from '../../../types/n8n';
import type { N8nConfig, FormField } from '../../../types/project';

export function buildSheetsNode(n8n: N8nConfig, fields: FormField[]): N8nNode {
  const FIXED_PREFIX = [
    { column: 'A', fieldKey: 'requestNumber' },
    { column: 'B', fieldKey: 'submissionDate' },
    { column: 'C', fieldKey: 'submissionTime' },
  ];

  const userColumns = fields.map((f, i) => ({
    column  : String.fromCharCode(68 + i),
    fieldKey: f.jsKey,
  }));

  const lastColIdx = 68 + fields.length;
  const FIXED_SUFFIX = [
    { column: String.fromCharCode(lastColIdx), fieldKey: 'status' },
  ];

  const allColumns = [...FIXED_PREFIX, ...userColumns, ...FIXED_SUFFIX];

  const columnMappings = allColumns
    .filter(c => c.fieldKey)
    .map(c => ({
      column: c.column,
      value : `={{ $json.${c.fieldKey} }}`,
    }));

  return {
    id         : uuid(),
    name       : 'Save to Google Sheets',
    type       : 'n8n-nodes-base.googleSheets',
    typeVersion: 4,
    position   : [680, 300],
    parameters : {
      operation: 'append',
      documentId: {
        value: n8n.spreadsheetId || '__SPREADSHEET_ID__',
        mode : 'id',
      },
      sheetName: {
        value: n8n.sheetName,
        mode : 'name',
      },
      columns: {
        mappingMode: 'defineBelow',
        value      : columnMappings,
      },
      options: {},
    },
    credentials: {
      googleSheetsOAuth2Api: {
        id  : 'sheets-credential',
        name: n8n.sheetsCredential,
      },
    },
  };
}
