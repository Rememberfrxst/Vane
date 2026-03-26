import Anthropic from '@anthropic-ai/sdk';
import BaseLLM from '../../base/llm';
import {
  GenerateObjectInput,
  GenerateOptions,
  GenerateTextInput,
  GenerateTextOutput,
  StreamTextOutput,
} from '../../types';
import { Message } from '@/lib/types';
import z from 'zod';
import { parse } from 'partial-json';

// ─── Model Capability Registry ──────────────────────────────────────────────
// Centralized registry — add new models here only, rest of the code auto-adapts

interface AnthropicModelCaps {
  maxTokens: number;
  /** effort level for extended thinking / output quality — opus gets 'high' */
  effortLevel?: 'low' | 'medium' | 'high';
  /** whether this model supports streaming properly */
  supportsStreaming: boolean;
}

const MODEL_CAPS: Record<string, AnthropicModelCaps> = {
  'claude-opus-4-5-20251101': {
    maxTokens: 20000,
    effortLevel: 'high',
    supportsStreaming: true,
  },
  'claude-sonnet-4-5-20250929': {
    maxTokens: 20000,
    effortLevel: 'medium',
    supportsStreaming: true,
  },
};

/** Fallback caps for any unlisted Claude model */
const DEFAULT_CAPS: AnthropicModelCaps = {
  maxTokens: 8096,
  supportsStreaming: true,
};

function getModelCaps(modelKey: string): AnthropicModelCaps {
  // Exact match first, then prefix match for future models
  if (MODEL_CAPS[modelKey]) return MODEL_CAPS[modelKey];
  const prefixMatch = Object.keys(MODEL_CAPS).find((k) => modelKey.startsWith(k.split('-').slice(0, 3).join('-')));
  return prefixMatch ? MODEL_CAPS[prefixMatch] : DEFAULT_CAPS;
}

// ─── Config ──────────────────────────────────────────────────────────────────

type AnthropicConfig = {
  apiKey: string;
  model: string;
  baseURL?: string;
  options?: GenerateOptions;
};

// ─── Message Converter ───────────────────────────────────────────────────────

function convertMessages(messages: Message[]): {
  system: string;
  chatMessages: Anthropic.MessageParam[];
} {
  let system = '';
  const chatMessages: Anthropic.MessageParam[] = [];
  let pendingToolResults: Anthropic.ToolResultBlockParam[] = [];

  for (const msg of messages) {
    if (msg.role === 'system') {
      system += (system ? '\n' : '') + msg.content;
      continue;
    }

    // Batch consecutive tool results into a single user message (Anthropic requirement)
    if (msg.role === 'tool') {
      pendingToolResults.push({
        type: 'tool_result',
        tool_use_id: msg.id,
        content: msg.content,
      });
      continue;
    }

    // Flush pending tool results before any non-tool message
    if (pendingToolResults.length > 0) {
      chatMessages.push({ role: 'user', content: pendingToolResults });
      pendingToolResults = [];
    }

    if (msg.role === 'assistant') {
      if (msg.tool_calls && msg.tool_calls.length > 0) {
        const content: any[] = [];
        if (msg.content) {
          content.push({ type: 'text', text: msg.content });
        }
        for (const tc of msg.tool_calls) {
          content.push({
            type: 'tool_use',
            id: tc.id,
            name: tc.name,
            input: tc.arguments,
          });
        }
        chatMessages.push({ role: 'assistant', content });
      } else {
        chatMessages.push({ role: 'assistant', content: msg.content });
      }
    } else {
      // user role
      chatMessages.push({ role: 'user', content: msg.content });
    }
  }

  // Flush any remaining tool results at the end
  if (pendingToolResults.length > 0) {
    chatMessages.push({ role: 'user', content: pendingToolResults });
  }

  return { system: system.trim(), chatMessages };
}

// ─── Tool Converter ──────────────────────────────────────────────────────────

function convertTools(tools: GenerateTextInput['tools'] = []): Anthropic.Tool[] {
  return tools.map((tool) => ({
    name: tool.name,
    description: tool.description,
    input_schema: (z as any).toJSONSchema(tool.schema) as Anthropic.Tool.InputSchema,
  }));
}

// ─── Request Builder ─────────────────────────────────────────────────────────

function buildRequest(
  model: string,
  messages: Anthropic.MessageParam[],
  system: string,
  tools: Anthropic.Tool[],
  options: GenerateOptions | undefined,
  caps: AnthropicModelCaps,
): Anthropic.MessageCreateParamsNonStreaming {
  const req: any = {
    model,
    messages,
    max_tokens: options?.maxTokens ?? caps.maxTokens,
    temperature: options?.temperature ?? 1,
    thinking: { type: 'disabled' },
  };

  if (system) req.system = system;
  if (tools.length > 0) req.tools = tools;
  if (options?.topP != null) req.top_p = options.topP;
  if (options?.stopSequences?.length) req.stop_sequences = options.stopSequences;

  // High-effort output config for Opus
  if (caps.effortLevel === 'high') {
    req.output_config = { effort: 'high' };
  }

  return req;
}

// ─── AnthropicLLM ────────────────────────────────────────────────────────────

class AnthropicLLM extends BaseLLM<AnthropicConfig> {
  private client: Anthropic;

