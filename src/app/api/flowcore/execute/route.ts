import { NextRequest, NextResponse } from 'next/server';
import { initializeFlowCore, Engine } from '@/lib/flowcore-server';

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
    
    const { workflowId, data } = await request.json();
    
    if (!workflowId) {
      return NextResponse.json(
        { error: 'Workflow ID is required' },
        { status: 400 }
      );
    }

    await Engine.trigger(workflowId, data || {});
    
    return NextResponse.json({ 
      success: true, 
      message: `Workflow ${workflowId} triggered successfully`
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to trigger workflow' },
      { status: 500 }
    );
  }
}