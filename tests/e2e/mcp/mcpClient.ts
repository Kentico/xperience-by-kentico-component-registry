import type { APIRequestContext, APIResponse } from "@playwright/test";

// Minimal MCP Streamable HTTP client over Playwright's request fixture: JSON-RPC
// POSTs to /mcp, with responses as JSON or as a server-sent event stream.

export const mcpPath = "/mcp";
export const protocolVersion = "2025-06-18";

export interface JsonRpcError {
  code: number;
  message: string;
}

export interface JsonRpcResponse<T = unknown> {
  jsonrpc: "2.0";
  id: number;
  result?: T;
  error?: JsonRpcError;
}

export interface ToolCallResult {
  content: { type: string; text?: string }[];
  structuredContent?: unknown;
  isError?: boolean;
}

export class McpClient {
  private sessionId: string | undefined;
  private nextId = 1;

  constructor(private readonly request: APIRequestContext) {}

  // DancingGoat maps /mcp only in the Development environment (not in CI).
  async isMapped(): Promise<boolean> {
    const response = await this.request.post(mcpPath, {
      headers: this.headers(),
      data: { jsonrpc: "2.0", id: 0, method: "ping" },
    });
    return response.status() !== 404;
  }

  async initialize(): Promise<JsonRpcResponse<InitializeResult>> {
    const response = await this.post({
      jsonrpc: "2.0",
      id: this.nextId++,
      method: "initialize",
      params: {
        protocolVersion,
        capabilities: {},
        clientInfo: { name: "component-registry-e2e", version: "1.0.0" },
      },
    });
    this.sessionId = response.headers()["mcp-session-id"];
    const message = await readMessage<InitializeResult>(response);

    await this.post({ jsonrpc: "2.0", method: "notifications/initialized" });

    return message;
  }

  async call<T>(
    method: string,
    params?: Record<string, unknown>,
  ): Promise<JsonRpcResponse<T>> {
    const response = await this.post({
      jsonrpc: "2.0",
      id: this.nextId++,
      method,
      params,
    });
    return readMessage<T>(response);
  }

  callTool(
    name: string,
    args: Record<string, unknown>,
  ): Promise<JsonRpcResponse<ToolCallResult>> {
    return this.call<ToolCallResult>("tools/call", { name, arguments: args });
  }

  async close(): Promise<void> {
    if (this.sessionId) {
      await this.request.delete(mcpPath, { headers: this.headers() });
    }
  }

  private async post(body: object): Promise<APIResponse> {
    const response = await this.request.post(mcpPath, {
      headers: this.headers(),
      data: body,
    });
    if (!response.ok()) {
      throw new Error(
        `MCP POST ${JSON.stringify(body)} returned ${response.status()}: ${await response.text()}`,
      );
    }
    return response;
  }

  private headers(): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: "application/json, text/event-stream",
      "Content-Type": "application/json",
      "MCP-Protocol-Version": protocolVersion,
    };
    if (this.sessionId) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    return headers;
  }
}

export interface InitializeResult {
  protocolVersion: string;
  serverInfo: { name: string; version: string };
  capabilities: { tools?: object };
}

// Reads the JSON-RPC response from a JSON body or from the `data:` lines of an SSE stream.
async function readMessage<T>(
  response: APIResponse,
): Promise<JsonRpcResponse<T>> {
  const text = await response.text();
  const contentType = response.headers()["content-type"] ?? "";

  if (!contentType.includes("text/event-stream")) {
    return JSON.parse(text) as JsonRpcResponse<T>;
  }

  const messages = text
    .split(/\r?\n/)
    .filter((line) => line.startsWith("data:"))
    .map((line) => JSON.parse(line.slice(5).trim()) as JsonRpcResponse<T>)
    .filter((message) => "result" in message || "error" in message);

  const message = messages.at(-1);
  if (!message) {
    throw new Error(`No JSON-RPC response in event stream: ${text}`);
  }
  return message;
}

// Tool results carry their JSON payload as text content.
export function toolPayload(result: ToolCallResult | undefined): unknown {
  if (!result) {
    throw new Error("Tool call returned no result");
  }
  const text = result.content.find((c) => c.type === "text")?.text;
  if (text === undefined) {
    throw new Error(
      `Tool result has no text content: ${JSON.stringify(result)}`,
    );
  }
  return JSON.parse(text);
}
