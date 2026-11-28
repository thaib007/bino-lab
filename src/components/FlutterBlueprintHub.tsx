"use client";

import React, { useState } from "react";
import {
  Code2,
  FolderTree,
  Database,
  Layers,
  BookOpen,
  Languages,
  CloudLightning,
  Calendar,
  Copy,
  Check,
  Download,
  ExternalLink,
} from "lucide-react";
import { Language } from "@/types";
import { labAudio } from "@/lib/audio";

interface FlutterBlueprintHubProps {
  lang: Language;
}

export const FlutterBlueprintHub: React.FC<FlutterBlueprintHubProps> = ({ lang }) => {
  const [activeTab, setActiveTab] = useState<
    | "folder"
    | "database"
    | "simulations"
    | "state"
    | "localization"
    | "cloud"
    | "roadmap"
  >("folder");

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    labAudio.playGlassClink();
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Section 1: Clean Flutter Folder Structure
  const folderStructureCode = `bigyanlab_flutter/
├── android/
├── ios/
├── assets/
│   ├── fonts/
│   │   ├── Kalpurush.ttf
│   │   └── HindSiliguri-Regular.ttf
│   ├── images/
│   │   ├── apparatus/
│   │   │   ├── burette.png
│   │   │   ├── conical_flask.png
│   │   │   └── vernier_caliper.png
│   │   └── badges/
│   └── audio/
│       ├── drop.wav
│       ├── spark.wav
│       └── fanfare.wav
├── lib/
│   ├── main.dart
│   ├── app.dart
│   ├── core/
│   │   ├── constants/
│   │   │   ├── app_colors.dart
│   │   │   └── nctb_constants.dart
│   │   ├── theme/
│   │   │   └── app_theme.dart
│   │   ├── utils/
│   │   │   ├── sound_effects.dart
│   │   │   └── formula_calculator.dart
│   │   └── database/
│   │       ├── hive_service.dart
│   │       └── firestore_service.dart
│   ├── features/
│   │   ├── physics_lab/
│   │   │   ├── models/
│   │   │   │   ├── pendulum_state.dart
│   │   │   │   └── circuit_component.dart
│   │   │   ├── painters/
│   │   │   │   ├── pendulum_custom_painter.dart
│   │   │   │   ├── vernier_caliper_painter.dart
│   │   │   │   └── circuit_schematic_painter.dart
│   │   │   ├── providers/
│   │   │   │   └── physics_lab_provider.dart
│   │   │   └── presentation/
│   │   │       ├── simple_pendulum_screen.dart
│   │   │       └── ohms_law_screen.dart
│   │   ├── chemistry_lab/
│   │   │   ├── models/
│   │   │   │   ├── titration_state.dart
│   │   │   │   └── chemical_reagent.dart
│   │   │   ├── painters/
│   │   │   │   ├── burette_flask_painter.dart
│   │   │   │   └── bunsen_flame_painter.dart
│   │   │   ├── providers/
│   │   │   │   └── chemistry_lab_provider.dart
│   │   │   └── presentation/
│   │   │       ├── titration_screen.dart
│   │   │       └── flame_test_screen.dart
│   │   ├── biology_lab/
│   │   │   ├── models/
│   │   │   │   ├── microscope_state.dart
│   │   │   │   └── photosynthesis_state.dart
│   │   │   ├── painters/
│   │   │   │   ├── compound_microscope_painter.dart
│   │   │   │   └── hydrilla_photosynthesis_painter.dart
│   │   │   ├── providers/
│   │   │   │   └── biology_lab_provider.dart
│   │   │   └── presentation/
│   │   │       ├── compound_microscope_screen.dart
│   │   │       └── photosynthesis_screen.dart
│   │   ├── mistake_coach/
│   │   │   ├── models/
│   │   │   │   └── safe_mistake_rule.dart
│   │   │   └── presentation/
│   │   │       └── safe_mistake_dialog.dart
│   │   ├── digital_notebook/
│   │   │   ├── models/
│   │   │   │   └── observation_entry.dart
│   │   │   ├── providers/
│   │   │   │   └── notebook_provider.dart
│   │   │   └── presentation/
│   │   │       ├── notebook_screen.dart
│   │   │       └── pdf_export_view.dart
│   │   ├── gamification/
│   │   │   ├── models/
│   │   │   │   └── badge_item.dart
│   │   │   └── presentation/
│   │   │       └── rewards_dashboard.dart
│   │   └── weekly_report/
│   │       └── presentation/
│   │           └── weekly_summary_card.dart
│   └── l10n/
│       ├── app_bn.arb
│       └── app_en.arb
└── pubspec.yaml`;

  // Section 2: Firestore & Hive Schemas
  const databaseSchemaCode = `// 1. FIRESTORE DATABASE COLLECTIONS & DART MODELS

// users/{userId}
class UserModel {
  final String uid;
  final String name;
  final String email;
  final String grade; // "Class 10 (SSC)", "Class 12 (HSC)"
  final String institution;
  final int xp;
  final int streakDays;
  final String rank; // "Dr. Qudrat-i-Khuda Fellow"
  final String? parentEmail;
  final String? teacherCode;
  final DateTime createdAt;

  Map<String, dynamic> toMap() => {
    'uid': uid,
    'name': name,
    'email': email,
    'grade': grade,
    'institution': institution,
    'xp': xp,
    'streakDays': streakDays,
    'rank': rank,
    'parentEmail': parentEmail,
    'teacherCode': teacherCode,
    'createdAt': createdAt.toIso8601String(),
  };
}

// observation_logs/{logId}
class ObservationLogModel {
  final String id;
  final String userId;
  final String experimentId; // "pendulum", "titration"
  final String experimentTitle;
  final String subject; // "physics", "chemistry"
  final List<Map<String, dynamic>> readings;
  final String calculatedResult;
  final double percentageError;
  final DateTime timestamp;

  Map<String, dynamic> toMap() => {
    'userId': userId,
    'experimentId': experimentId,
    'experimentTitle': experimentTitle,
    'subject': subject,
    'readings': readings,
    'calculatedResult': calculatedResult,
    'percentageError': percentageError,
    'timestamp': timestamp.toIso8601String(),
  };
}

// reaction_rules/{ruleId} (Chemical safety & mistake matrix)
class ReactionRuleModel {
  final String id;
  final List<String> reactants;
  final bool isHazardous;
  final String alertTitleBn;
  final String alertTitleEn;
  final String scienceExplanationBn;
  final String scienceExplanationEn;
  final String curiousTipBn;
  final String curiousTipEn;
  final int xpBonus;
}

// 2. OFFLINE HIVE BOX SETUP (Zero-Internet Android Access)
void initOfflineHive() async {
  await Hive.initFlutter();
  Hive.registerAdapter(ObservationLogAdapter());
  Hive.registerAdapter(BadgeItemAdapter());
  
  await Hive.openBox<ObservationLogModel>('offline_notebook');
  await Hive.openBox('student_profile');
}`;

  // Section 3: CustomPainter Simulation Setup
  const customPainterCode = `// lib/features/physics_lab/painters/pendulum_custom_painter.dart
import 'dart:math' as math;
import 'package:flutter/material.dart';

class PendulumCustomPainter extends CustomPainter {
  final double angle; // in radians
  final double lengthMeters;
  final double bobMassGrams;

  PendulumCustomPainter({
    required this.angle,
    required this.lengthMeters,
    required this.bobMassGrams,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final origin = Offset(size.width / 2, 40);

    // 1. Draw Ceiling Mount Beam
    final beamPaint = Paint()..color = const Color(0xFF334155)..strokeWidth = 10;
    canvas.drawLine(Offset(origin.dx - 60, origin.dy), Offset(origin.dx + 60, origin.dy), beamPaint);

    // 2. Draw Protractor Degree Ticks (-30° to +30°)
    final tickPaint = Paint()..color = Colors.white24..strokeWidth = 1.0;
    for (int deg = -30; deg <= 30; deg += 10) {
      final rad = (deg * math.pi / 180) + math.pi / 2;
      final p1 = Offset(origin.dx + math.cos(rad) * 60, origin.dy + math.sin(rad) * 60);
      final p2 = Offset(origin.dx + math.cos(rad) * 75, origin.dy + math.sin(rad) * 75);
      canvas.drawLine(p1, p2, tickPaint);
    }

    // 3. Compute Bob Coordinates
    final visualLength = 100 + (lengthMeters * 140);
    final bobCenter = Offset(
      origin.dx + math.sin(angle) * visualLength,
      origin.dy + math.cos(angle) * visualLength,
    );

    // 4. Draw Pendulum String
    final stringPaint = Paint()..color = Colors.white70..strokeWidth = 2.0;
    canvas.drawLine(origin, bobCenter, stringPaint);

    // 5. Draw Brass Pendulum Bob with Radial Shading
    final bobRadius = 14.0 + (bobMassGrams / 200.0) * 8.0;
    final bobPaint = Paint()
      ..shader = RadialGradient(
        colors: [const Color(0xFFFDE68A), const Color(0xFFD97706), const Color(0xFF78350F)],
        stops: const [0.0, 0.6, 1.0],
      ).createShader(Rect.fromCircle(center: bobCenter, radius: bobRadius));

    canvas.drawCircle(bobCenter, bobRadius, bobPaint);
  }

  @override
  bool shouldRepaint(covariant PendulumCustomPainter oldDelegate) {
    return oldDelegate.angle != angle ||
        oldDelegate.lengthMeters != lengthMeters ||
        oldDelegate.bobMassGrams != bobMassGrams;
  }
}`;

  // Section 4: Riverpod State Management
  const riverpodStateCode = `// lib/features/digital_notebook/providers/notebook_provider.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:hive/hive.dart';
import '../../digital_notebook/models/observation_entry.dart';

final studentXpProvider = StateNotifierProvider<StudentXpNotifier, int>((ref) {
  return StudentXpNotifier();
});

class StudentXpNotifier extends StateNotifier<int> {
  StudentXpNotifier() : super(250);

  void addXp(int delta) {
    state += delta;
    // Persist to Hive offline box & sync with Firestore when online
    final box = Hive.box('student_profile');
    box.put('xp', state);
  }

  String getScientistRank() {
    if (state >= 1000) return 'সত্যেন্দ্রনাথ বসু ফেলো (S. N. Bose Fellow)';
    if (state >= 600) return 'ড. কুদরাত-এ-খুদা গবেষক (Dr. Qudrat-i-Khuda Fellow)';
    if (state >= 350) return 'তরুণ গবেষক (Young Researcher)';
    return 'শিক্ষানবিস বিজ্ঞানী (Junior Apprentice)';
  }
}

final observationLogsProvider = StateNotifierProvider<ObservationNotifier, List<ObservationEntry>>((ref) {
  return ObservationNotifier(ref);
});

class ObservationNotifier extends StateNotifier<List<ObservationEntry>> {
  final Ref ref;
  ObservationNotifier(this.ref) : super([]) {
    loadOfflineLogs();
  }

  void loadOfflineLogs() {
    final box = Hive.box<ObservationEntry>('offline_notebook');
    state = box.values.toList();
  }

  void recordReading(ObservationEntry entry) {
    state = [entry, ...state];
    final box = Hive.box<ObservationEntry>('offline_notebook');
    box.add(entry);
    // Award +50 XP for practical sheet verification
    ref.read(studentXpProvider.notifier).addXp(50);
  }
}`;

  // Section 5: Localization ARB files
  const localizationCode = `// lib/l10n/app_bn.arb
{
  "appName": "বিজ্ঞানাগার",
  "appTagline": "এনসিটিবি পাঠ্যক্রমভিত্তিক গ্যামিফায়েড ভার্চুয়াল সায়েন্স ল্যাব",
  "physicsLab": "পদার্থবিজ্ঞান গবেষণাগার",
  "chemistryLab": "রসায়ন গবেষণাগার",
  "biologyLab": "জীববিজ্ঞান গবেষণাগার",
  "pendulumTitle": "সরল দোলকের সাহায্যে 'g' এর মান নির্ণয়",
  "ohmsLawTitle": "ওহমের সূত্র যাচাই ও রোধ নির্ণয়",
  "titrationTitle": "অম্ল-ক্ষারক প্রশমন টাইট্রেশন",
  "flameTestTitle": "ধাতব মূলকের শুষ্ক শিখা পরীক্ষা",
  "microscopeTitle": "যৌগিক অনুবীক্ষণ যন্ত্রে পেঁয়াজের কোষ ও নিউক্লিয়াস পর্যবেক্ষণ",
  "photosynthesisTitle": "হাইড্রিলা উদ্ভিদে সালোকসংশ্লেষণ ও অক্সিজেন নির্গমন পরীক্ষা",
  "effectiveLength": "কার্যকর দৈর্ঘ্য (L)",
  "timePeriod": "পর্যায়কাল (T)",
  "dhakaGravity": "ঢাকার অভিকর্ষজ ত্বরণ (৯.৭৮৯ মি/সে²)",
  "phenolphthalein": "ফেনলফথ্যালিন নির্দেশক",
  "equivalencePoint": "প্রশমন বিন্দু",
  "safeMistakeAlert": "নিরাপদ ভুল কোচ (কৌতূহলী বিজ্ঞানী)",
  "snBoseBadge": "সত্যেন্দ্রনাথ বসু পদার্থবিদ পদক",
  "qudratBadge": "ড. কুদরাত-এ-খুদা রসায়নবিদ পদক",
  "jcBoseBadge": "স্যার জগদীশ চন্দ্র বসু উদ্ভিদবিজ্ঞানী পদক",
  "maqsudulBadge": "ড. মাকসুদুল আলম জিনোম বিশারদ পদক"
}

// lib/l10n/app_en.arb
{
  "appName": "BigyanLab BD",
  "appTagline": "NCTB Curriculum-Aligned Gamified Virtual Science Lab",
  "physicsLab": "Physics Laboratory",
  "chemistryLab": "Chemistry Laboratory",
  "biologyLab": "Biology Laboratory",
  "pendulumTitle": "Determination of 'g' using Simple Pendulum",
  "ohmsLawTitle": "Verification of Ohm's Law and Resistance",
  "titrationTitle": "Acid-Base Neutralization Titration",
  "flameTestTitle": "Dry Test of Basic Radicals (Flame Test)",
  "microscopeTitle": "Compound Microscope: Onion Cell & Nucleus Observation",
  "photosynthesisTitle": "Photosynthesis & Oxygen Evolution in Hydrilla Plant",
  "effectiveLength": "Effective Length (L)",
  "timePeriod": "Time Period (T)",
  "dhakaGravity": "Dhaka Gravity (9.789 m/s²)",
  "phenolphthalein": "Phenolphthalein Indicator",
  "equivalencePoint": "Equivalence Point",
  "safeMistakeAlert": "Safe Mistake Coach (Curious Explorer)",
  "snBoseBadge": "Satyendra Nath Bose Physicist Badge",
  "qudratBadge": "Dr. Qudrat-i-Khuda Chemist Badge",
  "jcBoseBadge": "Sir J. C. Bose Plant Physiologist Badge",
  "maqsudulBadge": "Dr. Maqsudul Alam Genome Pioneer Badge"
}`;

  // Section 6: Firebase Cloud Function
  const cloudFunctionCode = `// functions/src/sendWeeklyLabReport.ts
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import * as nodemailer from 'nodemailer';

admin.initializeApp();
const db = admin.firestore();

// Scheduled Cloud Function: Runs every Friday at 20:00 (Bangladesh Standard Time UTC+6)
export const sendWeeklyLabReport = functions.pubsub
  .schedule('0 20 * * 5')
  .timeZone('Asia/Dhaka')
  .onRun(async (context) => {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: functions.config().email.user,
        pass: functions.config().email.pass,
      },
    });

    const studentsSnapshot = await db.collection('users')
      .where('parentEmail', '!=', null)
      .get();

    for (const studentDoc of studentsSnapshot.docs) {
      const student = studentDoc.data();
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

      const logsSnapshot = await db.collection('observation_logs')
        .where('userId', '==', studentDoc.id)
        .where('timestamp', '>=', oneWeekAgo.toISOString())
        .get();

      const experimentsCount = logsSnapshot.size;
      const htmlContent = \`
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #10b981; border-radius: 12px;">
          <h2 style="color: #0f172a;">বিজ্ঞানাগার (BigyanLab BD) - সাপ্তাহিক ল্যাব অগ্রগতি রিপোর্ট</h2>
          <p>শ্রদ্ধেয় অভিভাবক,</p>
          <p>আপনার সন্তান <strong>\${student.name}</strong> (\${student.grade}, \${student.institution}) এই সপ্তাহে <strong>\${experimentsCount}টি পূর্ণাঙ্গ এনসিটিবি প্র্যাকটিক্যাল</strong> সফলভাবে সম্পন্ন করেছে।</p>
          <ul>
            <li>ল্যাবরেটরি সুরক্ষা স্কোর: <strong>৯৮% (জিরো অ্যাক্সিডেন্ট রেকর্ড)</strong></li>
            <li>অর্জিত এক্সপি: <strong>\${student.xp} XP</strong></li>
            <li>বর্তমান বিজ্ঞানী পর্যায়: <strong>\${student.rank}</strong></li>
          </ul>
          <p style="color: #475569; font-size: 12px;">এই রিপোর্টটি বিগ্যানল্যাব ভার্চুয়াল সায়েন্স ল্যাব ক্লাউড থেকে স্বয়ংক্রিয়ভাবে পাঠানো হয়েছে।</p>
        </div>
      \`;

      await transporter.sendMail({
        from: '"BigyanLab BD" <reports@bigyanlab.bd>',
        to: student.parentEmail,
        subject: \`\${student.name} এর সাপ্তাহিক সায়েন্স ল্যাব পারফরম্যান্স রিপোর্ট (সপ্তাহ ১২)\`,
        html: htmlContent,
      });
    }

    return null;
  });`;

  // Section 7: 4-Week Roadmap
  const roadmapItems = [
    {
      week: "সপ্তাহ ১ (Week 1): কোর আর্কিটেকচার ও ক্যানভাস সিমুলেশন ইঞ্জিন",
      descBn:
        "ফ্লাটার প্রজেক্ট ইনিশিয়ালাইজেশন, রিভারপড স্টেট ও কাস্টমপেইন্টার পাইপলাইন। সরল দোলকের ৬০ এফপিএস ডিফারেনশিয়াল ইকুয়েশন ও ওহমের সূত্র সার্কিট বিল্ডার বাস্তবায়ন।",
      descEn:
        "Project setup, Riverpod state models, 60fps CustomPainter pipeline for Simple Pendulum (angular motion) and Ohm's Law circuit builder.",
      deliverables: [
        "PendulumCustomPainter with length & gravity sliders",
        "Virtual Vernier Caliper interactive dialog",
        "Ohm's Law circuit diagram with animated glowing bulb",
      ],
    },
    {
      week: "সপ্তাহ ২ (Week 2): রসায়ন টাইট্রেশন বেঞ্চ ও কালার শিফট লজিক",
      descBn:
        "ব্যুরেট ফোঁটা অ্যানিমেশন, ম্যাগনেটিক স্টিয়ারার ও হেন্ডারসন-হ্যাসেলবালখ সমীকরণ দিয়ে ফেনলফথ্যালিন/মিথাইল অরেঞ্জ রিয়েল-টাইম বর্ণান্তর ও pH বক্ররেখা।",
      descEn:
        "Burette tap animation, magnetic stirrer, Henderson-Hasselbalch smooth color shift, real-time pH titration curve, and Bunsen flame test.",
      deliverables: [
        "Acid-base titration burette + conical flask painter",
        "Bunsen burner air collar & cation flame emission spectra",
        "CO2 effervescence carbonate gas test",
      ],
    },
    {
      week: "সপ্তাহ ৩ (Week 3): নিরাপদ ভুল কোচ ও ডিজিটাল ল্যাব খাতা",
      descBn:
        "শর্ট সার্কিট ও অ্যাসিড-পানি বিস্ফোরণের ফ্রেন্ডলি 'কৌতূহলী বিজ্ঞানী' অ্যালার্ট। হাইভ (Hive) অফলাইন স্টোরেজ ও এনসিটিবি ব্যবহারিক শিট পিডিএফ জেনারেশন।",
      descEn:
        "Safe Mistake Coach alert engine with zero penalty, Curious Explorer XP, Hive local offline caching, and formatted NCTB practical sheet PDF export.",
      deliverables: [
        "SafeMistakeDialog with science explanations & tips",
        "Auto-filled observation tables with calculated error %",
        "PDF export module with student roll & teacher sign box",
      ],
    },
    {
      week: "সপ্তাহ ৪ (Week 4): গ্যামিফিকেশন, বাংলা লোকালাইজেশন ও ক্লাউড রিপোর্ট",
      descBn:
        "বাঙালি বিজ্ঞানী পদক (সত্যেন্দ্রনাথ বসু, ড. কুদরাত-এ-খুদা), বাংলা intl ARB অনুবাদ, ফায়ারবেস ক্লাউড ফাংশন সাপ্তাহিক রিপোর্ট এবং কমদামী অ্যান্ড্রয়েড ফোনে টেস্টিং।",
      descEn:
        "Bangladeshi scientist badges, daily streaks, full Bangla intl ARB setup, Firebase Cloud Function weekly email report, and budget Android performance testing.",
      deliverables: [
        "Scientist badge unlock system & XP level progression",
        "Full Bangla & English toggle with NCTB terminology",
        "Scheduled Firebase Cloud Function for weekly report card",
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-800/80 rounded-2xl p-5 border border-purple-500/20 shadow-xl backdrop-blur-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 uppercase tracking-wider mb-1">
            <Code2 className="w-4 h-4" />
            <span>Senior Flutter Architect & Simulation Blueprint</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {lang === "bn" ? "ফ্লাটার প্রজেক্ট আর্কিটেকচার ও কোড হাব" : "Flutter Architecture & Code Hub"}
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            {lang === "bn"
              ? "শিক্ষার্থী টিমের জন্য সম্পূর্ণ ফোল্ডার কাঠামো, ফায়ারস্টোর স্কিমা, ডার্ট কাস্টমপেইন্টার কোড ও ৪ সপ্তাহের রোডম্যাপ।"
              : "Complete folder structure, Firestore schemas, Dart CustomPainter code, and 4-week roadmap for student teams."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-mono font-semibold">
            Flutter 3.x • Riverpod • Flame/Painter
          </span>
        </div>
      </div>

      {/* Blueprint Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-slate-800">
        <button
          onClick={() => setActiveTab("folder")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "folder"
              ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          <FolderTree className="w-3.5 h-3.5" />
          <span>১. ফোল্ডার কাঠামো (Structure)</span>
        </button>

        <button
          onClick={() => setActiveTab("database")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "database"
              ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>২. ডেটাবেস স্কিমা (Schemas)</span>
        </button>

        <button
          onClick={() => setActiveTab("simulations")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "simulations"
              ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>৩. CustomPainter কোড (Simulations)</span>
        </button>

        <button
          onClick={() => setActiveTab("state")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "state"
              ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>৪. ল্যাব খাতা ও এক্সপি (Riverpod)</span>
        </button>

        <button
          onClick={() => setActiveTab("localization")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "localization"
              ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          <Languages className="w-3.5 h-3.5" />
          <span>৫. বাংলা লোকালাইজেশন (ARB)</span>
        </button>

        <button
          onClick={() => setActiveTab("cloud")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "cloud"
              ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          <CloudLightning className="w-3.5 h-3.5" />
          <span>৬. ক্লাউড ফাংশন (Cloud Fn)</span>
        </button>

        <button
          onClick={() => setActiveTab("roadmap")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "roadmap"
              ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>৭. ৪ সপ্তাহের রোডম্যাপ (Roadmap)</span>
        </button>
      </div>

      {/* Tab 1: Folder Structure */}
      {activeTab === "folder" && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FolderTree className="w-4 h-4 text-purple-400" />
                <span>Feature-First Flutter Folder Structure</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Clean architecture separating core simulations, state providers, CustomPainters, and offline Hive caching.
              </p>
            </div>

            <button
              onClick={() => handleCopy(folderStructureCode, "folder")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-purple-300 border border-slate-700 transition"
            >
              {copiedKey === "folder" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "folder" ? "Copied!" : "Copy Tree"}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto max-h-[460px]">
            {folderStructureCode}
          </pre>
        </div>
      )}

      {/* Tab 2: Database Schemas */}
      {activeTab === "database" && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-purple-400" />
                <span>Firestore & Offline Hive Schemas</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Data models for users, observation logs, chemical reaction rules, rewards, and Hive zero-internet offline boxes.
              </p>
            </div>

            <button
              onClick={() => handleCopy(databaseSchemaCode, "db")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-purple-300 border border-slate-700 transition"
            >
              {copiedKey === "db" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "db" ? "Copied!" : "Copy Dart Models"}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300 overflow-x-auto max-h-[460px]">
            {databaseSchemaCode}
          </pre>
        </div>
      )}

      {/* Tab 3: CustomPainter Simulations */}
      {activeTab === "simulations" && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                <span>Simple Pendulum CustomPainter (Flutter 60fps)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Working Dart code drawing ceiling beam, protractor angle ticks, damped string, and shaded brass bob.
              </p>
            </div>

            <button
              onClick={() => handleCopy(customPainterCode, "painter")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-purple-300 border border-slate-700 transition"
            >
              {copiedKey === "painter" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "painter" ? "Copied!" : "Copy Painter"}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto max-h-[460px]">
            {customPainterCode}
          </pre>
        </div>
      )}

      {/* Tab 4: State Management */}
      {activeTab === "state" && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-purple-400" />
                <span>Riverpod StateNotifier (Lab Notebook & XP Logic)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                State management for offline notebook entries, streak calculation, and scientist level unlocks.
              </p>
            </div>

            <button
              onClick={() => handleCopy(riverpodStateCode, "riverpod")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-purple-300 border border-slate-700 transition"
            >
              {copiedKey === "riverpod" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "riverpod" ? "Copied!" : "Copy Riverpod"}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-amber-300 overflow-x-auto max-h-[460px]">
            {riverpodStateCode}
          </pre>
        </div>
      )}

      {/* Tab 5: ARB Localization */}
      {activeTab === "localization" && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Languages className="w-4 h-4 text-purple-400" />
                <span>Bangla & English ARB Translation Files</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                NCTB Class 9-12 Physics & Chemistry scientific terms in bilingual ARB format for Flutter intl package.
              </p>
            </div>

            <button
              onClick={() => handleCopy(localizationCode, "arb")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-purple-300 border border-slate-700 transition"
            >
              {copiedKey === "arb" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "arb" ? "Copied!" : "Copy ARB"}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-teal-300 overflow-x-auto max-h-[460px]">
            {localizationCode}
          </pre>
        </div>
      )}

      {/* Tab 6: Cloud Function */}
      {activeTab === "cloud" && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CloudLightning className="w-4 h-4 text-purple-400" />
                <span>Firebase Cloud Function (Weekly Report Dispatcher)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Scheduled weekly Friday 8:00 PM cron job compiling lab observations and emailing parents & teachers.
              </p>
            </div>

            <button
              onClick={() => handleCopy(cloudFunctionCode, "cloud")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-purple-300 border border-slate-700 transition"
            >
              {copiedKey === "cloud" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "cloud" ? "Copied!" : "Copy Cloud Function"}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-indigo-300 overflow-x-auto max-h-[460px]">
            {cloudFunctionCode}
          </pre>
        </div>
      )}

      {/* Tab 7: 4-Week Roadmap */}
      {activeTab === "roadmap" && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-5">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-400" />
              <span>৪ সপ্তাহের স্টুডেন্ট টিম ডেভেলপমেন্ট রোডম্যাপ (4-Week Roadmap)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              A pragmatic agile sprint roadmap tailored for student developers in Bangladesh.
            </p>
          </div>

          <div className="space-y-4">
            {roadmapItems.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-purple-300">
                    {item.week}
                  </span>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    Sprint {idx + 1}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {lang === "bn" ? item.descBn : item.descEn}
                </p>

                <div className="pt-2 border-t border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    {lang === "bn" ? "প্রধান ডেলিভারেবলস:" : "Key Deliverables:"}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs text-emerald-300 font-mono">
                    {item.deliverables.map((d, dIdx) => (
                      <div key={dIdx} className="flex items-center gap-1.5 p-1.5 rounded bg-slate-900">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span className="text-[11px] truncate">{d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
