import { ArrowRight, Search, Zap, Upload, FileText, X, BookOpen, Sparkles, Brain, Cpu, PenTool } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef } from 'react';
import type { WorkflowMode } from '../hooks/useAgentWorkflow';

interface HeroSectionProps {
    onStart: (topic: string, field: string, files: File[]) => void;
    isProcessing: boolean;
    mode: WorkflowMode;
    setMode: (mode: WorkflowMode) => void;
}

export function HeroSection({ onStart, isProcessing, mode, setMode }: HeroSectionProps) {
    const [files, setFiles] = useState<File[]>([]);
    const [isFocused, setIsFocused] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const topic = formData.get('topic') as string;
        const field = formData.get('field') as string;
        if (topic && field) {
            onStart(topic, field, files);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
        }
    };

    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[65vh] text-center space-y-10 py-8">
            {/* Badge */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm font-medium"
            >
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                >
                    <Cpu className="w-4 h-4 text-accent" />
                </motion.div>
                <span className="text-foreground">Claude Opus 4.5 Powered</span>
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            </motion.div>

            {/* Main Heading */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="space-y-6"
            >
                <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground max-w-4xl mx-auto leading-[1.1]">
                    Research That
                    <br />
                    <span className="gradient-text">Thinks For You</span>
                </h1>
                <p className="text-xl text-muted max-w-2xl mx-auto leading-relaxed">
                    Upload documents, describe your goal, and watch as multi-agent AI
                    collaborates to produce comprehensive, citation-ready reports.
                </p>
            </motion.div>

            {/* Mode Toggle - Premium Pills */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="flex justify-center"
            >
                <div className="glass p-1.5 rounded-2xl flex gap-1">
                    <button
                        onClick={() => setMode('simple')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all duration-300 ${mode === 'simple'
                                ? 'bg-gradient-to-r from-primary to-primary/80 text-white shadow-lg shadow-primary/30'
                                : 'text-muted hover:text-foreground hover:bg-white/5'
                            }`}
                    >
                        <Sparkles className="w-4 h-4" />
                        Quick Research
                    </button>
                    <button
                        onClick={() => setMode('academic')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all duration-300 ${mode === 'academic'
                                ? 'bg-gradient-to-r from-secondary to-purple-500 text-white shadow-lg shadow-secondary/30'
                                : 'text-muted hover:text-foreground hover:bg-white/5'
                            }`}
                    >
                        <BookOpen className="w-4 h-4" />
                        Academic Deep Dive
                    </button>
                </div>
            </motion.div>

            {/* Main Form - Glassmorphism Card */}
            <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                onSubmit={handleSubmit}
                className="w-full max-w-3xl"
            >
                <div className={`glass-card p-3 transition-all duration-300 ${isFocused ? 'ring-2 ring-primary/50 shadow-xl shadow-primary/10' : ''}`}>
                    <div className="flex flex-col md:flex-row gap-3">
                        {/* Topic Input */}
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                            <input
                                name="topic"
                                type="text"
                                placeholder="What do you want to research?"
                                className="glass-input w-full h-14 pl-12 pr-4 text-lg"
                                required
                                disabled={isProcessing}
                                onFocus={() => setIsFocused(true)}
                                onBlur={() => setIsFocused(false)}
                            />
                        </div>

                        {/* Field Selector */}
                        <div className="relative md:w-44">
                            <select
                                name="field"
                                className="glass-input w-full h-14 px-4 text-base appearance-none cursor-pointer pr-10"
                                required
                                disabled={isProcessing}
                                defaultValue=""
                            >
                                <option value="" disabled>Select Field</option>
                                <option value="IT">IT & Technology</option>
                                <option value="Economics">Economics</option>
                                <option value="Engineering">Engineering</option>
                                <option value="Medical">Medical</option>
                                <option value="Social">Social Science</option>
                                <option value="Security">Cybersecurity</option>
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted">
                                ▼
                            </div>
                        </div>

                        {/* File Upload */}
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="glass-hover w-14 h-14 flex items-center justify-center rounded-xl relative group"
                            title="Attach Files"
                            disabled={isProcessing}
                        >
                            <Upload className="w-5 h-5 text-muted group-hover:text-foreground transition-colors" />
                            {files.length > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent text-xs font-bold rounded-full flex items-center justify-center text-black">
                                    {files.length}
                                </span>
                            )}
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            multiple
                            accept=".txt,.pdf,.doc,.docx"
                            onChange={handleFileChange}
                        />

                        {/* Submit Button */}
                        <motion.button
                            type="submit"
                            disabled={isProcessing}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={`btn-primary h-14 px-8 min-w-[140px] ${mode === 'academic' ? 'from-secondary to-purple-500' : ''}`}
                        >
                            {isProcessing ? (
                                <span className="flex items-center gap-2">
                                    <motion.div
                                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                    />
                                    Working...
                                </span>
                            ) : (
                                <span className="flex items-center gap-2">
                                    Generate <ArrowRight className="w-5 h-5" />
                                </span>
                            )}
                        </motion.button>
                    </div>
                </div>

                {/* File Preview */}
                <AnimatePresence>
                    {files.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-4 flex flex-wrap gap-2 justify-center"
                        >
                            {files.map((file, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    className="glass flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
                                >
                                    <FileText className="w-4 h-4 text-accent" />
                                    <span className="max-w-[150px] truncate text-foreground">{file.name}</span>
                                    <button
                                        type="button"
                                        onClick={() => removeFile(idx)}
                                        className="text-muted hover:text-red-400 transition-colors"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.form>

            {/* Features Row */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap justify-center gap-6 text-sm"
            >
                {[
                    { icon: Brain, label: 'Thinking Mode', color: 'text-accent' },
                    { icon: Zap, label: 'Multi-LLM Fallback', color: 'text-yellow-400' },
                    { icon: PenTool, label: 'Auto Citations', color: 'text-purple-400' },
                ].map(({ icon: Icon, label, color }) => (
                    <div key={label} className="flex items-center gap-2 text-muted">
                        <Icon className={`w-4 h-4 ${color}`} />
                        <span>{label}</span>
                    </div>
                ))}
            </motion.div>
        </div>
    );
}