  constructor(protected config: AnthropicConfig) {
    super(config);
    this.client = new Anthropic({
      apiKey: config.apiKey,
      // baseURL is not used — Anthropic SDK always uses api.anthropic.com
      defaultHeaders: {
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'output-128k-2025-02-19', // unlock 128k output tokens where supported
      },
    });
  }

  // ─── generateText ──────────────────────────────────────────────────────────

  async generateText(input: GenerateTextInput): Promise<GenerateTextOutput> {
    const { system, chatMessages } = convertMessages(input.messages);
    const tools = convertTools(input.tools);
    const caps = getModelCaps(this.config.model);

    const req = buildRequest(
      this.config.model,
      chatMessages,
      system,
      tools,
      input.options ?? this.config.options,
      caps,
    );

    const response = await this.client.messages.create(req);

    let content = '';
    const toolCalls: GenerateTextOutput['toolCalls'] = [];

    for (const block of response.content) {
      if (block.type === 'text') {
        content += block.text;
      } else if (block.type === 'tool_use') {
        toolCalls.push({
          id: block.id,
          name: block.name,
          arguments: block.input as Record<string, any>,
        });
      }
    }

    return {
      content,
      toolCalls,
      additionalInfo: {
        finishReason: response.stop_reason,
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };
  }

  // ─── streamText ────────────────────────────────────────────────────────────

  async *streamText(input: GenerateTextInput): AsyncGenerator<StreamTextOutput> {
    const { system, chatMessages } = convertMessages(input.messages);
    const tools = convertTools(input.tools);
    const caps = getModelCaps(this.config.model);

    const req = buildRequest(
      this.config.model,
      chatMessages,
      system,
      tools,
      input.options ?? this.config.options,
      caps,
    );

    // Use messages.stream() so TypeScript knows it returns an AsyncIterable of SSE events
    const stream = this.client.messages.stream(req);

    // Track partial tool call arguments by index
    const toolCallBuf: Map<number, { id: string; name: string; arguments: string }> = new Map();

    for await (const event of stream) {
      switch (event.type) {
        // ── Text delta ──
        case 'content_block_delta': {
          if (event.delta.type === 'text_delta') {
            yield {
              contentChunk: event.delta.text,
              toolCallChunk: [],
              done: false,
            };
          } else if (event.delta.type === 'input_json_delta') {
            const buf = toolCallBuf.get(event.index);
            if (buf) {
              buf.arguments += event.delta.partial_json;
              let parsedArgs: Record<string, any> = {};
              try { parsedArgs = parse(buf.arguments); } catch { /* accumulating */ }
              yield {
                contentChunk: '',
                toolCallChunk: [{ id: buf.id, name: buf.name, arguments: parsedArgs }],
                done: false,
              };
            }
          }
          break;
        }

        // ── Tool use block opened ──
        case 'content_block_start': {
          if (event.content_block.type === 'tool_use') {
            toolCallBuf.set(event.index, {
              id: event.content_block.id,
              name: event.content_block.name,
              arguments: '',
            });
          }
          break;
        }

        // ── Stream finished ──
        case 'message_stop': {
          yield { contentChunk: '', toolCallChunk: [], done: true };
          break;
        }

        default:
          break;
      }
    }
  }

  // ─── generateObject / streamObject ────────────────────────────────────────
  // Anthropic does not have a native structured-output endpoint.
  // We use a system-prompt-based JSON extraction pattern (same as major AI companies).

  async generateObject<T>(input: GenerateObjectInput): Promise<T> {
    const jsonSchema = JSON.stringify((z as any).toJSONSchema(input.schema), null, 2);

    const injectedMessages: Message[] = [
      {
        role: 'system',
        content:
          `You must respond ONLY with a single valid JSON object that conforms exactly to this schema:\n\`\`\`json\n${jsonSchema}\n\`\`\`\n` +
          `Do not include any explanation, markdown, or text outside the JSON object.`,
      },
      ...input.messages,
    ];

    const result = await this.generateText({ ...input, messages: injectedMessages, tools: [] });

    const jsonMatch = result.content.match(/```json\s*([\s\S]*?)```/) ||
      result.content.match(/({[\s\S]*})/);

    const raw = jsonMatch ? jsonMatch[1] : result.content;

    try {
      return input.schema.parse(JSON.parse(raw)) as T;
    } catch (err) {
      throw new Error(`AnthropicLLM.generateObject: Failed to parse response as JSON.\nRaw: ${raw}\nError: ${err}`);
    }
  }

  async *streamObject<T>(input: GenerateObjectInput): AsyncGenerator<T> {
    const jsonSchema = JSON.stringify((z as any).toJSONSchema(input.schema), null, 2);

    const injectedMessages: Message[] = [
      {
        role: 'system',
        content:
          `You must respond ONLY with a single valid JSON object that conforms exactly to this schema:\n\`\`\`json\n${jsonSchema}\n\`\`\`\n` +
          `Do not include any explanation, markdown, or text outside the JSON object.`,
      },
      ...input.messages,
    ];

    let accumulated = '';

    for await (const chunk of this.streamText({ ...input, messages: injectedMessages, tools: [] })) {
      accumulated += chunk.contentChunk;
      try {
        const partial = parse(accumulated.replace(/```json|```/g, '').trim());
        yield partial as T;
      } catch {
        // Still accumulating — not parseable yet
      }
    }
  }
}

export default AnthropicLLM;
