# FlowCore - AI-powered Workflow Engine

FlowCore is an extensible, multi-language workflow engine with AI-powered workflow generation capabilities.

## ✅ Features Implemented

### Core Engine
- **Workflow Engine**: TypeScript-based workflow execution engine
- **Node System**: Extensible node architecture with built-in nodes
- **Queue Management**: BullMQ for reliable job processing
- **Database Persistence**: Prisma ORM with SQLite for workflow storage

### Built-in Nodes
- **HTTP Request**: Make HTTP requests with template variables
- **Slack Messages**: Send notifications to Slack channels
- **JavaScript Execution**: Run custom JavaScript code safely
- **Delay Nodes**: Add time delays between workflow steps
- **Webhook Triggers**: HTTP webhook endpoints for workflow initiation

### AI Integration
- **Workflow Generation**: Convert natural language to workflow JSON
- **Node Suggestions**: AI-powered node type recommendations
- **Powered by**: Z-AI Web Dev SDK

### Frontend
- **Visual Workflow Builder**: Drag-and-drop interface using ReactFlow
- **Node Configuration**: Interactive node parameter editing
- **Real-time Execution**: Live workflow triggering and monitoring
- **Modern UI**: Built with shadcn/ui components and Tailwind CSS

### API Endpoints
- `POST /api/flowcore/workflows` - Create/register workflows
- `GET /api/flowcore/workflows` - List workflows
- `POST /api/flowcore/execute` - Trigger workflow execution
- `POST /api/flowcore/generate` - Generate workflows with AI
- `GET/POST /api/flowcore/webhook/[path]` - Webhook endpoints

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Redis server (for BullMQ queues)
- Database (SQLite included)

### Installation
```bash
# Install dependencies
npm install

# Set up database
npm run db:push

# Start development server
npm run dev
```

### Usage
1. Open http://localhost:3000
2. Use the visual workflow builder to create workflows
3. Add nodes from the left panel (Webhook, HTTP Request, Slack, etc.)
4. Connect nodes to create workflow flows
5. Save and execute workflows
6. Use AI generation to create workflows from natural language

## 📁 Project Structure

```
src/
├── flowcore/
│   ├── core/
│   │   ├── engine.ts          # Main workflow engine
│   │   └── database.ts        # Database operations
│   ├── nodes/
│   │   ├── http.ts            # HTTP request node
│   │   ├── slack.ts           # Slack message node
│   │   ├── javascript.ts      # JavaScript execution node
│   │   └── delay.ts           # Delay node
│   ├── sdk/
│   │   └── index.ts           # Node SDK and interfaces
│   ├── ai/
│   │   └── generator.ts       # AI workflow generation
│   └── workers/
│       └── worker.ts          # Background worker
├── components/
│   └── workflow/
│       └── WorkflowBuilder.tsx # Visual workflow builder
└── app/api/flowcore/
    ├── workflows/route.ts     # Workflow CRUD
    ├── execute/route.ts        # Workflow execution
    ├── generate/route.ts       # AI generation
    └── webhook/[path]/route.ts # Webhook handlers
```

## 🔧 Configuration

### Environment Variables
```env
# Database
DATABASE_URL="file:./dev.db"

# Redis (for BullMQ)
REDIS_URL="redis://127.0.0.1:6379"

# Slack Integration (optional)
SLACK_TOKEN="xoxb-your-token"
SLACK_WEBHOOK_URL="https://hooks.slack.com/services/..."
```

### Database Schema
The system uses Prisma with the following models:
- `User` - Workflow authors
- `Workflow` - Workflow definitions and metadata
- `Execution` - Workflow execution history

## 🎯 Example Workflows

### 1. Webhook to Slack Notification
```json
{
  "name": "Webhook to Slack",
  "description": "Send Slack message when webhook receives data",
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
```

### 2. API Data Processing
```json
{
  "name": "API Data Processor",
  "description": "Fetch data from API, process it, and send notification",
  "nodes": [
    {
      "id": "fetch_data",
      "type": "http-request",
      "params": { "url": "https://api.example.com/data" },
      "next": "process_data"
    },
    {
      "id": "process_data",
      "type": "javascript",
      "params": { "code": "return { processed: input.data.length };" },
      "next": "send_notification"
    },
    {
      "id": "send_notification",
      "type": "slack-send-message",
      "params": { "channel": "alerts", "text": "Processed {{processed}} items" }
    }
  ],
  "trigger": "fetch_data"
}
```

## 🤖 AI Workflow Generation

Use natural language to generate workflows:

```bash
curl -X POST http://localhost:3000/api/flowcore/generate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Send a Slack message when a webhook receives data from GitHub"
  }'
```

## 🔌 Extending FlowCore

### Creating Custom Nodes
```typescript
import { NodeExecutor, NodeContext } from '@/flowcore/sdk';

export class CustomNode extends NodeExecutor {
  async execute(context: NodeContext): Promise<any> {
    const { input, secrets } = context;
    // Your custom logic here
    return { success: true, data: processedData };
  }
}

// Register the node
NodeRegistry.register('custom-node', new CustomNode());
```

### Adding New Node Types
1. Create a new node class extending `NodeExecutor`
2. Implement the `execute` method
3. Register the node in the worker
4. Add the node type to the frontend builder

## 📊 Monitoring

### Execution History
Workflows track execution history including:
- Start and completion times
- Input and output data
- Execution status and errors
- Performance metrics

### Webhook Endpoints
Dynamic webhook endpoints are created at:
```
GET/POST /api/flowcore/webhook/[path]
```

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production
```bash
npm run build
npm start
```

### Docker
```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🛠️ Development

### Adding New Features
1. Create new nodes in `src/flowcore/nodes/`
2. Add API endpoints in `src/app/api/flowcore/`
3. Update frontend components in `src/components/workflow/`
4. Extend database schema in `prisma/schema.prisma`

### Testing
```bash
# Run linter
npm run lint

# Type checking
npx tsc --noEmit
```

## 📈 Next Steps

### Planned Features
- [ ] User authentication and authorization
- [ ] Workflow scheduling and cron jobs
- [ ] Advanced error handling and retries
- [ ] Workflow versioning
- [ ] Real-time execution monitoring
- [ ] Multi-language node support (Python, Go, Rust)
- [ ] Marketplace for community nodes
- [ ] Advanced analytics and reporting

### Scaling
- Redis Cluster for high availability
- Horizontal scaling of workers
- Database sharding for large deployments
- Load balancing for webhook endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is part of the FlowCore ecosystem and is licensed under the MIT License.

## 🔗 Links

- [Documentation](#)
- [API Reference](#)
- [Examples](#)
- [Community](#)