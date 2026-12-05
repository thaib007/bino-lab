import { db } from "./index";
import { users, experiments, badges, userBadges, observationLogs, weeklyReports } from "./schema";
import { eq } from "drizzle-orm";

export async function seedDatabase() {
  try {
    // Seed Badges
    const badgeData = [
      {
        id: "sn_bose",
        nameBn: "সত্যেন্দ্রনাথ বসু পদার্থবিদ",
        nameEn: "Satyendra Nath Bose Physicist",
        descriptionBn: "কোয়ান্টাম পরিসংখ্যানের রূপকার এস এন বসুর অনুপ্রেরণায় সরল দোলক ও দোলনগতির নির্ভুল সূত্র যাচাই করেছেন।",
        descriptionEn: "Mastered simple harmonic motion and oscillation laws inspired by legendary physicist Satyendra Nath Bose.",
        category: "physics",
        icon: "Atom",
        xpBonus: 200,
      },
      {
        id: "qudrat_e_khuda",
        nameBn: "ড. কুদরাত-এ-খুদা রসায়নবিদ",
        nameEn: "Dr. Qudrat-i-Khuda Chemist",
        descriptionBn: "বাংলাদেশের বরেণ্য বিজ্ঞানীর মতো সূক্ষ্ম ফোঁটা নিয়ন্ত্রণের মাধ্যমে অম্ল-ক্ষারক টাইট্রেশনের প্রশমন বিন্দু নির্ধারণ করেছেন।",
        descriptionEn: "Determined precise neutralization endpoint in acid-base titration like pioneering chemist Dr. Qudrat-i-Khuda.",
        category: "chemistry",
        icon: "FlaskConical",
        xpBonus: 200,
      },
      {
        id: "curious_explorer",
        nameBn: "কৌতূহলী বিজ্ঞানী (নিরাপদ ভুল)",
        nameEn: "Curious Explorer (Safe Mistake)",
        descriptionBn: "ভুল থেকে না ডরে বিজ্ঞানের আসল কারণ খুঁজে পেয়েছেন! শর্ট সার্কিট ও তাপোৎপাদী বিক্রিয়ার ঝুঁকি নিরাপদে শিখেছেন।",
        descriptionEn: "Explored science mistakes safely without fear of mark deduction or lab accidents.",
        category: "safety",
        icon: "ShieldAlert",
        xpBonus: 150,
      },
      {
        id: "jamal_nazrul",
        nameBn: "জামাল নজরুল ইসলাম কসমোলজিস্ট",
        nameEn: "Prof. Jamal Nazrul Islam Cosmologist",
        descriptionBn: "বিশ্বখ্যাত বাঙালি গাণিতিক পদার্থবিদের মতো অভিকর্ষজ ত্বরণ 'g' এর মান ঢাকা ও অন্যান্য স্থানে নিখুঁতভাবে নিরূপণ করেছেন।",
        descriptionEn: "Measured gravitational acceleration 'g' in Dhaka and simulated extraterrestrial gravity inspired by Jamal Nazrul Islam.",
        category: "physics",
        icon: "Sparkles",
        xpBonus: 250,
      },
      {
        id: "flame_master",
        nameBn: "শিখা বিশারদ (বর্ণালী পরীক্ষা)",
        nameEn: "Flame Spectra Master",
        descriptionBn: "বুনসেন শিখার রঙ দেখে ক্যাটায়ন (Na+, Cu2+, K+, Ba2+) নির্ভুলভাবে শনাক্ত করেছেন।",
        descriptionEn: "Identified metal cations through distinct spectral flame emission colors on the virtual Bunsen burner.",
        category: "chemistry",
        icon: "Flame",
        xpBonus: 180,
      },
      {
        id: "safety_champion",
        nameBn: "ল্যাবরেটরি সুরক্ষা চ্যাম্পিয়ন",
        nameEn: "Lab Safety Champion",
        descriptionBn: "প্রতিটি পরীক্ষণ শুরুর আগে ভার্চুয়াল গগলস ও নিরাপত্তা বিধি ১০০% নিখুঁতভাবে মেনে চলেছেন।",
        descriptionEn: "Maintained 100% lab safety discipline by wearing virtual goggles and following safety protocol.",
        category: "safety",
        icon: "ShieldCheck",
        xpBonus: 120,
      },
      {
        id: "jc_bose",
        nameBn: "স্যার জগদীশ চন্দ্র বসু উদ্ভিদবিজ্ঞানী",
        nameEn: "Sir J. C. Bose Plant Physiologist",
        descriptionBn: "উদ্ভিদের প্রাণ ও সালোকসংশ্লেষণের প্রতিক্রিয়া আবিষ্কারক জগদীশ চন্দ্র বসুর অনুপ্রেরণায় হাইড্রিলায় O₂ নির্গমনের হার নির্ভুলভাবে নিরূপণ করেছেন।",
        descriptionEn: "Mastered plant physiology and photosynthetic oxygen evolution inspired by legendary scientist Sir Jagadish Chandra Bose.",
        category: "biology",
        icon: "Leaf",
        xpBonus: 220,
      },
      {
        id: "maqsudul_alam",
        nameBn: "ড. মাকসুদুল আলম জিনোম বিশারদ",
        nameEn: "Dr. Maqsudul Alam Genome Pioneer",
        descriptionBn: "পাটের জিনোম আবিষ্কারক ড. মাকসুদুল আলমের মতো অনুবীক্ষণ যন্ত্রে কোষ প্রাচীর, সাইটোপ্লাজম ও নিউক্লিয়াস নিখুঁতভাবে পর্যবেক্ষণ করেছেন।",
        descriptionEn: "Identified plant cellular structures and organelles under high-power microscope inspired by Dr. Maqsudul Alam.",
        category: "biology",
        icon: "Dna",
        xpBonus: 220,
      },
    ];

    await db.insert(badges).values(badgeData).onConflictDoNothing();

    // Seed Experiments (Aligned with NCTB SSC & HSC Syllabus)
    const experimentData = [
      {
        id: "pendulum",
        titleBn: "সরল দোলকের সাহায্যে 'g' এর মান নির্ণয়",
        titleEn: "Determination of 'g' using Simple Pendulum",
        subject: "physics",
        curriculum: "NCTB Class 9-10 (SSC) & 11-12 (HSC)",
        difficulty: "Core Practical",
        nctbChapter: "গতি ও পর্যায়বৃত্ত গতি (Motion & Periodic Motion)",
        descriptionBn: "দোলক পিণ্ডের কার্যকর দৈর্ঘ্য ও ২০টি দোলনের সময় পরিমাপ করে ঢাকার অভিকর্ষজ ত্বরণ (g = ৯.৭৮৯ মি/সে²) ও চাঁদ/বৃহস্পতির ত্বরণ যাচাই।",
        descriptionEn: "Measure effective pendulum length, record 20 oscillation periods, and calculate acceleration due to gravity 'g' for Dhaka, Earth, Moon & Jupiter.",
        xpReward: 120,
        apparatus: ["ভার্নিয়ার ক্যালিপার্স (Vernier Caliper)", "দোলক পিণ্ড (Pendulum Bob)", "স্টপওয়াচ (Stopwatch)", "মিটার স্কেল (Meter Scale)"],
        formula: "T = 2π√(L/g)  =>  g = 4π²(L / T²)",
      },
      {
        id: "ohms_law",
        titleBn: "ওহমের সূত্র যাচাই ও রোধ নির্ণয়",
        titleEn: "Verification of Ohm's Law and Resistance",
        subject: "physics",
        curriculum: "NCTB Class 9-10 (SSC) & 11-12 (HSC)",
        difficulty: "Core Practical",
        nctbChapter: "চল বিদ্যুৎ (Current Electricity)",
        descriptionBn: "পরিবর্তনশীল ভোল্টেজ ও রিয়াওস্ট্যাট পরিবর্তন করে অ্যামিটার-ভোল্টমিটার পাঠ গ্রহণ এবং V-I গ্রাফের মাধ্যমে পরিবাহীর রোধ নির্ণয়।",
        descriptionEn: "Vary DC voltage and resistance, observe live ammeter and voltmeter readings, plot V vs I linear characteristic curve, and detect short-circuit warnings.",
        xpReward: 150,
        apparatus: ["ডিসি ব্যাটারি (DC Power Source)", "রিয়াওস্ট্যাট / পরিবর্তনশীল রোধ (Rheostat)", "অ্যামিটার (Ammeter)", "ভোল্টমিটার (Voltmeter)", "ফিলামেন্ট বাতি (Bulb)"],
        formula: "V = IR  =>  R = V / I",
      },
      {
        id: "titration",
        titleBn: "অম্ল-ক্ষারক প্রশমন টাইট্রেশন",
        titleEn: "Acid-Base Neutralization Titration",
        subject: "chemistry",
        curriculum: "NCTB Class 9-10 (SSC) & 11-12 (HSC)",
        difficulty: "Core Practical",
        nctbChapter: "এসিড-ক্ষার সমতা ও পরিমাণগত রসায়ন (Quantitative Chemistry)",
        descriptionBn: "প্রমাণ ক্ষার দ্রবণ (NaOH) দ্বারা অজানা এসিডের (HCl) মাত্রা নির্ণয়। ফেনলফথ্যালিন নির্দেশকের বর্ণহীন থেকে গোলাপি রূপান্তর ও লাইভ pH গ্রাফ।",
        descriptionEn: "Titrate standard NaOH alkali against unknown HCl acid using Phenolphthalein/Methyl Orange indicator with live color shift and pH curve analysis.",
        xpReward: 180,
        apparatus: ["ব্যুরেট (Burette 50 mL)", "কনিক্যাল ফ্লাস্ক (Conical Flask)", "পিপেট (Pipette 10 mL)", "ফেনলফথ্যালিন নির্দেশক (Indicator)"],
        formula: "S₁V₁ / n₁ = S₂V₂ / n₂  (Where S = Molarity, V = Volume)",
      },
      {
        id: "flame_test",
        titleBn: "ক্ষারীয় মূলকের শুষ্ক পরীক্ষা (শিখা পরীক্ষা)",
        titleEn: "Dry Test of Basic Radicals (Flame Test)",
        subject: "chemistry",
        curriculum: "NCTB Class 11-12 (HSC)",
        difficulty: "Qualitative Practical",
        nctbChapter: "গুণগত রসায়ন (Qualitative Chemistry)",
        descriptionBn: "প্ল্যাটিনাম তারে গাঢ় HCl এ সিক্ত অজ্ঞাত লবণ বুনসেন শিখার অনুজ্জ্বল শিখায় ধরে ধাতব ক্যাটায়নের বর্ণালী শিখা প্রত্যক্ষ পর্যবেক্ষণ।",
        descriptionEn: "Dip platinum wire loop in concentrated HCl with salt sample, expose to non-luminous Bunsen flame to identify characteristic emission colors.",
        xpReward: 140,
        apparatus: ["বুনসেন বার্নার (Bunsen Burner)", "প্ল্যাটিনাম তার (Platinum Wire)", "গাঢ় HCl (Conc. HCl)", "নমুনা লবণ (Salt Samples)"],
        formula: "ΔE = hν = hc/λ  (Atomic Spectral Emission)",
      },
      {
        id: "microscope_onion",
        titleBn: "যৌগিক অনুবীক্ষণ যন্ত্রে পেঁয়াজের কোষ ও নিউক্লিয়াস পর্যবেক্ষণ",
        titleEn: "Compound Microscope: Onion Cell & Nucleus Observation",
        subject: "biology",
        curriculum: "NCTB Class 9-10 (SSC) & 11-12 (HSC)",
        difficulty: "Core Practical",
        nctbChapter: "জীবকোষ ও টিস্যু (Cell & Tissues)",
        descriptionBn: "যৌগিক অনুবীক্ষণ যন্ত্রের ১০x ও ৪০x অবজেক্টিভ লেন্সের সাহায্যে সাফ্রানিনে রঞ্জিত পেঁয়াজের শল্কপত্রের এপিডার্মিস কোষে কোষ প্রাচীর ও নিউক্লিয়াস শনাক্তকরণ।",
        descriptionEn: "Prepare temporary mount of onion epidermal peel stained with safranin, focus under compound microscope (100x & 400x total magnification).",
        xpReward: 160,
        apparatus: ["যৌগিক অনুবীক্ষণ যন্ত্র (Compound Microscope)", "কাচের স্লাইড ও কভার স্লিপ (Glass Slide & Coverslip)", "সাফ্রানিন রঞ্জক (Safranin O)", "ফরসেপ ও ড্রপার (Forceps & Dropper)"],
        formula: "মোট বিবর্ধন = আইপিস বিবর্ধন (10x) × অবজেক্টিভ লেন্স বিবর্ধন (10x / 40x)",
      },
      {
        id: "photosynthesis_hydrilla",
        titleBn: "হাইড্রিলা উদ্ভিদে সালোকসংশ্লেষণ ও অক্সিজেন নির্গমন পরীক্ষা",
        titleEn: "Photosynthesis & Oxygen Evolution in Hydrilla Plant",
        subject: "biology",
        curriculum: "NCTB Class 9-10 (SSC) & 11-12 (HSC)",
        difficulty: "Core Practical",
        nctbChapter: "জীবনীশক্তি ও সালোকসংশ্লেষণ (Bioenergetics & Photosynthesis)",
        descriptionBn: "উল্টানো ফানেল ও পানিতে নিমজ্জিত হাইড্রিলা উদ্ভিদের কাণ্ড থেকে নির্গত O₂ বুদবুদ গণনা এবং আলোর দূরত্বের পরিবর্তনের সাথে ফটোসিন্থেটিক হারের সম্পর্ক যাচাই।",
        descriptionEn: "Submerge fresh Hydrilla twigs under inverted funnel in water, vary lamp distance and bicarbonate concentration, count evolved oxygen bubbles.",
        xpReward: 180,
        apparatus: ["হাইড্রিলা উদ্ভিদ (Hydrilla twigs)", "কাচের ফানেল ও টেস্টটিউব (Glass Funnel & Test Tube)", "বিকার ও জল (Beaker & Water)", "আলোর বাতি (Lamp)", "সোডিয়াম বাইকার্বনেট (NaHCO₃)"],
        formula: "6CO₂ + 12H₂O + আলো ও ক্লোরোফিল → C₆H₁₂O₆ + 6H₂O + 6O₂↑",
      },
    ];

    await db.insert(experiments).values(experimentData).onConflictDoNothing();

    // Seed Sample Student User
    let student = await db.select().from(users).where(eq(users.email, "student.tanvir@binolab.app")).limit(1);
    let studentId: number;

    if (student.length === 0) {
      const [newStudent] = await db.insert(users).values({
        name: "তানভীর হাসান (Tanvir Hasan)",
        email: "student.tanvir@binolab.app",
        role: "student",
        grade: "Class 10 (SSC Candidate)",
        institution: "ঢাকা রেসিডেনসিয়াল মডেল কলেজ (DRMC)",
        xp: 680,
        streakDays: 4,
        level: "ড. কুদরাত-এ-খুদা গবেষক (Dr. Qudrat-i-Khuda Fellow)",
        language: "bn",
        parentEmail: "parent.hasan@gmail.com",
        teacherCode: "BD-DRMC-PHY-2026",
      }).returning();
      studentId = newStudent.id;
    } else {
      studentId = student[0].id;
    }

    // Award Badges to sample student
    await db.insert(userBadges).values([
      { userId: studentId, badgeId: "sn_bose" },
      { userId: studentId, badgeId: "qudrat_e_khuda" },
      { userId: studentId, badgeId: "curious_explorer" },
      { userId: studentId, badgeId: "safety_champion" },
    ]).onConflictDoNothing();

    // Sample Observation Logs for the notebook
    const existingLogs = await db.select().from(observationLogs).where(eq(observationLogs.userId, studentId)).limit(1);
    if (existingLogs.length === 0) {
      await db.insert(observationLogs).values([
        {
          userId: studentId,
          experimentId: "pendulum",
          experimentTitle: "সরল দোলকের সাহায্যে 'g' এর মান নির্ণয়",
          subject: "physics",
          notes: "ঢাকার পরীক্ষাগারে স্বাভাবিক বায়ুমণ্ডলীয় চাপে ৩টি ভিন্ন দৈর্ঘ্যের জন্য ২০টি দোলনের গড় সময় রেকর্ড করা হলো।",
          readings: [
            { trial: 1, lengthCm: 80.0, time20s: 35.88, periodT: 1.794, gCalculated: 9.81 },
            { trial: 2, lengthCm: 90.0, time20s: 38.10, periodT: 1.905, gCalculated: 9.78 },
            { trial: 3, lengthCm: 100.0, time20s: 40.16, periodT: 2.008, gCalculated: 9.79 },
          ],
          calculatedResult: "গড় g = ৯.৭৯৩ মি/সে² (ঢাকায় প্রমিত মান: ৯.৭৮৯ মি/সে²)",
          standardValue: "9.789 m/s² (Dhaka Latitude)",
          percentageError: 0.04,
          verified: true,
        },
        {
          userId: studentId,
          experimentId: "ohms_law",
          experimentTitle: "ওহমের সূত্র যাচাই ও রোধ নির্ণয়",
          subject: "physics",
          notes: "বর্তনীতে ভোল্টেজ ৩V থেকে ১২V পরিবর্তন করে অ্যামিটার ও ভোল্টমিটারের পাঠ নিয়ে V vs I রৈখিক গ্রাফ পাওয়া গেল।",
          readings: [
            { trial: 1, voltageV: 3.0, currentA: 0.30, calculatedR: 10.0 },
            { trial: 2, voltageV: 6.0, currentA: 0.59, calculatedR: 10.17 },
            { trial: 3, voltageV: 9.0, currentA: 0.90, calculatedR: 10.0 },
            { trial: 4, voltageV: 12.0, currentA: 1.21, calculatedR: 9.92 },
          ],
          calculatedResult: "পরিবাহীর গড় রোধ R = ১০.০২ ওহম (Ω)",
          standardValue: "10.0 Ω",
          percentageError: 0.2,
          verified: true,
        },
        {
          userId: studentId,
          experimentId: "titration",
          experimentTitle: "অম্ল-ক্ষারক প্রশমন টাইট্রেশন (HCl vs NaOH)",
          subject: "chemistry",
          notes: "১০ মিলি ০.১M HCl এর মধ্যে ফোঁটায় ফোঁটায় ০.১M NaOH যোগ করে ফেনলফথ্যালিনের বর্ণহীন থেকে স্থায়ী হালকা গোলাপি রূপান্তর লক্ষ্য করা হলো।",
          readings: [
            { trial: 1, initialBurette: 0.0, finalBurette: 10.1, usedVol: 10.1, calculatedMolarity: "0.101 M" },
            { trial: 2, initialBurette: 10.1, finalBurette: 20.1, usedVol: 10.0, calculatedMolarity: "0.100 M" },
            { trial: 3, initialBurette: 20.1, finalBurette: 30.1, usedVol: 10.0, calculatedMolarity: "0.100 M" },
          ],
          calculatedResult: "ক্ষারকের গড় প্রশমন আয়তন = ১০.০৩ মিলি। HCl মাত্রা = ০.১০০৩ মোলার।",
          standardValue: "0.100 M",
          percentageError: 0.3,
          verified: true,
        },
        {
          userId: studentId,
          experimentId: "microscope_onion",
          experimentTitle: "যৌগিক অনুবীক্ষণ যন্ত্রে পেঁয়াজের কোষ ও নিউক্লিয়াস পর্যবেক্ষণ",
          subject: "biology",
          notes: "সাফ্রানিন রঞ্জক ব্যবহার করে পেঁয়াজের শল্কপত্রের এপিডার্মিস কোষে কোষ প্রাচীর ও নিউক্লিয়াসের স্পষ্ট গঠন চিহ্নিত করা হলো।",
          readings: [
            { trial: 1, magnification: "100x", lens: "10x Eyepiece × 10x Objective", observedOrganelles: "স্পষ্ট আয়তাকার কোষ প্রাচীর ও সাইটোপ্লাজম" },
            { trial: 2, magnification: "400x", lens: "10x Eyepiece × 40x Objective", observedOrganelles: "গাঢ় গোলাপি নিউক্লিয়াস, বৃহদাকার কোষ গহ্বর ও সেলুলোজ প্রাচীর" },
          ],
          calculatedResult: "মোট বিবর্ধন ৪০০x এ কোষ প্রাচীর ও নিউক্লিয়াস নিখুঁতভাবে শনাক্তকৃত।",
          standardValue: "400x Optical Clarity",
          percentageError: 0.0,
          verified: true,
        },
      ]);
    }

    // Weekly Report
    const existingReports = await db.select().from(weeklyReports).where(eq(weeklyReports.userId, studentId)).limit(1);
    if (existingReports.length === 0) {
      await db.insert(weeklyReports).values({
        userId: studentId,
        weekNumber: 12,
        year: 2026,
        experimentsCompleted: 3,
        conceptsMastered: [
          "সরল দোলকের সূত্র ও কার্যকর দৈর্ঘ্য (L)",
          "ওহমের রৈখিক সম্পর্ক (V-I কার্ভ ও রোধ)",
          "এসিড-ক্ষারক প্রশমন টাইট্রেশন ও ইকুইভ্যালেন্স পয়েন্ট (pH 8.2)",
          "ল্যাবরেটরি সুরক্ষা বিধি ও শূন্য দুর্ঘটনা রেকর্ড",
        ],
        safetyHabitsScore: 98,
        xpGained: 480,
        teacherFeedback: "তানভীরের ল্যাবরেটরি খাতার পাঠ গ্রহণ অত্যন্ত যত্নশীল। টাইট্রেশনে ফোঁটা নিয়ন্ত্রণ ও পর্যায়কালের হিসাব চমৎকার হয়েছে।",
        summaryTextBn: "তানভীর হাসান এই সপ্তাহে পদার্থ ও রসায়ন মিলিয়ে ৩টি পূর্ণাঙ্গ এনসিটিবি প্র্যাকটিক্যাল সম্পন্ন করেছে। কৌতূহলী অন্বেষণে শূন্য ভোল্টেজ শর্ট-সার্কিট ও ফেনলফথ্যালিন রঙের পরিবর্তনের গভীর তত্ত্ব অনুধাবন করেছে।",
        summaryTextEn: "Tanvir completed 3 complete NCTB core practicals this week with 98% lab safety compliance. Mastered Simple Harmonic Motion and Acid-Base Equivalence Point.",
      });
    }

    return { success: true, message: "Database seeded successfully" };
  } catch (error) {
    console.error("Error seeding database", error instanceof Error ? error.name : "error");
    return { success: false, error: "Something went wrong" };
  }
}
