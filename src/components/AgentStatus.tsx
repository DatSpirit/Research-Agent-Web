import { Bot, CheckCircle, FileText, Globe, ListTree, PenTool, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { cn } from '../lib/utils';

export type AgentRole = 'Manager' | 'Researcher' | 'Architect' | 'Writer' | 'Reviewer';
export type AgentState = 'idle' | 'working' | 'completed' | 'waiting';

interface AgentStatusProps {
    currentStep: AgentRole | null;
    agentLogs: Record<AgentRole, string>;
}

const agentIcons: Record<AgentRole, React.ReactNode> = {
    'Manager': <Bot className="w-4 h-4" />,
    'Researcher': <Globe className="w-4 h-4" />,
    'Architect': <ListTree className="w-4 h-4" />,
    'Writer': <PenTool className="w-4 h-4" />,
    'Reviewer': <FileText className="w-4 h-4" />,
};

const steps: AgentRole[] = ['Manager', 'Researcher', 'Architect', 'Writer', 'Reviewer'];

export function AgentStatus({ currentStep, agentLogs }: AgentStatusProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    const currentIndex = currentStep ? steps.indexOf(currentStep) : -1;
    const progress = currentStep ? Math.round(((currentIndex + 1) / steps.length) * 100) : 0;

    const getStatus = (role: AgentRole): AgentState => {
        if (!currentStep) return 'idle';
        const roleIndex = steps.indexOf(role);
        if (role === currentStep) return 'working';
        if (roleIndex < currentIndex) return 'completed';
        return 'waiting';
    };

    if (!currentStep) return null;

    return (
        <div className="py-4">
            {/* Compact Progress Bar */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-4"
            >
                {/* Header - Clickable to expand */}
                <div
                    className="flex items-center justify-between cursor-pointer select-none"
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <div className="flex items-center gap-3">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                            className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center"
                        >
                            {agentIcons[currentStep]}
                        </motion.div>
                        <div>
                            <p className="font-medium text-sm text-foreground">
                                {currentStep} Agent đang xử lý...
                            </p>
                            <p className="text-xs text-muted line-clamp-1 max-w-md">
                                {agentLogs[currentStep] || 'Đang làm việc...'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-primary">{progress}%</span>
                        {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-muted" />
                        ) : (
                            <ChevronDown className="w-4 h-4 text-muted" />
                        )}
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 progress-bar">
                    <motion.div
                        className="progress-bar-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.5 }}
                    />
                </div>

                {/* Step Indicators */}
                <div className="mt-3 flex justify-between">
                    {steps.map((step, idx) => {
                        const status = getStatus(step);
                        return (
                            <div
                                key={step}
                                className="flex flex-col items-center gap-1"
                            >
                                <div className={cn(
                                    "w-6 h-6 rounded-full flex items-center justify-center transition-all",
                                    status === 'completed' && "bg-green-500/20 text-green-400",
                                    status === 'working' && "bg-primary/20 text-primary animate-pulse",
                                    status === 'waiting' && "bg-white/5 text-muted"
                                )}>
                                    {status === 'completed' ? (
                                        <CheckCircle className="w-3 h-3" />
                                    ) : (
                                        <span className="text-[10px] font-medium">{idx + 1}</span>
                                    )}
                                </div>
                                <span className={cn(
                                    "text-[10px] hidden sm:block",
                                    status === 'working' ? "text-primary font-medium" : "text-muted"
                                )}>
                                    {step}
                                </span>
                            </div>
                        );
                    })}
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                    {isExpanded && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                                {steps.map((step) => {
                                    const status = getStatus(step);
                                    return (
                                        <div
                                            key={step}
                                            className={cn(
                                                "flex items-start gap-3 p-2 rounded-lg transition-colors",
                                                status === 'working' && "bg-primary/10",
                                                status === 'completed' && "bg-green-500/5"
                                            )}
                                        >
                                            <div className={cn(
                                                "mt-0.5",
                                                status === 'completed' && "text-green-400",
                                                status === 'working' && "text-primary",
                                                status === 'waiting' && "text-muted/50"
                                            )}>
                                                {agentIcons[step]}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className={cn(
                                                        "text-sm font-medium",
                                                        status === 'waiting' && "text-muted/50"
                                                    )}>
                                                        {step}
                                                    </span>
                                                    {status === 'completed' && (
                                                        <CheckCircle className="w-3 h-3 text-green-400" />
                                                    )}
                                                    {status === 'working' && (
                                                        <motion.span
                                                            animate={{ opacity: [1, 0.5, 1] }}
                                                            transition={{ duration: 1, repeat: Infinity }}
                                                            className="text-xs text-primary"
                                                        >
                                                            ● Processing
                                                        </motion.span>
                                                    )}
                                                </div>
                                                {agentLogs[step] && (
                                                    <p className="text-xs text-muted line-clamp-2 mt-0.5">
                                                        {agentLogs[step]}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}
