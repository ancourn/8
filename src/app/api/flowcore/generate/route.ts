import { NextRequest, NextResponse } from 'next/server';
import { initializeFlowCore, Engine, WorkflowDB } from '@/lib/flowcore-server';
import { WorkflowGenerator } from '@/flowcore/ai/generator';

// Initialize FlowCore on first request
let initialized = false;
async function ensureInitialized() {
  if (!initialized) {
    await initializeFlowCore();
    initialized = true;
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureInitialized();
    
    const { prompt } = await request.json();
    
    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const generatedWorkflow = await WorkflowGenerator.generateWorkflow(prompt);
    
    // Register the generated workflow
    Engine.register(generatedWorkflow);
    
    return NextResponse.json({ 
      success: true, 
      workflow: generatedWorkflow
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to generate workflow', details: error.message },
      { status: 500 }
    );
  }
}