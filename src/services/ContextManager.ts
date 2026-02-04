import { LLMService } from './llm';

export interface ContextEntry {
    section: string;
    summary: string;
    keyPoints: string[];
    timestamp: number;
}

export interface ContextState {
    entries: ContextEntry[];
    totalTokensEstimate: number;
}

/**
 * ContextManager - Manages rolling context window for extended conversations
 * Summarizes previous sections to stay within token limits while maintaining coherence
 */
export class ContextManager {
    private llm: LLMService;
    private entries: ContextEntry[] = [];
    private _maxTokens: number;
    private summaryThreshold: number;

    constructor(llmService: LLMService, maxTokens: number = 4000) {
        this.llm = llmService;
        this._maxTokens = maxTokens;
        this.summaryThreshold = maxTokens * 0.7; // Start summarizing at 70% capacity
    }

    /**
     * Estimate token count (rough: ~4 chars per token)
     */
    private estimateTokens(text: string): number {
        return Math.ceil(text.length / 4);
    }

    /**
     * Get max tokens limit
     */
    getMaxTokens(): number {
        return this._maxTokens;
    }

    /**
     * Get total estimated tokens in context
     */
    getTotalTokens(): number {
        return this.entries.reduce((sum, entry) => {
            const entryText = entry.summary + entry.keyPoints.join(' ');
            return sum + this.estimateTokens(entryText);
        }, 0);
    }

    /**
     * Add a new section to the context
     */
    async addSection(section: string, content: string): Promise<void> {
        // Extract key points from the content
        const keyPoints = await this.extractKeyPoints(content);

        // Create a summary
        const summary = await this.summarizeContent(content);

        const entry: ContextEntry = {
            section,
            summary,
            keyPoints,
            timestamp: Date.now()
        };

        this.entries.push(entry);

        // Check if we need to compress older entries
        if (this.getTotalTokens() > this.summaryThreshold) {
            await this.compressOldEntries();
        }
    }

    /**
     * Extract key points from content
     */
    private async extractKeyPoints(content: string): Promise<string[]> {
        const prompt = `
Extract 3-5 key points from this content. Return only bullet points.

Content:
${content.slice(0, 2000)}

Key points:`;

        try {
            const response = await this.llm.generate(prompt, "Extract key points. Output only bullet points.");
            return response.content
                .split('\n')
                .filter(line => line.trim().startsWith('-') || line.trim().startsWith('•'))
                .map(line => line.replace(/^[-•]\s*/, '').trim())
                .filter(line => line.length > 0)
                .slice(0, 5);
        } catch {
            // Fallback: extract first sentences
            const sentences = content.match(/[^.!?]+[.!?]+/g) || [];
            return sentences.slice(0, 3).map(s => s.trim());
        }
    }

    /**
     * Create a brief summary of content
     */
    private async summarizeContent(content: string): Promise<string> {
        const prompt = `
Summarize this content in 1-2 sentences, focusing on the main findings or arguments.

Content:
${content.slice(0, 2000)}

Summary:`;

        try {
            const response = await this.llm.generate(prompt, "Summarize concisely. Output only the summary.");
            return response.content.trim().slice(0, 500);
        } catch {
            // Fallback: use first 200 chars
            return content.slice(0, 200).trim() + '...';
        }
    }

    /**
     * Compress older entries to save tokens
     */
    private async compressOldEntries(): Promise<void> {
        if (this.entries.length <= 2) return;

        // Keep the most recent 2 entries intact, compress the rest
        const toCompress = this.entries.slice(0, -2);
        const toKeep = this.entries.slice(-2);

        // Create a mega-summary of old entries
        const combinedContent = toCompress
            .map(e => `${e.section}: ${e.summary}`)
            .join('\n');

        const megaSummary = await this.summarizeContent(combinedContent);

        // Replace old entries with a single compressed entry
        const compressedEntry: ContextEntry = {
            section: 'Previous Sections (Compressed)',
            summary: megaSummary,
            keyPoints: toCompress.flatMap(e => e.keyPoints).slice(0, 5),
            timestamp: Date.now()
        };

        this.entries = [compressedEntry, ...toKeep];
    }

    /**
     * Get context string for LLM prompts
     */
    getContextForPrompt(): string {
        if (this.entries.length === 0) return '';

        return `
## Previous Context
${this.entries.map(entry => `
### ${entry.section}
${entry.summary}
Key points:
${entry.keyPoints.map(p => `- ${p}`).join('\n')}
`).join('\n')}
`;
    }

    /**
     * Get specific section context
     */
    getSectionContext(section: string): ContextEntry | undefined {
        return this.entries.find(e => e.section.toLowerCase().includes(section.toLowerCase()));
    }

    /**
     * Clear all context
     */
    reset(): void {
        this.entries = [];
    }

    /**
     * Get current state
     */
    getState(): ContextState {
        return {
            entries: this.entries,
            totalTokensEstimate: this.getTotalTokens()
        };
    }
}
