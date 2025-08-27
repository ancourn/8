'use client';

import { useState } from 'react';
import { WorkflowBuilder } from '@/components/workflow/WorkflowBuilder';
import { Engine } from '@/flowcore/core/engine';
import { WorkflowGenerator } from '@/flowcore/ai/generator';
import { toast } from 'sonner';

export default function Home() {
  const [workflows, setWorkflows] = useState<any[]>([]);

  const handleSaveWorkflow = (workflow: any) => {
    try {
      Engine.register(workflow);
      setWorkflows(prev => [...prev, workflow]);
      toast.success('Workflow saved successfully!');
    } catch (error) {
      toast.error('Failed to save workflow');
    }
  };

  const handleExecuteWorkflow = (workflowId: string) => {
    try {
      Engine.trigger(workflowId, { timestamp: new Date().toISOString() });
      toast.success('Workflow execution started!');
    } catch (error) {
      toast.error('Failed to execute workflow');
    }
  };

  const handleGenerateWithAI = async (prompt: string) => {
    try {
      const generatedWorkflow = await WorkflowGenerator.generateWorkflow(prompt);
      toast.success('Workflow generated successfully!');
      
      // Here you would typically update the UI with the generated workflow
      console.log('Generated workflow:', generatedWorkflow);
      
      // For now, let's register it
      Engine.register(generatedWorkflow);
      setWorkflows(prev => [...prev, generatedWorkflow]);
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