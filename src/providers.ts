export interface LLMMessage { role: "system" | "user" | "assistant"; content: string; }
export interface LLMOptions { model?: string; temperature?: number; maxTokens?: number; systemPrompt?: string; }

export interface LLMProvider {
  name: string;
  complete(messages: LLMMessage[], opts?: LLMOptions): Promise<string>;
}

export class OpenAIProvider implements LLMProvider {
  name = "openai";
  constructor(private apiKey: string, private baseUrl = "https://api.openai.com/v1", private defaultModel = "gpt-4o-mini") {}
  async complete(messages: LLMMessage[], opts: LLMOptions = {}): Promise<string> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${this.apiKey}` },
      body: JSON.stringify({ model: opts.model ?? this.defaultModel, messages: [{ role: "system", content: opts.systemPrompt ?? "" }, ...messages.filter(m => m.role !== "system")], temperature: opts.temperature ?? 0.3, max_tokens: opts.maxTokens ?? 256 }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}: ${await res.text()}`);
    const json = await res.json() as { choices: { message: { content: string } }[] };
    return json.choices[0].message.content.trim();
  }
}

export class AnthropicProvider implements LLMProvider {
  name = "anthropic";
  constructor(private apiKey: string, private baseUrl = "https://api.anthropic.com/v1", private defaultModel = "claude-3-5-sonnet-latest") {}
  async complete(messages: LLMMessage[], opts: LLMOptions = {}): Promise<string> {
    const res = await fetch(`${this.baseUrl}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": this.apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: opts.model ?? this.defaultModel, max_tokens: opts.maxTokens ?? 256, temperature: opts.temperature ?? 0.3, system: opts.systemPrompt, messages: messages.filter(m => m.role !== "system").map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content })) }),
    });
    if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
    const json = await res.json() as { content: { text: string }[] };
    return json.content.map(c => c.text).join("").trim();
  }
}

export class OllamaProvider implements LLMProvider {
  name = "ollama";
  constructor(private baseUrl = "http://localhost:11434", private defaultModel = "llama3.1") {}
  async complete(messages: LLMMessage[], opts: LLMOptions = {}): Promise<string> {
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: opts.model ?? this.defaultModel, messages: [{ role: "system", content: opts.systemPrompt ?? "" }, ...messages.filter(m => m.role !== "system")], stream: false, options: { temperature: opts.temperature ?? 0.3 } }),
    });
    if (!res.ok) throw new Error(`Ollama ${res.status}: ${await res.text()}`);
    const json = await res.json() as { message: { content: string } };
    return json.message.content.trim();
  }
}

export function createProvider(name: string, opts: { apiKey?: string; baseUrl?: string; model?: string }): LLMProvider {
  switch (name) {
    case "openai": {
      if (!opts.apiKey) throw new Error("OPENAI_API_KEY required");
      return new OpenAIProvider(opts.apiKey, opts.baseUrl ? `${opts.baseUrl}/v1` : undefined, opts.model);
    }
    case "anthropic": {
      if (!opts.apiKey) throw new Error("ANTHROPIC_API_KEY required");
      return new AnthropicProvider(opts.apiKey, opts.baseUrl ? `${opts.baseUrl}/v1` : undefined, opts.model);
    }
    case "ollama":
      return new OllamaProvider(opts.baseUrl, opts.model);
    default:
      throw new Error(`Unknown provider: ${name}`);
  }
}