import { Download, FileText, Share2, Copy, Check, BookOpen, List, FileDown, SkipForward } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo, useRef } from 'react';
import html2pdf from 'html2pdf.js';
import { useStreamingText } from '../hooks/useStreamingText';

interface ReportViewerProps {
    content: string;
    isVisible: boolean;
}

export function ReportViewer({ content, isVisible }: ReportViewerProps) {
    const [copied, setCopied] = useState(false);
    const [showToc, setShowToc] = useState(true);
    const [isExporting, setIsExporting] = useState(false);
    const reportRef = useRef<HTMLDivElement>(null);

    // Streaming text effect
    const { displayedText, isStreaming, skip } = useStreamingText({
        text: content,
        speed: 5,
        enabled: true
    });

    // Extract headings for TOC
    const headings = useMemo(() => {
        const regex = /^(#{1,3})\s+(.+)$/gm;
        const matches: { level: number; text: string; id: string }[] = [];
        let match;
        while ((match = regex.exec(content)) !== null) {
            matches.push({
                level: match[1].length,
                text: match[2],
                id: match[2].toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')
            });
        }
        return matches;
    }, [content]);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownloadMd = () => {
        const blob = new Blob([content], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'research-report.md';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleExportPDF = async () => {
        if (!reportRef.current || isExporting) return;

        setIsExporting(true);
        try {
            const element = reportRef.current;
            const opt = {
                margin: [10, 10, 10, 10] as [number, number, number, number],
                filename: 'research-report.pdf',
                image: { type: 'jpeg' as const, quality: 0.98 },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    letterRendering: true
                },
                jsPDF: {
                    unit: 'mm',
                    format: 'a4',
                    orientation: 'portrait' as const
                },
                pagebreak: { mode: 'avoid-all' }
            };

            await html2pdf().set(opt).from(element).save();
        } catch (error) {
            console.error('PDF export failed:', error);
            alert('Failed to export PDF. Please try again.');
        } finally {
            setIsExporting(false);
        }
    };

    const scrollToHeading = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    if (!isVisible) return null;

    // Simple markdown parser - uses displayedText for streaming effect
    const renderContent = () => {
        return displayedText.split('\n').map((line, i) => {
            const trimmedLine = line.trim();

            if (trimmedLine.startsWith('# ')) {
                const text = trimmedLine.replace('# ', '');
                const id = text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
                return <h1 key={i} id={id} className="text-3xl font-bold text-foreground mb-6 mt-8 scroll-mt-24">{text}</h1>;
            }
            if (trimmedLine.startsWith('## ')) {
                const text = trimmedLine.replace('## ', '');
                const id = text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
                return <h2 key={i} id={id} className="text-2xl font-semibold text-foreground/90 mt-8 mb-4 pb-2 border-b border-white/10 scroll-mt-24">{text}</h2>;
            }
            if (trimmedLine.startsWith('### ')) {
                const text = trimmedLine.replace('### ', '');
                const id = text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
                return <h3 key={i} id={id} className="text-xl font-medium text-foreground/80 mt-6 mb-3 scroll-mt-24">{text}</h3>;
            }
            if (trimmedLine.startsWith('- ')) {
                return <li key={i} className="ml-6 mb-2 text-muted list-disc">{trimmedLine.replace('- ', '')}</li>;
            }
            if (trimmedLine.startsWith('> ')) {
                return (
                    <blockquote key={i} className="border-l-4 border-primary/50 pl-4 py-1 my-4 italic text-muted/80 bg-primary/5 rounded-r-lg">
                        {trimmedLine.replace('> ', '')}
                    </blockquote>
                );
            }
            if (trimmedLine === '') {
                return <div key={i} className="h-2" />;
            }
            // Bold and italic handling
            let processed = trimmedLine;
            processed = processed.replace(/\*\*(.+?)\*\*/g, '<strong class="text-foreground font-semibold">$1</strong>');
            processed = processed.replace(/\*(.+?)\*/g, '<em>$1</em>');

            return (
                <p
                    key={i}
                    className="mb-4 text-muted leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: processed }}
                />
            );
        });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8"
        >
            {/* Header Bar */}
            <div className="glass-card p-4 mb-4 flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-primary to-secondary rounded-xl">
                        <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-foreground">Research Report</h2>
                        <p className="text-xs text-muted">{content.split(/\s+/).length} words • Generated just now</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    {isStreaming && (
                        <button
                            onClick={skip}
                            className="btn-ghost flex items-center gap-2 text-primary"
                            title="Skip streaming"
                        >
                            <SkipForward className="w-4 h-4" />
                            <span className="hidden sm:inline">Skip</span>
                        </button>
                    )}
                    <button
                        onClick={() => setShowToc(!showToc)}
                        className="btn-ghost flex items-center gap-2"
                        title="Toggle Table of Contents"
                    >
                        <List className="w-4 h-4" />
                        <span className="hidden sm:inline">TOC</span>
                    </button>
                    <button
                        onClick={handleCopy}
                        className="btn-ghost flex items-center gap-2"
                    >
                        {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                        <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy'}</span>
                    </button>
                    <button
                        onClick={handleDownloadMd}
                        className="btn-ghost flex items-center gap-2"
                        title="Download Markdown"
                    >
                        <Download className="w-4 h-4" />
                        <span className="hidden sm:inline">MD</span>
                    </button>
                    <button
                        onClick={handleExportPDF}
                        disabled={isExporting}
                        className="btn-primary flex items-center gap-2"
                        title="Export as PDF"
                    >
                        {isExporting ? (
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            >
                                <FileDown className="w-4 h-4" />
                            </motion.div>
                        ) : (
                            <FileDown className="w-4 h-4" />
                        )}
                        <span className="hidden sm:inline">{isExporting ? 'Exporting...' : 'PDF'}</span>
                    </button>
                    <button className="btn-ghost flex items-center gap-2">
                        <Share2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Share</span>
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex gap-6">
                {/* TOC Sidebar */}
                <AnimatePresence>
                    {showToc && headings.length > 0 && (
                        <motion.aside
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: 250 }}
                            exit={{ opacity: 0, width: 0 }}
                            className="hidden lg:block flex-shrink-0"
                        >
                            <div className="report-toc sticky top-24">
                                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-primary" />
                                    Contents
                                </h4>
                                <nav className="space-y-1">
                                    {headings.map((heading, i) => (
                                        <button
                                            key={i}
                                            onClick={() => scrollToHeading(heading.id)}
                                            className="block w-full text-left py-1.5 text-sm text-muted hover:text-foreground transition-colors truncate"
                                            style={{ paddingLeft: `${(heading.level - 1) * 12}px` }}
                                        >
                                            {heading.text}
                                        </button>
                                    ))}
                                </nav>
                            </div>
                        </motion.aside>
                    )}
                </AnimatePresence>

                {/* Report Content */}
                <div className="flex-1 min-w-0">
                    <div ref={reportRef} className="report-container">
                        {renderContent()}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
