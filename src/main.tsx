import { createRoot } from 'react-dom/client';
import App from './App';
import { startAssistant } from './agent/assistant';
import './styles.css';

const container = document.getElementById('root');
if (container) {
  createRoot(container).render(<App />);
}

// Boot the Open Agentic Web network after the page has painted. If it fails, the
// checklist still works — startAssistant() reports the failure in #assistant-status.
void startAssistant();
