import { Bot, CheckCircle, FileText, Globe, ListTree, PenTool, Brain } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

export type AgentRole = 'Manager' | 'Researcher' | 'Architect' | 'Writer' | 'Reviewer';
export type AgentState = 'idle' | 'working' | 'completed' | 'waiting';

interface AgentCardProps {
    role: AgentRole;
    state: AgentState;
    log: string;
    icon: React.ReactNode;
    delay: number;
}

function AgentCard({ role, state, log, icon, delay }: AgentCardProps) {
    const isWorking = state === 'working';
    const isCompleted = state === 'completed';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.4 }}
            className={cn(
                "agent-card",
                isWorking && "active",
                isCompleted && "border-green-500/30 bg-green-500/5"
            )}
        >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div className={cn(
                    "agent-icon",
                    isWorking && "active",
                    isCompleted && "from-green-500/20 to-emerald-500/20"
                )}>
                    {icon}
                </div>

                {isWorking && (
                    <motion.div
                        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        <Brain className="w-5 h-5 text-accent" />
                    </motion.div>
                )}

                {isCompleted && (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 500 }}
                    >
                        <CheckCircle className="w-5 h-5 text-green-400" />
                    </motion.div>
                )}
            </div>

            {/* Role & Status */}
            <h3 className="font-semibold text-lg text-foreground">{role}</h3>
            <p className={cn(
                "text-xs uppercase tracking-wider mb-3 font-medium",
                isWorking ? "text-accent" : isCompleted ? "text-green-400" : "text-muted"
            )}>
                {isWorking ? "● Processing" : state}
            </p>

            {/* Terminal Output */}
            <div className="relative h-16 bg-black/30 rounded-lg p-3 font-mono text-xs overflow-hidden border border-white/5">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none z-10" />
                <p className={cn(
                    "text-muted line-clamp-3",
                    isWorking && "text-foreground/80"
                )}>
                    {log || "Waiting for task..."}
                    {isWorking && <span className="thinking-cursor" />}
                </p>
            </div>

            {/* Progress Bar */}
            {isWorking && (
                <div className="progress-bar mt-4">
                    <motion.div
                        className="progress-bar-fill"
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 8, ease: 'linear', repeat: Infinity }}
                    />
                </div>
            )}
        </motion.div>
    );
}

interface AgentStatusProps {
    currentStep: AgentRole | null;
    agentLogs: Record<AgentRole, string>;
    progress?: number; // Optional: 0-100 for academic mode
}

export function AgentStatus({ currentStep, agentLogs, progress }: AgentStatusProps) {
    const getStatus = (role: AgentRole): AgentState => {
        if (!currentStep) return 'idle';
        const steps: AgentRole[] = ['Manager', 'Researcher', 'Architect', 'Writer', 'Reviewer'];
        const currentIndex = steps.indexOf(currentStep);
        const roleIndex = steps.indexOf(role);

        if (role === currentStep) return 'working';
        if (roleIndex < currentIndex) return 'completed';
        return 'waiting';
    };

    const agents: { role: AgentRole; icon: React.ReactNode; description: string }[] = [
        { role: 'Manager', icon: <Bot className="w-6 h-6" />, description: 'Plans & orchestrates' },
        { role: 'Researcher', icon: <Globe className="w-6 h-6" />, description: 'Gathers sources' },
        { role: 'Architect', icon: <ListTree className="w-6 h-6" />, description: 'Structures content' },
        { role: 'Writer', icon: <PenTool className="w-6 h-6" />, description: 'Drafts sections' },
        { role: 'Reviewer', icon: <FileText className="w-6 h-6" />, description: 'Quality check' },
    ];

    return (
        <div className="py-8 space-y-6">
            {/* Overall Progress (for academic mode) */}
            {progress !== undefined && (
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-foreground">Overall Progress</span>
                        <span className="text-sm text-accent">{progress}%</span>
                    </div>
                    <div className="progress-bar">
                        <motion.div
                            className="progress-bar-fill"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                </div>
            )}

            {/* Agent Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {agents.map((agent, index) => (
                    <AgentCard
                        key={agent.role}
                        role={agent.role}
                        icon={agent.icon}
                        state={getStatus(agent.role)}
                        log={agentLogs[agent.role]}
                        delay={index * 0.08}
                    />
                ))}
            </div>
        </div>
    );
}

