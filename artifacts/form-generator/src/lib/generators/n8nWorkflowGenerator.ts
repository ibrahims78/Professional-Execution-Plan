import type { ProjectConfig } from '../../types/project';
import type { N8nWorkflow, N8nNode } from '../../types/n8n';
import { buildWebhookNode }   from './n8nNodes/webhookNode';
import { buildCodeNode }      from './n8nNodes/codeNode';
import { buildSheetsNode }    from './n8nNodes/sheetsNode';
import { buildGmailNode }     from './n8nNodes/gmailNode';
import { buildIfNode }        from './n8nNodes/ifNode';
import { buildRespondNode }   from './n8nNodes/respondNode';
import { buildExtraChannel }  from './n8nNodes/extraChannels';
import { sanitizeForJson }    from '../sanitizers';

function buildConnections(
  nodes        : N8nNode[],
  extraNodes   : N8nNode[],
  hasUserEmail : boolean,
): N8nWorkflow['connections'] {
  const conn: N8nWorkflow['connections'] = {};
  const find = (name: string) => nodes.find(n => n.name === name)?.name || name;

  conn[find('Webhook Trigger')] = {
    main: [[{ node: find('Validate & Enrich'), type: 'main', index: 0 }]],
  };

  conn[find('Validate & Enrich')] = {
    main: [[{ node: find('Save to Google Sheets'), type: 'main', index: 0 }]],
  };

  conn[find('Save to Google Sheets')] = {
    main: [[{ node: find('Admin Notification'), type: 'main', index: 0 }]],
  };

  /* Admin Notification fans out to:
     1. IF node (core flow)
     2. All extra channel nodes (parallel notifications) */
  const adminTargets: Array<{ node: string; type: string; index: number }> = [
    { node: find('Has User Email?'), type: 'main', index: 0 },
    ...extraNodes.map(n => ({ node: n.name, type: 'main', index: 0 })),
  ];

  conn[find('Admin Notification')] = {
    main: [adminTargets],
  };

  if (hasUserEmail) {
    conn[find('Has User Email?')] = {
      main: [
        [{ node: find('User Confirmation'), type: 'main', index: 0 }],
        [{ node: find('Respond Success'),   type: 'main', index: 0 }],
      ],
    };
    conn[find('User Confirmation')] = {
      main: [[{ node: find('Respond Success'), type: 'main', index: 0 }]],
    };
  } else {
    conn[find('Has User Email?')] = {
      main: [
        [],
        [{ node: find('Respond Success'), type: 'main', index: 0 }],
      ],
    };
  }

  return conn;
}

export function generateN8nWorkflow(config: ProjectConfig): N8nWorkflow {
  const { orgName, fields, n8n } = config;
  const visibleFields = fields.filter(f => !f.hidden);
  const hasEmail = fields.some(f => f.type === 'email' && !f.hidden);

  const webhookNode  = buildWebhookNode(n8n.webhookPath);
  const codeNode     = buildCodeNode(fields, n8n.timezone);
  const sheetsNode   = buildSheetsNode(n8n, visibleFields);
  const adminEmail   = buildGmailNode('admin', orgName, n8n, config);
  const ifNode       = buildIfNode();
  const userEmail    = buildGmailNode('user',  orgName, n8n, config);
  const respondNode  = buildRespondNode();

  const coreNodes: N8nNode[] = [
    webhookNode,
    codeNode,
    sheetsNode,
    adminEmail,
    ifNode,
    ...(n8n.enableUserEmail ? [userEmail] : []),
    respondNode,
  ];

  const extraNodes: N8nNode[] = n8n.extraChannels.map((ch, i) =>
    buildExtraChannel(ch, orgName, i)
  );

  const allNodes = [...coreNodes, ...extraNodes];
  const connections = buildConnections(allNodes, extraNodes, n8n.enableUserEmail && hasEmail);

  return {
    name: `نماذج طلبات — ${sanitizeForJson(orgName)}`,
    nodes: allNodes,
    connections,
    settings: {
      executionOrder      : 'v1',
      saveManualExecutions: true,
      callerPolicy        : 'workflowsFromSameOwner',
    },
    tags: ['forms', 'requests', sanitizeForJson(orgName)],
  };
}
