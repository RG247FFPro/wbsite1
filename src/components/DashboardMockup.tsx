import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Radar,
  Search,
  Settings,
  Sparkles,
} from "lucide-react";
import { LogoMark } from "./Logo";

const SIDEBAR_ICONS = [LayoutDashboard, Sparkles, Radar, Layers, MessageSquare];

/**
 * Layered product UI for the 3D showcase. Everything inside is decorative
 * (aria-hidden) and scales through container-query units in dashboard.css.
 */
export function DashboardMockup() {
  return (
    <div className="dash-window" aria-hidden="true">
      <aside className="dash-side">
        <span className="dash-brand">
          <LogoMark />
        </span>

        <div className="dash-nav">
          {SIDEBAR_ICONS.map((Icon, index) => (
            <span key={index} className="dash-nav-item" data-active={index === 0}>
              <Icon strokeWidth={1.8} />
            </span>
          ))}
        </div>

        <span className="dash-nav-item">
          <Settings strokeWidth={1.8} />
        </span>
        <span className="dash-avatar">MC</span>
      </aside>

      <div className="dash-main">
        <div className="dash-top">
          <div>
            <div className="dash-crumb">Workspace / Northstar</div>
            <div className="dash-greeting">Good morning, Maya.</div>
          </div>
          <div className="dash-top-actions">
            <div className="dash-search">
              <Search strokeWidth={1.9} />
              <span>Ask Aurelis anything…</span>
              <kbd>⌘K</kbd>
            </div>
            <div className="dash-bell">
              <Bell strokeWidth={1.9} />
              <i />
            </div>
          </div>
        </div>

        <div className="dash-kpis">
          <div className="dash-kpi dash-kpi-feature">
            <span className="dash-kpi-label">Revenue pulse</span>
            <div className="dash-kpi-row">
              <strong>$2.84M</strong>
              <span className="dash-up">
                <ArrowUpRight size={10} strokeWidth={2.4} />
                12.4%
              </span>
            </div>
            <svg className="dash-kpi-spark" viewBox="0 0 90 28" preserveAspectRatio="none" fill="none">
              <path
                d="M1 22 C 12 20 18 14 28 16 C 38 18 44 9 54 11 C 64 13 72 6 89 3"
                stroke="#6ff3ff"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="89" cy="3" r="2.6" fill="#d8fcff" stroke="#6ff3ff" strokeWidth="1.4" />
            </svg>
          </div>

          <div className="dash-kpi">
            <span className="dash-kpi-label">Forecast confidence</span>
            <div className="dash-kpi-row">
              <strong>94.8%</strong>
            </div>
            <div className="dash-meter">
              <span style={{ width: "94.8%" }} />
            </div>
            <div className="dash-kpi-foot">
              <span>+2.1 pts this month</span>
            </div>
          </div>

          <div className="dash-kpi">
            <span className="dash-kpi-label">At-risk accounts</span>
            <div className="dash-kpi-row">
              <strong>03</strong>
            </div>
            <div className="dash-kpi-foot">
              <i className="dot" />
              <span>Action ready</span>
            </div>
          </div>
        </div>

        <div className="dash-grid">
          <div className="dash-panel">
            <div className="dash-panel-head">
              <div>
                <span className="dash-panel-title">Signal velocity</span>
                <span className="dash-panel-sub">Last 90 days · all sources</span>
              </div>
              <div className="dash-legend">
                <i />
                Actual
                <i className="forecast" />
                Forecast
              </div>
            </div>

            <div className="dash-chart-wrap">
              <svg className="dash-chart" viewBox="0 0 400 130" preserveAspectRatio="none" fill="none">
                <defs>
                  <linearGradient id="dash-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#6ff3ff" stopOpacity="0.3" />
                    <stop offset="0.56" stopColor="#7b61ff" stopOpacity="0.1" />
                    <stop offset="1" stopColor="#7b61ff" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="dash-line" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#6ff3ff" />
                    <stop offset="1" stopColor="#ad98ff" />
                  </linearGradient>
                </defs>

                {[14, 44, 74, 104].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    x2="400"
                    y1={y}
                    y2={y}
                    stroke="rgba(255,255,255,0.065)"
                    strokeDasharray="2 5"
                  />
                ))}

                <path
                  d="M0 104 C 22 100 34 94 54 96 C 72 98 84 82 102 84 C 122 86 132 72 152 74 C 172 76 182 60 202 58 C 222 56 234 62 252 46 C 260 40 266 40 272 38 C 296 30 316 34 338 22 C 356 12 378 12 400 6 L 400 130 L 0 130 Z"
                  fill="url(#dash-area)"
                />
                <line
                  x1="272"
                  x2="272"
                  y1="12"
                  y2="122"
                  stroke="rgba(255,255,255,0.2)"
                  strokeDasharray="2 4"
                />
                <path
                  d="M0 104 C 22 100 34 94 54 96 C 72 98 84 82 102 84 C 122 86 132 72 152 74 C 172 76 182 60 202 58 C 222 56 234 62 252 46 C 260 40 266 40 272 38"
                  stroke="url(#dash-line)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M272 38 C 296 30 316 34 338 22 C 356 12 378 12 400 6"
                  stroke="#a48cff"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeDasharray="4 5"
                />
                <circle cx="272" cy="38" r="9" fill="rgba(111,243,255,0.14)" />
                <circle cx="272" cy="38" r="3.8" fill="#d8fcff" stroke="#6ff3ff" strokeWidth="1.8" />
                <circle cx="400" cy="6" r="3.4" fill="#c1b2ff" />
              </svg>
            </div>

            <div className="dash-axis">
              <span>Apr</span>
              <span>May</span>
              <span>Jun</span>
              <span>Jul</span>
              <span>Aug</span>
              <span>Sep</span>
            </div>
          </div>

          <div className="dash-panel dash-insight">
            <div className="dash-panel-head">
              <div>
                <span className="dash-panel-title">Aurelis noticed</span>
                <span className="dash-panel-sub">2 minutes ago</span>
              </div>
              <span className="dash-ai-badge">
                <Sparkles />
                Insight
              </span>
            </div>

            <div className="dash-insight-title">EMEA retention is recovering.</div>
            <p className="dash-insight-copy">
              Activation is up 8.6% after the onboarding update. Three enterprise accounts are still
              stalled.
            </p>

            <div className="dash-insight-list">
              <div className="dash-insight-row">
                <i />
                Activation rate
                <b>+8.6%</b>
              </div>
              <div className="dash-insight-row">
                <i />
                Time to first value
                <b>−1.4 days</b>
              </div>
              <div className="dash-insight-row">
                <i />
                Stalled accounts
                <b>3 of 48</b>
              </div>
            </div>

            <span className="dash-insight-cta">
              View drivers
              <ArrowRight strokeWidth={2.2} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
