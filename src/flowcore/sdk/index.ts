export interface NodeContext {
  input: any;
  secrets: Record<string, string>;
  env: Record<string, string>;
}

export type NodeType = 'trigger' | 'action' | 'transform';

export interface BaseNode {
  name: string;
  type: NodeType;
  description: string;
  inputs: Record<string, string>;
  outputs: Record<string, string>;
  icon?: string;
  category?: string;
}

export abstract class NodeExecutor {
  abstract execute(context: NodeContext): Promise<any>;
}

export interface NodeRegistry {
  register(type: string, executor: NodeExecutor): void;
  get(type: string): NodeExecutor | undefined;
  getAll(): Map<string, NodeExecutor>;
}

class DefaultNodeRegistry implements NodeRegistry {
  private executors: Map<string, NodeExecutor> = new Map();

  register(type: string, executor: NodeExecutor): void {
    this.executors.set(type, executor);
    console.log(`📦 Node registered: ${type}`);
  }

  get(type: string): NodeExecutor | undefined {
    return this.executors.get(type);
  }

  getAll(): Map<string, NodeExecutor> {
    return this.executors;
  }
}

export const NodeRegistry = new DefaultNodeRegistry();