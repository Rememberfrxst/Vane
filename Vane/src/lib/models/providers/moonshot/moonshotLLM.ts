import OpenAILLM from '../openai/openaiLLM';
import {
  GenerateObjectInput,
  GenerateTextInput,
  GenerateTextOutput,
  StreamTextOutput,
} from '../../types';
import { parse } from 'partial-json';
import z from 'zod';
import { repairJson } from '@toolsycc/json-repair';
import {
  ChatCompletionAssistantMessageParam,
  ChatCompletionMessageParam,
  ChatCompletionTool,
  ChatCompletionToolMessageParam,
} from 'openai/resources/index.mjs';
import { Message } from '@/lib/types';

class MoonshotLLM extends OpenAILLM {
  /**
   * Kimi K2.5 / Kimi K2 constraints:
   * 1. temperature MUST be 1 (only allowed value when thinking is active)
   * 2. When thinking is ON (default), every assistant message that contains
   *    tool_calls MUST also carry a `reasoning_content` field (even if empty).
   *    We satisfy this by always injecting `reasoning_content: ''` on those
   *    messages inside our convertToOpenAIMessages override.
   * 3. Does NOT support chat.completions.parse (structured outputs) → we use
   *    JSON-mode + manual repair instead.
   * 4. We keep `thinking` ENABLED (do not pass `thinking: { type: 'disabled' }`)
   *    so the model stays in its native mode. The `reasoning_content` injection
   *    in point 2 is the correct long-term fix.
   */

  /**
   * Override convertToOpenAIMessages to inject `reasoning_content: ''` on
   * every assistant message that carries tool_calls.
   *
   * Kimi's API validates that when thinking is enabled, an assistant message
   * at index N that has tool_calls must also provide reasoning_content.
   * Passing an empty string is accepted and avoids the 400 error:
   *   "thinking is enabled but reasoning_content is missing in assistant
   *    tool call message at index N"
   */
  /**
   * @param isThinkingEnabled - Pass false when thinking is disabled so that
   * `reasoning_content` is NOT injected. Moonshot API rejects assistant
   * messages that contain `reasoning_content` when thinking is disabled.
   */
  convertToOpenAIMessages(
    messages: Message[],
    isThinkingEnabled: boolean = true,
  ): ChatCompletionMessageParam[] {
    return messages.map((msg) => {
      if (msg.role === 'tool') {
        return {
          role: 'tool',
          tool_call_id: msg.id,
          content: msg.content,
        } as ChatCompletionToolMessageParam;
      } else if (msg.role === 'assistant') {
        const hasToolCalls = msg.tool_calls && msg.tool_calls.length > 0;

        return {
          role: 'assistant',
          content: msg.content || '',
          // reasoning_content is ONLY injected when thinking is enabled.
          // When thinking is disabled, sending this field causes a 400 error.
          ...(hasToolCalls && isThinkingEnabled && { reasoning_content: 'none' }),
          ...(hasToolCalls && {
            tool_calls: msg.tool_calls!.map((tc) => ({
              id: tc.id,
              type: 'function',
              function: {
                name: tc.name,
                arguments: JSON.stringify(tc.arguments),
              },
            })),
          }),
        } as ChatCompletionAssistantMessageParam & { reasoning_content?: string };
      }

      return msg;
    });
  }

  async generateText(input: GenerateTextInput): Promise<GenerateTextOutput> {
    const openaiTools: ChatCompletionTool[] = [];

    input.tools?.forEach((tool) => {
      openaiTools.push({
        type: 'function',
        function: {
          name: tool.name,
          description: tool.description,
          parameters: (z as any).toJSONSchema(tool.schema),
        },
      });
    });

    const isThinkingEnabled = input.options?.thinking !== false;

    const response = await this.openAIClient.chat.completions.create({
      model: this.config.model,
      tools: openaiTools.length > 0 ? openaiTools : undefined,
      messages: this.convertToOpenAIMessages(input.messages, isThinkingEnabled),
      temperature: isThinkingEnabled ? 1 : 0.6,
      max_completion_tokens:
        input.options?.maxTokens ?? this.config.options?.maxTokens,
      // Send thinking disabled parameter directly at the root for Node SDK
      ...(!isThinkingEnabled && { thinking: { type: 'disabled' } }),
    } as any);

    if (response.choices && response.choices.length > 0) {
      return {
        content: response.choices[0].message.content || '',
        toolCalls:
          response.choices[0].message.tool_calls
            ?.filter((tc: any) => tc.type === 'function')
            .map((tc: any) => ({
              name: tc.function.name,
              id: tc.id,
              arguments: JSON.parse(tc.function.arguments),
            }))
            .filter((tc: any) => tc !== undefined) || [],
        additionalInfo: {
          finishReason: response.choices[0].finish_reason,
        },
      };
    }

    throw new Error('No response from Moonshot');
  }

