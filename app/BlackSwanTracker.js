'use client';

import { useState, useEffect, useCallback, useRef } from "react";
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
} from "recharts";

/* ═══════════════════════════════════════════════════════════════
   DATA LAYER — All 9 events hardcoded
   ═══════════════════════════════════════════════════════════════ */

const EVENTS = [
  {
    id: 1,
    year: 2000,
    name: "Y2K Bug",
    type: "false_alarm",
    neutralDescription:
      "Global anxiety mounts as computer systems worldwide face a potential date-rollover failure. Governments and corporations spend billions on remediation. Predictions range from minor glitches to total infrastructure collapse.",
    predictorNotes:
      "Senator Robert Bennett warned of potential 'devastating economic consequences.' The Red Cross advised stocking up on food and water.",
    marketImpact:
      "The S&P 500 rose 21% in 1999 during peak panic. The eventual crash in 2000 was driven by dot-com valuations, not Y2K.",
    peakDrawdown: -3,
    spReturn: 21,
  },
  {
    id: 2,
    year: 2001,
    name: "September 11 Attacks",
    type: "black_swan",
    neutralDescription:
      "A coordinated terrorist attack strikes the United States, hitting major financial and military targets. Markets close for days. The nation and global economy enter an uncertain new chapter.",
    predictorNotes:
      "Almost no mainstream forecaster predicted this. A 1999 commission noted the general threat of terrorism but no specific warning reached markets.",
    marketImpact:
      "S&P 500 fell 11.6% in the first week of reopened trading. Markets recovered to pre-attack levels within a month, then fell further due to the ongoing recession.",
    peakDrawdown: -31,
    spReturn: -12,
  },
  {
    id: 3,
    year: 2005,
    name: "Peak Oil Crisis",
    type: "false_alarm",
    neutralDescription:
      "Prominent geologists and analysts warn that global oil production has peaked or will peak imminently. With demand rising from China and India, forecasts suggest energy prices could triple and economies could collapse.",
    predictorNotes:
      "Matthew Simmons (Twilight in the Desert, 2005) predicted Saudi oil fields were in decline. Kenneth Deffeyes called a peak date of December 2005.",
    marketImpact:
      "Oil rose but the S&P 500 returned +4.9% in 2005. The US shale revolution later made the thesis obsolete. Simmons was a serial predictor of energy catastrophe.",
    peakDrawdown: -7,
    spReturn: 4.9,
  },
  {
    id: 4,
    year: 2008,
    name: "Global Financial Crisis",
    type: "black_swan",
    neutralDescription:
      "Cracks appear in the housing market as mortgage defaults rise sharply. Major financial institutions report unexpected losses. The interconnected nature of global banking comes under scrutiny.",
    predictorNotes:
      "Michael Burry bet against subprime mortgages starting in 2005. Raghuram Rajan warned of financial instability at Jackson Hole in 2005 and was dismissed. Nouriel Roubini earned the nickname 'Dr. Doom' for repeated warnings — though he had also predicted crises that didn't materialize. Serial predictor.",
    marketImpact:
      "S&P 500 fell 56.8% peak-to-trough. The fastest destruction of household wealth in modern history. Recovery to previous highs took until 2013.",
    peakDrawdown: -56.8,
    spReturn: -37,
  },
  {
    id: 5,
    year: 2011,
    name: "US Debt Downgrade & Euro Crisis",
    type: "false_alarm",
    neutralDescription:
      "For the first time in history, U.S. government debt loses its top credit rating. Simultaneously, European nations teeter on the edge of sovereign default. Pundits warn of a new global depression.",
    predictorNotes:
      "S&P downgraded US debt from AAA to AA+. Roubini again predicted global recession. PIMCO's Bill Gross famously dumped all US Treasuries — then had to buy them back at a loss.",
    marketImpact:
      "S&P 500 dropped 19% in weeks, but ended 2011 roughly flat. The predicted depression never arrived. US Treasuries actually rallied after the downgrade.",
    peakDrawdown: -19,
    spReturn: 2.1,
  },
  {
    id: 6,
    year: 2015,
    name: "China Market Crash & Currency Devaluation",
    type: "false_alarm",
    neutralDescription:
      "China's stock market loses a third of its value in weeks. The government devalues the yuan. Analysts warn of a hard landing for the world's second-largest economy and global contagion.",
    predictorNotes:
      "George Soros declared in January 2016 that a hard landing for China was 'practically unavoidable.' Kyle Bass bet billions on a Chinese currency collapse. Bass had a mixed track record on macro calls.",
    marketImpact:
      "S&P 500 had a sharp correction of -12% but recovered fully within months. China stabilized. Soros's predicted hard landing didn't materialize.",
    peakDrawdown: -12,
    spReturn: 1.4,
  },
  {
    id: 7,
    year: 2020,
    name: "COVID-19 Pandemic",
    type: "black_swan",
    neutralDescription:
      "A novel respiratory virus emerges and spreads globally within weeks. Countries begin shutting borders, closing businesses, and ordering citizens to stay home. Markets react to radical uncertainty about the future.",
    predictorNotes:
      "Bill Gates warned in a 2015 TED talk about pandemic unpreparedness. Few financial analysts priced in pandemic risk. Nassim Taleb himself argued COVID-19 was NOT a black swan but a predictable risk that was ignored — making it worse.",
    marketImpact:
      "S&P 500 fell 33.9% in 23 trading days — the fastest bear market in history. It then recovered to new all-time highs within 5 months, powered by stimulus.",
    peakDrawdown: -33.9,
    spReturn: 18.4,
  },
  {
    id: 8,
    year: 2022,
    name: "Inflation Spiral & Rate Shock",
    type: "black_swan",
    neutralDescription:
      "After years of low interest rates, consumer prices surge at the fastest pace in decades. Central banks respond with aggressive rate increases not seen in a generation. Asset valuations come under pressure.",
    predictorNotes:
      "Larry Summers warned in February 2021 that stimulus was too large and would cause inflation. Most Federal Reserve officials called inflation 'transitory' through late 2021. Cathie Wood continued to predict deflation.",
    marketImpact:
      "S&P 500 fell 25.4% from peak. The 60/40 portfolio had its worst year in decades as both stocks and bonds fell simultaneously.",
    peakDrawdown: -25.4,
    spReturn: -19.4,
  },
  {
    id: 9,
    year: 2023,
    name: "AI Takeover Predictions",
    type: "false_alarm",
    neutralDescription:
      "Following a breakthrough in generative AI, prominent researchers and technologists sign open letters warning of existential risk. Predictions of mass unemployment and economic disruption dominate headlines.",
    predictorNotes:
      "Eliezer Yudkowsky wrote that AI could 'kill literally everyone.' The Future of Life Institute's open letter called for a 6-month pause on AI development. Geoffrey Hinton resigned from Google citing AI dangers.",
    marketImpact:
      "Far from collapsing, the S&P 500 rose 26.3% in 2023, heavily driven by AI-related stocks. The predicted mass unemployment did not materialize within the 24-month window.",
    peakDrawdown: -8,
    spReturn: 26.3,
  },
];

/* ═══════════════════════════════════════════════════════════════
   SIMULATOR DATA — Scenario returns for each event
   ═══════════════════════════════════════════════════════════════ */

const SIMULATOR_SCENARIOS = {
  // Black swan events
  2001: {
    panicSold: { finalValue: 18200, label: "Sold Sep 2001, held cash to Apr 2026" },
    lateBuyback: { finalValue: 42500, label: "Sold, bought back Oct 2002" },
    held: { finalValue: 68900, label: "Held through everything" },
    boughtDip: { finalValue: 97200, label: "Bought more at Oct 2002 bottom" },
  },
  2008: {
    panicSold: { finalValue: 22100, label: "Sold Sep 2008, held cash to Apr 2026" },
    lateBuyback: { finalValue: 38700, label: "Sold, bought back Mar 2010" },
    held: { finalValue: 62400, label: "Held through everything" },
    boughtDip: { finalValue: 108300, label: "Bought more at Mar 2009 bottom" },
  },
  2020: {
    panicSold: { finalValue: 31200, label: "Sold Mar 2020, held cash to Apr 2026" },
    lateBuyback: { finalValue: 45800, label: "Sold, bought back Jun 2021" },
    held: { finalValue: 52100, label: "Held through everything" },
    boughtDip: { finalValue: 78400, label: "Bought more at Mar 2020 bottom" },
  },
  2022: {
    panicSold: { finalValue: 38500, label: "Sold Jun 2022, held cash to Apr 2026" },
    lateBuyback: { finalValue: 48200, label: "Sold, bought back Jan 2024" },
    held: { finalValue: 56800, label: "Held through everything" },
    boughtDip: { finalValue: 72100, label: "Bought more at Oct 2022 bottom" },
  },
  // False alarms
  2000: {
    panicSold: { finalValue: 14800, label: "Sold Dec 1999, held cash to Apr 2026" },
    lateBuyback: { finalValue: 38900, label: "Sold, bought back Mar 2001" },
    held: { finalValue: 71200, label: "Held through everything" },
    boughtDip: { finalValue: 85600, label: "Bought more during dot-com fear" },
  },
  2005: {
    panicSold: { finalValue: 24300, label: "Sold mid-2005, held cash to Apr 2026" },
    lateBuyback: { finalValue: 48100, label: "Sold, bought back late 2006" },
    held: { finalValue: 64200, label: "Held through everything" },
    boughtDip: { finalValue: 71800, label: "Bought more during oil panic" },
  },
  2011: {
    panicSold: { finalValue: 28900, label: "Sold Aug 2011, held cash to Apr 2026" },
    lateBuyback: { finalValue: 42300, label: "Sold, bought back mid-2012" },
    held: { finalValue: 58400, label: "Held through everything" },
    boughtDip: { finalValue: 74200, label: "Bought more at Oct 2011 bottom" },
  },
  2015: {
    panicSold: { finalValue: 31500, label: "Sold Aug 2015, held cash to Apr 2026" },
    lateBuyback: { finalValue: 44600, label: "Sold, bought back mid-2016" },
    held: { finalValue: 55900, label: "Held through everything" },
    boughtDip: { finalValue: 68700, label: "Bought more at Feb 2016 bottom" },
  },
  2023: {
    panicSold: { finalValue: 42100, label: "Sold mid-2023, held cash to Apr 2026" },
    lateBuyback: { finalValue: 51200, label: "Sold, bought back early 2024" },
    held: { finalValue: 56500, label: "Held through everything" },
    boughtDip: { finalValue: 62300, label: "Bought more during AI panic" },
  },
};

