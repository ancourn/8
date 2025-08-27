import ZAI from 'z-ai-web-dev-sdk';

export interface GeneratedNode {
  id: string;
  type: string;
  params: Record<string, any>;
  next?: string;
}

export interface GeneratedWorkflow {
  name: string;
  description: string;
  nodes: GeneratedNode[];
  trigger: string;
}

export class WorkflowGenerator {
  private zai: any;

  constructor() {
    this.zai = null;
  }

  private async initialize() {
    if (!this.zai) {
      this.zai = await ZAI.create();
    }
  }

  async generateWorkflow(prompt: string): Promise<GeneratedWorkflow> {
    await this.initialize();

    const systemPrompt = `
You are FlowCore AI, an expert workflow designer. Convert natural language into a workflow JSON.

Available node types:
- http-request: Makes HTTP requests (params: url, method, headers, body)
- delay: Adds a delay (params: duration in ms)
- slack-send-message: Sends Slack messages (params: channel, text, webhook_url)
- javascript: Executes JavaScript code (params: code)
- webhook: Creates a webhook trigger (params: path, method)

Each node has:
- id: unique identifier
- type: node type
- params: configuration object
- next: optional next node id

The workflow must have:
- name: descriptive workflow name
- description: what the workflow does
- nodes: array of nodes
- trigger: id of the starting node

Example:
Prompt: "Send a Slack message when a webhook receives data"
Output:
{
  "name": "Webhook to Slack",
  "description": "Receives webhook data and sends Slack notification",
  "nodes": [
    {
      "id": "webhook_trigger",
      "type": "webhook",
      "params": { "path": "/notify", "method": "POST" },
      "next": "send_slack"
    },
    {
      "id": "send_slack",
      "type": "slack-send-message",
      "params": { "channel": "general", "text": "New webhook received!" }
    }
  ],
  "trigger": "webhook_trigger"
}

Return only valid JSON without any additional text.
`;

    try {
      const completion = await this.zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No content received from AI');
      }

      // Clean and parse JSON
      const jsonContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const workflow = JSON.parse(jsonContent);

      return workflow;
    } catch (error: any) {
      console.error('AI workflow generation failed:', error);
      throw new Error(`Failed to generate workflow: ${error.message}`);
    }
  }

  async suggestNodes(context: string): Promise<string[]> {
    await this.initialize();

    const prompt = `
Based on this context, suggest the most appropriate node types from the available list:
- http-request
- delay
- slack-send-message
- javascript
- webhook

Context: ${context}

Return only a JSON array of node type strings, nothing else.
`;

    try {
      const completion = await this.zai.chat.completions.create({
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 200,
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        return [];
      }

      return JSON.parse(content);
    } catch (error) {
      console.error('Node suggestion failed:', error);
      return [];
    }
  }
}

export const WorkflowGenerator = new WorkflowGenerator();