import { Job, Queue, Worker } from 'bullmq';
import { createClient } from 'redis';
import { WorkflowDB } from './database';

const connection = createClient({ url: process.env.REDIS_URL || 'redis://127.0.0.1:6379' });

export interface Node {
  id: string;
  type: string;
  params: Record<string, any>;
  next?: string;
}

export interface Workflow {
  id: string;
  name: string;
  nodes: Node[];
  trigger: string;
  description?: string;
  authorId?: string;
}

class FlowCoreEngine {
  queue: Queue;
  workflows: Map<string, Workflow> = new Map();
  
  constructor() {
    this.queue = new Queue('workflows', { connection });
  }

  async register(workflow: Workflow) {
    this.workflows.set(workflow.id, workflow);
    console.log(`✅ Workflow registered: ${workflow.id}`);
    
    // Save to database if it has an authorId
    if (workflow.authorId) {
      try {
        await WorkflowDB.updateWorkflow(workflow.id, {
          name: workflow.name,
          description: workflow.description,
          definition: workflow,
          trigger: workflow.trigger,
        });
      } catch (error) {
        console.error(`Failed to save workflow ${workflow.id} to database:`, error);
      }
    }
  }

  async trigger(workflowId: string, data: any) {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) throw new Error("Workflow not found");
    
    // Create execution record
    if (workflow.authorId) {
      try {
        await WorkflowDB.createExecution({
          workflowId,
          status: 'pending',
          input: data,
        });
      } catch (error) {
        console.error(`Failed to create execution record:`, error);
      }
    }
    
    await this.queue.add('execute', { workflowId, data });
    console.log(`⚡ Triggered: ${workflowId}`);
  }

  getWorkflow(workflowId: string): Workflow | undefined {
    return this.workflows.get(workflowId);
  }

  getAllWorkflows(): Workflow[] {
    return Array.from(this.workflows.values());
  }

  async initializeFromDatabase() {
    try {
      await WorkflowDB.loadWorkflowsIntoEngine();
      console.log('✅ Workflows loaded from database');
    } catch (error) {
      console.error('Failed to load workflows from database:', error);
    }
  }
}

export const Engine = new FlowCoreEngine();