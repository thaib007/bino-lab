"use client";

import React, { useState } from "react";
import {
  ShieldAlert,
  Sparkles,
  Check,
  AlertTriangle,
  Flame,
  Zap,
  BookOpen,
  X,
  Compass,
} from "lucide-react";
import { Language } from "@/types";
import { t } from "@/lib/translations";
import { labAudio } from "@/lib/audio";

interface SafeMistakeCoachProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
  customTip?: {
    titleBn: string;
    titleEn: string;
    causeBn: string;
    causeEn: string;
    tipBn: string;
    tipEn: string;
  } | null;
  onAwardXp?: (delta: number, badgeId?: string) => void;
}

export const SafeMistakeCoach: React.FC<SafeMistakeCoachProps> = ({
  lang,
  isOpen,
  onClose,
  customTip,
  onAwardXp,
}) => {
  const currentT = t[lang];
  const [selectedCaseIdx, setSelectedCaseIdx] = useState<number>(0);
  const [hasClaimedXp, setHasClaimedXp] = useState<boolean>(false);

  // Library of safe mistake scenarios
  const mistakeCases = [
    {
      id: "acid_water",
      icon: "Beaker",
      titleBn: "গাঢ় এসিডে পানি ঢালা (Acid-Water Hydration)",
      titleEn: "Adding Water to Concentrated Acid",
      causeBn: "গাঢ় সালফিউরিক এসিডে (H₂SO₄) সরাসরি পানি যোগ করা হয়েছে।",
      causeEn: "Added water directly into concentrated sulfuric acid.",
      scienceBn:
        "সালফিউরিক এসিডের হাইড্রেশন তীব্র তাপোৎপাদী বিক্রিয়া (Exothermic Reaction, ΔH < 0)। এসিডে পানি ঢাললে পানির ঘনত্ব কম হওয়ায় উপরে ভেসে থাকে এবং তাৎক্ষণিক ফুটন্ত বাষ্প তৈরি হয়ে এসিড চারপাশে ছিটকে পড়ে! সঠিক নিয়ম: পানিতে ফোঁটায় ফোঁটায় এসিড ঢেলে নাড়াচাড়া করতে হয়।",
      scienceEn:
        "The hydration of H₂SO₄ is violently exothermic. Since water is less dense, it floats on top and instantly vaporizes into steam, splattering corrosive acid! The Golden Rule: 'Always add acid to water, never water to acid.'",
      tipBn: "স্মরণ রাখুন: 'A to W (Acid to Water)'। এই বৈজ্ঞানিক সত্য জানার জন্য আপনি +৫০ এক্সপি ও 'কৌতূহলী বিজ্ঞানী' পদক অর্জন করেছেন!",
      tipEn: "Remember: 'Do like you oughta, add acid to the water!' Earned +50 XP and Curious Explorer status!",
    },
    {
      id: "short_circuit",
      icon: "Zap",
      titleBn: "শূন্য রোধে ব্যাটারি শর্ট সার্কিট (Short Circuit)",
      titleEn: "Short Circuit with Zero Resistance",
      causeBn: "ব্যাটারির দুই প্রান্তে কোনো রোধ ছাড়া পরিবাহী তার যুক্ত করা হয়েছে।",
      causeEn: "Connected battery terminals with near zero resistance wire.",
      scienceBn:
        "ওহমের সূত্র I = V/R। রোধ R ≈ 0 হলে তড়িৎ প্রবাহ I অসীম হওয়ার চেষ্টা করে। জুলের সূত্র H = I²Rt অনুযায়ী তীব্র তাপ উৎপন্ন হয় এবং ব্যাটারি অতিরিক্ত উত্তপ্ত হয়ে বিস্ফোরিত হতে পারে। বাস্তবে ফিউজ তার বা সার্কিট ব্রেকার গলে গিয়ে সংযোগ বিচ্ছিন্ন করে জীবন বাঁচায়।",
      scienceEn:
        "By Ohm's Law (I = V/R), when R approaches 0, current surges exponentially. Joule's heating H = I²Rt causes rapid thermal runaway. Real labs use safety Fuses and Circuit Breakers to safely cut off current.",
      tipBn: "কৌতূহলী বিজ্ঞানী টিপস: শূন্য রোধের বিপত্তি নিরাপদে পর্যবেক্ষণ করেছেন, ল্যাবে ফিউজের প্রয়োজনীয়তা এখন স্পষ্ট!",
      tipEn: "Curious Explorer Tip: You safely observed short circuit thermal surge without risking equipment!",
    },
    {
      id: "pendulum_angle",
      icon: "Compass",
      titleBn: "সরল দোলকের বৃহত্তর বিস্তার ত্রুটি (Amplitude Error)",
      titleEn: "Large Amplitude Pendulum Error",
      causeBn: "দোলকটিকে ৪ ডিগ্রির অধিক কোণে টেনে ছেড়ে দেওয়া হয়েছে।",
      causeEn: "Displaced pendulum bob beyond 4 degrees amplitude.",
      scienceBn:
        "সরল দোলকের সূত্র T = 2π√(L/g) একটি গাণিতিক অনুমিতির উপর প্রতিষ্ঠিত: sin(θ) ≈ θ (রেডিয়ানে)। বিস্তার ৪ ডিগ্রির বেশি হলে এই সরল ছন্দিত গতির শর্ত ভেঙে পড়ে এবং পর্যায়কাল কিছুটা বড় হয়ে যায়।",
      scienceEn:
        "The pendulum formula T = 2π√(L/g) strictly assumes the small angle approximation sin(θ) ≈ θ. When displaced beyond 4°, non-linear harmonic restoring forces slightly prolong the oscillation period.",
      tipBn: "এনসিটিবি প্র্যাকটিক্যাল টিপস: ব্যবহারিক পরীক্ষার সময় দোলকটিকে সর্বোচ্চ ৪° বা খুব অল্প দূরত্বে টেনে দোলন শুরু করবেন।",
      tipEn: "NCTB Tip: Always pull the pendulum gently within 4° to preserve simple harmonic motion linearity.",
    },
    {
      id: "titration_overshoot",
      icon: "Droplets",
      titleBn: "টাইট্রেশনে প্রশমন বিন্দু পার হওয়া (Overshoot)",
      titleEn: "Titration Equivalence Overshoot",
      causeBn: "ব্যুরেটের ট্যাপ খোলা রেখে অতিরিক্ত ক্ষারক দ্রবণ ঢালা হয়েছে।",
      causeEn: "Left burette stopcock open, overshooting equivalence point.",
      scienceBn:
        "প্রশমন বিন্দুতে সামান্য ১ ফোঁটা (০.০৫ মিলি) ০.১M ক্ষারক যোগ করলেই দ্রবণের pH এক লাফে ৪ থেকে ১০ এ উঠে যায়! রঙ হালকা স্থায়ী গোলাপি হলেই ফোঁটা বন্ধ করতে হয়। গভীর ম্যাজেন্টা রঙের অর্থ অতিরিক্ত ক্ষারক উপস্থিত।",
      scienceEn:
        "At equivalence, a single 0.05 mL drop of 0.1M base causes an instantaneous pH leap from 4 to 10. Once permanent faint pink appears, stop dripping immediately. Deep magenta signifies an overtitrated solution.",
      tipBn: "ভুল থেকে শিক্ষা: ড্রপওয়াইজ নিয়ন্ত্রণে দক্ষতা অর্জন করতে পরবর্তী ট্রায়ালে ফোঁটায় ফোঁটায় টাইট্রেশন করুন।",
      tipEn: "Safe Learning: Practice micro-drop control next trial to hit the sharp equivalence inflection point.",
    },
    {
      id: "microscope_coarse_focus",
      icon: "Eye",
      titleBn: "উচ্চ বিবর্ধনে স্থূল নব ব্যবহার (Coarse Focus Hazard)",
      titleEn: "High Power Coarse Adjustment Hazard",
      causeBn: "৪০x বা ১০০x লেন্সে স্থূল সন্নিবেশন নব অতিরিক্ত ঘোরানো হয়েছে।",
      causeEn: "Used coarse focus knob aggressively under 40x high power objective.",
      scienceBn:
        "উচ্চ ক্ষমতার অবজেক্টিভ লেন্সের ফোকাস দূরত্ব মাত্র কয়েক মিলিমিটার। স্থূল নব দ্রুত নাড়ালে ভারী ধাতব লেন্স স্লাইডের উপর আছড়ে পড়ে কভার স্লিপ গুঁড়ো হয়ে নমুনা ও লেন্স উভয়ই নষ্ট হতে পারে! সঠিক নিয়ম: উচ্চ ক্ষমতায় কেবল সূক্ষ্ম সন্নিবেশন (Fine adjustment) নব ব্যবহার করতে হয়।",
      scienceEn:
        "High power objectives (40x/100x) have miniscule working distances. Coarse focus can easily crash the heavy lens directly into the glass coverslip, shattering the slide and scratching precision optical glass. Always restrict adjustment to the Fine Focus knob on high power.",
      tipBn: "কৌতূহলী বিজ্ঞানী টিপস: ল্যাবরেটরি কাচ ও লেন্স অক্ষত রাখার বাস্তব কৌশল শিখেছেন (+৫০ এক্সপি)!",
      tipEn: "Curious Explorer Tip: You safely mastered optical lens safety and proper fine-focus discipline (+50 XP)!",
    },
    {
      id: "photosynthesis_no_co2",
      icon: "Leaf",
      titleBn: "CO₂ গ্যাস ছাড়া সালোকসংশ্লেষণ (No CO₂ Reactant)",
      titleEn: "Photosynthesis without Dissolved CO₂",
      causeBn: "পানিতে কোনো বাইকার্বনেট (NaHCO₃) না দিয়ে হাইড্রিলা রাখা হয়েছে।",
      causeEn: "Attempted photosynthesis in pure/boiled water without dissolved CO₂.",
      scienceBn:
        "সালোকসংশ্লেষণের আলোক-নিরপেক্ষ দশায় (Calvin cycle) কার্বন বিজারণের জন্য CO₂ প্রধান কাঁচামাল। পানি যতই থাকুক না কেন, দ্রবীভূত CO₂ না থাকলে ক্লোরোপ্লাস্ট গ্লুকোজ বা O₂ তৈরি করতে পারে না (6CO₂ + 12H₂O → C₆H₁₂O₆ + 6H₂O + 6O₂)।",
      scienceEn:
        "CO₂ is the primary carbon fixation substrate for the enzyme RuBisCO in the Calvin cycle. Without dissolved bicarbonate ions in water, the photosynthetic light reactions stall and zero oxygen gas bubbles evolve.",
      tipBn: "স্মরণ রাখুন: পানিতে এক চিমটি NaHCO₃ দ্রবীভূত করলে প্রচুর CO₂ পাওয়া যায় এবং দ্রুত O₂ বুদবুদ সৃষ্টি হয়!",
      tipEn: "Remember: A pinch of NaHCO₃ dissolves into bicarbonate and CO₂, instantly kickstarting oxygen evolution!",
    },
  ];

  if (!isOpen) return null;

  const currentCase = customTip
    ? {
        titleBn: customTip.titleBn,
        titleEn: customTip.titleEn,
        causeBn: customTip.causeBn,
        causeEn: customTip.causeEn,
        scienceBn: customTip.tipBn,
        scienceEn: customTip.tipEn,
        tipBn: customTip.tipBn,
        tipEn: customTip.tipEn,
      }
    : mistakeCases[selectedCaseIdx];

  const handleClaimExplorerXp = () => {
    if (!hasClaimedXp && onAwardXp) {
      onAwardXp(50, "curious_explorer");
      setHasClaimedXp(true);
      labAudio.playCuriousChime();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-teal-500/40 rounded-3xl max-w-xl w-full p-6 shadow-2xl relative overflow-hidden">
        {/* Decorative Top Glow */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-500/20 border border-teal-500/40 text-teal-300">
              <ShieldAlert className="w-6 h-6 text-teal-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>{currentT.safeCoachTitle}</span>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Zero Marks Deducted
                </span>
              </h3>
              <p className="text-xs text-slate-400">{currentT.safeCoachDesc}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preset Selector Tabs (if not a custom tip) */}
        {!customTip && (
          <div className="flex items-center gap-1.5 py-3 overflow-x-auto no-scrollbar border-b border-slate-800">
            {mistakeCases.map((c, idx) => (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedCaseIdx(idx);
                  setHasClaimedXp(false);
                  labAudio.playGlassClink();
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition whitespace-nowrap border ${
                  selectedCaseIdx === idx
                    ? "bg-teal-500/20 text-teal-300 border-teal-500/40 font-bold"
                    : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
                }`}
              >
                {lang === "bn" ? c.titleBn.split("(")[0] : c.titleEn}
              </button>
            ))}
          </div>
        )}

        {/* Content Body */}
        <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          {/* Cause of Mistake */}
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
            <span className="font-bold text-amber-300 block mb-1">
              ⚠️ {lang === "bn" ? "কী ঘটেছে?" : "What Happened?"}
            </span>
            <p>{lang === "bn" ? currentCase.causeBn : currentCase.causeEn}</p>
          </div>

          {/* Deep Science Explanation */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>{lang === "bn" ? "বিজ্ঞানের অন্তর্নিহিত কারণ:" : "The Science Behind It:"}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              {lang === "bn" ? currentCase.scienceBn : currentCase.scienceEn}
            </p>
          </div>

          {/* Curious Explorer Reward Tip */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 to-teal-500/15 border border-emerald-500/30 text-emerald-200 text-xs flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
            <div>
              <span className="font-bold text-emerald-300 block mb-0.5">
                {currentT.curiousTip}
              </span>
              <p>{lang === "bn" ? currentCase.tipBn : currentCase.tipEn}</p>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            onClick={handleClaimExplorerXp}
            disabled={hasClaimedXp}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              hasClaimedXp
                ? "bg-slate-800 text-slate-500 border border-slate-700"
                : "bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {hasClaimedXp
                ? (lang === "bn" ? "এক্সপি সংগৃহীত (+৫০ XP)" : "Claimed (+50 XP)")
                : (lang === "bn" ? "কৌতূহলী এক্সপি সংগ্রহ করুন (+৫০ XP)" : "Claim Curious XP (+50 XP)")}
            </span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs transition shadow-md"
          >
            {currentT.gotIt}
          </button>
        </div>
      </div>
    </div>
  );
};
