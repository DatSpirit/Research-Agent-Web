import { motion, AnimatePresence } from 'framer-motion';
import { Brain, ChevronDown, ChevronUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { ThinkingState } from '../services/ThinkingEngine';

interface ThinkingOverlayProps {
    state: ThinkingState;
}

export function ThinkingOverlay({ state }: ThinkingOverlayProps) {
    // Start collapsed by default
    const [isExpanded, setIsExpanded] = useState(false);

    // Auto-collapse after initial render
    useEffect(() => {
        if (state.isThinking) {
            // Keep collapsed during thinking
            setIsExpanded(false);
        }
    }, [state.isThinking]);

    // Don't render if no thoughts
    if (!state.currentThought && state.thoughtHistory.length === 0) {
        return null;
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="fixed bottom-4 right-4 z-40 max-w-xs"
            >
                <div className="bg-surface/95 backdrop-blur-md border border-border rounded-xl shadow-xl overflow-hidden">
                    {/* Mini Header - Always visible */}
                    <div
                        className="flex items-center gap-2 p-3 cursor-pointer hover:bg-white/5 transition-colors"
                        onClick={() => setIsExpanded(!isExpanded)}
                    >
                        <div className="relative">
                            <Brain className="w-4 h-4 text-primary" />
                            {state.isThinking && (
                                <motion.div
                                    className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-primary rounded-full"
                                    animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
                                    transition={{ duration: 0.8, repeat: Infinity }}
                                />
                            )}
                        </div>
                        <span className="text-xs font-medium text-foreground flex-1">
                            {state.isThinking ? 'AI đang suy nghĩ...' : 'Hoàn tất'}
                        </span>
                        {isExpanded ? (
                            <ChevronDown className="w-3 h-3 text-muted" />
                        ) : (
                            <ChevronUp className="w-3 h-3 text-muted" />
                        )}
                    </div>

                    {/* Expanded Content */}
                    <AnimatePresence>
                        {isExpanded && (
                            <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: 'auto' }}
                                exit={{ height: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="px-3 pb-3 border-t border-border pt-2">
                                    <p className="text-xs text-muted leading-relaxed max-h-24 overflow-y-auto">
                                        {state.currentThought || 'Chờ xử lý tiếp theo...'}
                                    </p>
                                    {state.thoughtHistory.length > 1 && (
                                        <p className="text-[10px] text-muted/60 mt-2">
                                            {state.thoughtHistory.length} bước suy nghĩ
                                        </p>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
