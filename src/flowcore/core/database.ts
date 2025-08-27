import { db } from '@/lib/db';
import { Workflow, Execution } from '@prisma/client';

export interface WorkflowWithDetails extends Workflow {
  executions?: Execution[];
}

export class WorkflowDatabase {
  async createWorkflow(
    workflowData: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'> & { definition: any }
  ): Promise<Workflow> {
    const workflow = await db.workflow.create({
      data: {
        ...workflowData,
        definition: JSON.stringify(workflowData.definition),
      },
    });
    return workflow;
  }

  async getWorkflow(id: string): Promise<Workflow | null> {
    return await db.workflow.findUnique({
      where: { id },
      include: { executions: true },
    });
  }

  async getAllWorkflows(authorId?: string): Promise<Workflow[]> {
    const where = authorId ? { authorId } : {};
    return await db.workflow.findMany({
      where,
      include: { executions: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateWorkflow(
    id: string,
    updates: Partial<Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>> & { definition?: any }
  ): Promise<Workflow> {
    const data: any = { ...updates };
    if (updates.definition) {
      data.definition = JSON.stringify(updates.definition);
    }
    
    return await db.workflow.update({
      where: { id },
      data,
    });
  }

  async deleteWorkflow(id: string): Promise<Workflow> {
    return await db.workflow.delete({
      where: { id },
    });
  }

  async createExecution(
    executionData: Omit<Execution, 'id' | 'startedAt' | 'completedAt'> & { input: any; output?: any }
  ): Promise<Execution> {
    return await db.execution.create({
      data: {
        ...executionData,
        input: JSON.stringify(executionData.input),
        output: executionData.output ? JSON.stringify(executionData.output) : null,
      },
    });
  }

  async updateExecution(
    id: string,
    updates: Partial<Omit<Execution, 'id' | 'startedAt'>> & { output?: any }
  ): Promise<Execution> {
    const data: any = { ...updates };
    if (updates.output !== undefined) {
      data.output = updates.output ? JSON.stringify(updates.output) : null;
    }
    data.completedAt = new Date();
    
    return await db.execution.update({
      where: { id },
      data,
    });
  }

  async getExecution(id: string): Promise<Execution | null> {
    return await db.execution.findUnique({
      where: { id },
      include: { workflow: true },
    });
  }

  async getWorkflowExecutions(workflowId: string): Promise<Execution[]> {
    return await db.execution.findMany({
      where: { workflowId },
      orderBy: { startedAt: 'desc' },
    });
  }

  async loadWorkflowsIntoEngine(): Promise<void> {
    const workflows = await this.getAllWorkflows();
    const { Engine } = await import('./engine');
    
    for (const workflow of workflows) {
      if (workflow.isActive) {
        try {
          const definition = JSON.parse(workflow.definition);
          Engine.register({
            ...definition,
            id: workflow.id,
            name: workflow.name,
            description: workflow.description,
          });
        } catch (error) {
          console.error(`Failed to load workflow ${workflow.id}:`, error);
        }
      }
    }
  }
}

export const WorkflowDB = new WorkflowDatabase();