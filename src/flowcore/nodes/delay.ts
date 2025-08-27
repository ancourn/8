import { NodeContext, NodeExecutor } from '../sdk';

export class DelayNode extends NodeExecutor {
  async execute(context: NodeContext): Promise<any> {
    const { input } = context;
    const { duration = 1000 } = input;

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: `Delayed for ${duration}ms`,
          timestamp: new Date().toISOString(),
        });
      }, duration);
    });
  }
}

export const DelayNodeExecutor = new DelayNode();