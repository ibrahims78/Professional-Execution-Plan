export interface N8nNode {
  id          : string;
  name        : string;
  type        : string;
  typeVersion : number;
  position    : [number, number];
  parameters  : Record<string, unknown>;
  credentials?: Record<string, { id: string; name: string }>;
}

export interface N8nConnection {
  node : string;
  type : 'main';
  index: number;
}

export interface N8nWorkflow {
  name       : string;
  nodes      : N8nNode[];
  connections: Record<string, { main: N8nConnection[][] }>;
  settings   : {
    executionOrder      : 'v1';
    saveManualExecutions: boolean;
    callerPolicy        : string;
    errorWorkflow?      : string;
  };
  tags: string[];
}