/* ═══════════════════════════════════════════════════════════════
   S&P 500 GROWTH CHART DATA (simplified annual)
   ═══════════════════════════════════════════════════════════════ */

const SP500_GROWTH = [
  { year: 2000, held: 10000, panicAvg: 10000, event: "Y2K" },
  { year: 2001, held: 8800, panicAvg: 9200, event: "9/11" },
  { year: 2002, held: 6900, panicAvg: 8500 },
  { year: 2003, held: 8800, panicAvg: 8800 },
  { year: 2004, held: 9800, panicAvg: 9100 },
  { year: 2005, held: 10300, panicAvg: 9300, event: "Peak Oil" },
  { year: 2006, held: 11900, panicAvg: 9500 },
  { year: 2007, held: 12500, panicAvg: 9700 },
  { year: 2008, held: 7900, panicAvg: 9200, event: "GFC" },
  { year: 2009, held: 9900, panicAvg: 9200 },
  { year: 2010, held: 11400, panicAvg: 9400 },
  { year: 2011, held: 11700, panicAvg: 9500, event: "Debt Crisis" },
  { year: 2012, held: 13500, panicAvg: 9800 },
  { year: 2013, held: 17900, panicAvg: 10200 },
  { year: 2014, held: 20300, panicAvg: 10600 },
  { year: 2015, held: 20600, panicAvg: 10800, event: "China Crash" },
  { year: 2016, held: 23100, panicAvg: 11100 },
  { year: 2017, held: 28100, panicAvg: 11500 },
  { year: 2018, held: 26900, panicAvg: 11400 },
  { year: 2019, held: 35400, panicAvg: 11800 },
  { year: 2020, held: 41900, panicAvg: 12100, event: "COVID" },
  { year: 2021, held: 53900, panicAvg: 12600 },
  { year: 2022, held: 44100, panicAvg: 12400, event: "Rate Shock" },
  { year: 2023, held: 55700, panicAvg: 12800, event: "AI Panic" },
  { year: 2024, held: 65200, panicAvg: 13200 },
  { year: 2025, held: 69800, panicAvg: 13500 },
  { year: 2026, held: 71200, panicAvg: 13700 },
];

/* ═══════════════════════════════════════════════════════════════
   STYLES
   ═══════════════════════════════════════════════════════════════ */

const COLORS = {
  bg: "#0a0a0a",
  bgCard: "#111111",
  bgHover: "#1a1a1a",
  text: "#e8e4df",
  textMuted: "#8a857e",
  textDim: "#5a5650",
  accent: "#c8973e",
  accentDim: "#96722f",
  border: "#222222",
  borderLight: "#2a2a2a",
  green: "#4a9e6d",
  red: "#c45a4a",
  grey: "#6a6a6a",
  amber: "#c8973e",
};

/* ═══════════════════════════════════════════════════════════════
   ANIMATIONS — injected once via a style tag
   ═══════════════════════════════════════════════════════════════ */

const ANIMATION_STYLES = `
  @keyframes fadeSlideIn {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes revealBar {
    0% { width: 0%; }
    100% { width: 100%; }
  }
  @keyframes dotPop {
    0% { transform: scale(1); }
    40% { transform: scale(1.6); }
    100% { transform: scale(1); }
  }
  @keyframes fadeSlideUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* Global resets */
  * { box-sizing: border-box; }
  
  /* Responsive typography and spacing */
  @media (max-width: 640px) {
    .bst-nav { padding: 16px 16px 0 !important; }
    .bst-main { padding: 28px 16px 64px !important; }
    .bst-hero-title { font-size: 32px !important; }
    .bst-card { padding: 20px !important; }
    .bst-card-year { font-size: 32px !important; }
    .bst-card-name { font-size: 18px !important; }
    .bst-section-title { font-size: 28px !important; }
    .bst-scenario-grid { 
      grid-template-columns: 1fr !important; 
    }
    .bst-scenario-value { font-size: 26px !important; }
    .bst-event-btn { padding: 6px 10px !important; font-size: 11px !important; }
    .bst-chart-wrap { height: 280px !important; }
    .bst-meta-title { font-size: 24px !important; }
    .bst-final-score-num { font-size: 40px !important; }
    .bst-reveal-year { font-size: 32px !important; }
    .bst-drawdown-grid { gap: 16px !important; }
    .bst-btn-guess { padding: 12px 20px !important; width: 100% !important; text-align: center; }
    .bst-btn-group { flex-direction: column !important; }
    .bst-mode-toggle { flex-direction: column !important; }
    .bst-mode-btn { width: 100% !important; text-align: center; }
    .bst-legend { flex-direction: column !important; gap: 8px !important; }
  }
  
  @media (max-width: 400px) {
    .bst-hero-title { font-size: 28px !important; }
    .bst-card-year { font-size: 28px !important; }
    .bst-section-title { font-size: 24px !important; }
  }

  /* Smooth scrolling */
  html { scroll-behavior: smooth; }

  /* Button touch targets */
  @media (hover: none) {
    .bst-btn-guess { min-height: 48px; }
    .bst-event-btn { min-height: 44px; }
    .bst-mode-btn { min-height: 44px; }
  }
`;

/* ═══════════════════════════════════════════════════════════════
   COMPONENTS
   ═══════════════════════════════════════════════════════════════ */

// — Score display —
function ScoreBar({ answers, total, latestIndex }) {
  const correct = answers.filter((a) => a.correct).length;
  const answered = answers.length;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "16px",
        padding: "12px 0",
        borderBottom: `1px solid ${COLORS.border}`,
        marginBottom: "32px",
        flexWrap: "wrap",
      }}
    >
      <span
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "14px",
          color: COLORS.textMuted,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        Score
      </span>
      <span
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "28px",
          color: COLORS.text,
        }}
      >
        {correct}/{answered}
      </span>
      {answered < total && (
        <span
          style={{
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: "12px",
            color: COLORS.textDim,
          }}
        >
          Event {answered + 1} of {total}
        </span>
      )}
      <div style={{ display: "flex", gap: "6px", marginLeft: "auto" }}>
        {Array.from({ length: total }).map((_, i) => {
          const answer = answers[i];
          const isLatest = i === latestIndex;
          if (!answer) {
            return (
              <div
                key={i}
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  border: `1px solid ${COLORS.textDim}`,
                }}
              />
            );
          }
          return answer.correct ? (
            <div
              key={i}
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: COLORS.text,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                animation: isLatest ? "dotPop 0.4s ease-out" : "none",
              }}
            >
              <svg width="8" height="8" viewBox="0 0 8 8">
                <path
                  d="M1.5 4L3.2 5.7L6.5 2.3"
                  stroke={COLORS.bg}
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          ) : (
            <div
              key={i}
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                border: `1px solid ${COLORS.textDim}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                animation: isLatest ? "dotPop 0.4s ease-out" : "none",
              }}
            >
              <svg width="8" height="8" viewBox="0 0 8 8">
                <path
                  d="M2 2L6 6M6 2L2 6"
                  stroke={COLORS.textDim}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// — Event Card (pre-guess state) —
function EventCardQuestion({ event, onGuess }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, [event.id]);

  return (
    <div
      className="bst-card"
      style={{
        border: `1px solid ${COLORS.border}`,
        padding: "32px",
        marginBottom: "24px",
        background: COLORS.bgCard,
        animation: visible ? "fadeSlideUp 0.5s ease-out forwards" : "none",
        opacity: visible ? undefined : 0,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: "16px",
          marginBottom: "20px",
          flexWrap: "wrap",
        }}
      >
        <span
          className="bst-card-year"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "42px",
            color: COLORS.accent,
            lineHeight: 1,
          }}
        >
          {event.year}
        </span>
        <h3
          className="bst-card-name"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "22px",
            color: COLORS.text,
            margin: 0,
            lineHeight: 1.3,
          }}
        >
          {event.name}
        </h3>
      </div>
      <p
        style={{
          fontFamily: "'Inter', system-ui, sans-serif",
          fontSize: "15px",
          lineHeight: 1.75,
          color: COLORS.textMuted,
          margin: "0 0 28px 0",
        }}
      >
        {event.neutralDescription}
      </p>
      <div className="bst-btn-group" style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <button
          className="bst-btn-guess"
          onClick={() => onGuess(event.id, "black_swan")}
          style={{
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: "13px",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            padding: "10px 24px",
            background: "transparent",
            color: COLORS.text,
            border: `1px solid ${COLORS.text}`,
            cursor: "pointer",
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => {
            e.target.style.background = COLORS.text;
            e.target.style.color = COLORS.bg;
          }}
          onMouseLeave={(e) => {
            e.target.style.background = "transparent";
            e.target.style.color = COLORS.text;
          }}
        >
          Black Swan
        </button>
        <button
          className="bst-btn-guess"
          onClick={() => onGuess(event.id, "false_alarm")}
          style={{
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: "13px",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            padding: "10px 24px",
            background: "transparent",
            color: COLORS.textMuted,
            border: `1px solid ${COLORS.textDim}`,
            cursor: "pointer",
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => {
            e.target.style.background = COLORS.textDim;
            e.target.style.color = COLORS.text;
          }}
          onMouseLeave={(e) => {
            e.target.style.background = "transparent";
            e.target.style.color = COLORS.textMuted;
          }}
        >
          False Alarm
        </button>
      </div>
    </div>
  );
}

// — Event Card (post-guess reveal) —
function EventCardRevealed({ event, userGuess, isNew }) {
  const isCorrect = userGuess === event.type;
  const typeLabel = event.type === "black_swan" ? "Black Swan" : "False Alarm";

  return (
    <div
      className="bst-card"
      style={{
        border: `1px solid ${COLORS.border}`,
        padding: "32px",
        marginBottom: "24px",
        background: COLORS.bgCard,
        opacity: isNew ? undefined : 0.92,
        animation: isNew ? "fadeSlideIn 0.5s ease-out forwards" : "none",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          marginBottom: "20px",
          flexWrap: "wrap",
        }}
      >
        <span
          className="bst-card-year"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "42px",
            color: COLORS.textDim,
            lineHeight: 1,
          }}
        >
          {event.year}
        </span>
        <h3
          className="bst-card-name"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "22px",
            color: COLORS.textMuted,
            margin: 0,
            lineHeight: 1.3,
          }}
        >
          {event.name}
        </h3>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginLeft: "auto" }}>
          {/* Correctness indicator */}
          {isCorrect ? (
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: "50%",
                background: COLORS.text,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="10" height="10" viewBox="0 0 10 10">
                <path
                  d="M2 5L4.2 7.2L8 3"
                  stroke={COLORS.bg}
                  strokeWidth="1.8"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          ) : (
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: "50%",
                border: `1.5px solid ${COLORS.textDim}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="10" height="10" viewBox="0 0 10 10">
                <path
                  d="M3 3L7 7M7 3L3 7"
                  stroke={COLORS.textDim}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          )}
          {/* Type badge */}
          <span
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "11px",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: COLORS.textDim,
              border: `1px solid ${COLORS.textDim}`,
              padding: "3px 10px",
            }}
          >
            {typeLabel}
          </span>
        </div>
      </div>

      {/* Revealed info */}
      <div style={{ marginTop: "20px" }}>
        <p
          style={{
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: "13px",
            lineHeight: 1.75,
            color: COLORS.textMuted,
            margin: "0 0 12px 0",
          }}
        >
          {event.predictorNotes}
        </p>
        <p
          style={{
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: "13px",
            lineHeight: 1.75,
            color: COLORS.textDim,
            margin: 0,
            fontStyle: "italic",
          }}
        >
          {event.marketImpact}
        </p>
        <div
          className="bst-drawdown-grid"
          style={{
            display: "flex",
            gap: "24px",
            marginTop: "16px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <span
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "11px",
                color: COLORS.textDim,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              Peak Drawdown
            </span>
            <div
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: "20px",
                color: event.peakDrawdown < -15 ? COLORS.red : COLORS.grey,
              }}
            >
              {event.peakDrawdown}%
            </div>
          </div>
          <div>
            <span
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "11px",
                color: COLORS.textDim,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              Annual Return
            </span>
            <div
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: "20px",
                color: event.spReturn >= 0 ? COLORS.green : COLORS.red,
              }}
            >
              {event.spReturn > 0 ? "+" : ""}
              {event.spReturn}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// — Simulator Section —
