import { X, Code, Workflow, Zap, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AboutModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-4xl bg-[#0F0F12] border border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/5">
                        <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                            Project Architecture
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/10 rounded-full transition-colors"
                        >
                            <X className="w-6 h-6 text-muted-foreground" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="overflow-y-auto p-6 space-y-8 custom-scrollbar">

                        {/* Tech Stack Section */}
                        <section>
                            <div className="flex items-center gap-2 mb-4">
                                <Code className="w-6 h-6 text-blue-500" />
                                <h3 className="text-xl font-semibold text-white">Technology Stack</h3>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                    <h4 className="font-medium text-blue-400 mb-2">Core Framework</h4>
                                    <ul className="space-y-2 text-gray-400 text-sm">
                                        <li>• <strong className="text-white">React 18</strong>: Component-based UI Architecture</li>
                                        <li>• <strong className="text-white">Vite</strong>: Next-generation frontend tooling</li>
                                        <li>• <strong className="text-white">TypeScript</strong>: Type-safe logic implementation</li>
                                    </ul>
                                </div>
                                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                    <h4 className="font-medium text-purple-400 mb-2">Styling & Performance</h4>
                                    <ul className="space-y-2 text-gray-400 text-sm">
                                        <li>• <strong className="text-white">Tailwind CSS</strong>: Utility-first design system</li>
                                        <li>• <strong className="text-white">Framer Motion</strong>: Physics-based animations</li>
                                        <li>• <strong className="text-white">Glassmorphism</strong>: Advanced CSS backdrops</li>
                                    </ul>
                                </div>
                            </div>
                        </section>

                        {/* Workflow Section */}
                        <section>
                            <div className="flex items-center gap-2 mb-4">
                                <Workflow className="w-6 h-6 text-green-500" />
                                <h3 className="text-xl font-semibold text-white">Multi-Agent Logic Flow</h3>
                            </div>
                            <div className="relative p-6 rounded-xl bg-white/5 border border-white/5">
                                <div className="absolute left-9 top-6 bottom-6 w-0.5 bg-gradient-to-b from-blue-500/50 to-purple-500/0"></div>

                                <div className="space-y-6">
                                    {[
                                        { title: 'Manager Agent', desc: 'Analyzes user input & selects domain template', color: 'text-blue-400' },
                                        { title: 'Researcher Node', desc: 'Simulates web crawling & data extraction', color: 'text-cyan-400' },
                                        { title: 'Architect Node', desc: 'Structures data into logical outline', color: 'text-green-400' },
                                        { title: 'Writer Engine', desc: 'Generates semantic content per section', color: 'text-yellow-400' },
                                        { title: 'Reviewer Node', desc: 'Validates integrity & finalizes output', color: 'text-purple-400' },
                                    ].map((step, idx) => (
                                        <div key={idx} className="relative pl-10 flex items-start gap-3">
                                            <div className={`absolute left-0 w-6 h-6 rounded-full bg-[#0F0F12] border-2 border-white/20 flex items-center justify-center z-10`}>
                                                <div className="w-2 h-2 rounded-full bg-white"></div>
                                            </div>
                                            <div>
                                                <h4 className={`font-mono text-sm uppercase tracking-wider font-bold ${step.color}`}>{step.title}</h4>
                                                <p className="text-gray-400 text-sm mt-1">{step.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>

                        {/* Features Section */}
                        <section>
                            <div className="flex items-center gap-2 mb-4">
                                <Zap className="w-6 h-6 text-yellow-500" />
                                <h3 className="text-xl font-semibold text-white">Key Features</h3>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {[
                                    "Real-time Agent Simulation logs",
                                    "Dynamic Report Generation (IT/Biz/Eng)",
                                    "Responsive Mobile-first Design",
                                    "State-machine based workflow",
                                    "Dark Mode with Neon aesthetics",
                                    "Component-driven architecture"
                                ].map((feat, i) => (
                                    <div key={i} className="flex items-center gap-2 p-3 rounded-lg bg-white/5">
                                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                                        <span className="text-sm text-gray-300">{feat}</span>
                                    </div>
                                ))}
                            </div>
                        </section>

                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
