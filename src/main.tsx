import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './style/bootstrap-icons.css';
import '@rdsc/research-form-core/style.css';
import './style/custom.css';
import {App} from './app';

declare const __APP_MODE__: 'internal' | 'external';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App mode={__APP_MODE__} />
  </React.StrictMode>,
);
