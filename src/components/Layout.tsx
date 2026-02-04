import React from 'react';
import { BrainCircuit, Sparkles, Info, History, Github, Zap, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';

interface LayoutProps {
    children: React.ReactNode;
    onOpenAbout?: () => void;
    onOpenHistory?: () => void;
    isThinking?: boolean;
}

export function Layout({ children, onOpenAbout, onOpenHistory, isThinking }: LayoutProps) {
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="min-h-screen bg-background text-foreground relative overflow-hidden font-sans selection:bg-primary/20">
            {/* Animated Background Orbs */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <motion.div
                    className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-primary/15 rounded-full blur-[150px]"
                    animate={{
                        x: [0, 50, 0],
                        y: [0, 30, 0],
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.div
                    className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-secondary/15 rounded-full blur-[150px]"
                    animate={{
                        x: [0, -40, 0],
                        y: [0, -20, 0],
                    }}
                    transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.div
                    className="absolute top-[40%] right-[20%] w-[300px] h-[300px] bg-accent/10 rounded-full blur-[120px]"
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.5, 0.3],
                    }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                />
            </div>

            {/* Subtle grain overlay */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxwYXRoIGQ9Ik0wIDBoMzAwdjMwMEgweiIgZmlsdGVyPSJ1cmwoI2EpIiBvcGFjaXR5PSIuMDUiLz48L3N2Zz4=')] opacity-50 pointer-events-none" />

            {/* Navbar with gradient border */}
            <nav className="relative z-20 backdrop-blur-xl bg-surface/50 sticky top-0">
                {/* Gradient border bottom */}
                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    {/* Logo */}
                    <motion.div
                        className="flex items-center gap-3"
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: 'spring', stiffness: 400 }}
                    >
                        <div className="relative">
                            <div className="p-2 bg-gradient-to-br from-primary to-secondary rounded-xl shadow-lg shadow-primary/20">
                                <BrainCircuit className="w-6 h-6 text-white" />
                            </div>
                            {isThinking && (
                                <motion.div
                                    className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full"
                                    animate={{ scale: [1, 1.3, 1] }}
                                    transition={{ duration: 1, repeat: Infinity }}
                                />
                            )}
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold text-lg tracking-tight text-foreground">
                                ResearchAgent
                            </span>
                            <span className="text-[10px] text-muted -mt-0.5 font-medium tracking-wider uppercase">
                                Pro Edition
                            </span>
                        </div>
                    </motion.div>

                    {/* Nav Items */}
                    <div className="flex items-center gap-2">
                        {/* Theme Toggle */}
                        <motion.button
                            onClick={toggleTheme}
                            className="btn-ghost p-2"
                            whileTap={{ scale: 0.95 }}
                            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.div
                                    key={theme}
                                    initial={{ y: -20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    exit={{ y: 20, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {theme === 'dark' ? (
                                        <Sun className="w-5 h-5 text-yellow-400" />
                                    ) : (
                                        <Moon className="w-5 h-5 text-indigo-500" />
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </motion.button>

                        {onOpenHistory && (
                            <button
                                onClick={onOpenHistory}
                                className="btn-ghost flex items-center gap-2"
                            >
                                <History className="w-4 h-4" />
                                <span className="hidden sm:inline">History</span>
                            </button>
                        )}

                        {onOpenAbout && (
                            <button
                                onClick={onOpenAbout}
                                className="btn-ghost flex items-center gap-2"
                            >
                                <Info className="w-4 h-4" />
                                <span className="hidden sm:inline">About</span>
                            </button>
                        )}

                        {/* Status Badge */}
                        <div className="hidden md:flex items-center gap-2 ml-2 px-3 py-1.5 rounded-full glass text-sm">
                            {isThinking ? (
                                <>
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                    >
                                        <Zap className="w-4 h-4 text-accent" />
                                    </motion.div>
                                    <span className="text-accent font-medium">Thinking...</span>
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4 text-yellow-400" />
                                    <span className="text-muted">Claude Opus 4.5</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="relative z-10 max-w-7xl mx-auto px-6 py-12">
                {children}
            </main>

            {/* Footer */}
            <footer className="relative z-10 py-8 border-t border-white/5">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-sm text-muted">
                            <BrainCircuit className="w-4 h-4" />
                            <span>Research Agent Pro</span>
                            <span className="opacity-20">|</span>
                            <span>v4.5.0</span>
                        </div>

                        <div className="flex items-center gap-6 text-sm text-muted">
                            <a href="#" className="hover:text-foreground transition-colors flex items-center gap-1">
                                <Github className="w-4 h-4" />
                                GitHub
                            </a>
                            <span>Powered by Multi-Agent AI</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}


