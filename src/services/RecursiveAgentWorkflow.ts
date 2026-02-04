
import { LLMService } from './llm';

export interface Section {
    title: string;
    description: string;
    wordCountTarget: number;
    status: 'pending' | 'researching' | 'writing' | 'completed';
    content?: string;
    notes?: string[]; // Research notes
}

export interface WorkflowState {
    status: 'idle' | 'planning' | 'executing' | 'compiling' | 'completed' | 'error';
    sections: Section[];
    currentSectionIndex: number;
    logs: string[];
    finalReport: string;
}

export class RecursiveAgentWorkflow {
    private llm: LLMService;
    private state: WorkflowState;
    private onUpdate: (state: WorkflowState) => void;

    constructor(llmService: LLMService, onUpdate: (state: WorkflowState) => void) {
        this.llm = llmService;
        this.onUpdate = onUpdate;
        this.state = {
            status: 'idle',
            sections: [],
            currentSectionIndex: -1,
            logs: [],
            finalReport: ''
        };
    }

    private log(message: string) {
        console.log(`[Workflow] ${message}`);
        this.state.logs = [...this.state.logs, message];
        this.updateState({});
    }

    private updateState(updates: Partial<WorkflowState>) {
        this.state = { ...this.state, ...updates };
        this.onUpdate(this.state);
    }

    async start(topic: string, field: string, files: File[]) {
        try {
            this.updateState({ status: 'planning', logs: ['Starting Academic Workflow...'] });

            // 1. Context Preparation
            let fileContext = '';
            if (files.length > 0) {
                this.log(`Processing ${files.length} files...`);
                // In a real app, strict PDF parsing would happen here. 
                // For now, we use filenames/basic mock content or simple reading if implemented.
                fileContext = `Attached Files: ${files.map(f => f.name).join(', ')}`;
            }

            // 2. Planning Phase (Manager)
            this.log('Manager: Analyzing requirements and creating Table of Contents...');
            const sections = await this.generateTableOfContents(topic, field, fileContext);
            this.updateState({ sections, currentSectionIndex: 0, status: 'executing' });

            // 3. Execution Phase (Iterative)
            const completedSections: Section[] = [];
            for (let i = 0; i < sections.length; i++) {
                this.updateState({ currentSectionIndex: i });
                const section = sections[i];
                this.log(`Starting Section ${i + 1}/${sections.length}: ${section.title}`);

                // Research
                section.status = 'researching';
                this.updateState({}); // Trigger UI update
                const notes = await this.researchSection(section, topic, fileContext);
                section.notes = notes;

                // Write
                section.status = 'writing';
                this.updateState({});
                const content = await this.writeSection(section, notes, topic);
                section.content = content;

                section.status = 'completed';
                completedSections.push(section);
                this.updateState({ sections: [...sections] }); // Update list
            }

            // 4. Compilation
            this.updateState({ status: 'compiling' });
            this.log('Compiling final report and formatting citations...');
            const finalReport = await this.compileReport(completedSections, topic);

            this.updateState({
                status: 'completed',
                finalReport
            });
            this.log('Workflow Completed Successfully.');

        } catch (error) {
            this.log(`Error: ${error}`);
            this.updateState({ status: 'error' });
        }
    }

    private async generateTableOfContents(topic: string, field: string, context: string): Promise<Section[]> {
        const prompt = `
            Role: Academic Research Manager.
            Task: Create a detailed Table of Contents for a comprehensive academic report.
            Topic: "${topic}"
            Field: "${field}"
            Context: ${context}
            
            Requirements:
            - The report must be very detailed (targeting 8000 words total).
            - Break it down into 5-8 logical sections.
            - Include specific word count targets for each section (e.g., 800-1500 words).
            - Return ONLY a JSON array of objects with keys: "title", "description", "wordCountTarget".
            - Example: [{"title": "Introduction", "description": "...", "wordCountTarget": 800}]
        `;

        const response = await this.llm.generate(prompt, "You are a JSON-only output generator.");
        try {
            // Basic cleanup for JSON parsing
            const cleanJson = response.content.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleanJson);
        } catch (e) {
            this.log('Failed to parse TOC JSON, falling back to default structure.');
            return [
                { title: "Introduction", description: "Overview of the topic", wordCountTarget: 1000, status: 'pending' },
                { title: "Analysis", description: "Deep dive analysis", wordCountTarget: 2000, status: 'pending' },
                { title: "Conclusion", description: "Summary of findings", wordCountTarget: 1000, status: 'pending' }
            ];
        }
    }

    private async researchSection(section: Section, topic: string, globalContext: string): Promise<string[]> {
        this.log(`Researcher: Gathering sources for "${section.title}"...`);
        const prompt = `
            Role: Academic Researcher.
            Task: Find key information, facts, and relevant academic citations (2021-2025) for a specific section of a report.
            Topic: "${topic}"
            Section: "${section.title}"
            Description: "${section.description}"
            Context: ${globalContext}

            Output: A structured list of 10-15 key points/notes with citations. 
            Format: "- [Point] (Source, Year)"
        `;
        const response = await this.llm.generate(prompt);
        return response.content.split('\n').filter(line => line.trim().length > 0);
    }

    private async writeSection(section: Section, notes: string[], topic: string): Promise<string> {
        this.log(`Writer: Drafting "${section.title}" (${section.wordCountTarget} words)...`);
        const prompt = `
            Role: Academic Writer.
            Task: Write the full content for the section "${section.title}".
            Topic: "${topic}"
            Target Word Count: ${section.wordCountTarget} words.
            
            Research Notes:
            ${notes.join('\n')}

            Instructions:
            - Write in a formal, academic tone.
            - Use the provided research notes.
            - format using Markdown (headers, bolding).
            - INSERT CITATIONS strictly in APA format (Author, Year).
            - Do NOT write the main title again, just the content (subheaders are okay).
            - Do NOT use horizontal rules (---) or divider lines.
            - Avoid filler words. Focus on high information density and analysis.
            - Ensure the content is detailed but direct.
        `;
        const response = await this.llm.generate(prompt);
        return response.content;
    }

    private async compileReport(sections: Section[], topic: string): Promise<string> {
        let fullContent = `# ${topic}\n\n`;

        fullContent += `## Table of Contents\n`;
        sections.forEach((s, i) => fullContent += `${i + 1}. [${s.title}](#section-${i})\n`);
        fullContent += `\n---\n\n`;

        sections.forEach((s, i) => {
            fullContent += `<a name="section-${i}"></a>\n`;
            fullContent += `## ${s.title}\n\n`;
            fullContent += `${s.content}\n\n`;
        });

        // Add automated References section (mocked for now, real implementation would aggregate citations)
        fullContent += `## References\n\n`;
        fullContent += `> [!NOTE]\n> Citations were generated by AI based on the context provided. Please verify all references.\n\n`;

        return fullContent;
    }
}
