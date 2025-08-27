import { NextRequest, NextResponse } from 'next/server';
import { initializeFlowCore, Engine, WorkflowDB } from '@/lib/flowcore-server';

// Initialize FlowCore on first request
let initialized = false;
async function ensureInitialized() {
  if (!initialized) {
    await initializeFlowCore();
    initialized = true;
  }
}

export async function GET(request: NextRequest) {
  try {
    await ensureInitialized();
    
    const { searchParams } = new URL(request.url);
    const authorId = searchParams.get('authorId');
    
    if (authorId) {
      // Get workflows from database for specific author
      const workflows = await WorkflowDB.getAllWorkflows(authorId);
      return NextResponse.json({ workflows });
    } else {
      // Get all in-memory workflows
      const workflows = Engine.getAllWorkflows();
      return NextResponse.json({ workflows });
    }
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch workflows' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureInitialized();
    
    const workflow = await request.json();
    
    // Validate workflow structure
    if (!workflow.id || !workflow.nodes || !workflow.trigger) {
      return NextResponse.json(
        { error: 'Invalid workflow structure' },
        { status: 400 }
      );
    }

    // If authorId is provided, save to database
    if (workflow.authorId) {
      const savedWorkflow = await WorkflowDB.createWorkflow(workflow);
      Engine.register({ ...workflow, id: savedWorkflow.id });
      
      return NextResponse.json({ 
        success: true, 
        workflow: savedWorkflow
      });
    } else {
      // Just register in memory
      Engine.register(workflow);
      
      return NextResponse.json({ 
        success: true, 
        workflow: { ...workflow, registered: true }
      });
    }
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to register workflow' },
      { status: 500 }
    );
  }
}