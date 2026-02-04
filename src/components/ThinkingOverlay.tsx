import { motion, AnimatePresence } from 'framer-motion';
import { Brain, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { ThinkingState } from '../services/ThinkingEngine';

interface ThinkingOverlayProps {
    state: ThinkingState;
}

export function ThinkingOverlay({ state }: ThinkingOverlayProps) {
    const [isExpanded, setIsExpanded] = useState(true);
    const [showHistory, setShowHistory] = useState(false);

    if (!state.currentThought && state.thoughtHistory.length === 0) {
        return null;
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="thinking-panel"
            >
                {/* Header */}
                <div
                    className="thinking-header cursor-pointer select-none"
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <div className="relative">
                        <Brain className="thinking-brain text-accent" />
                        {state.isThinking && (
                            <motion.div
                                className="absolute -top-1 -right-1 w-2 h-2 bg-accent rounded-full"
                                animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                                transition={{ duration: 1, repeat: Infinity }}
                            />
                        )}
                    </div>
                    <span className="flex-1">
                        {state.isThinking ? 'Thinking...' : 'AI Reasoning'}
                    </span>
                    <Sparkles className="w-4 h-4 text-primary/60" />
                    {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-muted" />
                    ) : (
                        <ChevronUp className="w-4 h-4 text-muted" />
                    )}
                </div>

                {/* Content */}
                <AnimatePresence>
                    {isExpanded && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                        >
                            {/* Current Thought */}
                            <div className="max-h-40 overflow-y-auto">
                                <p className="thinking-text">
                                    {state.currentThought || 'Waiting for next action...'}
                                    {state.isThinking && <span className="thinking-cursor" />}
                                </p>
                            </div>

                            {/* History Toggle */}
                            {state.thoughtHistory.length > 1 && (
                                <div className="mt-3 pt-3 border-t border-white/10">
                                    <button
                                        onClick={() => setShowHistory(!showHistory)}
                                        className="text-xs text-muted hover:text-foreground transition-colors"
                                    >
                                        {showHistory ? 'Hide' : 'Show'} thought history ({state.thoughtHistory.length})
                                    </button>

                                    <AnimatePresence>
                                        {showHistory && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="mt-2 space-y-2 max-h-32 overflow-y-auto"
                                            >
                                                {state.thoughtHistory.slice(0, -1).reverse().map((thought, i) => (
                                                    <p key={i} className="text-xs text-muted/60 italic">
                                                        {thought.slice(0, 100)}...
                                                    </p>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </AnimatePresence>
    );
}
