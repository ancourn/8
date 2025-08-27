# 🚀 FlowCore – The 10x Workflow Automation Engine

> **AI-native. Extensible. Visual. Open.**
>
> FlowCore is a next-generation workflow automation platform built to be **10x more powerful, scalable, and developer-friendly** than tools like n8n or Zapier. It combines a **visual workflow builder**, **AI-powered generation**, and an **open SDK** to let anyone automate anything — from no-code to pro-code.

🎯 **Vision**: Make automation as easy as describing it in plain English — and as powerful as writing production-grade distributed systems.

---

## ✨ Features

### 🏗️ Core Engine
- **TypeScript & Node.js** backend with clean architecture
- **BullMQ + Redis** for reliable, distributed job queuing
- **Real-time execution** with logging and error handling
- **Extensible node system** with sandboxed execution

### 🧩 Built-in Nodes

| Node | Description |
|------|-------------|
| `http-request` | Make GET/POST/PUT/DELETE requests with templating |
| `slack-send-message` | Send messages to Slack channels |
| `code-javascript` | Run safe JS scripts |
| `delay` | Pause workflow for seconds/minutes/hours |
| `webhook-trigger` | Expose endpoints to trigger workflows |

### 🤖 AI-Powered Workflow Generation

Describe your automation in natural language:

> _"When a new issue is opened on GitHub, send a Slack message and wait 5 minutes, then create a Notion task."_

→ FlowCore generates the full workflow JSON and renders it in the UI.

Powered by intelligent prompt engineering and structured output parsing.

### 🎨 Visual Workflow Builder
- Drag-and-drop interface using `react-flow`
- Interactive node configuration panels
- Real-time preview and validation
- Export/import as JSON

### 🗄️ Database & Persistence
- **Prisma ORM** with SQLite (easily upgradable to PostgreSQL)
- Stores:
  - Workflows
  - Execution history
  - User associations
  - Webhook metadata

### 🌐 REST API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `POST /api/flowcore/workflows` | Create a new workflow |
| `GET /api/flowcore/workflows` | List all workflows |
| `POST /api/flowcore/execute` | Manually trigger a workflow |
| `POST /api/flowcore/generate` | Generate workflow from prompt |
| `POST /api/flowcore/webhook/:path` | Dynamic webhook trigger |

### 🔌 Extensibility
- **`flowcore-sdk`** for building custom nodes in TypeScript
- Future support for Python, Go, and WASM nodes
- Plugin marketplace-ready architecture

---

## 📁 Project Structure

```
flowcore/
├── src/
│   ├── flowcore/
│   │   ├── core/               # Workflow engine & registry
│   │   ├── nodes/              # Built-in node implementations
│   │   ├── sdk/                # Developer SDK for custom nodes
│   │   ├── ai/                 # AI generation logic
│   │   └── workers/            # BullMQ job processors
│   ├── components/
│   │   └── workflow/           # React UI components
│   ├── app/
│   │   └── api/
│   │       └── flowcore/       # Next.js API routes
│   └── lib/                    # Utilities, DB, API clients
├── prisma/                     # Database schema & migrations
├── public/                     # Static assets
└── package.json
```

---

## 🚀 Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/ancourn/8.git
cd 8
npm install
```

### 2. Set Up Environment
```bash
cp .env.example .env
# Set OPENAI_API_KEY, DATABASE_URL, etc.
```

### 3. Start Services
```bash
# Terminal 1: Start Redis
redis-server

# Terminal 2: Start API & Engine
npm run dev

# Terminal 3: Start Worker (if needed)
npm run worker
```

### 4. Open UI
👉 Visit `http://localhost:3000`

---

## 🧪 Example: Create a Workflow via AI

```bash
curl -X POST http://localhost:3000/api/flowcore/generate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Send a Slack message when a webhook is received"
  }'
```

**Response:**
```json
{
  "name": "Webhook to Slack Notification",
  "description": "Send Slack message when webhook receives data",
  "nodes": [
    {
      "id": "webhook-in",
      "type": "webhook-trigger",
      "params": { "path": "/myhook" }
    },
    {
      "id": "send-slack",
      "type": "slack-send-message",
      "params": {
        "channel": "general",
        "text": "Webhook received!"
      }
    }
  ],
  "trigger": "webhook-in"
}
```

---

## 🛠️ Extend FlowCore

### Create a Custom Node

