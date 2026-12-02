import { hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { Router } from './router';

hydrateRoot(document.getElementById('root')!, <Router initialPath={location.pathname}><App /></Router>);
