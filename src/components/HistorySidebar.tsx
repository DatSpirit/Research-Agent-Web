import { Clock, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

interface HistoryItem {
    id: string;
    topic: string;
    field: string;
    date: string;
    preview: string;
    content?: string; // Full report content
}

interface HistorySidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (report: string) => void;
}

export function HistorySidebar({ isOpen, onClose, onSelect }: HistorySidebarProps) {
    const [history, setHistory] = useState<HistoryItem[]>([]);

    useEffect(() => {
        if (isOpen) {
            const stored = localStorage.getItem('research_history');
            if (stored) {
                setHistory(JSON.parse(stored));
            }
        }
    }, [isOpen]);

    const clearHistory = () => {
        localStorage.removeItem('research_history');
        setHistory([]);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                    />
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-[#0F0F12] border-l border-white/10 shadow-2xl z-50 flex flex-col"
                    >
                        <div className="flex items-center justify-between p-4 border-b border-white/10">
                            <div className="flex items-center gap-2">
                                <Clock className="w-5 h-5 text-blue-400" />
                                <h2 className="font-semibold text-lg">Research History</h2>
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full">
                                <X className="w-5 h-5 text-muted-foreground" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                            {history.length === 0 ? (
                                <div className="text-center text-muted-foreground mt-10">
                                    <p>No reports saved yet.</p>
                                </div>
                            ) : (
                                history.map((item) => (
                                    <div
                                        key={item.id}
                                        className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-blue-500/50 cursor-pointer transition-colors group"
                                        onClick={() => {
                                            // Load full report content if available
                                            if (item.content) {
                                                onSelect(item.content);
                                                onClose();
                                            } else {
                                                // Fallback for old history items without content
                                                alert(`This report was saved before content storage was implemented. Please regenerate it.`);
                                            }
                                        }}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className="font-medium text-white line-clamp-1">{item.topic}</h3>
                                            <span className="text-xs text-blue-400 px-2 py-0.5 rounded-full bg-blue-400/10 border border-blue-400/20">{item.field}</span>
                                        </div>
                                        <p className="text-xs text-gray-400 mb-2">{new Date(item.date).toLocaleString()}</p>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="p-4 border-t border-white/10">
                            <button
                                onClick={clearHistory}
                                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors text-sm font-medium"
                            >
                                <Trash2 className="w-4 h-4" />
                                Clear All History
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
