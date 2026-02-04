import { useState, useCallback, useRef } from 'react';
import type { AgentRole } from '../components/AgentStatus';
import { llmService } from '../services/llm';
import { RecursiveAgentWorkflow, type WorkflowState } from '../services/RecursiveAgentWorkflow';
import type { ThinkingState } from '../services/ThinkingEngine';

export type WorkflowMode = 'simple' | 'academic';

interface UseAgentWorkflowReturn {
    currentStep: AgentRole | null;
    agentLogs: Record<AgentRole, string>;
    report: string;
    isProcessing: boolean;
    mode: WorkflowMode;
    setMode: (mode: WorkflowMode) => void;
    startResearch: (topic: string, field: string, files?: File[]) => void;
    thinkingState: ThinkingState;
    setReport: (report: string) => void;
}

export function useAgentWorkflow(): UseAgentWorkflowReturn {
    const [mode, setMode] = useState<WorkflowMode>('simple');
    const [currentStep, setCurrentStep] = useState<AgentRole | null>(null);
    const [agentLogs, setAgentLogs] = useState<Record<AgentRole, string>>({
        Manager: '',
        Researcher: '',
        Architect: '',
        Writer: '',
        Reviewer: ''
    });
    const [report, setReport] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    // Ref to hold the instance if needed, though we instantiate per run
    const recursiveEngine = useRef<RecursiveAgentWorkflow | null>(null);

    // Thinking state exposed to UI (ThinkingEngine integration is for future enhancement)
    const [thinkingState] = useState<ThinkingState>({
        isThinking: false,
        currentThought: '',
        thoughtHistory: []
    });

    const updateLog = (role: AgentRole, message: string) => {
        setAgentLogs(prev => ({ ...prev, [role]: message }));
    };

    const runSimpleWorkflow = async (topic: string, field: string, files: File[]) => {
        try {
            // 1. Manager Agent
            setCurrentStep('Manager');
            updateLog('Manager', `Analyzing topic: "${topic}" in field: ${field}...`);

            // Handle file context
            let fileContext = "";
            if (files.length > 0) {
                updateLog('Manager', `Processing ${files.length} uploaded files...`);
                fileContext = `User provided files: ${files.map(f => f.name).join(', ')}`;
            }

            const managerPrompt = `
        Role: Research Manager.
        Task: Create a research plan for topic: "${topic}" in field: "${field}".
        Context: ${fileContext}
        Output: A brief 2-sentence plan on how to approach this.
      `;
            const managerRes = await llmService.generate(managerPrompt);
            updateLog('Manager', `Plan Plan: ${managerRes.content}`);

            // 2. Researcher Agent
            setCurrentStep('Researcher');
            updateLog('Researcher', `Executing search strategies...`);
            const researchPrompt = `
        Role: Researcher.
        Topic: ${topic}.
        Plan: ${managerRes.content}.
        Task: Provide 3 key facts or data points about this topic.
      `;
            const researchRes = await llmService.generate(researchPrompt);
            updateLog('Researcher', `Findings: ${researchRes.content.slice(0, 100)}...`);

            // 3. Architect Agent
            setCurrentStep('Architect');
            updateLog('Architect', `Structuring report based on data...`);
            const architectPrompt = `
        Role: Information Architect.
        Data: ${researchRes.content}.
        Task: Create a 3-section outline for the report (Introduction, Main Analysis, Conclusion).
        Output: JSON format of the outline.
      `;
            // We skip JSON parsing for robustness in this demo and just pass text
            const architectRes = await llmService.generate(architectPrompt);
            updateLog('Architect', `Structure ready.`);

            // 4. Writer Agent
            setCurrentStep('Writer');
            updateLog('Writer', `Drafting full content...`);
            const writerPrompt = `
        Role: Technical Writer.
        Field: ${field}.
        Topic: ${topic}.
        Facts: ${researchRes.content}.
        Structure: ${architectRes.content}.
        Task: Write a comprehensive professional report in Markdown format.
        Include Executive Summary, Detailed Analysis, and Conclusion.
        Use professional tone.
      `;
            const writerRes = await llmService.generate(writerPrompt);
            updateLog('Writer', `Draft generated.`);

            // 5. Reviewer Agent
            setCurrentStep('Reviewer');
            updateLog('Reviewer', `Validating content and citations...`);
            // Simulate review check
            const reviewerPrompt = `
        Role: Editor.
        Task: Review the following text for clarity and fix any errors. Return the polished Markdown.
        Text: ${writerRes.content}
      `;
            const finalRes = await llmService.generate(reviewerPrompt);
            updateLog('Reviewer', `Final report approved.`);

            return finalRes.content;

        } catch (error) {
            console.error(error);
            updateLog('Manager', `Error occurred: ${error}`);
            throw error;
        }
    };

    const runAcademicWorkflow = async (topic: string, field: string, files: File[]) => {
        return new Promise<string>((resolve, reject) => {
            const engine = new RecursiveAgentWorkflow(llmService, (state: WorkflowState) => {
                // Map Recursive State to Simple Logs for UI Compatibility
                // This is a mapping adapter
                if (state.status === 'planning') {
                    setCurrentStep('Manager');
                    updateLog('Manager', state.logs[state.logs.length - 1]);
                } else if (state.status === 'executing') {
                    setCurrentStep('Researcher'); // or 'Writer' depending on internal state
                    // Show progress of sections
                    const currentSec = state.sections[state.currentSectionIndex];
                    if (currentSec) {
                        const role = currentSec.status === 'writing' ? 'Writer' : 'Researcher';
                        setCurrentStep(role as any);
                        updateLog(role as any, `Section ${state.currentSectionIndex + 1}/${state.sections.length} (${currentSec.title}): ${state.logs[state.logs.length - 1]}`);
                    }
                } else if (state.status === 'compiling') {
                    setCurrentStep('Reviewer');
                    updateLog('Reviewer', 'Compiling final academic report...');
                } else if (state.status === 'completed') {
                    resolve(state.finalReport);
                } else if (state.status === 'error') {
                    reject(new Error('Recursive Workflow Failed'));
                }
            });

            recursiveEngine.current = engine;
            engine.start(topic, field, files);
        });
    };

    const startResearch = useCallback(async (topic: string, field: string, files: File[] = []) => {
        setIsProcessing(true);
        setReport('');
        setAgentLogs({ Manager: '', Researcher: '', Architect: '', Writer: '', Reviewer: '' });

        try {
            let finalContent = '';
            if (mode === 'academic') {
                finalContent = await runAcademicWorkflow(topic, field, files);
            } else {
                finalContent = await runSimpleWorkflow(topic, field, files);
            }

            setReport(finalContent);
            // Save to History (LocalStorage) with full report content
            const newHistoryItem = {
                id: Date.now().toString(),
                topic,
                field,
                date: new Date().toISOString(),
                preview: finalContent.slice(0, 100) + "...",
                content: finalContent // Store full report
            };
            const existingHistory = JSON.parse(localStorage.getItem('research_history') || '[]');
            localStorage.setItem('research_history', JSON.stringify([newHistoryItem, ...existingHistory]));

        } catch (error) {
            console.error("Workflow failed", error);
        } finally {
            setIsProcessing(false);
            setCurrentStep(null);
        }
    }, [mode]);

    return { currentStep, agentLogs, report, isProcessing, startResearch, mode, setMode, thinkingState, setReport };
}
