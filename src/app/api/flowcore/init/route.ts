import { NextRequest, NextResponse } from 'next/server';
import { initializeFlowCore } from '@/lib/flowcore-server';

export async function POST(request: NextRequest) {
  try {
    await initializeFlowCore();
    
    return NextResponse.json({ 
      success: true, 
      message: 'FlowCore initialized successfully' 
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to initialize FlowCore', details: error.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await initializeFlowCore();
    
    return NextResponse.json({ 
      success: true, 
      message: 'FlowCore initialized successfully' 
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to initialize FlowCore', details: error.message },
      { status: 500 }
    );
  }
}