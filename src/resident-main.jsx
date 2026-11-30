import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { RESIDENT_SCREENS } from './screens/index.js';
import './styles.css';
import './features.css';
import './v2.css';

createRoot(document.getElementById('root')).render(<StrictMode><App variant="resident" screens={RESIDENT_SCREENS} /></StrictMode>);
