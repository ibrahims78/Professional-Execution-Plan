import { v4 as uuid } from 'uuid';
import type { N8nNode } from '../../../types/n8n';
import type { ExtraChannel } from '../../../types/project';
import { sanitizeForJson } from '../../sanitizers';

const BASE_X = 1100;

export function buildExtraChannel(channel: ExtraChannel, orgName: string, index = 0): N8nNode {
  const posY = 100 + index * 180;

  const notifText = `=📋 طلب جديد — ${sanitizeForJson(orgName)}\nالرقم: {{ $json.requestNumber }}\nالتاريخ: {{ $json.submissionDate }}\nالوقت: {{ $json.submissionTime }}`;

  switch (channel.type) {
    case 'slack':
      return {
        id         : uuid(),
        name       : `Slack — ${sanitizeForJson(channel.label)}`,
        type       : 'n8n-nodes-base.slack',
        typeVersion: 2,
        position   : [BASE_X, posY],
        parameters : {
          operation   : 'message',
          channel     : channel.config.channel || '#general',
          text        : notifText,
          attachments : [],
          otherOptions: {},
        },
        credentials: {
          slackApi: { id: 'slack-credential', name: channel.credential || 'Slack API' },
        },
      };

    case 'telegram':
      return {
        id         : uuid(),
        name       : `Telegram — ${sanitizeForJson(channel.label)}`,
        type       : 'n8n-nodes-base.telegram',
        typeVersion: 1,
        position   : [BASE_X, posY],
        parameters : {
          operation       : 'sendMessage',
          chatId          : channel.config.chatId || '',
          text            : notifText,
          additionalFields: { parseMode: 'Markdown' },
        },
        credentials: {
          telegramApi: { id: 'telegram-credential', name: channel.credential || 'Telegram Bot' },
        },
      };

    case 'discord':
      return {
        id         : uuid(),
        name       : `Discord — ${sanitizeForJson(channel.label)}`,
        type       : 'n8n-nodes-base.discord',
        typeVersion: 1,
        position   : [BASE_X, posY],
        parameters : {
          operation : 'sendMessage',
          channelId : channel.config.channelId || '',
          content   : `=📋 **طلب جديد — ${sanitizeForJson(orgName)}**\nالرقم: {{ $json.requestNumber }}\nالتاريخ: {{ $json.submissionDate }}`,
        },
        credentials: {
          discordApi: { id: 'discord-credential', name: channel.credential || 'Discord Bot' },
        },
      };

    case 'teams': {
      const teamsBody = JSON.stringify({
        '@type'     : 'MessageCard',
        '@context'  : 'http://schema.org/extensions',
        themeColor  : '2563EB',
        summary     : `طلب جديد — ${sanitizeForJson(orgName)}`,
        sections    : [{
          activityTitle: `📋 طلب جديد — ${sanitizeForJson(orgName)}`,
          activityText : '=الرقم: {{ $json.requestNumber }} | التاريخ: {{ $json.submissionDate }}',
        }],
      });
      return {
        id         : uuid(),
        name       : `Teams — ${sanitizeForJson(channel.label)}`,
        type       : 'n8n-nodes-base.httpRequest',
        typeVersion: 4,
        position   : [BASE_X, posY],
        parameters : {
          method     : 'POST',
          url        : channel.config.webhookUrl || '',
          sendBody   : true,
          contentType: 'json',
          body       : teamsBody,
        },
      };
    }

    case 'sms':
      return {
        id         : uuid(),
        name       : `SMS — ${sanitizeForJson(channel.label)}`,
        type       : 'n8n-nodes-base.twilio',
        typeVersion: 1,
        position   : [BASE_X, posY],
        parameters : {
          operation: 'send',
          from     : channel.config.from || '',
          to       : channel.config.to || '',
          message  : `=طلب جديد — ${sanitizeForJson(orgName)}\nالرقم: {{ $json.requestNumber }}\nالتاريخ: {{ $json.submissionDate }}`,
        },
        credentials: {
          twilioApi: { id: 'twilio-credential', name: channel.credential || 'Twilio Account' },
        },
      };

    case 'whatsapp':
      return {
        id         : uuid(),
        name       : `WhatsApp — ${sanitizeForJson(channel.label)}`,
        type       : 'n8n-nodes-base.twilio',
        typeVersion: 1,
        position   : [BASE_X, posY],
        parameters : {
          operation: 'send',
          from     : `whatsapp:${channel.config.from || ''}`,
          to       : `whatsapp:${channel.config.to || ''}`,
          message  : `=📋 *طلب جديد — ${sanitizeForJson(orgName)}*\n*الرقم:* {{ $json.requestNumber }}\n*التاريخ:* {{ $json.submissionDate }}`,
        },
        credentials: {
          twilioApi: { id: 'twilio-credential', name: channel.credential || 'Twilio Account' },
        },
      };

    case 'webhook':
      return {
        id         : uuid(),
        name       : `Webhook — ${sanitizeForJson(channel.label)}`,
        type       : 'n8n-nodes-base.httpRequest',
        typeVersion: 4,
        position   : [BASE_X, posY],
        parameters : {
          method       : channel.config.method || 'POST',
          url          : channel.config.url || '',
          sendBody     : true,
          bodyParameters: {
            parameters: [
              { name: 'requestNumber', value: '={{ $json.requestNumber }}' },
              { name: 'orgName',       value: sanitizeForJson(orgName) },
              { name: 'date',          value: '={{ $json.submissionDate }}' },
              { name: 'time',          value: '={{ $json.submissionTime }}' },
            ],
          },
        },
      };

    default:
      return {
        id         : uuid(),
        name       : `Extra — ${sanitizeForJson(channel.label)}`,
        type       : 'n8n-nodes-base.noOp',
        typeVersion: 1,
        position   : [BASE_X, posY],
        parameters : {},
      };
  }
}
