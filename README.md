# 🔬 Research Agent Web

AI-powered multi-agent research assistant that generates comprehensive academic reports.

![React](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Vite](https://img.shields.io/badge/Vite-7-purple) ![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-cyan)

## ✨ Features

- **Multi-Agent System**: 5 specialized AI agents (Manager, Researcher, Architect, Writer, Reviewer)
- **Claude-inspired UI**: Premium dark/light theme with warm color palette
- **Real-time Thinking**: See AI reasoning process as it works
- **History**: Save and reload previous research reports
- **Multiple AI Providers**: OpenRouter, Google AI, Groq with automatic fallback

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/ResearchAgentWeb.git
cd ResearchAgentWeb

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local
# Edit .env.local with your API keys

# Start development server
npm run dev
```

### Environment Variables

Create `.env.local` with:

```env
VITE_OPENROUTER_API_KEY=your_openrouter_key
VITE_GOOGLE_AI_API_KEY=your_google_ai_key
VITE_GROQ_API_KEY=your_groq_key
```

Get API keys from:
- [OpenRouter](https://openrouter.ai/keys)
- [Google AI Studio](https://aistudio.google.com/app/apikey)
- [Groq Console](https://console.groq.com/keys)

## 📁 Project Structure

```
src/
├── components/       # React components
│   ├── Layout.tsx        # Main layout with navbar
│   ├── HeroSection.tsx   # Input form
│   ├── AgentStatus.tsx   # Agent progress display
│   ├── ReportViewer.tsx  # Markdown report viewer
│   ├── ThinkingOverlay.tsx  # AI thinking display
│   └── HistorySidebar.tsx   # History panel
├── hooks/            # Custom React hooks
│   ├── useAgentWorkflow.ts  # Main workflow logic
│   └── useTheme.tsx         # Dark/light theme
├── services/         # Business logic
│   ├── llm.ts               # AI provider service
│   ├── ThinkingEngine.ts    # Thinking mode
│   ├── ContextManager.ts    # Context handling
│   └── RecursiveAgentWorkflow.ts  # Academic workflow
└── index.css         # Global styles & theme
```

## 🎨 Theme

The app features a Claude-inspired design with:
- **Dark Mode**: Warm brown background (#1c1917)
- **Light Mode**: Pure white background
- **Accent**: Amber/orange (#d97706)
- Click the Sun/Moon icon in navbar to toggle

## 📝 Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, Framer Motion
- **Icons**: Lucide React
- **AI**: OpenRouter, Google Gemini, Groq

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.
