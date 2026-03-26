import OpenAILLM from '../openai/openaiLLM';
import { GenerateObjectInput } from '../../types';
import z from 'zod';
import { repairJson } from '@toolsycc/json-repair';
import { parse } from 'partial-json';

class DeepSeekLLM extends OpenAILLM {
  // DeepSeek supports function calling and streaming identically to OpenAI,
  // but for JSON structured outputs, it only supports response_format: { type: 'json_object' }
  // instead of OpenAI's new json_schema parsing feature.
  // We override the object generation methods to inject a system prompt and use basic json_object mode.

  async generateObject<T>(input: GenerateObjectInput): Promise<T> {
    const jsonSchema = (z as any).toJSONSchema(input.schema);
    const messages = this.convertToOpenAIMessages(input.messages);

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
      temperature:
        input.options?.temperature ?? this.config.options?.temperature ?? 0.7,
      top_p: input.options?.topP ?? this.config.options?.topP,
      max_completion_tokens:
        input.options?.maxTokens ?? this.config.options?.maxTokens,
      response_format: { type: 'json_object' },
    });

    if (response.choices && response.choices.length > 0) {
      try {
        const content = response.choices[0].message.content || '{}';
        const repaired = repairJson(content, { extractJson: true }) as string;
        return input.schema.parse(JSON.parse(repaired)) as T;
      } catch (err) {
        throw new Error(`Error parsing JSON response from DeepSeek: ${err}`);
      }
    }

    throw new Error('No response from DeepSeek');
  }

  async *streamObject<T>(input: GenerateObjectInput): AsyncGenerator<T> {
    const jsonSchema = (z as any).toJSONSchema(input.schema);
    const messages = this.convertToOpenAIMessages(input.messages);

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

    const stream = await this.openAIClient.chat.completions.create({
      model: this.config.model,
      messages,
      temperature:
        input.options?.temperature ?? this.config.options?.temperature ?? 0.7,
      top_p: input.options?.topP ?? this.config.options?.topP,
      max_completion_tokens:
        input.options?.maxTokens ?? this.config.options?.maxTokens,
      response_format: { type: 'json_object' },
      stream: true,
    });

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

export default DeepSeekLLM;
