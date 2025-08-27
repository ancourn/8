import { NodeContext, NodeExecutor } from '../sdk';

export class JavaScriptNode extends NodeExecutor {
  async execute(context: NodeContext): Promise<any> {
    const { input, env } = context;
    const { code } = input;

    if (!code) {
      throw new Error('JavaScript code is required');
    }

    try {
      // Create a safe execution context
      const safeContext = {
        input,
        env,
        console: {
          log: (...args: any[]) => console.log('[JS Node]', ...args),
          error: (...args: any[]) => console.error('[JS Node]', ...args),
        },
        require: (module: string) => {
          // Only allow safe modules
          const allowedModules = ['lodash', 'moment', 'uuid'];
          if (!allowedModules.includes(module)) {
            throw new Error(`Module '${module}' is not allowed`);
          }
          // For now, just return a mock object since we can't use require
          return { default: {} };
        },
      };

      // Create a function from the code
      const func = new Function('context', `
        "use strict";
        try {
          ${code}
          return context.input;
        } catch (error) {
          return {
            error: error.message,
            stack: error.stack
          };
        }
      `);

      const result = func(safeContext);
      
      return {
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        stack: error.stack,
      };
    }
  }
}

export const JavaScriptNodeExecutor = new JavaScriptNode();