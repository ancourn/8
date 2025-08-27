import axios from 'axios';
import { NodeContext, NodeExecutor } from '../sdk';

export class HttpRequestNode extends NodeExecutor {
  async execute(context: NodeContext): Promise<any> {
    const { input, secrets } = context;
    const { url, method = 'GET', headers = {}, body, timeout = 30000 } = input;

    // Replace template variables in URL
    const processedUrl = url.replace(/\{\{(.+?)\}\}/g, (match, key) => {
      return input[key.trim()] || match;
    });

    // Process headers
    const processedHeaders: Record<string, string> = {};
    Object.entries(headers).forEach(([key, value]) => {
      processedHeaders[key] = value.replace(/\{\{(.+?)\}\}/g, (match, varKey) => {
        return input[varKey.trim()] || match;
      });
    });

    // Process body if it's a string with template variables
    let processedBody = body;
    if (typeof body === 'string') {
      processedBody = body.replace(/\{\{(.+?)\}\}/g, (match, key) => {
        return input[key.trim()] || match;
      });
    }

    try {
      const response = await axios({
        method: method.toLowerCase(),
        url: processedUrl,
        headers: processedHeaders,
        data: processedBody,
        timeout,
      });

      return {
        success: true,
        status: response.status,
        data: response.data,
        headers: response.headers,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        data: error.response?.data,
      };
    }
  }
}

export const HttpNode = new HttpRequestNode();