function Simulator({ answers }) {
  const [mode, setMode] = useState("black_swan");
  const [selectedYear, setSelectedYear] = useState(null);
  const gameComplete = answers.length === EVENTS.length;

  // Analyze game performance
  const blackSwanEvents = EVENTS.filter((e) => e.type === "black_swan");
  const falseAlarmEvents = EVENTS.filter((e) => e.type === "false_alarm");

  const calledBlackSwan = answers.filter((a) => a.guess === "black_swan");
  const realBlackSwansCaught = answers.filter(
    (a) => a.guess === "black_swan" && EVENTS.find((e) => e.id === a.eventId)?.type === "black_swan"
  );
  const falseAlarmsPanicked = answers.filter(
    (a) => a.guess === "black_swan" && EVENTS.find((e) => e.id === a.eventId)?.type === "false_alarm"
  );

  // Compounding "fear cost" simulation
  // For each event, the lateBuyback/held ratio tells us the penalty of panic-selling
  // and buying back late. We apply these penalties sequentially to a single $10,000.
  //
  // How it works: lateBuyback.finalValue / held.finalValue gives the fraction of
  // wealth you'd retain if you panicked at that event vs. held. If you panicked at
  // multiple events, these penalties compound — each one shrinks your base.

  const PANIC_PENALTY = {};
  for (const year of Object.keys(SIMULATOR_SCENARIOS)) {
    const s = SIMULATOR_SCENARIOS[year];
    PANIC_PENALTY[year] = s.lateBuyback.finalValue / s.held.finalValue;
  }

  // Sort events chronologically, then compound penalties
  const panickedYears = calledBlackSwan
    .map((a) => EVENTS.find((e) => e.id === a.eventId)?.year)
    .filter(Boolean)
    .sort((a, b) => a - b);

  const heldValue = 71200; // $10k held from 2000 to Apr 2026
  let panicPortfolio = 10000;
  const baseGrowthFactor = heldValue / 10000; // 7.12x

  // For each panic event, apply the penalty ratio
  // This simulates: you were riding the market, panicked here, sold,
  // bought back late, then kept riding — but from a lower base
  let compoundedPenalty = 1;
  for (const year of panickedYears) {
    compoundedPenalty *= PANIC_PENALTY[year];
  }

  const panicFinalValue = Math.round(heldValue * compoundedPenalty);
  const totalFearCost = heldValue - panicFinalValue;

  // Auto-select the first event the user got wrong, or first panic-sold event
  useEffect(() => {
    if (gameComplete && !selectedYear) {
      const firstWrong = answers.find((a) => !a.correct);
      if (firstWrong) {
        const event = EVENTS.find((e) => e.id === firstWrong.eventId);
        setSelectedYear(event.year);
        setMode(event.type);
      }
    }
  }, [gameComplete, answers, selectedYear]);

  const relevantEvents =
    mode === "black_swan"
      ? EVENTS.filter((e) => e.type === "black_swan")
      : EVENTS.filter((e) => e.type === "false_alarm");

  const scenarios = selectedYear ? SIMULATOR_SCENARIOS[selectedYear] : null;

  const scenarioOrder = ["panicSold", "lateBuyback", "held", "boughtDip"];
  const scenarioLabels = {
    panicSold: "Panic sold, held cash",
    lateBuyback: "Sold, bought back late",
    held: "Held — did nothing",
    boughtDip: "Bought the dip",
  };
  const scenarioColors = {
    panicSold: COLORS.red,
    lateBuyback: COLORS.amber,
    held: COLORS.grey,
    boughtDip: COLORS.green,
  };

  // Build personalized message
  let personalIntro = null;
  if (gameComplete) {
    const panicCount = calledBlackSwan.length;
    const realCount = realBlackSwansCaught.length;
    const falseCount = falseAlarmsPanicked.length;

    if (panicCount === 0) {
      personalIntro = (
        <>
          You called every event a false alarm — ice in your veins. Your $10,000 rode every
          crisis untouched and grew to{" "}
          <span style={{ color: COLORS.accent }}>
            ${heldValue.toLocaleString()}
          </span>
          . But even the calmest investor faces real crises. Explore what each reaction would
          have cost below.
        </>
      );
    } else if (falseCount === 0 && realCount > 0) {
      personalIntro = (
        <>
          You only panicked on real black swans — {realCount} of them. Good instincts.
          But even correct panic costs money. A single $10,000 riding the S&P 500 since 2000,
          panic-sold and bought back late at each of{" "}
          {realCount === 1 ? "that crisis" : "those crises"}, would be worth{" "}
          <span style={{ color: COLORS.accent }}>
            ${panicFinalValue.toLocaleString()}
          </span>{" "}
          today — vs. ${heldValue.toLocaleString()} if you'd done nothing. That's $
          {totalFearCost.toLocaleString()} lost to fear, compounded.
        </>
      );
    } else {
      personalIntro = (
        <>
          You called {panicCount} event{panicCount !== 1 ? "s" : ""} a black swan.{" "}
          {realCount > 0 && (
            <>
              {realCount} {realCount === 1 ? "was" : "were"} real.{" "}
            </>
          )}
          {falseCount > 0 && (
            <>
              {falseCount} {falseCount === 1 ? "was" : "were"} a false alarm.{" "}
            </>
          )}
          A single $10,000 riding the S&P 500 since 2000, panic-sold and bought back late at
          every event you flagged, would be worth{" "}
          <span style={{ color: COLORS.accent }}>
            ${panicFinalValue.toLocaleString()}
          </span>{" "}
          today — vs. ${heldValue.toLocaleString()} if you'd done nothing. That's $
          {totalFearCost.toLocaleString()} lost to compounding fear.
        </>
      );
    }
  }

  return (
    <div style={{ marginTop: "72px" }}>
      <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: "56px" }}>
        <h2
          className="bst-section-title"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "36px",
            color: COLORS.text,
            margin: "0 0 12px",
            lineHeight: 1.2,
          }}
        >
          What Panic Actually Costs
        </h2>

        {/* Personalized intro if game is complete, generic otherwise */}
        {personalIntro ? (
          <p
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "15px",
              lineHeight: 1.7,
              color: COLORS.textMuted,
              maxWidth: "640px",
              margin: "0 0 12px",
              animation: "fadeIn 0.6s ease-out",
            }}
          >
            {personalIntro}
          </p>
        ) : null}
        <p
          style={{
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: gameComplete ? "13px" : "15px",
            lineHeight: 1.7,
            color: gameComplete ? COLORS.textDim : COLORS.textMuted,
            maxWidth: "640px",
            margin: "0 0 32px",
          }}
        >
          {gameComplete
            ? "Explore each event below. Starting with $10,000 invested at the time of each crisis, four paths forward, measured to April 2026."
            : "Starting with $10,000 invested at the time of each crisis. Four paths forward, measured to April 2026. Whether the swan was black or the alarm was false, the math tells the same story."}
        </p>

        {/* Mode toggle */}
        <div
          className="bst-mode-toggle"
          style={{
            display: "flex",
            gap: "0",
            marginBottom: "24px",
          }}
        >
          {[
            { key: "black_swan", label: "Real Black Swans" },
            { key: "false_alarm", label: "False Alarm Cost" },
          ].map((m) => (
            <button
              className="bst-mode-btn"
              key={m.key}
              onClick={() => {
                setMode(m.key);
                setSelectedYear(null);
              }}
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "13px",
                letterSpacing: "0.04em",
                padding: "10px 20px",
                background: mode === m.key ? COLORS.text : "transparent",
                color: mode === m.key ? COLORS.bg : COLORS.textMuted,
                border: `1px solid ${mode === m.key ? COLORS.text : COLORS.border}`,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Event selection */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
            marginBottom: "32px",
          }}
        >
          {relevantEvents.map((e) => (
            <button
              className="bst-event-btn"
              key={e.year}
              onClick={() => setSelectedYear(e.year)}
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "12px",
                padding: "8px 14px",
                background: selectedYear === e.year ? COLORS.accent : "transparent",
                color: selectedYear === e.year ? COLORS.bg : COLORS.textMuted,
                border: `1px solid ${selectedYear === e.year ? COLORS.accent : COLORS.border}`,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              {e.year} {e.name}
            </button>
          ))}
        </div>

        {/* Scenario results */}
        {scenarios && (
          <div
            className="bst-scenario-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "16px",
            }}
          >
            {scenarioOrder.map((key) => {
              const s = scenarios[key];
              const returnPct = ((s.finalValue - 10000) / 10000) * 100;
              return (
                <div
                  key={key}
                  style={{
                    border: `1px solid ${COLORS.border}`,
                    padding: "24px",
                    background: COLORS.bgCard,
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: scenarioColors[key],
                      marginBottom: "12px",
                    }}
                  />
                  <div
                    style={{
                      fontFamily: "'Inter', system-ui, sans-serif",
                      fontSize: "12px",
                      color: COLORS.textMuted,
                      marginBottom: "8px",
                      lineHeight: 1.5,
                    }}
                  >
                    {scenarioLabels[key]}
                  </div>
                  <div
                    className="bst-scenario-value"
                    style={{
                      fontFamily: "'Playfair Display', Georgia, serif",
                      fontSize: "32px",
                      color: COLORS.text,
                      marginBottom: "4px",
                    }}
                  >
                    ${s.finalValue.toLocaleString()}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Inter', system-ui, sans-serif",
                      fontSize: "13px",
                      color: returnPct >= 0 ? COLORS.green : COLORS.red,
                    }}
                  >
                    {returnPct >= 0 ? "+" : ""}
                    {returnPct.toFixed(0)}% total return
                  </div>
                  <div
                    style={{
                      fontFamily: "'Inter', system-ui, sans-serif",
                      fontSize: "11px",
                      color: COLORS.textDim,
                      marginTop: "8px",
                    }}
                  >
                    {s.label}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!scenarios && (
          <div
            style={{
              border: `1px solid ${COLORS.border}`,
              padding: "48px",
              textAlign: "center",
              color: COLORS.textDim,
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "14px",
            }}
          >
            Select an event above to see what each reaction cost.
          </div>
        )}

        {/* The big picture chart */}
        <div style={{ marginTop: "56px" }}>
          <h3
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "22px",
              color: COLORS.text,
              margin: "0 0 8px",
            }}
          >
            The Big Picture
          </h3>
          <p
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "13px",
              color: COLORS.textMuted,
              margin: "0 0 28px",
              lineHeight: 1.6,
            }}
          >
            $10,000 invested Jan 2000. Held vs. average panic-seller who exited during every
            crisis.
          </p>

          {/* End-of-line value callouts */}
          <div
            style={{
              display: "flex",
              gap: "32px",
              marginBottom: "20px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontSize: "11px",
                  color: COLORS.green,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: "4px",
                }}
              >
                Held — did nothing
              </div>
              <div
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: "28px",
                  color: COLORS.text,
                }}
              >
                $71,200
              </div>
              <div
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontSize: "12px",
                  color: COLORS.green,
                }}
              >
                +612% total return
              </div>
            </div>
            <div>
              <div
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontSize: "11px",
                  color: COLORS.red,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: "4px",
                }}
              >
                Panic sold every crisis
              </div>
              <div
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: "28px",
                  color: COLORS.text,
                }}
              >
                $13,700
              </div>
              <div
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontSize: "12px",
                  color: COLORS.red,
                }}
              >
                +37% total return
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontSize: "11px",
                  color: COLORS.accent,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: "4px",
                }}
              >
                Cost of fear
              </div>
              <div
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: "28px",
                  color: COLORS.accent,
                }}
              >
                $57,500
              </div>
            </div>
          </div>

          <div className="bst-chart-wrap" style={{ width: "100%", height: 420 }}>
            <ResponsiveContainer>
              <ComposedChart data={SP500_GROWTH} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="heldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.green} stopOpacity={0.12} />
                    <stop offset="95%" stopColor={COLORS.green} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gapGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.accent} stopOpacity={0.06} />
                    <stop offset="95%" stopColor={COLORS.accent} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="year"
                  stroke={COLORS.textDim}
                  tick={{ fontSize: 11, fill: COLORS.textDim }}
                  tickLine={false}
                  axisLine={{ stroke: COLORS.border }}
                  interval={4}
                />
                <YAxis
                  stroke={COLORS.textDim}
                  tick={{ fontSize: 11, fill: COLORS.textDim }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                  width={48}
                />
                <Tooltip
                  contentStyle={{
                    background: COLORS.bgCard,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 0,
                    fontFamily: "'Inter', system-ui, sans-serif",
                    fontSize: "12px",
                    padding: "12px 16px",
                  }}
                  labelStyle={{ color: COLORS.text, fontWeight: 500, marginBottom: "4px" }}
                  formatter={(value, name) => [
                    `$${value.toLocaleString()}`,
                    name === "held" ? "Held" : "Panic seller",
                  ]}
                  labelFormatter={(year) => {
                    const point = SP500_GROWTH.find((d) => d.year === year);
                    const gap = point ? point.held - point.panicAvg : 0;
                    const label = point?.event ? `${year} — ${point.event}` : `${year}`;
                    return gap > 0 ? `${label}  (gap: $${gap.toLocaleString()})` : label;
                  }}
                  separator=": "
                />
                {/* Only label major events on the chart — rest visible in tooltip */}
                {SP500_GROWTH.filter((d) => d.event && ["9/11", "GFC", "COVID", "Rate Shock"].includes(d.event)).map((d) => (
                  <ReferenceLine
                    key={d.year}
                    x={d.year}
                    stroke={COLORS.textDim}
                    strokeDasharray="2 4"
                    strokeOpacity={0.4}
                    label={{
                      value: d.event,
                      position: "top",
                      fill: COLORS.textDim,
                      fontSize: 9,
                      fontFamily: "'Inter', system-ui, sans-serif",
                    }}
                  />
                ))}
                {/* Minor event markers — just the line, no label */}
                {SP500_GROWTH.filter((d) => d.event && !["9/11", "GFC", "COVID", "Rate Shock"].includes(d.event)).map((d) => (
                  <ReferenceLine
                    key={d.year}
                    x={d.year}
                    stroke={COLORS.textDim}
                    strokeDasharray="1 6"
                    strokeOpacity={0.25}
                  />
                ))}
                <Area
                  type="monotone"
                  dataKey="held"
                  stroke={COLORS.green}
                  fill="url(#heldGrad)"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="panicAvg"
                  stroke={COLORS.red}
                  strokeWidth={1.5}
                  strokeDasharray="6 4"
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div
            className="bst-legend"
            style={{
              display: "flex",
              gap: "24px",
              marginTop: "16px",
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "12px",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: 16, height: 2, background: COLORS.green }} />
              <span style={{ color: COLORS.textMuted }}>Held through everything</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div
                style={{
                  width: 16,
                  height: 0,
                  borderTop: `2px dashed ${COLORS.red}`,
                }}
              />
              <span style={{ color: COLORS.textMuted }}>Panic sold every crisis</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div
                style={{
                  width: 16,
                  height: 0,
                  borderTop: `1px dashed ${COLORS.textDim}`,
                }}
              />
              <span style={{ color: COLORS.textDim }}>Crisis events</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// — About Page —
function AboutPage({ onBack }) {
  return (
    <div>
      <button
        onClick={onBack}
        style={{
          fontFamily: "'Inter', system-ui, sans-serif",
          fontSize: "13px",
          color: COLORS.textMuted,
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: "0",
          marginBottom: "32px",
        }}
      >
        ← Back
      </button>
      <h1
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "36px",
          color: COLORS.text,
          margin: "0 0 32px",
          lineHeight: 1.2,
        }}
      >
        Why I Built This
      </h1>

      <div
        style={{
          fontFamily: "'Inter', system-ui, sans-serif",
          fontSize: "15px",
          lineHeight: 1.8,
          color: COLORS.textMuted,
          maxWidth: "640px",
        }}
      >
        <p style={{ margin: "0 0 20px" }}>
          After reading Nassim Taleb's{" "}
          <span style={{ color: COLORS.text, fontStyle: "italic" }}>The Black Swan</span>, I
          became fascinated by a simple question: if these events are truly unpredictable, why do
          so many people claim to have seen them coming?
        </p>
        <p style={{ margin: "0 0 20px" }}>
          More importantly, even when people did predict a crisis, what did acting on that
          prediction actually cost?
        </p>
        <p style={{ margin: "0 0 20px" }}>
          This project is an attempt to make that insight tangible and interactive. It's also an exercise in intellectual honesty: the site itself is subject
          to the narrative fallacy it claims to expose.
        </p>

        <h2
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "22px",
            color: COLORS.text,
            margin: "40px 0 16px",
          }}
        >
          Methodology
        </h2>
        <p style={{ margin: "0 0 12px" }}>
          All returns are based on the S&P 500 Total Return Index. Individual stocks varied
          significantly. Past outcomes do not guarantee future results.
        </p>
        <p style={{ margin: "0 0 12px" }}>
          <span style={{ color: COLORS.text }}>Black swan definition:</span> An event that
          caused an S&P 500 drawdown exceeding 15% from peak.
        </p>
        <p style={{ margin: "0 0 12px" }}>
          <span style={{ color: COLORS.text }}>False alarm definition:</span> A widely covered
          mainstream prediction of crisis that did not materialize "defined as no S&P 500
          drawdown exceeding 15%"  within 24 months.
        </p>
        <p style={{ margin: "0 0 12px" }}>
          Simulator scenarios use simplified assumptions. "Panic sold" means converting to cash
          at or near the peak of fear. "Bought back late" assumes re-entry 12–18 months after the
          bottom, when headlines began improving. "Bought the dip" assumes investing additional
          capital at or near the trough.
        </p>
        <p style={{ margin: "0 0 12px" }}>
          Serial predictors are noted inline. Some forecasters predicted multiple crises; their
          occasional accuracy should be weighed against their miss rate.
        </p>

        <h2
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "22px",
            color: COLORS.text,
            margin: "40px 0 16px",
          }}
        >
          Who I Am
        </h2>
        <p style={{ margin: "0" }}>
          I'm a Product Manager interested in behavioral finance, decision-making, and building things that make complex data feel intuitive. This project
          reflects how I view data and and how our thinking models can be limitations.
        </p>
      </div>
    </div>
  );
}

