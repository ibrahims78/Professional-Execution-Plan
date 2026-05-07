import { v4 as uuid } from 'uuid';
import type { N8nNode } from '../../../types/n8n';

export function buildIfNode(): N8nNode {
  return {
    id         : uuid(),
    name       : 'Has User Email?',
    type       : 'n8n-nodes-base.if',
    typeVersion: 2,
    position   : [1120, 300],
    parameters : {
      conditions: {
        options: {
          caseSensitive: false,
          leftValue    : '',
          typeValidation: 'strict',
        },
        conditions: [
          {
            id       : uuid(),
            leftValue: '={{ $json.email }}',
            rightValue: '',
            operator : {
              type      : 'string',
              operation : 'notEmpty',
            },
          },
        ],
        combinator: 'and',
      },
    },
  };
}
