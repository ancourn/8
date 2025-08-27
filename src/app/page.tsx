'use client';

import { useState } from 'react';
import { WorkflowBuilder } from '@/components/workflow/WorkflowBuilder';
import { toast } from 'sonner';

export default function Home() {
  const [workflows, setWorkflows] = useState<any[]>([]);

  const handleSaveWorkflow = async (workflow: any) => {
    try {
      const response = await fetch('/api/flowcore/workflows', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(workflow),
      });

      if (response.ok) {
        const result = await response.json();
        setWorkflows(prev => [...prev, result.workflow]);
        toast.success('Workflow saved successfully!');
      } else {
        toast.error('Failed to save workflow');
      }
    } catch (error) {
      toast.error('Failed to save workflow');
    }
  };

  const handleExecuteWorkflow = async (workflowId: string) => {
    try {
      const response = await fetch('/api/flowcore/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ workflowId, data: { timestamp: new Date().toISOString() } }),
      });

      if (response.ok) {
        toast.success('Workflow execution started!');
      } else {
        toast.error('Failed to execute workflow');
      }
    } catch (error) {
      toast.error('Failed to execute workflow');
    }
  };

  const handleGenerateWithAI = async (prompt: string) => {
    try {
      const response = await fetch('/api/flowcore/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      if (response.ok) {
        const result = await response.json();
        toast.success('Workflow generated successfully!');
        
        // Save the generated workflow
        await handleSaveWorkflow(result.workflow);
      } else {
        toast.error('Failed to generate workflow');
      }
    } catch (error) {
      toast.error('Failed to generate workflow');
    }
  };

  return (
    <div className="h-screen">
      <WorkflowBuilder
        onSave={handleSaveWorkflow}
        onExecute={handleExecuteWorkflow}
        onGenerate={handleGenerateWithAI}
      />
    </div>
  );
}