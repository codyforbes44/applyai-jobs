import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { disableConsoleInProduction } from './utils/productionLogger'

// Disable console in production for security and performance
disableConsoleInProduction();

createRoot(document.getElementById("root")!).render(<App />);
