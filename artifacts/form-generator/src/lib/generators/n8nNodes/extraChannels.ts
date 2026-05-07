import { v4 as uuid } from 'uuid';
import type { N8nNode } from '../../../types/n8n';
import type { ExtraChannel } from '../../../types/project';
import { sanitizeForJson } from '../../sanitizers';

export function buildExtraChannel(channel: ExtraChannel, orgName: string): N8nNode {
  switch (channel.type) {
    case 'slack':
      return {
        id         : uuid(),
        name       : `Slack — ${channel.label}`,
        type       : 'n8n-nodes-base.slack',
        typeVersion: 2,
        position   : [900, 520],
        parameters : {
          operation: 'message',
          channel  : channel.config.channel || '#general',
          text     : `=📋 *طلب جديد — ${sanitizeForJson(orgName)}*\nالرقم: {{ $json.requestNumber }}\nالتاريخ: {{ $json.submissionDate }}`,
          attachments: [],
          otherOptions: {},
        },
        credentials: {
          slackApi: {
            id  : 'slack-credential',
            name: channel.credential,
          },
        },
      };

    case 'telegram':
      return {
        id         : uuid(),
        name       : `Telegram — ${channel.label}`,
        type       : 'n8n-nodes-base.telegram',
        typeVersion: 1,
        position   : [900, 520],
        parameters : {
          operation: 'sendMessage',
          chatId   : channel.config.chatId || '',
          text     : `=📋 *طلب جديد — ${sanitizeForJson(orgName)}*\nالرقم: {{ $json.requestNumber }}\nالتاريخ: {{ $json.submissionDate }}`,
          additionalFields: { parseMode: 'Markdown' },
        },
        credentials: {
          telegramApi: {
            id  : 'telegram-credential',
            name: channel.credential,
          },
        },
      };

    case 'webhook':
      return {
        id         : uuid(),
        name       : `Custom Webhook — ${channel.label}`,
        type       : 'n8n-nodes-base.httpRequest',
        typeVersion: 4,
        position   : [900, 520],
        parameters : {
          method : channel.config.method || 'POST',
          url    : channel.config.url || '',
          sendBody: true,
          bodyParameters: {
            parameters: [
              { name: 'requestNumber', value: '={{ $json.requestNumber }}' },
              { name: 'orgName',       value: orgName },
              { name: 'date',          value: '={{ $json.submissionDate }}' },
            ],
          },
        },
      };

    default:
      return {
        id         : uuid(),
        name       : `Extra Channel — ${channel.label}`,
        type       : 'n8n-nodes-base.noOp',
        typeVersion: 1,
        position   : [900, 520],
        parameters : {},
      };
  }
}
