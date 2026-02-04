import { useRef, useState } from 'react';
import { Layout } from './components/Layout';
import { HeroSection } from './components/HeroSection';
import { AgentStatus } from './components/AgentStatus';
import { ReportViewer } from './components/ReportViewer';
import { AboutModal } from './components/AboutModal';
import { HistorySidebar } from './components/HistorySidebar';
import { ThinkingOverlay } from './components/ThinkingOverlay';
import { useAgentWorkflow } from './hooks/useAgentWorkflow';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const { currentStep, agentLogs, report, isProcessing, startResearch, mode, setMode, thinkingState, setReport } = useAgentWorkflow();
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  return (
    <Layout onOpenAbout={() => setIsAboutOpen(true)} onOpenHistory={() => setIsHistoryOpen(true)} isThinking={isProcessing || !!currentStep}>
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
      <HistorySidebar isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} onSelect={(content) => setReport(content)} />

      {/* Thinking Overlay */}
      <ThinkingOverlay state={thinkingState} />

      <div className="space-y-12">
        <HeroSection onStart={startResearch} isProcessing={isProcessing} mode={mode} setMode={setMode} />

        <AnimatePresence>
          {(isProcessing || currentStep || report) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <AgentStatus currentStep={currentStep} agentLogs={agentLogs} />
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={reportRef}>
          <ReportViewer content={report} isVisible={!!report} />
        </div>
      </div>
    </Layout>
  );
}

export default App;

