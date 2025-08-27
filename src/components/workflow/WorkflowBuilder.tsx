'use client';

import React, { useCallback, useState } from 'react';
import ReactFlow, {
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  NodeTypes,
  MiniMap,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

import { Plus, Save, Play, Bot, Settings } from 'lucide-react';

// Custom node component
const CustomNode = ({ data, type }: { data: any; type: string }) => {
  const getNodeColor = (nodeType: string) => {
    switch (nodeType) {
      case 'webhook': return 'bg-blue-500';
      case 'http-request': return 'bg-green-500';
      case 'slack-send-message': return 'bg-purple-500';
      case 'javascript': return 'bg-yellow-500';
      case 'delay': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getNodeIcon = (nodeType: string) => {
    switch (nodeType) {
      case 'webhook': return '🔗';
      case 'http-request': return '🌐';
      case 'slack-send-message': return '💬';
      case 'javascript': return '📝';
      case 'delay': return '⏱️';
      default: return '⚙️';
    }
  };

  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-white border-2 border-gray-200 min-w-[200px]">
      <div className="flex items-center">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm ${getNodeColor(type)}`}>
          {getNodeIcon(type)}
        </div>
        <div className="ml-2">
          <div className="font-bold text-sm">{data.label}</div>
          <div className="text-xs text-gray-500">{type}</div>
        </div>
      </div>
    </div>
  );
};

const nodeTypes: NodeTypes = {
  custom: CustomNode,
};

interface WorkflowBuilderProps {
  onSave?: (workflow: any) => void;
  onExecute?: (workflowId: string) => void;
  onGenerate?: (prompt: string) => void;
}

export const WorkflowBuilder: React.FC<WorkflowBuilderProps> = ({
  onSave,
  onExecute,
  onGenerate,
}) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [workflowName, setWorkflowName] = useState('');
  const [workflowDescription, setWorkflowDescription] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [selectedNodeType, setSelectedNodeType] = useState('webhook');
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [nodeParams, setNodeParams] = useState<Record<string, any>>({});

  const availableNodeTypes = [
    { value: 'webhook', label: 'Webhook', description: 'HTTP webhook trigger' },
    { value: 'http-request', label: 'HTTP Request', description: 'Make HTTP requests' },
    { value: 'slack-send-message', label: 'Slack Message', description: 'Send Slack messages' },
    { value: 'javascript', label: 'JavaScript', description: 'Execute JavaScript code' },
    { value: 'delay', label: 'Delay', description: 'Add time delay' },
  ];

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const addNode = () => {
    const newNode: Node = {
      id: `node-${Date.now()}`,
      type: 'custom',
      position: { x: 100 + nodes.length * 50, y: 100 + nodes.length * 50 },
      data: { 
        label: selectedNodeType,
        params: getDefaultParams(selectedNodeType),
      },
    };

    setNodes((nds) => [...nds, newNode]);
  };

  const getDefaultParams = (nodeType: string): Record<string, any> => {
    switch (nodeType) {
      case 'webhook':
        return { path: '/webhook', method: 'POST' };
      case 'http-request':
        return { url: 'https://api.example.com', method: 'GET' };
      case 'slack-send-message':
        return { channel: 'general', text: 'Hello from FlowCore!' };
      case 'javascript':
        return { code: '// Your JavaScript code here\nreturn input;' };
      case 'delay':
        return { duration: 1000 };
      default:
        return {};
    }
  };

  const saveWorkflow = () => {
    const workflow = {
      id: `workflow-${Date.now()}`,
      name: workflowName || 'Untitled Workflow',
      description: workflowDescription,
      nodes: nodes.map(node => ({
        id: node.id,
        type: node.data.label,
        params: node.data.params || {},
        next: edges.find(edge => edge.source === node.id)?.target,
      })),
      trigger: nodes.find(node => node.data.label === 'webhook')?.id || nodes[0]?.id,
    };

    onSave?.(workflow);
  };

  const executeWorkflow = () => {
    const workflowId = `workflow-${Date.now()}`;
    onExecute?.(workflowId);
  };

  const generateWithAI = () => {
    if (aiPrompt.trim()) {
      onGenerate?.(aiPrompt);
    }
  };

  const updateNodeParams = (nodeId: string, params: Record<string, any>) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, params } }
          : node
      )
    );
  };

  return (
    <div className="h-screen flex flex-col">
      <div className="p-4 border-b bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold">FlowCore Builder</h1>
            <Input
              placeholder="Workflow name"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              className="w-64"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Button onClick={saveWorkflow} variant="outline">
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
            <Button onClick={executeWorkflow}>
              <Play className="w-4 h-4 mr-2" />
              Execute
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        <div className="w-80 border-r bg-gray-50 p-4">
          <Tabs defaultValue="nodes" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="nodes">Nodes</TabsTrigger>
              <TabsTrigger value="ai">AI Generate</TabsTrigger>
            </TabsList>

            <TabsContent value="nodes" className="space-y-4">
              <div>
                <Label>Add Node</Label>
                <Select value={selectedNodeType} onValueChange={setSelectedNodeType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableNodeTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div>
                          <div className="font-medium">{type.label}</div>
                          <div className="text-xs text-gray-500">{type.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={addNode} className="w-full mt-2">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Node
                </Button>
              </div>

              {selectedNode && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Node Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div>
                      <Label>Type</Label>
                      <Badge variant="secondary">{selectedNode.data.label}</Badge>
                    </div>
                    {Object.entries(selectedNode.data.params || {}).map(([key, value]) => (
                      <div key={key}>
                        <Label className="text-xs">{key}</Label>
                        <Input
                          value={value}
                          onChange={(e) => {
                            const newParams = { ...selectedNode.data.params, [key]: e.target.value };
                            updateNodeParams(selectedNode.id, newParams);
                          }}
                          className="h-8"
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="ai" className="space-y-4">
              <div>
                <Label>Describe your workflow</Label>
                <Textarea
                  placeholder="E.g., Send a Slack message when a webhook receives data"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  rows={4}
                />
                <Button onClick={generateWithAI} className="w-full mt-2">
                  <Bot className="w-4 h-4 mr-2" />
                  Generate with AI
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            onNodeClick={(_, node) => setSelectedNode(node)}
            fitView
          >
            <Controls />
            <MiniMap />
            <Background variant="dots" gap={12} size={1} />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
};