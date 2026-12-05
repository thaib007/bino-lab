import { logServerError, serverError } from "@/lib/public-error";

export const dynamic = "force-dynamic";

const mistakeRules = [
  {
    id: "short_circuit",
    category: "electrical",
    subject: "physics",
    titleBn: "শূন্য রোধে ব্যাটারি শর্ট সার্কিট (Short Circuit)",
    titleEn: "Short Circuit with Near Zero Resistance",
    triggerCondition: "Resistance R <= 0.8 Ω with active Voltage V >= 6V",
    scienceExplanationBn:
      "ওহমের সূত্র I = V/R অনুযায়ী রোধ R শূন্যের দিকে ধাবিত হলে কারেন্ট I তীব্রভাবে বৃদ্ধি পায়। জুলের সূত্র H = I²Rt অনুযায়ী অতিরিক্ত তাপ উৎপন্ন হয়ে তার গলে যেতে পারে বা ব্যাটারি বিস্ফোরিত হতে পারে।",
    scienceExplanationEn:
      "By Ohm's Law (I = V/R), as R approaches zero, current spikes exponentially. Joule's heating (H = I²Rt) produces rapid thermal runaway, which melts wires without protective fuses.",
    safeTipBn: "ল্যাবে সবসময় ফিউজ বা সার্কিট ব্রেকার ব্যবহার করুন যাতে ওভারকারেন্ট রোধ করা যায় (+৫০ XP)।",
    safeTipEn: "Always use safety fuses or breakers in DC circuits to prevent current overload (+50 XP).",
    badgeReward: "curious_explorer",
    xpBonus: 50,
  },
  {
    id: "acid_water",
    category: "chemical",
    subject: "chemistry",
    titleBn: "গাঢ় এসিডে সরাসরি পানি ঢালা (Acid-Water Hydration)",
    titleEn: "Adding Water into Concentrated Acid",
    triggerCondition: "Adding H2O directly into concentrated H2SO4 beaker",
    scienceExplanationBn:
      "সালফিউরিক এসিডের হাইড্রেশন বিক্রিয়া অত্যন্ত তীব্র তাপোৎপাদী (ΔH < 0)। এসিডের উপর পানি ঢাললে পানির ঘনত্ব কম হওয়ায় উপরে ভেসে থাকে এবং উৎপন্ন তাপে তাৎক্ষণিক ফুটে এসিড চারপাশে ছিটকে পড়ে!",
    scienceExplanationEn:
      "The hydration of sulfuric acid is violently exothermic. Water is less dense so it floats on top and instantly boils, causing hazardous corrosive acid splatter.",
    safeTipBn: "স্বর্ণালী নিয়ম স্মরণ রাখুন: 'A to W (Acid to Water)' - পানিতে ফোঁটায় ফোঁটায় এসিড যোগ করুন।",
    safeTipEn: "The Golden Rule: 'Always add acid to water, never water to acid!'",
    badgeReward: "curious_explorer",
    xpBonus: 50,
  },
  {
    id: "large_amplitude",
    category: "mechanical",
    subject: "physics",
    titleBn: "সরল দোলকের কৌণিক বিস্তার ত্রুটি (Amplitude Error)",
    titleEn: "Large Amplitude Pendulum Error",
    triggerCondition: "Pendulum displacement angle θ > 15 degrees",
    scienceExplanationBn:
      "সরল দোলকের সূত্র T = 2π√(L/g) কেবলমাত্র ক্ষুদ্র বিস্তার sin(θ) ≈ θ (θ <= 4°) এর জন্য প্রযোজ্য। বড় কোণে সরল ছন্দিত গতির রৈখিক সম্পর্ক ভেঙে পড়ে এবং পর্যায়কাল কিছুটা বৃদ্ধি পায়।",
    scienceExplanationEn:
      "The simple pendulum formula strictly relies on small angle approximation sin(θ) ≈ θ (<= 4°). Larger amplitudes introduce non-linear restoring forces that increase the time period.",
    safeTipBn: "ব্যবহারিক পরীক্ষার সময় দোলকটিকে ৪ ডিগ্রির মধ্যে টেনে ছেড়ে দিন।",
    safeTipEn: "Displace pendulum bob gently within 4 degrees to preserve linear harmonic motion.",
    badgeReward: "curious_explorer",
    xpBonus: 50,
  },
  {
    id: "titration_overshoot",
    category: "chemical",
    subject: "chemistry",
    titleBn: "টাইট্রেশনে প্রশমন বিন্দু পার হওয়া (Overshoot)",
    titleEn: "Titration Equivalence Overshoot",
    triggerCondition: "Added NaOH titrant volume > 14 mL (equivalence is at 10.0 mL)",
    scienceExplanationBn:
      "প্রশমন বিন্দুর (pH ৭) ঠিক কাছাকাছি ১ ফোঁটা (০.০৫ মিলি) ক্ষারকের কারণে pH ৩ থেকে ১০ পর্যন্ত এক নিমেষে লাফিয়ে ওঠে। রঙ হালকা গোলাপি হওয়ামাত্রই ব্যুরেটের চাবি বন্ধ করা উচিত।",
    scienceExplanationEn:
      "Near the equivalence inflection point, a single micro-drop (0.05 mL) of 0.1M NaOH surges pH from 4 to 10. Stop dripping at the first permanent pale pink coloration.",
    safeTipBn: "প্রশমন বিন্দুর কাছাকাছি সাবধানে ফোঁটায় ফোঁটায় যোগ করুন (+৫০ XP)।",
    safeTipEn: "Control stopcock for micro-drops when approaching equivalence point (+50 XP).",
    badgeReward: "curious_explorer",
    xpBonus: 50,
  },
  {
    id: "coarse_high_power",
    category: "optical",
    subject: "biology",
    titleBn: "৪০x লেন্সে স্থূল সন্নিবেশন ব্যবহারের ঝুঁকি (Coarse Focus Hazard)",
    titleEn: "High Power Coarse Adjustment Hazard",
    triggerCondition: "Using coarse focus knob aggressively while in 40x objective",
    scienceExplanationBn:
      "৪০x উচ্চ ক্ষমতা অবজেক্টিভ লেন্স স্লাইডের খুব কাছাকাছি অবস্থান করে। স্থূল নব ঘোরালে লেন্স কাচের কভার স্লিপে আঘাত করে ভেঙে যেতে পারে! উচ্চ ক্ষমতায় কেবল সূক্ষ্ম সন্নিবেশন (Fine adjustment) নব ব্যবহার করতে হয়।",
    scienceExplanationEn:
      "High power 40x objectives have tiny working distance. Aggressive coarse adjustment crashes the lens into the fragile glass cover slip, breaking both slide mount and optical lens.",
    safeTipBn: "উচ্চ ক্ষমতার লেন্সে কেবল সূক্ষ্ম সন্নিবেশন নব ব্যবহার করুন (+৫০ XP)।",
    safeTipEn: "Strictly restrict adjustments to the Fine Focus knob on high power objectives (+50 XP).",
    badgeReward: "curious_explorer",
    xpBonus: 50,
  },
  {
    id: "photosynthesis_zero_co2",
    category: "biological",
    subject: "biology",
    titleBn: "CO₂ কাঁচামাল ছাড়া সালোকসংশ্লেষণ (Zero Carbon Substrate)",
    titleEn: "Zero Dissolved CO₂ in Photosynthesis",
    triggerCondition: "Bicarbonate concentration is 0% with lamp on",
    scienceExplanationBn:
      "সালোকসংশ্লেষণের অন্ধকার পর্যায়ে গ্লুকোজ তৈরির জন্য CO₂ অত্যাবশ্যকীয় কাঁচামাল (6CO₂ + 12H₂O → C₆H₁₂O₆ + 6H₂O + 6O₂)। পানিতে NaHCO₃ না থাকলে অক্সিজেন বুদবুদ সৃষ্টি হয় না।",
    scienceExplanationEn:
      "CO₂ is the primary carbon fixation substrate for the Calvin cycle enzyme RuBisCO. In boiled or pure water devoid of dissolved bicarbonate, zero oxygen gas bubbles can form.",
    safeTipBn: "পানিতে সর্বদা ১% সোডিয়াম বাইকার্বনেট দ্রবীভূত রাখুন (+৫০ XP)।",
    safeTipEn: "Always add 1% NaHCO₃ solution to provide dissolved CO₂ for the Calvin cycle (+50 XP).",
    badgeReward: "curious_explorer",
    xpBonus: 50,
  },
];

