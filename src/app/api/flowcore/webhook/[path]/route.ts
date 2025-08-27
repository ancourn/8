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

export async function POST(
  request: NextRequest,
  { params }: { params: { path: string } }
) {
  try {
    await ensureInitialized();
    
    const path = params.path;
    const data = await request.json();
    
    // Find workflows that have a webhook trigger with this path
    const workflows = Engine.getAllWorkflows();
    const matchingWorkflows = workflows.filter(workflow => {
      const triggerNode = workflow.nodes.find(node => node.id === workflow.trigger);
      return triggerNode?.type === 'webhook' && triggerNode.params?.path === `/${path}`;
    });

    if (matchingWorkflows.length === 0) {
      return NextResponse.json(
        { error: 'No workflow found for this webhook path' },
        { status: 404 }
      );
    }

    // Trigger all matching workflows
    const results = await Promise.allSettled(
      matchingWorkflows.map(workflow => 
        Engine.trigger(workflow.id, { ...data, webhookPath: path })
      )
    );

    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    return NextResponse.json({ 
      success: true,
      message: `Triggered ${successful} workflows${failed > 0 ? `, ${failed} failed` : ''}`,
      triggered: successful,
      failed
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string } }
) {
  try {
    await ensureInitialized();
    
    const path = params.path;
    const { searchParams } = new URL(request.url);
    const data = Object.fromEntries(searchParams);
    
    // Find workflows that have a webhook trigger with this path
    const workflows = Engine.getAllWorkflows();
    const matchingWorkflows = workflows.filter(workflow => {
      const triggerNode = workflow.nodes.find(node => node.id === workflow.trigger);
      return triggerNode?.type === 'webhook' && triggerNode.params?.path === `/${path}`;
    });

    if (matchingWorkflows.length === 0) {
      return NextResponse.json(
        { error: 'No workflow found for this webhook path' },
        { status: 404 }
      );
    }

    // Trigger all matching workflows
    const results = await Promise.allSettled(
      matchingWorkflows.map(workflow => 
        Engine.trigger(workflow.id, { ...data, webhookPath: path })
      )
    );

    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    return NextResponse.json({ 
      success: true,
      message: `Triggered ${successful} workflows${failed > 0 ? `, ${failed} failed` : ''}`,
      triggered: successful,
      failed
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    );
  }
}