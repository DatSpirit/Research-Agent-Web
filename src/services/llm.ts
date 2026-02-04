import { getCacheKey, getFromCache, setToCache } from './cache';

export interface LLMResponse {
    content: string;
    provider: string;
}

// Helper: delay utility for rate limiting
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class LLMService {
    private openRouterKey: string;
    private googleKey: string;
    private groqKey: string;
    private lastError: string = '';

    constructor() {
        this.openRouterKey = import.meta.env.VITE_OPENROUTER_API_KEY || '';
        this.googleKey = import.meta.env.VITE_GOOGLE_AI_API_KEY || '';
        this.groqKey = import.meta.env.VITE_GROQ_API_KEY || '';
        console.log("LLM Service Initialized. Keys present:", {
            openRouter: !!this.openRouterKey,
            google: !!this.googleKey,
            groq: !!this.groqKey
        });
    }

    // Retry wrapper with exponential backoff
    private async fetchWithRetry(
        url: string,
        options: RequestInit,
        maxRetries: number = 3
    ): Promise<Response> {
        let lastError: Error | null = null;

        for (let attempt = 0; attempt < maxRetries; attempt++) {
            try {
                const response = await fetch(url, options);

                // If rate limited (429), wait and retry
                if (response.status === 429) {
                    const retryAfter = response.headers.get('retry-after');
                    const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : (attempt + 1) * 2000;
                    console.log(`Rate limited (429). Waiting ${waitTime}ms before retry ${attempt + 1}/${maxRetries}`);
                    await delay(waitTime);
                    continue;
                }

                return response;
            } catch (e) {
                lastError = e as Error;
                console.warn(`Fetch attempt ${attempt + 1} failed:`, e);
                await delay((attempt + 1) * 1000);
            }
        }

        throw lastError || new Error('Max retries exceeded');
    }

    async generate(prompt: string, systemPrompt: string = "You are a helpful AI assistant."): Promise<LLMResponse> {
        // Check cache first
        const cacheKey = getCacheKey(prompt, systemPrompt);
        const cached = getFromCache(cacheKey);
        if (cached) {
            return {
                content: cached.content,
                provider: cached.provider
            };
        }

        // 1. Try OpenRouter (Primary)
        try {
            if (!this.openRouterKey) throw new Error("No OpenRouter Key");
            console.log("Attempting OpenRouter...");
            const response = await this.fetchWithRetry("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${this.openRouterKey}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": window.location.origin,
                    "X-Title": "ResearchAgent"
                },
                body: JSON.stringify({
                    model: "google/gemini-2.0-flash-001",
                    max_tokens: 1200,
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: prompt }
                    ]
                })
            });

            if (!response.ok) {
                const errText = await response.text();
                this.lastError = `OpenRouter: ${response.status}`;
                throw new Error(`OpenRouter failed: ${response.status} - ${errText}`);
            }
            const data = await response.json();
            const result = {
                content: data.choices[0].message.content,
                provider: "OpenRouter (Gemini 2.0 Flash)"
            };
            // Cache successful response
            setToCache(cacheKey, result.content, result.provider);
            return result;
        } catch (e) {
            console.warn("OpenRouter failed, switching to Google AI...", e);
        }

        // 2. Try Google AI Direct
        try {
            if (!this.googleKey) throw new Error("No Google Key");
            console.log("Attempting Google AI Direct...");
            const response = await this.fetchWithRetry(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.googleKey}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: `${systemPrompt}\n\nUser: ${prompt}` }] }],
                        generationConfig: {
                            maxOutputTokens: 1200
                        }
                    })
                }
            );

            if (!response.ok) {
                const errText = await response.text();
                this.lastError = `Google AI: ${response.status}`;
                throw new Error(`Google API failed: ${response.status} - ${errText}`);
            }
            const data = await response.json();
            const result = {
                content: data.candidates[0].content.parts[0].text,
                provider: "Google Gemini 2.0 Flash"
            };
            // Cache successful response
            setToCache(cacheKey, result.content, result.provider);
            return result;

        } catch (e) {
            console.warn("Google AI failed, switching to Groq...", e);
        }

        // 3. Try Groq with more aggressive retry for rate limits
        try {
            if (!this.groqKey) throw new Error("No Groq Key");
            console.log("Attempting Groq...");
            const response = await this.fetchWithRetry(
                "https://api.groq.com/openai/v1/chat/completions",
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${this.groqKey}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        model: "llama-3.1-8b-instant",
                        max_tokens: 1200,
                        messages: [
                            { role: "system", content: systemPrompt },
                            { role: "user", content: prompt }
                        ]
                    })
                },
                5 // More retries for Groq since it's our last option
            );

            if (!response.ok) {
                const errText = await response.text();
                this.lastError = `Groq: ${response.status}`;
                throw new Error(`Groq failed: ${response.status} - ${errText}`);
            }
            const data = await response.json();
            const result = {
                content: data.choices[0].message.content,
                provider: "Groq (Llama 3.1)"
            };
            // Cache successful response
            setToCache(cacheKey, result.content, result.provider);
            return result;
        } catch (e) {
            console.error("All providers failed.", e);
            return {
                content: `Error: All AI services failed. ${this.lastError ? `Last error: ${this.lastError}` : ''} Please wait a few minutes and try again (rate limits may be in effect).`,
                provider: "System Error"
            };
        }
    }
}

export const llmService = new LLMService();