// — Final Score Message —
function FinalScore({ answers }) {
  const correct = answers.filter((a) => a.correct).length;
  const total = answers.length;
  const pct = Math.round((correct / total) * 100);

  let message;
  if (pct >= 80) {
    message =
      "Impressive. You have a sharp eye for distinguishing real tail risk from noise. But remember, in real time, without hindsight, every one of these felt equally terrifying.";
  } else if (pct >= 50) {
    message =
      "Not bad. You got more right than wrong, but notice how plausible the false alarms sounded.";
  } else {
    message =
      "Exactly. It's hard. These events were chosen because the line between a real crisis and a false alarm is almost invisible in real time. That's why panic-selling is so dangerous, its hard to tell when it's over.";
  }

  return (
    <div
      style={{
        border: `1px solid ${COLORS.accent}`,
        padding: "32px",
        marginTop: "32px",
        marginBottom: "16px",
      }}
    >
      <div
        className="bst-final-score-num"
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "48px",
          color: COLORS.accent,
          marginBottom: "8px",
        }}
      >
        {correct}/{total}
      </div>
      <p
        style={{
          fontFamily: "'Inter', system-ui, sans-serif",
          fontSize: "15px",
          lineHeight: 1.7,
          color: COLORS.textMuted,
          margin: 0,
          maxWidth: "580px",
        }}
      >
        {message}
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   STRESS TEST — Portfolio Simulation Data
   ═══════════════════════════════════════════════════════════════ */

