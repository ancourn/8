import { Engine } from '@/flowcore/core/engine';
import { worker } from '@/flowcore/workers/worker';
import { WorkflowDB } from '@/flowcore/core/database';

// Initialize FlowCore on the server side
let initialized = false;

export async function initializeFlowCore() {
  if (initialized) return;
  
  try {
    // Initialize database and load workflows
    await Engine.initializeFromDatabase();
    
    // Start the worker (in a real app, this might be a separate process)
    // For now, we'll just log that it's available
    console.log('👷 FlowCore worker is ready');
    
    initialized = true;
    console.log('✅ FlowCore server initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize FlowCore:', error);
    throw error;
  }
}

export { Engine, WorkflowDB };