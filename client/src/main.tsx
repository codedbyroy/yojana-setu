import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { applyTextScale, readTextScale } from './lib/textScale';
import './styles.css';

applyTextScale(readTextScale());

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