// Yearly portfolio values per $10,000 invested Jan 2000
// These approximate real returns for each portfolio type
const PORTFOLIO_TYPES = {
  sp500: {
    name: "S&P 500",
    description: "Pure US large-cap index",
    color: COLORS.green,
    values: {
      2000: 10000, 2001: 8810, 2002: 6860, 2003: 8830, 2004: 9790,
      2005: 10270, 2006: 11890, 2007: 12540, 2008: 7900, 2009: 9990,
      2010: 11500, 2011: 11740, 2012: 13620, 2013: 18030, 2014: 20500,
      2015: 20810, 2016: 23300, 2017: 28390, 2018: 27140, 2019: 35680,
      2020: 42250, 2021: 54370, 2022: 44510, 2023: 56240, 2024: 65800,
      2025: 70500, 2026: 71200,
    },
  },
  tech: {
    name: "Tech Heavy",
    description: "Nasdaq-weighted — higher risk, higher reward",
    color: "#6ba3d6",
    values: {
      2000: 10000, 2001: 6100, 2002: 3800, 2003: 5320, 2004: 5850,
      2005: 6080, 2006: 6690, 2007: 7430, 2008: 4600, 2009: 6440,
      2010: 7530, 2011: 7600, 2012: 8780, 2013: 12260, 2014: 14060,
      2015: 15040, 2016: 16400, 2017: 22140, 2018: 21380, 2019: 30690,
      2020: 43900, 2021: 56270, 2022: 38950, 2023: 55780, 2024: 72100,
      2025: 78400, 2026: 80200,
    },
  },
  balanced: {
    name: "60/40 Balanced",
    description: "Classic 60% stocks / 40% bonds mix",
    color: "#a89060",
    values: {
      2000: 10000, 2001: 9420, 2002: 8310, 2003: 9560, 2004: 10220,
      2005: 10530, 2006: 11620, 2007: 12180, 2008: 9510, 2009: 11000,
      2010: 12210, 2011: 12580, 2012: 13900, 2013: 16120, 2014: 17630,
      2015: 17840, 2016: 19200, 2017: 22030, 2018: 21220, 2019: 26180,
      2020: 29540, 2021: 34620, 2022: 28740, 2023: 34600, 2024: 39200,
      2025: 41500, 2026: 42100,
    },
  },
  conservative: {
    name: "Conservative",
    description: "80% bonds / 20% stocks — stability first",
    color: "#888888",
    values: {
      2000: 10000, 2001: 9810, 2002: 9320, 2003: 10050, 2004: 10480,
      2005: 10720, 2006: 11340, 2007: 11810, 2008: 10610, 2009: 11420,
      2010: 12280, 2011: 12880, 2012: 13560, 2013: 13970, 2014: 14720,
      2015: 14890, 2016: 15540, 2017: 16680, 2018: 16400, 2019: 18520,
      2020: 19960, 2021: 21080, 2022: 18250, 2023: 20100, 2024: 21800,
      2025: 22600, 2026: 22900,
    },
  },
};

// Crisis events for stress test (subset — the major ones)
const STRESS_CRISES = [
  {
    // Analysts predict crash → they're RIGHT
    year: 2003,
    shortName: "Supply Shock",
    name: "Global Semiconductor Shortage",
    headline: "A fire at the world's largest chip fabrication plant in Southeast Asia halts 30% of global semiconductor output. Auto manufacturers, consumer electronics, and defense contractors all face production shutdowns.",
    analystPrediction: "Analysts predict a 15–20% market correction as supply chain disruptions cascade across industries. Three major banks issue 'reduce equity exposure' notes, citing a 6–9 month recovery timeline for chip production.",
    actualOutcome: "Markets fell 18% over the following four months, in line with analyst predictions. The supply crunch lasted eight months. Companies with diversified suppliers recovered faster, but the broad market took over a year to reach prior highs.",
    predictedImpact: -18,
    actualImpact: -18,
    drawdown: { sp500: -0.18, tech: -0.30, balanced: -0.11, conservative: -0.04 },
    recoveryYears: 1.2,
  },
  {
    // Analysts predict BOOM → they're WRONG, market crashes
    year: 2008,
    shortName: "Commodity Boom",
    name: "Resource Supercycle Predicted",
    headline: "Copper, lithium, and rare earth metals are at all-time highs. Rapid industrialization in developing economies is driving unprecedented demand. Mining stocks have tripled in two years.",
    analystPrediction: "Analysts predict another 20–30% upside in commodity-linked equities. Multiple research desks publish 'supercycle' theses, projecting a decade of rising resource prices. The consensus: 'this is a structural shift, not a bubble.'",
    actualOutcome: "Commodity prices collapsed 45% within 12 months as demand projections proved wildly optimistic. Mining stocks fell even harder. The 'structural shift' was a speculative bubble. Investors who bought the boom lost more than half their position.",
    predictedImpact: 25,
    actualImpact: -38,
    drawdown: { sp500: -0.38, tech: -0.28, balanced: -0.22, conservative: -0.09 },
    recoveryYears: 2,
  },
  {
    // Analysts predict crash → they're WRONG, market rallies
    year: 2013,
    shortName: "Debt Ceiling",
    name: "Sovereign Debt Standoff",
    headline: "Two major developed nations are locked in political gridlock over debt limits. A technical default is days away. Rating agencies have both countries on negative watch.",
    analystPrediction: "Analysts predict a 20–25% selloff if either nation defaults, with contagion to global bond markets. Fund managers are moving to cash. One prominent macro hedge fund calls it 'the most dangerous moment since the Cold War.'",
    actualOutcome: "A last-minute deal was reached in both countries. Markets briefly dipped 6% during peak uncertainty, then rallied 22% over the next twelve months. Investors who panic-sold locked in losses and missed one of the best recovery years of the decade.",
    predictedImpact: -22,
    actualImpact: 22,
    drawdown: { sp500: -0.06, tech: -0.05, balanced: -0.04, conservative: -0.02 },
    recoveryYears: 0.2,
  },
  {
    // Analysts predict mild dip → actual is WAY worse
    year: 2017,
    shortName: "Cyber Attack",
    name: "Coordinated Infrastructure Breach",
    headline: "A sophisticated cyberattack disables payment systems at four of the ten largest global banks for 48 hours. Transactions freeze. Millions of consumers can't access funds. The source of the attack is unknown.",
    analystPrediction: "Analysts predict a brief 5–8% correction, calling it a 'one-time event' that will be resolved quickly. The consensus view: banks have contingency plans, insurance will cover losses, and this is a buying opportunity.",
    actualOutcome: "The attack was more damaging than anyone estimated. Investigation revealed compromised infrastructure across 40+ financial institutions. Consumer confidence in digital banking cratered. Markets fell 32% over three months as the full scope emerged. Recovery took 18 months.",
    predictedImpact: -6,
    actualImpact: -32,
    drawdown: { sp500: -0.32, tech: -0.25, balanced: -0.19, conservative: -0.08 },
    recoveryYears: 1.5,
  },
  {
    // Analysts predict BOOM → partially right then reversal
    year: 2022,
    shortName: "Green Boom",
    name: "Clean Energy Investment Surge",
    headline: "Three major economies announce coordinated $2 trillion green infrastructure programs. Clean energy stocks surge 15% in a week. Every bank is publishing 'green supercycle' research.",
    analystPrediction: "Analysts predict 25–35% returns in clean energy and broad markets over the next 18 months. Multiple firms call it 'the investment opportunity of the decade.' Growth stocks are expected to lead.",
    actualOutcome: "Clean energy stocks rallied 30% in the first six months — analysts seemed right. Then interest rates spiked unexpectedly, making the debt-funded green projects uneconomical. The same stocks gave back all gains and fell a further 24%. Net annual return: -19%.",
    predictedImpact: 30,
    actualImpact: -19,
    drawdown: { sp500: -0.24, tech: -0.31, balanced: -0.18, conservative: -0.10 },
    recoveryYears: 1.5,
  },
];

/* ═══════════════════════════════════════════════════════════════
   STRESS TEST PAGE COMPONENT
   ═══════════════════════════════════════════════════════════════ */

