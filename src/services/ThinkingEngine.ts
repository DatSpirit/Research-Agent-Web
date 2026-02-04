import { LLMService } from './llm';

export interface ThinkingState {
    isThinking: boolean;
    currentThought: string;
    thoughtHistory: string[];
}

/**
 * ThinkingEngine - Implements a "pre-action" reasoning step
 * Mimics how advanced AI models like Claude provide visible reasoning traces
 */
export class ThinkingEngine {
    private llm: LLMService;
    private onThinkingUpdate: (state: ThinkingState) => void;
    private state: ThinkingState;

    constructor(llmService: LLMService, onUpdate: (state: ThinkingState) => void) {
        this.llm = llmService;
        this.onThinkingUpdate = onUpdate;
        this.state = {
            isThinking: false,
            currentThought: '',
            thoughtHistory: []
        };
    }

    private updateState(updates: Partial<ThinkingState>) {
        this.state = { ...this.state, ...updates };
        this.onThinkingUpdate(this.state);
    }

    /**
     * Generate a reasoning trace before acting
     * @param context - The current task context
     * @param nextAction - What the agent is about to do
     */
    async think(context: string, nextAction: string): Promise<string> {
        this.updateState({ isThinking: true, currentThought: '' });

        const thinkingPrompt = `
You are an AI assistant's internal reasoning module. Before taking an action, you must think through it carefully.

## Current Context
${context}

## Planned Action
${nextAction}

## Your Task
Generate a concise internal monologue (2-4 sentences) explaining:
1. What you understand about the current state
2. Why the planned action is appropriate
3. What you expect to happen next

Write in first person ("I"), as if thinking out loud. Be analytical but concise.
Example: "I see the user wants a security analysis. Given the EduNex context, I should focus on WLAN vulnerabilities first. This will establish a foundation for the mobile security section..."

Your thinking:`;

        try {
            const response = await this.llm.generate(
                thinkingPrompt,
                "You are an internal reasoning module. Output only the thinking trace, nothing else."
            );

            const thought = response.content.trim();

            this.updateState({
                currentThought: thought,
                thoughtHistory: [...this.state.thoughtHistory, thought],
                isThinking: false
            });

            return thought;
        } catch (error) {
            const fallbackThought = `Analyzing the context and preparing to ${nextAction.toLowerCase()}...`;
            this.updateState({
                currentThought: fallbackThought,
                isThinking: false
            });
            return fallbackThought;
        }
    }

    /**
     * Quick thought without LLM call (for minor steps)
     */
    quickThink(thought: string) {
        this.updateState({
            currentThought: thought,
            thoughtHistory: [...this.state.thoughtHistory, thought]
        });
    }

    /**
     * Clear thinking state
     */
    reset() {
        this.updateState({
            isThinking: false,
            currentThought: '',
            thoughtHistory: []
        });
    }

    getState(): ThinkingState {
        return this.state;
    }
}