  async *streamText(
    input: GenerateTextInput,
  ): AsyncGenerator<StreamTextOutput> {
    const openaiTools: ChatCompletionTool[] = [];

    input.tools?.forEach((tool) => {
      openaiTools.push({
        type: 'function',
        function: {
          name: tool.name,
          description: tool.description,
          parameters: (z as any).toJSONSchema(tool.schema),
        },
      });
    });

    const isThinkingEnabled = input.options?.thinking !== false;

    const stream = (await this.openAIClient.chat.completions.create({
      model: this.config.model,
      messages: this.convertToOpenAIMessages(input.messages, isThinkingEnabled),
      tools: openaiTools.length > 0 ? openaiTools : undefined,
      temperature: isThinkingEnabled ? 1 : 0.6,
      max_completion_tokens:
        input.options?.maxTokens ?? this.config.options?.maxTokens,
      stream: true,
      // Send thinking disabled parameter directly at the root for Node SDK
      ...(!isThinkingEnabled && { thinking: { type: 'disabled' } }),
    } as any)) as unknown as AsyncIterable<any>;

    // Track accumulating tool call arguments across streaming chunks.
    // Index in this array corresponds to tc.index from the delta.
    const receivedToolCalls: { name: string; id: string; arguments: string }[] =
      [];

    for await (const chunk of stream) {
      if (chunk.choices && chunk.choices.length > 0) {
        const delta = chunk.choices[0].delta;
        const toolCalls = delta.tool_calls;
        const finishReason = chunk.choices[0].finish_reason;
        // Kimi streams reasoning_content before content
        const reasoningContent = (delta as any).reasoning_content || '';

        yield {
          contentChunk: delta.content || '',
          reasoningChunk: reasoningContent,
          toolCallChunk:
            toolCalls?.map((tc: any) => {
              const idx = tc.index ?? 0;

              if (!receivedToolCalls[idx]) {
                // First chunk for this tool call
                const call = {
                  name: tc.function?.name || '',
                  id: tc.id || '',
                  arguments: tc.function?.arguments || '',
                };
                receivedToolCalls[idx] = call;
                return {
                  ...call,
                  arguments: parse(call.arguments || '{}'),
                };
              } else {
                // Subsequent chunk — accumulate arguments
                const existingCall = receivedToolCalls[idx];
                existingCall.arguments += tc.function?.arguments || '';
                return {
                  ...existingCall,
                  arguments: parse(existingCall.arguments),
                };
              }
            }) || [],
          done:
            finishReason !== null && finishReason !== undefined,
          additionalInfo: {
            finishReason,
          },
        };
      }
    }
  }

  async generateObject<T>(input: GenerateObjectInput): Promise<T> {
    const jsonSchema = (z as any).toJSONSchema(input.schema);

    const isThinkingEnabled = input.options?.thinking !== false;
    const messages = this.convertToOpenAIMessages(input.messages, isThinkingEnabled);

    const schemaInstruction = `\n\nYou MUST respond with valid JSON that matches this schema:\n${JSON.stringify(jsonSchema, null, 2)}\n\nRespond ONLY with the JSON object, no other text.`;

    const systemMessageIndex = messages.findIndex((m) => m.role === 'system');
    if (systemMessageIndex !== -1) {
      const sysMsg = messages[systemMessageIndex];
      messages[systemMessageIndex] = {
        ...sysMsg,
        content:
          (typeof sysMsg.content === 'string' ? sysMsg.content : '') +
          schemaInstruction,
      } as any;
    } else {
      messages.unshift({
        role: 'system',
        content: schemaInstruction,
      });
    }

    const response = await this.openAIClient.chat.completions.create({
      model: this.config.model,
      messages,
      temperature: isThinkingEnabled ? 1 : 0.6,
      max_completion_tokens:
        input.options?.maxTokens ?? this.config.options?.maxTokens,
      response_format: { type: 'json_object' },
      ...(!isThinkingEnabled && { thinking: { type: 'disabled' } }),
    } as any);

    if (response.choices && response.choices.length > 0) {
      try {
        const content = response.choices[0].message.content || '{}';
        const repaired = repairJson(content, { extractJson: true }) as string;
        return input.schema.parse(JSON.parse(repaired)) as T;
      } catch (err) {
        throw new Error(`Error parsing JSON response from Moonshot: ${err}`);
      }
    }

    throw new Error('No response from Moonshot');
  }

  async *streamObject<T>(input: GenerateObjectInput): AsyncGenerator<T> {
    const jsonSchema = (z as any).toJSONSchema(input.schema);

    const isThinkingEnabled = input.options?.thinking !== false;
    const messages = this.convertToOpenAIMessages(input.messages, isThinkingEnabled);

    const schemaInstruction = `\n\nYou MUST respond with valid JSON that matches this schema:\n${JSON.stringify(jsonSchema, null, 2)}\n\nRespond ONLY with the JSON object, no other text.`;

    const systemMessageIndex = messages.findIndex((m) => m.role === 'system');
    if (systemMessageIndex !== -1) {
      const sysMsg = messages[systemMessageIndex];
      messages[systemMessageIndex] = {
        ...sysMsg,
        content:
          (typeof sysMsg.content === 'string' ? sysMsg.content : '') +
          schemaInstruction,
      } as any;
    } else {
      messages.unshift({
        role: 'system',
        content: schemaInstruction,
      });
    }

    const stream = (await this.openAIClient.chat.completions.create({
      model: this.config.model,
      messages,
      temperature: isThinkingEnabled ? 1 : 0.6,
      max_completion_tokens:
        input.options?.maxTokens ?? this.config.options?.maxTokens,
      response_format: { type: 'json_object' },
      stream: true,
      ...(!isThinkingEnabled && { thinking: { type: 'disabled' } }),
    } as any)) as unknown as AsyncIterable<any>;

    let receivedObj = '';

    for await (const chunk of stream) {
      if (chunk.choices && chunk.choices.length > 0) {
        const delta = chunk.choices[0].delta.content || '';
        receivedObj += delta;

        try {
          yield parse(receivedObj) as T;
        } catch {
          yield {} as T;
        }
      }
    }
  }
}

export default MoonshotLLM;
