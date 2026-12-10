import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Defer non-critical webVitals performance observer until after window load and idle time
if (typeof window !== 'undefined') {
  const isProdDomain =
    window.location.hostname === 'www.ahbinsurancesolutions.com' ||
    window.location.hostname === 'ahbinsurancesolutions.com';

  const isProdBuild = Boolean((import.meta as unknown as { env?: { PROD?: boolean } }).env?.PROD);

  if ('serviceWorker' in navigator) {
    if (isProdBuild && isProdDomain) {
      window.addEventListener(
        'load',
        () => {
          navigator.serviceWorker
            .register('/sw.js', { updateViaCache: 'none' })
            .catch(() => {});
        },
        { once: true }
      );
    } else {
      const hadController = Boolean(navigator.serviceWorker.controller);
      Promise.all([
        navigator.serviceWorker.getRegistrations().then((regs) =>
          Promise.all(regs.map((r) => r.unregister()))
        ),
        'caches' in window
          ? caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
          : Promise.resolve([]),
      ])
        .then(() => {
          if (hadController) {
            try {
              const key = '__ahb_sw_reset__';
              if (!window.sessionStorage.getItem(key)) {
                window.sessionStorage.setItem(key, '1');
                window.location.reload();
              }
            } catch {
              // Ignore storage restrictions
            }
          }
        })
        .catch(() => {});
    }
  }

  const init = () => {
    const loadVitals = () => {
      import('./utils/webVitals').then(({ initWebVitals }) => {
        initWebVitals();
      }).catch(() => {});
    };

    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(loadVitals);
    } else {
      window.setTimeout(loadVitals, 3000);
    }
  };

  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init, { once: true });
  }
}