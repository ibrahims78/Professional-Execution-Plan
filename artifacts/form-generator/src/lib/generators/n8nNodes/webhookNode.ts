import { v4 as uuid } from 'uuid';
import type { N8nNode } from '../../../types/n8n';

export function buildWebhookNode(webhookPath: string): N8nNode {
  return {
    id         : uuid(),
    name       : 'Webhook Trigger',
    type       : 'n8n-nodes-base.webhook',
    typeVersion: 2,
    position   : [240, 300],
    parameters : {
      httpMethod      : 'POST',
      path            : webhookPath,
      responseMode    : 'responseNode',
      options         : {
        allowedOrigins: '*',
      },
    },
  };
}
