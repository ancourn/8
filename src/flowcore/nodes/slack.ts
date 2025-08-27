import axios from 'axios';
import { NodeContext, NodeExecutor } from '../sdk';

export class SlackMessageNode extends NodeExecutor {
  async execute(context: NodeContext): Promise<any> {
    const { input, secrets } = context;
    const { channel, text, webhook_url } = input;

    const token = secrets.SLACK_TOKEN || process.env.SLACK_TOKEN;
    const webhook = webhook_url || secrets.SLACK_WEBHOOK_URL;

    if (!token && !webhook) {
      throw new Error('SLACK_TOKEN or SLACK_WEBHOOK_URL is required');
    }

    try {
      if (webhook) {
        // Use webhook
        const response = await axios.post(webhook, {
          text,
          channel,
        });
        return {
          success: true,
          message: 'Message sent via webhook',
          response: response.data,
        };
      } else {
        // Use API token
        const response = await axios.post(
          'https://slack.com/api/chat.postMessage',
          {
            channel,
            text,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.data.ok) {
          throw new Error(response.data.error);
        }

        return {
          success: true,
          message: 'Message sent via API',
          response: response.data,
        };
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        response: error.response?.data,
      };
    }
  }
}

export const SlackNode = new SlackMessageNode();