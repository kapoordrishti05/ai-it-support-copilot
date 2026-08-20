"use client";

import { useState, useEffect } from "react";

interface DiagnosisResult {
  severity: string;
  category: string;
  probable_cause: string;
  steps: string[];
  ticket_summary: string;
  timestamp: string;
}

interface TicketRecord extends DiagnosisResult {
  id: number;
  problem: string;
}

export default function Home() {
  const [problem, setProblem] = useState("");
  const [loading, setLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [error, setError] = useState("");
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);

  // History Drawer State
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<TicketRecord[]>([]);

  // Dynamically uses NEXT_PUBLIC_API_URL if available, otherwise falls back to localhost
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const examples = [
    "My laptop connects to Wi-Fi but websites are not loading",
    "Microsoft Teams crashes immediately upon startup",
    "External monitor flickers constantly when plugged into USB-C",
    "I am locked out of my corporate account after multiple MFA prompts",
  ];

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/tickets`);
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Failed to fetch ticket history");
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDiagnose = async () => {
    if (!problem.trim()) return;

    setLoading(true);
    setError("");
    setDiagnosis(null);
    setCompletedSteps([]);

    try {
      const response = await fetch(`${API_BASE}/diagnose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problem }),
      });

      if (!response.ok) throw new Error("Failed to fetch diagnosis.");

      const data = await response.json();
      setDiagnosis(data);
      fetchHistory(); // Refresh audit log history
    } catch (err) {
      setError(`Could not connect to the backend server at ${API_BASE}. Make sure FastAPI is running.`);
    } finally {
      setLoading(false);
    }
  };

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const copyTicket = () => {
    if (diagnosis) {
      navigator.clipboard.writeText(diagnosis.ticket_summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const exportJSON = () => {
    if (!diagnosis) return;
    const blob = new Blob([JSON.stringify(diagnosis, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `it-ticket-${Date.now()}.json`;
    a.click();
  };

  const exportMarkdown = () => {
    if (!diagnosis) return;
    const md = `# IT Incident Triage Report\n\n- **Timestamp:** ${diagnosis.timestamp}\n- **Severity:** ${diagnosis.severity}\n- **Category:** ${diagnosis.category}\n\n### Probable Cause\n${diagnosis.probable_cause}\n\n### Remediation Steps\n${diagnosis.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\n### Ticket Summary\n${diagnosis.ticket_summary}`;
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `it-ticket-${Date.now()}.md`;
    a.click();
  };

  const getSeverityBadgeClass = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case "high":
      case "critical":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      case "medium":
        return "bg-yellow-500/10 text-yellow-300 border-yellow-500/20";
      default:
        return "bg-blue-500/10 text-blue-300 border-blue-500/20";
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white selection:bg-blue-600 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/95 sticky top-0 z-50 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 font-bold shadow-lg shadow-blue-600/30">
              AI
            </div>
            <div>
              <h1 className="font-semibold tracking-tight">IT Support Copilot Pro</h1>
              <p className="text-xs text-slate-400">Autonomous Incident Triage & Resolution</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                fetchHistory();
                setHistoryOpen(true);
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800 hover:border-slate-600 shadow-sm"
            >
              📜 Database Audit Log
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full">
              <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
              System Online
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex rounded-full border border-blue-500/20 bg-blue-500/10 px-3.5 py-1.5 text-xs font-medium text-blue-300">
            Next-Gen ITSM Workflow Automation
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Diagnose IT incidents
            <span className="block text-blue-400">with agentic precision.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400">
            Submit user technical issues to instantly categorize risk, generate diagnostic checklists, and structure service desk tickets.
          </p>
        </div>

        {/* Input Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <label className="text-sm font-medium text-slate-200">Incident Description</label>
            <span className="text-xs text-slate-500">{problem.length}/1000</span>
          </div>

          <textarea
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            maxLength={1000}
            placeholder="Describe the hardware, software, or network issue..."
            className="min-h-36 w-full resize-none rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              onClick={() => setProblem("")}
              className="text-xs text-slate-400 transition hover:text-white"
            >
              Clear input
            </button>

            <button
              onClick={handleDiagnose}
              disabled={loading || !problem.trim()}
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40 shadow-lg shadow-blue-600/20"
            >
              {loading ? "Analyzing Incident..." : "🔍 Run Automated Triage"}
            </button>
          </div>
        </div>

        {/* Examples Grid */}
        <div className="mt-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Quick Test Scenarios</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {examples.map((example) => (
              <button
                key={example}
                onClick={() => setProblem(example)}
                className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3 text-left text-xs text-slate-300 transition hover:border-blue-500/40 hover:bg-slate-900 hover:text-white"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mt-6 rounded-xl border border-red-900/50 bg-red-950/40 p-4 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Loading Simulation */}
        {loading && (
          <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400 animate-pulse">
            <p className="text-sm font-medium">Executing multi-layer AI telemetry trace...</p>
            <p className="text-xs text-slate-500 mt-1">Classifying priority and compiling runbooks...</p>
          </div>
        )}

        {/* Diagnostic Output View */}
        {diagnosis && !loading && (
          <div className="mt-10 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">Incident Assessment Report</h3>
                <p className="text-xs text-slate-500">Timestamp: {diagnosis.timestamp}</p>
              </div>
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${getSeverityBadgeClass(diagnosis.severity)}`}>
                Priority: {diagnosis.severity}
              </span>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl space-y-6">
              <div>
                <span className="inline-block rounded-md bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 text-xs font-medium text-blue-400 mb-2">
                  {diagnosis.category}
                </span>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Probable Root Cause</p>
                <h4 className="mt-1 text-lg font-semibold text-slate-100">{diagnosis.probable_cause}</h4>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-medium text-slate-300 uppercase tracking-wider">Recommended Remediation Steps</p>
                  <span className="text-xs text-slate-500">{completedSteps.length} of {diagnosis.steps.length} completed</span>
                </div>

                <div className="space-y-2">
                  {diagnosis.steps.map((step, index) => {
                    const isDone = completedSteps.includes(index);
                    return (
                      <div
                        key={index}
                        onClick={() => toggleStep(index)}
                        className={`flex items-center justify-between rounded-xl border p-3.5 text-sm transition cursor-pointer ${
                          isDone
                            ? "border-green-500/30 bg-green-950/10 text-slate-400 line-through"
                            : "border-slate-800 bg-slate-950 text-slate-200 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${isDone ? "bg-green-500/20 text-green-400" : "bg-blue-500/10 text-blue-400"}`}>
                            {index + 1}
                          </span>
                          <span>{step}</span>
                        </div>
                        <span className="text-xs text-slate-500 font-mono">{isDone ? "Resolved" : "Click to complete"}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Ticket Output Module */}
              <div className="border-t border-slate-800 pt-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-medium text-slate-300 uppercase tracking-wider">Service Desk Ticket Payload</p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={exportJSON}
                      className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-700"
                    >
                      💾 Export JSON
                    </button>
                    <button
                      onClick={exportMarkdown}
                      className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-700"
                    >
                      📄 Export Markdown
                    </button>
                    <button
                      onClick={copyTicket}
                      className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-medium text-blue-400 transition hover:bg-slate-700"
                    >
                      {copied ? "✓ Copied!" : "📋 Copy"}
                    </button>
                  </div>
                </div>
                <pre className="rounded-xl bg-slate-950 p-4 font-mono text-xs text-slate-400 whitespace-pre-wrap border border-slate-800/80">
                  {diagnosis.ticket_summary}
                </pre>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* History Audit Log Sidebar Drawer */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 p-6 shadow-2xl flex flex-col h-full overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div>
                <h3 className="font-bold text-white text-base">Database Audit Log</h3>
                <p className="text-xs text-slate-400">Past saved incidents from database</p>
              </div>
              <button
                onClick={() => setHistoryOpen(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-700"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-4 flex-1">
              {history.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-10">No saved tickets found in database yet.</p>
              ) : (
                history.map((item, index) => (
                  <div
                    key={item.id || index}
                    onClick={() => {
                      setDiagnosis(item);
                      setHistoryOpen(false);
                    }}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-4 cursor-pointer hover:border-blue-500/50 transition space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-slate-500">#{item.id}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-semibold ${getSeverityBadgeClass(item.severity)}`}>
                        {item.severity}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-white line-clamp-2">{item.problem}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-900">
                      <span>{item.category}</span>
                      <span>{item.timestamp}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-800 py-6 text-center text-xs text-slate-600">
        IT Support Copilot Pro • Built with Next.js, FastAPI & Enterprise Triage Framework
      </footer>
    </main>
  );
}