export async function GET() {
  return Response.json({
    success: true,
    totalRules: mistakeRules.length,
    rules: mistakeRules,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { ruleId, situation } = body;

    if (ruleId) {
      const match = mistakeRules.find((r) => r.id === ruleId);
      if (match) {
        return Response.json({ success: true, rule: match });
      }
      return Response.json({ success: false, error: "Rule not found" }, { status: 404 });
    }

    if (situation) {
      // Evaluate situational conditions
      let detectedRule: typeof mistakeRules[0] | null = null;

      if (situation.resistanceOhm <= 0.8 && situation.voltageV >= 6) {
        detectedRule = mistakeRules.find((r) => r.id === "short_circuit") || null;
      } else if (situation.action === "water_into_acid") {
        detectedRule = mistakeRules.find((r) => r.id === "acid_water") || null;
      } else if (situation.amplitudeDeg > 15) {
        detectedRule = mistakeRules.find((r) => r.id === "large_amplitude") || null;
      } else if (situation.titrantVolAddedMl > 14) {
        detectedRule = mistakeRules.find((r) => r.id === "titration_overshoot") || null;
      } else if (situation.objectiveMag === 40 && Math.abs(situation.coarsePercent - 50) > 35) {
        detectedRule = mistakeRules.find((r) => r.id === "coarse_high_power") || null;
      } else if (situation.isLampOn && situation.bicarbonatePercent === 0) {
        detectedRule = mistakeRules.find((r) => r.id === "photosynthesis_zero_co2") || null;
      }

      if (detectedRule) {
        return Response.json({
          success: true,
          isMistake: true,
          penaltyApplied: false,
          markDeduction: 0,
          curiousExplorerRewardXp: detectedRule.xpBonus,
          rule: detectedRule,
        });
      }

      return Response.json({
        success: true,
        isMistake: false,
        message: "Parameters within safe laboratory operational limits.",
      });
    }

    return Response.json(
      { success: false, error: "Missing ruleId or situation object in request" },
      { status: 400 }
    );
  } catch (error) {
    logServerError("Mistake coach failed", error);
    return serverError();
  }
}
