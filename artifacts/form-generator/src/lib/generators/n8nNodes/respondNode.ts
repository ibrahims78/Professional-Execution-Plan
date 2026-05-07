import { v4 as uuid } from 'uuid';
import type { N8nNode } from '../../../types/n8n';

export function buildRespondNode(): N8nNode {
  return {
    id         : uuid(),
    name       : 'Respond Success',
    type       : 'n8n-nodes-base.respondToWebhook',
    typeVersion: 1,
    position   : [1340, 300],
    parameters : {
      respondWith: 'json',
      responseBody: '={"status":"success","message":"تم استلام طلبك بنجاح","requestNumber":"{{ $json.requestNumber }}"}',
      options: {
        responseCode   : 200,
        responseHeaders: {
          entries: [
            { name: 'Access-Control-Allow-Origin',  value: '*' },
            { name: 'Access-Control-Allow-Methods', value: 'POST, OPTIONS' },
            { name: 'Access-Control-Allow-Headers', value: 'Content-Type, Accept' },
          ],
        },
      },
    },
  };
}
