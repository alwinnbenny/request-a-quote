import "./globals.css";

import ThemeToggle from "../components/ThemeToggle";

export const metadata = { title: "QuoteBoard | Request a Quote" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{ __html: `
      (() => {
        let theme;
        try { theme = localStorage.getItem("quoteboard-theme"); } catch {}
        document.documentElement.dataset.theme = theme === "dark" || theme === "light"
          ? theme : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      })();
    ` }}/>
  </head><body>
    <header><div className="wrap bar">
      <strong><svg viewBox="0 0 40 40" width="36" aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#087868"/>
        <path fill="white" d="M9 11h10v10l-6 7h-4l4-8H9zm13 0h10v10l-6 7h-4l4-8h-4z"/>
      </svg>QuoteBoard</strong>
      <span className="country"><i/>United Arab Emirates</span>
      <ThemeToggle/>
    </div></header>
    <main className="wrap">
      <div className="intro">
        <div><h1>Request a quote</h1><p>Tell local providers what you need and track incoming quotes.</p></div>
        <svg className="flight" viewBox="0 0 310 100" aria-hidden="true">
          <path d="M5 78Q75 3 124 47T92 72Q70 31 222 45" stroke="#6aafa2" strokeWidth="2" strokeDasharray="5 6" fill="none"/>
          <path fill="#087868" d="M210 35L300 6 263 83 245 53Z"/>
          <path fill="#98e2c5" d="M245 53L300 6 238 45 230 70Z"/>
          <path fill="#16493f" d="M230 70L245 53 252 64Z"/>
        </svg>
      </div>
      {children}
    </main>
  </body></html>;
}
