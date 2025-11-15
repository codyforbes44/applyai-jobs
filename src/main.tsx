import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Note: Console statements are now handled by the unified monitoring system
// In production, only warnings and errors are logged automatically

createRoot(document.getElementById("root")!).render(<App />);
