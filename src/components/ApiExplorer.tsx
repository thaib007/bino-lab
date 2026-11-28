"use client";

import React, { useState } from "react";
import {
  Terminal,
  Play,
  Copy,
  Check,
  Server,
  Layers,
  Sparkles,
  ArrowRight,
  Code2,
} from "lucide-react";
import { Language } from "@/types";
import { labAudio } from "@/lib/audio";

interface ApiExplorerProps {
  lang: Language;
}

interface EndpointConfig {
  id: string;
  nameBn: string;
  nameEn: string;
  method: "GET" | "POST" | "DELETE";
  path: string;
  category: "Simulations" | "Experiments" | "Gamification" | "Notebook" | "Mistake Coach";
  descriptionBn: string;
  descriptionEn: string;
  defaultPayload?: Record<string, unknown>;
  flutterSnippet: string;
}

export const ApiExplorer: React.FC<ApiExplorerProps> = ({ lang }) => {
  const endpoints: EndpointConfig[] = [
    {
      id: "simulation_pendulum",
      nameBn: "পদার্থবিজ্ঞান: সরল দোলক সিমুলেশন ক্যালকুলেটর",
      nameEn: "Physics: Simple Pendulum Engine",
      method: "POST",
      path: "/api/simulation",
      category: "Simulations",
      descriptionBn: "কার্যকর দৈর্ঘ্য ও অভিকর্ষজ ত্বরণ থেকে পর্যায়কাল T, কম্পাঙ্ক ও ঢাকার প্রমিত মান যাচাই।",
      descriptionEn: "Calculate theoretical period T, frequency, and harmonic corrections for simple pendulum.",
      defaultPayload: {
        experimentType: "pendulum",
        params: { lengthM: 0.9, gravity: 9.789, amplitudeDeg: 10 },
      },
      flutterSnippet: `final res = await http.post(
  Uri.parse('\$baseUrl/api/simulation'),
  headers: {'Content-Type': 'application/json'},
  body: jsonEncode({
    'experimentType': 'pendulum',
    'params': {'lengthM': 0.9, 'gravity': 9.789, 'amplitudeDeg': 10},
  }),
);`,
    },
    {
      id: "simulation_ohms",
      nameBn: "পদার্থবিজ্ঞান: ওহমের সূত্র ও শর্ট সার্কিট ডিটেক্টর",
      nameEn: "Physics: Ohm's Law & Circuit Analyzer",
      method: "POST",
      path: "/api/simulation",
      category: "Simulations",
      descriptionBn: "ভোল্টেজ ও রোধ প্রয়োগ করে কারেন্ট, ক্ষমতা ও শর্ট সার্কিট ঝুঁকি নিরূপণ।",
      descriptionEn: "Compute current, power dissipation, and evaluate short circuit safety hazard.",
      defaultPayload: {
        experimentType: "ohms_law",
        params: { voltageV: 12.0, resistanceOhm: 10.0 },
      },
      flutterSnippet: `final res = await http.post(
  Uri.parse('\$baseUrl/api/simulation'),
  headers: {'Content-Type': 'application/json'},
  body: jsonEncode({
    'experimentType': 'ohms_law',
    'params': {'voltageV': 12.0, 'resistanceOhm': 10.0},
  }),
);`,
    },
    {
      id: "simulation_titration",
      nameBn: "রসায়ন: টাইট্রেশন ও pH বক্ররেখা ইঞ্জিন",
      nameEn: "Chemistry: Acid-Base Titration & pH Curve",
      method: "POST",
      path: "/api/simulation",
      category: "Simulations",
      descriptionBn: "ব্যুরেটের ক্ষারক ফোঁটায় pH মান, নির্দেশকের রঙ রূপান্তর ও প্রশমন বিন্দু হিসাব।",
      descriptionEn: "Compute live pH, indicator color shift, and equivalence inflection status.",
      defaultPayload: {
        experimentType: "titration",
        params: {
          analyteVolMl: 10.0,
          analyteMolarity: 0.1,
          titrantMolarity: 0.1,
          addedTitrantVolMl: 10.05,
          indicatorType: "phenolphthalein",
        },
      },
      flutterSnippet: `final res = await http.post(
  Uri.parse('\$baseUrl/api/simulation'),
  headers: {'Content-Type': 'application/json'},
  body: jsonEncode({
    'experimentType': 'titration',
    'params': {
      'analyteVolMl': 10.0,
      'analyteMolarity': 0.1,
      'titrantMolarity': 0.1,
      'addedTitrantVolMl': 10.05,
      'indicatorType': 'phenolphthalein',
    },
  }),
);`,
    },
    {
      id: "simulation_photosynthesis",
      nameBn: "জীববিজ্ঞান: সালোকসংশ্লেষণ ও O₂ নির্গমন হার",
      nameEn: "Biology: Photosynthesis Oxygen Rate",
      method: "POST",
      path: "/api/simulation",
      category: "Simulations",
      descriptionBn: "আলোর দূরত্ব ও NaHCO₃ দ্রবণ থেকে প্রতি মিনিটে নির্গত অক্সিজেন বুদবুদ গণনা।",
      descriptionEn: "Compute oxygen bubble rate and light intensity factor using inverse-square law.",
      defaultPayload: {
        experimentType: "photosynthesis",
        params: { lampDistanceCm: 25, bicarbonatePercent: 1.0, isLampOn: true },
      },
      flutterSnippet: `final res = await http.post(
  Uri.parse('\$baseUrl/api/simulation'),
  headers: {'Content-Type': 'application/json'},
  body: jsonEncode({
    'experimentType': 'photosynthesis',
    'params': {'lampDistanceCm': 25, 'bicarbonatePercent': 1.0, 'isLampOn': true},
  }),
);`,
    },
    {
      id: "experiments_list",
      nameBn: "এনসিটিবি প্র্যাকটিক্যাল তালিকা (সকল বিষয়)",
      nameEn: "NCTB Curriculum Practical Catalog",
      method: "GET",
      path: "/api/experiments",
      category: "Experiments",
      descriptionBn: "পদার্থবিজ্ঞান, রসায়ন ও জীববিজ্ঞানের সকল প্র্যাকটিক্যাল, যন্ত্রপাতি ও সূত্রের ক্যাটালগ।",
      descriptionEn: "Fetch all NCTB Class 9-12 core practicals with chapters, formulas, and apparatus.",
      flutterSnippet: `final res = await http.get(Uri.parse('\$baseUrl/api/experiments'));
final data = jsonDecode(res.body);`,
    },
    {
      id: "mistake_evaluator",
      nameBn: "নিরাপদ ভুল কোচ: পরিস্থিতি মূল্যায়ন",
      nameEn: "Safe Mistake Coach: Situation Evaluator",
      method: "POST",
      path: "/api/mistake-coach",
      category: "Mistake Coach",
      descriptionBn: "ল্যাব পরিস্থিতির বৈজ্ঞানিক ঝুঁকি শনাক্তকরণ ও কৌতূহলী বিজ্ঞানীর টিপস প্রদান।",
      descriptionEn: "Evaluate lab safety conditions with zero penalty and Curious Explorer XP bonus.",
      defaultPayload: {
        situation: { resistanceOhm: 0.2, voltageV: 12.0 },
      },
      flutterSnippet: `final res = await http.post(
  Uri.parse('\$baseUrl/api/mistake-coach'),
  headers: {'Content-Type': 'application/json'},
  body: jsonEncode({
    'situation': {'resistanceOhm': 0.2, 'voltageV': 12.0},
  }),
);`,
    },
    {
      id: "notebook_logs",
      nameBn: "ডিজিটাল ল্যাব খাতা: পর্যবেক্ষণ রেকর্ড তালিকা",
      nameEn: "Digital Lab Notebook: Observations",
      method: "GET",
      path: "/api/notebook",
      category: "Notebook",
      descriptionBn: "শিক্ষার্থীর সংরক্ষিত ব্যবহারিক পাঠ, শতকরা ত্রুটি ও স্বয়ংক্রিয় যাচাইকৃত ডেটা।",
      descriptionEn: "Retrieve student's experimental trials, calculations, and auto-verified results.",
      flutterSnippet: `final res = await http.get(Uri.parse('\$baseUrl/api/notebook?subject=physics'));
final data = jsonDecode(res.body);`,
    },
    {
      id: "national_leaderboard",
      nameBn: "জাতীয় শিক্ষার্থী লিডারবোর্ড (স্কুল ও কলেজ)",
      nameEn: "National Student Lab Leaderboard",
      method: "GET",
      path: "/api/leaderboard",
      category: "Gamification",
      descriptionBn: "বাংলাদেশের বিভিন্ন শিক্ষাপ্রতিষ্ঠানের শিক্ষার্থীদের এক্সপি ও স্ট্রিক র্যাঙ্কিং।",
      descriptionEn: "National rankings across schools and colleges in Bangladesh with badges & streaks.",
      flutterSnippet: `final res = await http.get(Uri.parse('\$baseUrl/api/leaderboard'));
final data = jsonDecode(res.body);`,
    },
  ];

  const [selectedEndpoint, setSelectedEndpoint] = useState<EndpointConfig>(endpoints[0]);
  const [requestPayloadText, setRequestPayloadText] = useState<string>(
    selectedEndpoint.defaultPayload ? JSON.stringify(selectedEndpoint.defaultPayload, null, 2) : ""
  );
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseLatency, setResponseLatency] = useState<number | null>(null);
  const [responseJson, setResponseJson] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeCodeTab, setActiveCodeTab] = useState<"curl" | "flutter">("curl");

  const handleSelectEndpoint = (ep: EndpointConfig) => {
    setSelectedEndpoint(ep);
    setRequestPayloadText(ep.defaultPayload ? JSON.stringify(ep.defaultPayload, null, 2) : "");
    setResponseJson(null);
    setResponseStatus(null);
    setResponseLatency(null);
    labAudio.playGlassClink();
  };

  const handleExecuteRequest = async () => {
    setIsLoading(true);
    const start = performance.now();
    try {
      let options: RequestInit = { method: selectedEndpoint.method };

      if (selectedEndpoint.method === "POST" && requestPayloadText) {
        options = {
          ...options,
          headers: { "Content-Type": "application/json" },
          body: requestPayloadText,
        };
      }

      const res = await fetch(selectedEndpoint.path, options);
      const elapsed = Math.round(performance.now() - start);
      setResponseStatus(res.status);
      setResponseLatency(elapsed);

      const data = await res.json();
      setResponseJson(JSON.stringify(data, null, 2));
      labAudio.playSuccessFanfare();
    } catch (err) {
      setResponseStatus(500);
      setResponseJson(JSON.stringify({ error: String(err) }, null, 2));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    labAudio.playGlassClink();
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const curlSnippet =
    selectedEndpoint.method === "GET"
      ? `curl -X GET "https://bigyanlab.bd${selectedEndpoint.path}"`
      : `curl -X POST "https://bigyanlab.bd${selectedEndpoint.path}" \\
  -H "Content-Type: application/json" \\
  -d '${requestPayloadText.replace(/\n/g, "")}'`;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-800/80 rounded-2xl p-5 border border-emerald-500/20 shadow-xl backdrop-blur-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">
            <Terminal className="w-4 h-4" />
            <span>BigyanLab BD REST API & Simulation Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {lang === "bn" ? "বিজ্ঞানাগার ফুলস্ট্যাক এপিআই কনসোল" : "BigyanLab Developer API Console"}
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            {lang === "bn"
              ? "সিমুলেশন গণনা, নিরাপদ ভুল যাচাই, এনসিটিবি প্র্যাকটিক্যাল ডেটা ও লিডারবোর্ড এপিআই সরাসরি টেস্ট করুন।"
              : "Live REST endpoints for simulation engines, mistake coach rules, observations, and Flutter integration."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-semibold">
            JSON REST • Next.js App Router
          </span>
        </div>
      </div>

      {/* Main Grid: Left Endpoint Navigation, Right Test Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Endpoint List (4 cols) */}
        <div className="lg:col-span-4 bg-slate-900 rounded-2xl border border-slate-800 p-4 shadow-xl space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2 px-1">
            {lang === "bn" ? "এপিআই এন্ডপয়েন্টসমূহ:" : "Available Endpoints:"}
          </span>

          <div className="space-y-1.5 max-h-[620px] overflow-y-auto pr-1">
            {endpoints.map((ep) => (
              <button
                key={ep.id}
                onClick={() => handleSelectEndpoint(ep)}
                className={`w-full p-2.5 rounded-xl text-left transition border text-xs flex flex-col gap-1 ${
                  selectedEndpoint.id === ep.id
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold"
                    : "bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                      ep.method === "POST"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    }`}
                  >
                    {ep.method}
                  </span>
                  <span className="text-[10px] text-slate-400">{ep.category}</span>
                </div>
                <span className="truncate">{lang === "bn" ? ep.nameBn : ep.nameEn}</span>
                <span className="text-[10px] text-slate-500 font-mono truncate">{ep.path}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Interactive Console (8 cols) */}
        <div className="lg:col-span-8 bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            {/* Active Endpoint Info Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-mono px-2 py-0.5 rounded font-bold ${
                      selectedEndpoint.method === "POST"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    }`}
                  >
                    {selectedEndpoint.method}
                  </span>
                  <span className="text-sm font-mono font-bold text-white">
                    {selectedEndpoint.path}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {lang === "bn" ? selectedEndpoint.descriptionBn : selectedEndpoint.descriptionEn}
                </p>
              </div>

              <button
                onClick={handleExecuteRequest}
                disabled={isLoading}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow transition self-end sm:self-auto"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isLoading ? (lang === "bn" ? "অনুরোধ পাঠানো হচ্ছে..." : "Sending...") : (lang === "bn" ? "পরীক্ষা চালান (Send)" : "Send Request")}</span>
              </button>
            </div>

            {/* Request Body Editor (for POST requests) */}
            {selectedEndpoint.method === "POST" && (
              <div className="mt-3">
                <span className="text-xs font-bold text-slate-300 block mb-1">
                  JSON Request Body (অনুরোধের ডেটা):
                </span>
                <textarea
                  rows={6}
                  value={requestPayloadText}
                  onChange={(e) => setRequestPayloadText(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}

            {/* Live Response Viewer */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                  <Server className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Live Response:</span>
                  {responseStatus && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        responseStatus === 200
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      }`}
                    >
                      {responseStatus} OK ({responseLatency}ms)
                    </span>
                  )}
                </span>

                {responseJson && (
                  <button
                    onClick={() => handleCopy(responseJson, "res")}
                    className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    {copiedKey === "res" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === "res" ? "Copied" : "Copy Response"}</span>
                  </button>
                )}
              </div>

              <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300 overflow-x-auto max-h-[220px]">
                {responseJson ? (
                  responseJson
                ) : (
                  <span className="text-slate-600">
                    {lang === "bn"
                      ? "কোনো অনুরোধ পাঠানো হয়নি। উপরে 'পরীক্ষা চালান (Send)' বাটনে ক্লিক করুন।"
                      : "No request sent yet. Click 'Send Request' above to test live backend API."}
                  </span>
                )}
              </pre>
            </div>
          </div>

          {/* Integration Snippets (cURL and Flutter) */}
          <div className="mt-4 pt-3 border-t border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <button
                  onClick={() => setActiveCodeTab("curl")}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-mono transition ${
                    activeCodeTab === "curl"
                      ? "bg-slate-800 text-white border-slate-600"
                      : "text-slate-400 border-transparent hover:text-white"
                  }`}
                >
                  cURL Snippet
                </button>
                <button
                  onClick={() => setActiveCodeTab("flutter")}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-mono transition ${
                    activeCodeTab === "flutter"
                      ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
                      : "text-slate-400 border-transparent hover:text-white"
                  }`}
                >
                  Flutter Dart Code
                </button>
              </div>

              <button
                onClick={() =>
                  handleCopy(
                    activeCodeTab === "curl" ? curlSnippet : selectedEndpoint.flutterSnippet,
                    "code"
                  )
                }
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 font-mono"
              >
                {copiedKey === "code" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedKey === "code" ? "Copied" : "Copy Code"}</span>
              </button>
            </div>

            <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-[100px]">
              {activeCodeTab === "curl" ? curlSnippet : selectedEndpoint.flutterSnippet}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
