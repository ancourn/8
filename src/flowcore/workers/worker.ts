import { Worker } from 'bullmq';
import { createClient } from 'redis';
import { Engine } from '../core/engine';
import { NodeRegistry } from '../sdk';
import { HttpNode } from '../nodes/http';
import { DelayNodeExecutor } from '../nodes/delay';
import { SlackNode } from '../nodes/slack';
import { JavaScriptNodeExecutor } from '../nodes/javascript';

// Register built-in nodes
NodeRegistry.register('http-request', HttpNode);
NodeRegistry.register('delay', DelayNodeExecutor);
NodeRegistry.register('slack-send-message', SlackNode);
NodeRegistry.register('javascript', JavaScriptNodeExecutor);

const connection = createClient({ url: process.env.REDIS_URL || 'redis://127.0.0.1:6379' });

const worker = new Worker('workflows', async (job) => {
  const { workflowId, data } = job.data;
  const workflow = Engine.getWorkflow(workflowId);
  
  if (!workflow) {
    throw new Error(`Workflow not found: ${workflowId}`);
  }

  console.log(`🔧 Executing workflow: ${workflow.name}`);
  
  let currentInput = data;
  let currentNode = workflow.nodes.find(node => node.id === workflow.trigger);
  
  if (!currentNode) {
    throw new Error(`Trigger node not found: ${workflow.trigger}`);
  }

  const executedNodes = new Set<string>();
  
  while (currentNode && !executedNodes.has(currentNode.id)) {
    executedNodes.add(currentNode.id);
    
    console.log(`🔧 Executing node: ${currentNode.type} (${currentNode.id})`);
    
    try {
      const executor = NodeRegistry.get(currentNode.type);
      if (!executor) {
        throw new Error(`Unknown node type: ${currentNode.type}`);
      }

      const context = {
        input: { ...currentInput, ...currentNode.params },
        secrets: {},
        env: process.env,
      };

      const result = await executor.execute(context);
      
      // Store the result for the next node
      currentInput = {
        ...currentInput,
        [currentNode.id]: result,
        lastResult: result,
      };

      console.log(`✅ Node executed successfully: ${currentNode.id}`);

      // Find next node
      if (currentNode.next) {
        currentNode = workflow.nodes.find(node => node.id === currentNode.next);
      } else {
        currentNode = null;
      }
      
    } catch (error: any) {
      console.error(`❌ Node execution failed: ${currentNode.id}`, error.message);
      throw error;
    }
  }

  console.log(`✅ Workflow completed: ${workflow.name}`);
  return currentInput;
}, { 
  connection,
  concurrency: 5,
  limiter: {
    max: 10,
    duration: 1000,
  },
});

worker.on('completed', (job) => {
  console.log(`✅ Job completed: ${job.id}`);
});

worker.on('failed', (job, err) => {
  console.error(`❌ Job failed: ${job.id}`, err.message);
});

console.log('👷 FlowCore Worker listening for jobs...');

export { worker };