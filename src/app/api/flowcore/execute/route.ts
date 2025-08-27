import { NextRequest, NextResponse } from 'next/server';
import { Engine } from '@/flowcore/core/engine';

export async function POST(request: NextRequest) {
  try {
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