function StressTestPage({ onNavigate }) {
  const [selectedPortfolio, setSelectedPortfolio] = useState(null);
  const [phase, setPhase] = useState("select"); // select | running | crisis | complete
  const [visibleYear, setVisibleYear] = useState(2000);
  const [crisisIndex, setCrisisIndex] = useState(0);
  const [decisions, setDecisions] = useState([]); // { year, action: 'sell'|'hold'|'buy' }
  const [userPortfolioData, setUserPortfolioData] = useState([]);
  const [holdPortfolioData, setHoldPortfolioData] = useState([]);
  const [dipPortfolioData, setDipPortfolioData] = useState([]);
  const [showDipLine, setShowDipLine] = useState(false);
  const timerRef = useRef(null);
  const chartRef = useRef(null);

  const portfolio = selectedPortfolio ? PORTFOLIO_TYPES[selectedPortfolio] : null;
  const years = Array.from({ length: 27 }, (_, i) => 2000 + i);

  // Calculate portfolio paths based on user decisions
  const calculatePaths = useCallback((portfolioKey, allDecisions) => {
    const p = PORTFOLIO_TYPES[portfolioKey];
    const holdPath = [];
    const userPath = [];
    const dipPath = [];

    let userMultiplier = 1;
    let dipMultiplier = 1;
    let userInCash = false;
    let userCashValue = 0;
    let userReentryYear = null;

    for (const year of years) {
      const baseValue = p.values[year];
      holdPath.push({ year, value: baseValue });

      // Dip buyer path — buys at every crisis bottom
      const dipCrisis = STRESS_CRISES.find((c) => c.year === year);
      if (dipCrisis) {
        const dd = dipCrisis.drawdown[portfolioKey] || dipCrisis.drawdown.sp500;
        // Buying the dip adds ~20% more at the bottom
        dipMultiplier *= 1 + Math.abs(dd) * 0.35;
      }
      dipPath.push({ year, value: Math.round(baseValue * dipMultiplier) });

      // User path based on decisions
      const decision = allDecisions.find((d) => d.year === year);

      if (decision) {
        if (decision.action === "sell") {
          userInCash = true;
          userCashValue = baseValue * userMultiplier;
          const crisis = STRESS_CRISES.find((c) => c.year === year);
          userReentryYear = year + Math.ceil(crisis?.recoveryYears || 1.5);
          userPath.push({ year, value: Math.round(userCashValue) });
        } else if (decision.action === "buy") {
          const dd = STRESS_CRISES.find((c) => c.year === year)?.drawdown[portfolioKey] || -0.2;
          userMultiplier *= 1 + Math.abs(dd) * 0.3;
          userInCash = false;
          userPath.push({ year, value: Math.round(baseValue * userMultiplier) });
        } else {
          // hold
          if (userInCash && year >= userReentryYear) {
            // Re-enter the market but from a lower base
            userMultiplier = userCashValue / baseValue;
            userInCash = false;
          }
          userPath.push({
            year,
            value: userInCash ? Math.round(userCashValue) : Math.round(baseValue * userMultiplier),
          });
        }
      } else {
        if (userInCash) {
          if (year >= userReentryYear) {
            userMultiplier = userCashValue / baseValue;
            userInCash = false;
            userPath.push({ year, value: Math.round(baseValue * userMultiplier) });
          } else {
            userPath.push({ year, value: Math.round(userCashValue) });
          }
        } else {
          userPath.push({ year, value: Math.round(baseValue * userMultiplier) });
        }
      }
    }

    return { holdPath, userPath, dipPath };
  }, [years]);

  // Start the simulation
  const startSimulation = useCallback(() => {
    setPhase("running");
    setVisibleYear(2000);
    setCrisisIndex(0);
    setDecisions([]);
    setShowDipLine(false);

    const { holdPath, userPath, dipPath } = calculatePaths(selectedPortfolio, []);
    setHoldPortfolioData(holdPath);
    setUserPortfolioData(userPath);
    setDipPortfolioData(dipPath);
  }, [selectedPortfolio, calculatePaths]);

  // Animate the timeline
  useEffect(() => {
    if (phase !== "running") return;

    const nextCrisis = STRESS_CRISES[crisisIndex];

    if (visibleYear >= 2026) {
      setPhase("complete");
      return;
    }

    if (nextCrisis && visibleYear >= nextCrisis.year) {
      setPhase("crisis");
      return;
    }

    timerRef.current = setTimeout(() => {
      setVisibleYear((y) => y + 1);
    }, 350);

    return () => clearTimeout(timerRef.current);
  }, [phase, visibleYear, crisisIndex]);

  // Handle crisis decision
  const handleDecision = useCallback((action) => {
    const crisis = STRESS_CRISES[crisisIndex];
    const newDecisions = [...decisions, { year: crisis.year, action }];
    setDecisions(newDecisions);

    // Recalculate paths with new decision
    const { holdPath, userPath, dipPath } = calculatePaths(selectedPortfolio, newDecisions);
    setHoldPortfolioData(holdPath);
    setUserPortfolioData(userPath);
    setDipPortfolioData(dipPath);

    setCrisisIndex((i) => i + 1);
    setVisibleYear(crisis.year + 1);
    setPhase("running");
  }, [crisisIndex, decisions, selectedPortfolio, calculatePaths]);

  // Build chart data up to visible year
  const visibleHoldData = holdPortfolioData.filter((d) => d.year <= visibleYear);
  const visibleUserData = userPortfolioData.filter((d) => d.year <= visibleYear);
  const visibleDipData = dipPortfolioData.filter((d) => d.year <= visibleYear);

  // Merge into single dataset for recharts
  const chartData = visibleHoldData.map((h, i) => ({
    year: h.year,
    hold: h.value,
    you: visibleUserData[i]?.value || h.value,
    ...(showDipLine ? { dip: visibleDipData[i]?.value || h.value } : {}),
  }));

  const currentCrisis = phase === "crisis" ? STRESS_CRISES[crisisIndex] : null;
  const hasUserDeviated = decisions.some((d) => d.action !== "hold");

  // Final results
  const finalHold = holdPortfolioData.find((d) => d.year === 2026)?.value || 0;
  const finalUser = userPortfolioData.find((d) => d.year === 2026)?.value || 0;
  const finalDip = dipPortfolioData.find((d) => d.year === 2026)?.value || 0;

  // — PORTFOLIO SELECTION —
  if (phase === "select") {
    return (
      <div>
        <h1
          className="bst-hero-title"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "clamp(32px, 5vw, 44px)",
            color: COLORS.text,
            margin: "0 0 12px",
            lineHeight: 1.15,
            letterSpacing: "-0.01em",
          }}
        >
          Stress Test Your Portfolio
        </h1>
        <p
          style={{
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: "15px",
            lineHeight: 1.75,
            color: COLORS.textMuted,
            maxWidth: "560px",
            margin: "0 0 40px",
          }}
        >
          Pick a portfolio. We'll run it through 25 years of real market history.
          At every crisis, you decide: sell, hold, or buy more. At the end see whether your instincts were right or wrong!
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px",
            marginBottom: "40px",
          }}
        >
          {Object.entries(PORTFOLIO_TYPES).map(([key, p]) => (
            <button
              key={key}
              onClick={() => setSelectedPortfolio(key)}
              style={{
                textAlign: "left",
                border: `1px solid ${selectedPortfolio === key ? p.color : COLORS.border}`,
                background: selectedPortfolio === key ? COLORS.bgHover : COLORS.bgCard,
                padding: "24px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: p.color,
                  marginBottom: "12px",
                }}
              />
              <div
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: "18px",
                  color: COLORS.text,
                  marginBottom: "6px",
                }}
              >
                {p.name}
              </div>
              <div
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontSize: "12px",
                  color: COLORS.textMuted,
                  lineHeight: 1.5,
                }}
              >
                {p.description}
              </div>
              <div
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontSize: "11px",
                  color: COLORS.textDim,
                  marginTop: "12px",
                }}
              >
                $10k → ${p.values[2026].toLocaleString()} (2000–2026)
              </div>
            </button>
          ))}
        </div>

        {selectedPortfolio && (
          <button
            onClick={startSimulation}
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "13px",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              padding: "14px 32px",
              background: COLORS.text,
              color: COLORS.bg,
              border: "none",
              cursor: "pointer",
              transition: "all 0.2s",
              animation: "fadeIn 0.3s ease-out",
            }}
          >
            Begin Stress Test →
          </button>
        )}

        <p
          style={{
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: "12px",
            color: COLORS.textDim,
            marginTop: "24px",
            fontStyle: "italic",
          }}
        >
          Custom tickers coming soon. For now, choose a profile that resembles your holdings.
        </p>
      </div>
    );
  }

  // — SIMULATION RUNNING / CRISIS / COMPLETE —
  return (
    <div>
      {/* Portfolio label */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginBottom: "24px",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: portfolio.color,
          }}
        />
        <span
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "18px",
            color: COLORS.text,
          }}
        >
          {portfolio.name}
        </span>
        <span
          style={{
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: "12px",
            color: COLORS.textDim,
          }}
        >
          $10,000 invested January 2000
        </span>
      </div>

      {/* Year counter */}
      <div
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "64px",
          color: phase === "crisis" ? COLORS.accent : COLORS.text,
          lineHeight: 1,
          marginBottom: "8px",
          transition: "color 0.3s",
        }}
      >
        {phase === "complete" ? "2026" : visibleYear}
      </div>

      {/* Crisis overlay */}
      {phase === "crisis" && currentCrisis && (
        <div
          className="bst-card"
          style={{
            border: `1px solid ${COLORS.accent}`,
            padding: "28px",
            marginBottom: "24px",
            background: COLORS.bgCard,
            animation: "fadeSlideIn 0.4s ease-out",
          }}
        >
          <div
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "22px",
              color: COLORS.text,
              marginBottom: "12px",
              lineHeight: 1.3,
            }}
          >
            {currentCrisis.name}
          </div>
          <p
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "14px",
              lineHeight: 1.75,
              color: COLORS.textMuted,
              margin: "0 0 16px",
            }}
          >
            {currentCrisis.headline}
          </p>
          <div
            style={{
              border: `1px solid ${COLORS.border}`,
              padding: "16px",
              marginBottom: "20px",
              background: COLORS.bg,
            }}
          >
            <div
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "11px",
                color: COLORS.textDim,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: "8px",
              }}
            >
              Analyst consensus
            </div>
            <p
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "13px",
                lineHeight: 1.7,
                color: COLORS.textMuted,
                margin: "0 0 12px",
              }}
            >
              {currentCrisis.analystPrediction}
            </p>
            <div
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: "24px",
                color: currentCrisis.predictedImpact >= 0 ? COLORS.green : COLORS.red,
              }}
            >
              Predicted impact: {currentCrisis.predictedImpact > 0 ? "+" : ""}{currentCrisis.predictedImpact}%
            </div>
          </div>
          <p
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "13px",
              color: COLORS.textDim,
              margin: "0 0 20px",
            }}
          >
            Based on these predictions, what do you do with your portfolio?
          </p>
          <div className="bst-btn-group" style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              className="bst-btn-guess"
              onClick={() => handleDecision("sell")}
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "13px",
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                padding: "12px 24px",
                background: "transparent",
                color: COLORS.red,
                border: `1px solid ${COLORS.red}`,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              Sell — get out
            </button>
            <button
              className="bst-btn-guess"
              onClick={() => handleDecision("hold")}
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "13px",
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                padding: "12px 24px",
                background: "transparent",
                color: COLORS.text,
                border: `1px solid ${COLORS.textDim}`,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              Hold - do nothing
            </button>
            <button
              className="bst-btn-guess"
              onClick={() => handleDecision("buy")}
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "13px",
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                padding: "12px 24px",
                background: "transparent",
                color: COLORS.green,
                border: `1px solid ${COLORS.green}`,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              Buy more
            </button>
          </div>
        </div>
      )}

      {/* The chart */}
      <div className="bst-chart-wrap" style={{ width: "100%", height: 400, marginBottom: "16px" }}>
        <ResponsiveContainer>
          <ComposedChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <XAxis
              dataKey="year"
              stroke={COLORS.textDim}
              tick={{ fontSize: 11, fill: COLORS.textDim }}
              tickLine={false}
              axisLine={{ stroke: COLORS.border }}
              domain={[2000, 2026]}
              type="number"
              interval={0}
              tickFormatter={(y) => (y % 5 === 0 ? y : "")}
            />
            <YAxis
              stroke={COLORS.textDim}
              tick={{ fontSize: 11, fill: COLORS.textDim }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              width={48}
            />
            <Tooltip
              contentStyle={{
                background: COLORS.bgCard,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 0,
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "12px",
                padding: "12px 16px",
              }}
              labelStyle={{ color: COLORS.text, fontWeight: 500 }}
              formatter={(value, name) => [
                `$${value.toLocaleString()}`,
                name === "hold" ? "Held" : name === "you" ? "Your choices" : "Bought every dip",
              ]}
            />
            {/* Crisis markers */}
            {STRESS_CRISES.filter((c) => c.year <= visibleYear).map((c) => (
              <ReferenceLine
                key={c.year}
                x={c.year}
                stroke={COLORS.textDim}
                strokeDasharray="2 4"
                strokeOpacity={0.3}
              />
            ))}
            <Line
              type="monotone"
              dataKey="hold"
              stroke={COLORS.grey}
              strokeWidth={1.5}
              dot={false}
              strokeDasharray={hasUserDeviated ? "4 3" : "0"}
            />
            <Line
              type="monotone"
              dataKey="you"
              stroke={portfolio.color}
              strokeWidth={2.5}
              dot={false}
            />
            {showDipLine && (
              <Line
                type="monotone"
                dataKey="dip"
                stroke={COLORS.accent}
                strokeWidth={1}
                strokeDasharray="3 3"
                dot={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Decision trail */}
      {decisions.length > 0 && (
        <div style={{ marginBottom: "24px" }}>
          <div
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "11px",
              color: COLORS.textDim,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: "12px",
            }}
          >
            Your decisions
          </div>
          {decisions.map((d, i) => {
            const crisis = STRESS_CRISES[i];
            const actionColor =
              d.action === "sell" ? COLORS.red : d.action === "buy" ? COLORS.green : COLORS.grey;
            const predictionWrong = Math.sign(crisis.predictedImpact) !== Math.sign(crisis.actualImpact) ||
              Math.abs(crisis.predictedImpact - crisis.actualImpact) > 15;
            const predictionClose = Math.abs(crisis.predictedImpact - crisis.actualImpact) <= 10;
            return (
              <div
                key={d.year}
                style={{
                  border: `1px solid ${COLORS.border}`,
                  padding: "16px",
                  marginBottom: "8px",
                  background: COLORS.bgCard,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
                  <span style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "13px", color: COLORS.text }}>
                    {crisis?.shortName} '{String(d.year).slice(2)}
                  </span>
                  <span style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "11px", color: actionColor, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    You chose: {d.action}
                  </span>
                </div>
                <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "8px" }}>
                  <div>
                    <span style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "10px", color: COLORS.textDim, textTransform: "uppercase", letterSpacing: "0.06em" }}>Predicted</span>
                    <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", color: crisis.predictedImpact >= 0 ? COLORS.green : COLORS.red }}>
                      {crisis.predictedImpact > 0 ? "+" : ""}{crisis.predictedImpact}%
                    </div>
                  </div>
                  <div>
                    <span style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "10px", color: COLORS.textDim, textTransform: "uppercase", letterSpacing: "0.06em" }}>Actual</span>
                    <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "18px", color: crisis.actualImpact >= 0 ? COLORS.green : COLORS.red }}>
                      {crisis.actualImpact > 0 ? "+" : ""}{crisis.actualImpact}%
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-end" }}>
                    <span style={{
                      fontFamily: "'Inter', system-ui, sans-serif",
                      fontSize: "11px",
                      color: predictionClose ? COLORS.green : COLORS.accent,
                      fontStyle: "italic",
                    }}>
                      {predictionClose ? "Analysts got this one right" : predictionWrong ? "Analysts were wrong" : "Analysts partially right"}
                    </span>
                  </div>
                </div>
                <p style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "12px", color: COLORS.textDim, margin: 0, lineHeight: 1.6 }}>
                  {crisis.actualOutcome}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Complete state */}
      {phase === "complete" && (
        <div style={{ animation: "fadeSlideUp 0.5s ease-out" }}>
          <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: "32px", marginTop: "16px" }}>
            <h2
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: "28px",
                color: COLORS.text,
                margin: "0 0 24px",
              }}
            >
              Results
            </h2>
            <div
              className="bst-scenario-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "16px",
                marginBottom: "32px",
              }}
            >
              {/* Your result */}
              <div style={{ border: `1px solid ${portfolio.color}`, padding: "24px", background: COLORS.bgCard }}>
                <div style={{ fontSize: "11px", color: portfolio.color, textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "'Inter', system-ui, sans-serif", marginBottom: "8px" }}>
                  Your choices
                </div>
                <div className="bst-scenario-value" style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "32px", color: COLORS.text, marginBottom: "4px" }}>
                  ${finalUser.toLocaleString()}
                </div>
                <div style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "13px", color: finalUser >= 10000 ? COLORS.green : COLORS.red }}>
                  {finalUser >= 10000 ? "+" : ""}{Math.round((finalUser - 10000) / 100)}% return
                </div>
              </div>
              {/* Hold result */}
              <div style={{ border: `1px solid ${COLORS.border}`, padding: "24px", background: COLORS.bgCard }}>
                <div style={{ fontSize: "11px", color: COLORS.grey, textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "'Inter', system-ui, sans-serif", marginBottom: "8px" }}>
                  If you held — did nothing
                </div>
                <div className="bst-scenario-value" style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "32px", color: COLORS.text, marginBottom: "4px" }}>
                  ${finalHold.toLocaleString()}
                </div>
                <div style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "13px", color: COLORS.green }}>
                  +{Math.round((finalHold - 10000) / 100)}% return
                </div>
              </div>
              {/* Difference */}
              <div style={{ border: `1px solid ${COLORS.border}`, padding: "24px", background: COLORS.bgCard }}>
                <div style={{ fontSize: "11px", color: COLORS.accent, textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "'Inter', system-ui, sans-serif", marginBottom: "8px" }}>
                  {finalUser >= finalHold ? "Your edge" : "Cost of your choices"}
                </div>
                <div className="bst-scenario-value" style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "32px", color: finalUser >= finalHold ? COLORS.green : COLORS.accent, marginBottom: "4px" }}>
                  ${Math.abs(finalUser - finalHold).toLocaleString()}
                </div>
                <div style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "13px", color: COLORS.textDim }}>
                  {finalUser >= finalHold ? "gained vs. holding" : "left on the table"}
                </div>
              </div>
            </div>

            {/* Show dip buyer toggle */}
            <button
              onClick={() => setShowDipLine(!showDipLine)}
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "12px",
                padding: "10px 20px",
                background: showDipLine ? COLORS.accent : "transparent",
                color: showDipLine ? COLORS.bg : COLORS.textMuted,
                border: `1px solid ${showDipLine ? COLORS.accent : COLORS.border}`,
                cursor: "pointer",
                transition: "all 0.2s",
                marginBottom: "16px",
              }}
            >
              {showDipLine ? "Hide" : "Show"} the "bought every dip" path
            </button>

            {showDipLine && (
              <div
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontSize: "13px",
                  color: COLORS.textMuted,
                  lineHeight: 1.7,
                  maxWidth: "600px",
                  marginBottom: "24px",
                  animation: "fadeIn 0.3s ease-out",
                }}
              >
                <p style={{ margin: "0 0 8px" }}>
                  The perfect dip-buyer would have turned $10,000 into{" "}
                  <span style={{ color: COLORS.accent }}>${finalDip.toLocaleString()}</span>.
                  But this requires buying at the exact bottom of every crisis which is
                  virtually impossible.
                </p>
                <p style={{ margin: 0, color: COLORS.textDim, fontSize: "12px" }}>
                  Research suggests fewer than 2% of active fund managers consistently
                  time market bottoms. The dip-buying path is a theoretical ceiling, not a
                  realistic strategy.
                </p>
              </div>
            )}

            {/* Restart */}
            <div style={{ display: "flex", gap: "12px", marginTop: "24px", flexWrap: "wrap" }}>
              <button
                onClick={() => {
                  setPhase("select");
                  setSelectedPortfolio(null);
                  setDecisions([]);
                  setShowDipLine(false);
                  setVisibleYear(2000);
                  setCrisisIndex(0);
                }}
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontSize: "12px",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  padding: "10px 20px",
                  background: "transparent",
                  color: COLORS.textMuted,
                  border: `1px solid ${COLORS.border}`,
                  cursor: "pointer",
                }}
              >
                Try a different portfolio
              </button>
              <button
                onClick={() => {
                  setPhase("running");
                  setDecisions([]);
                  setShowDipLine(false);
                  setVisibleYear(2000);
                  setCrisisIndex(0);
                  const { holdPath, userPath, dipPath } = calculatePaths(selectedPortfolio, []);
                  setHoldPortfolioData(holdPath);
                  setUserPortfolioData(userPath);
                  setDipPortfolioData(dipPath);
                }}
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontSize: "12px",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  padding: "10px 20px",
                  background: "transparent",
                  color: COLORS.textMuted,
                  border: `1px solid ${COLORS.border}`,
                  cursor: "pointer",
                }}
              >
                Same portfolio, different choices
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════════════════════════ */