```typescript
import { NodeExecutor, NodeContext } from '@/flowcore/sdk';

export class EmailNode extends NodeExecutor {
  async execute(context: NodeContext): Promise<any> {
    const { input, secrets } = context;
    
    // Send email logic
    const { to, subject, body } = input;
    
    // Your email sending implementation here
    console.log(`Sending email to ${to}: ${subject}`);
    
    return { 
      success: true, 
      message: `Email sent to ${to}`,
      timestamp: new Date().toISOString()
    };
  }
}

// Register the node
NodeRegistry.register('email-send', new EmailNode());
```

### Package and Publish

```bash
# Build your node
npm run build

# Publish to npm
npm publish --access public
```

Install in any FlowCore project:

```bash
npm install @flowcore/node-email
```

---

## 🎯 Usage Examples

### 1. Create Workflows Visually
- Open the FlowCore Builder at `http://localhost:3000`
- Drag nodes from the left panel
- Connect nodes to create workflows
- Configure node parameters
- Save and execute workflows

### 2. Generate with AI
- Use the AI Generation tab
- Describe your workflow in plain English
- Example: _"Send a Slack message when GitHub gets a new star"_
- FlowCore auto-builds the complete workflow

### 3. Trigger via Webhook
```bash
# Trigger workflow via webhook
curl -X POST http://localhost:3000/api/flowcore/webhook/github-star \
  -H "Content-Type: application/json" \
  -d '{
    "repository": "my-repo",
    "starred_by": "user123"
  }'
```

### 4. Extend with Code
- Use the `flowcore-sdk` to create custom nodes
- Package nodes as npm modules
- Share with the FlowCore community

---

## 🔧 Configuration

### Environment Variables

```env
# Database
DATABASE_URL="file:./dev.db"

# Redis (for BullMQ)
REDIS_URL="redis://127.0.0.1:6379"

# AI Integration (Z-AI SDK)
# Already configured in the project

# Slack Integration (optional)
SLACK_TOKEN="xoxb-your-token"
SLACK_WEBHOOK_URL="https://hooks.slack.com/services/..."

# OpenAI API (if using OpenAI instead of Z-AI)
OPENAI_API_KEY="your-openai-key"
```

### Database Schema

The system uses Prisma with the following models:
- `User` - Workflow authors
- `Workflow` - Workflow definitions and metadata
- `Execution` - Workflow execution history

---

## 📊 Monitoring & Debugging

### Execution History
Workflows track execution history including:
- Start and completion times
- Input and output data
- Execution status and errors
- Performance metrics

### Real-time Logs
```bash
# View worker logs
npm run worker

# View application logs
npm run dev
```

### Webhook Testing
```bash
# Test webhook endpoints
curl -X POST http://localhost:3000/api/flowcore/webhook/test \
  -H "Content-Type: application/json" \
  -d '{"test": true}'
```

---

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

### Docker Compose
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=file:./prod.db
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
```

---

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

# Database operations
npm run db:push
npm run db:generate
```

---

## 📈 Roadmap

### ✅ MVP Features (Completed)
- [x] Core workflow engine
- [x] Visual workflow builder
- [x] AI-powered workflow generation
- [x] Built-in nodes (HTTP, Slack, JS, Delay, Webhook)
- [x] Database persistence
- [x] REST API
- [x] Extensible node SDK

### 🚀 Next Phase
- [ ] User authentication and authorization
- [ ] Workflow scheduling and cron jobs
- [ ] Advanced error handling and retries
- [ ] Workflow versioning and history
- [ ] Real-time execution monitoring dashboard
- [ ] Multi-language node support (Python, Go, Rust)
- [ ] Plugin marketplace for community nodes
- [ ] Advanced analytics and reporting

### 🌟 Future Vision
- [ ] Distributed workflow execution
- [ ] AI-powered workflow optimization
- [ ] Natural language workflow debugging
- [ ] Integration with popular SaaS platforms
- [ ] Enterprise features (SSO, audit logs, etc.)
- [ ] Mobile app for workflow management

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests if applicable
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Add JSDoc comments for public APIs
- Include tests for new features
- Update documentation as needed

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🔗 Links

- **GitHub Repository**: https://github.com/ancourn/8
- **Documentation**: [Coming Soon]
- **API Reference**: [Coming Soon]
- **Examples**: [Coming Soon]
- **Community**: [Coming Soon]

---

## 🙏 Acknowledgments

- Built with **Next.js 15** and **TypeScript**
- Powered by **Z-AI Web Dev SDK** for AI integration
- UI components from **shadcn/ui**
- Workflow visualization with **ReactFlow**
- Job queuing with **BullMQ** and **Redis**
- Database management with **Prisma ORM**

---

**FlowCore** - Making automation intelligent, visual, and accessible to everyone. 🚀