export default function BlackSwanTracker() {
  const [page, setPage] = useState("home");
  const [answers, setAnswers] = useState([]);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const [revealingState, setRevealingState] = useState(null); // null | { eventId, guess, correct }
  const [latestAnswerIndex, setLatestAnswerIndex] = useState(-1);

  const handleGuess = useCallback(
    (eventId, guess) => {
      const event = EVENTS.find((e) => e.id === eventId);
      const correct = guess === event.type;
      // Enter revealing state — show suspense bar
      setRevealingState({ eventId, guess, correct });
      // After 1.2s, commit the answer and move on
      setTimeout(() => {
        setAnswers((prev) => [...prev, { eventId, guess, correct }]);
        setLatestAnswerIndex(EVENTS.findIndex((e) => e.id === eventId));
        setCurrentEventIndex((prev) => prev + 1);
        setRevealingState(null);
      }, 1200);
    },
    []
  );

  const resetGame = useCallback(() => {
    setAnswers([]);
    setCurrentEventIndex(0);
    setRevealingState(null);
    setLatestAnswerIndex(-1);
  }, []);

  const allAnswered = answers.length === EVENTS.length;

  if (page === "stress-test") {
    return (
      <div
        style={{
          background: COLORS.bg,
          minHeight: "100vh",
          color: COLORS.text,
        }}
      >
        <style dangerouslySetInnerHTML={{ __html: ANIMATION_STYLES }} />
        {/* Nav */}
        <nav
          className="bst-nav"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            maxWidth: "800px",
            margin: "0 auto",
            padding: "28px 24px 20px",
            borderBottom: `1px solid ${COLORS.border}`,
          }}
        >
          <div
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "15px",
              color: COLORS.text,
              letterSpacing: "0.01em",
              fontStyle: "italic",
              cursor: "pointer",
            }}
            onClick={() => setPage("home")}
          >
            The Black Swan Index
          </div>
          <div style={{ display: "flex", gap: "24px" }}>
            <button onClick={() => setPage("home")} style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "11px", color: COLORS.textMuted, background: "none", border: "none", cursor: "pointer", letterSpacing: "0.08em", textTransform: "uppercase" }}>Home</button>
            <button onClick={() => setPage("stress-test")} style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "11px", color: COLORS.text, background: "none", border: "none", cursor: "pointer", letterSpacing: "0.08em", textTransform: "uppercase" }}>Stress Test</button>
            <button onClick={() => setPage("about")} style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "11px", color: COLORS.textMuted, background: "none", border: "none", cursor: "pointer", letterSpacing: "0.08em", textTransform: "uppercase" }}>About</button>
          </div>
        </nav>
        <div className="bst-main" style={{ maxWidth: "800px", margin: "0 auto", padding: "48px 24px 80px" }}>
          <StressTestPage onNavigate={setPage} />
        </div>
      </div>
    );
  }

  if (page === "about") {
    return (
      <div
        style={{
          background: COLORS.bg,
          minHeight: "100vh",
          color: COLORS.text,
        }}
      >
        <style dangerouslySetInnerHTML={{ __html: ANIMATION_STYLES }} />
        <div style={{ maxWidth: "800px", margin: "0 auto", padding: "40px 24px" }}>
          <AboutPage onBack={() => setPage("home")} />
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        background: COLORS.bg,
        minHeight: "100vh",
        color: COLORS.text,
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: ANIMATION_STYLES }} />

      {/* Nav */}
      <nav
        className="bst-nav"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          maxWidth: "800px",
          margin: "0 auto",
          padding: "28px 24px 20px",
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <div
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "15px",
            color: COLORS.text,
            letterSpacing: "0.01em",
            fontStyle: "italic",
          }}
        >
          The Black Swan Index
        </div>
        <div style={{ display: "flex", gap: "24px" }}>
          <button
            onClick={() => setPage("home")}
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "11px",
              color: page === "home" ? COLORS.text : COLORS.textMuted,
              background: "none",
              border: "none",
              cursor: "pointer",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Home
          </button>
          <button
            onClick={() => setPage("stress-test")}
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "11px",
              color: page === "stress-test" ? COLORS.text : COLORS.textMuted,
              background: "none",
              border: "none",
              cursor: "pointer",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Stress Test
          </button>
          <button
            onClick={() => setPage("about")}
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "11px",
              color: page === "about" ? COLORS.text : COLORS.textMuted,
              background: "none",
              border: "none",
              cursor: "pointer",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            About
          </button>
        </div>
      </nav>

      {/* Main */}
      <main className="bst-main" style={{ maxWidth: "800px", margin: "0 auto", padding: "48px 24px 80px" }}>
        {/* Hero */}
        <div style={{ marginBottom: "56px" }}>
          <h1
            className="bst-hero-title"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "clamp(36px, 6vw, 52px)",
              color: COLORS.text,
              margin: "0 0 0",
              lineHeight: 1.15,
              maxWidth: "600px",
              letterSpacing: "-0.01em",
            }}
          >
            Can You Tell a Crisis
            <br />
            from a False Alarm?
          </h1>
          <p
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "15px",
              lineHeight: 1.7,
              color: COLORS.textMuted,
              maxWidth: "540px",
              margin: "16px 0 0",
            }}
          >
            Nine events since 2000 that terrified markets. Some were genuine black swans. Others
            were noise. This website is geared at giving you a chance to test your predictive abilites. Take a look below and see how well you do!
          </p>
          <p
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "12px",
              color: COLORS.textDim,
              marginTop: "16px",
              fontStyle: "italic",
            }}
          >
            Black swan = S&P 500 drawdown exceeding 15%. False alarm = predicted crisis that
            didn't materialize within 24 months.
          </p>
        </div>

        {/* Score */}
        <ScoreBar answers={answers} total={EVENTS.length} latestIndex={latestAnswerIndex} />

        {/* Answered cards */}
        {EVENTS.slice(0, currentEventIndex).map((event, i) => {
          const answer = answers.find((a) => a.eventId === event.id);
          const isNew = i === currentEventIndex - 1;
          return (
            <EventCardRevealed
              key={event.id}
              event={event}
              userGuess={answer?.guess}
              isNew={isNew}
            />
          );
        })}

        {/* Revealing state — suspense bar */}
        {revealingState && (
          <div
            className="bst-card"
            style={{
              border: `1px solid ${COLORS.border}`,
              padding: "32px",
              marginBottom: "24px",
              background: COLORS.bgCard,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: "16px",
                marginBottom: "20px",
                flexWrap: "wrap",
              }}
            >
              <span
                className="bst-reveal-year"
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: "42px",
                  color: COLORS.accent,
                  lineHeight: 1,
                }}
              >
                {EVENTS[currentEventIndex]?.year}
              </span>
              <h3
                className="bst-card-name"
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: "22px",
                  color: COLORS.text,
                  margin: 0,
                  lineHeight: 1.3,
                }}
              >
                {EVENTS[currentEventIndex]?.name}
              </h3>
            </div>
            <div
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "12px",
                color: COLORS.textMuted,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                marginBottom: "12px",
              }}
            >
              You said: {revealingState.guess === "black_swan" ? "Black Swan" : "False Alarm"}
            </div>
            <div
              style={{
                height: "2px",
                background: COLORS.border,
                width: "100%",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  background: COLORS.accent,
                  animation: "revealBar 1.1s ease-in-out forwards",
                }}
              />
            </div>
          </div>
        )}

        {/* Current question */}
        {!allAnswered && !revealingState && EVENTS[currentEventIndex] && (
          <EventCardQuestion
            event={EVENTS[currentEventIndex]}
            onGuess={handleGuess}
          />
        )}

        {/* Final score */}
        {allAnswered && (
          <>
            <FinalScore answers={answers} />
            <button
              onClick={resetGame}
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "12px",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                padding: "10px 20px",
                background: "transparent",
                color: COLORS.textMuted,
                border: `1px solid ${COLORS.border}`,
                cursor: "pointer",
                marginBottom: "32px",
              }}
            >
              Play Again
            </button>
          </>
        )}

        {/* Simulator */}
        <Simulator answers={answers} />

        {/* Footer */}
        <footer
          style={{
            borderTop: `1px solid ${COLORS.border}`,
            marginTop: "72px",
            paddingTop: "32px",
            paddingBottom: "24px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "14px",
              color: COLORS.textMuted,
              marginBottom: "16px",
            }}
          >
            Made by Muhammad Mudassir
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "24px",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <a
              href="https://mmudassir.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "12px",
                color: COLORS.textMuted,
                textDecoration: "none",
                borderBottom: `1px solid ${COLORS.textDim}`,
                paddingBottom: "1px",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => e.target.style.color = COLORS.text}
              onMouseLeave={(e) => e.target.style.color = COLORS.textMuted}
            >
              Website
            </a>
            <span style={{ color: COLORS.textDim, fontSize: "10px" }}>·</span>
            <a
              href="https://linkedin.com/in/msmudassir"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "12px",
                color: COLORS.textMuted,
                textDecoration: "none",
                borderBottom: `1px solid ${COLORS.textDim}`,
                paddingBottom: "1px",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => e.target.style.color = COLORS.text}
              onMouseLeave={(e) => e.target.style.color = COLORS.textMuted}
            >
              LinkedIn
            </a>
            <span style={{ color: COLORS.textDim, fontSize: "10px" }}>·</span>
            <button
              onClick={() => setPage("about")}
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: "12px",
                color: COLORS.textMuted,
                background: "none",
                border: "none",
                borderBottom: `1px solid ${COLORS.textDim}`,
                paddingBottom: "1px",
                cursor: "pointer",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => e.target.style.color = COLORS.text}
              onMouseLeave={(e) => e.target.style.color = COLORS.textMuted}
            >
              Methodology
            </button>
          </div>
          <span
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: "10px",
              color: COLORS.textDim,
              lineHeight: 1.6,
            }}
          >
            Returns based on S&P 500 Total Return Index. Past performance does not guarantee future results.
          </span>
        </footer>
      </main>
    </div>
  );
}
