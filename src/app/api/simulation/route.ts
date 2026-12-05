import { logServerError, serverError } from "@/lib/public-error";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({
    success: true,
    message: "Bino Lab Simulation Calculation Engine API",
    supportedExperiments: [
      {
        id: "pendulum",
        name: "Simple Pendulum (সরল দোলক)",
        formula: "T = 2π√(L/g)  =>  g = 4π²(L / T²)",
        requiredParameters: ["lengthM", "gravity"],
        optionalParameters: ["bobMassG", "amplitudeDeg"],
      },
      {
        id: "ohms_law",
        name: "Ohm's Law (ওহমের সূত্র)",
        formula: "V = IR  =>  I = V/R,  P = V × I",
        requiredParameters: ["voltageV", "resistanceOhm"],
      },
      {
        id: "titration",
        name: "Acid-Base Titration (অম্ল-ক্ষারক প্রশমন)",
        formula: "S₁V₁ / n₁ = S₂V₂ / n₂",
        requiredParameters: ["analyteVolMl", "analyteMolarity", "titrantMolarity", "addedTitrantVolMl"],
        optionalParameters: ["indicatorType"],
      },
      {
        id: "photosynthesis",
        name: "Hydrilla Photosynthesis (হাইড্রিলা সালোকসংশ্লেষণ)",
        formula: "Rate ∝ (1 / d²) × (NaHCO₃ / (NaHCO₃ + K))",
        requiredParameters: ["lampDistanceCm", "bicarbonatePercent", "isLampOn"],
      },
      {
        id: "microscope",
        name: "Compound Microscope Optics (যৌগিক অণুবীক্ষণ যন্ত্র)",
        formula: "Total Magnification = Eyepiece × Objective",
        requiredParameters: ["eyepieceMag", "objectiveMag", "coarseFocusPercent", "fineFocusPercent"],
      },
    ],
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { experimentType, params } = body;

    if (!experimentType || !params) {
      return Response.json(
        {
          success: false,
          error: "Missing experimentType or params in request body",
        },
        { status: 400 }
      );
    }

    if (experimentType === "pendulum") {
      const lengthM = Number(params.lengthM) || 0.9;
      const gravity = Number(params.gravity) || 9.789;
      const amplitudeDeg = Number(params.amplitudeDeg) || 10;

      // Small angle approximation correction if > 15 deg
      const rad = (amplitudeDeg * Math.PI) / 180;
      const smallAnglePeriod = 2 * Math.PI * Math.sqrt(lengthM / gravity);
      const correctedPeriod = smallAnglePeriod * (1 + 0.25 * Math.pow(Math.sin(rad / 2), 2));
      const frequency = 1 / correctedPeriod;

      return Response.json({
        success: true,
        experimentType: "pendulum",
        calculated: {
          periodT: Number(correctedPeriod.toFixed(4)),
          frequencyHz: Number(frequency.toFixed(4)),
          dhakaStandardG: 9.789,
          gravityUsed: gravity,
          lengthM,
          formula: "T = 2π√(L/g)",
          harmonicCorrectionApplied: amplitudeDeg > 15,
        },
      });
    }

    if (experimentType === "ohms_law") {
      const voltage = Number(params.voltageV) || 0;
      const resistance = Math.max(0.1, Number(params.resistanceOhm) || 10);
      const current = voltage / resistance;
      const powerWatts = current * voltage;
      const isShortCircuit = resistance <= 0.8 && voltage >= 6.0;

      return Response.json({
        success: true,
        experimentType: "ohms_law",
        calculated: {
          currentA: Number(current.toFixed(4)),
          resistanceOhm: resistance,
          voltageV: voltage,
          powerWatts: Number(powerWatts.toFixed(4)),
          isShortCircuit,
          warning: isShortCircuit
            ? "Short circuit detected! Thermal runaway hazard by Joule's law (H = I²Rt)."
            : null,
          bulbIntensity: Math.min(1.0, powerWatts / 30),
        },
      });
    }

    if (experimentType === "titration") {
      const vAcid = Number(params.analyteVolMl) || 10;
      const mAcid = Number(params.analyteMolarity) || 0.1;
      const mBase = Number(params.titrantMolarity) || 0.1;
      const vBase = Number(params.addedTitrantVolMl) || 0;
      const indicator = params.indicatorType || "phenolphthalein";

      const totalVol = vAcid + vBase;
      const molesAcid = vAcid * mAcid;
      const molesBase = vBase * mBase;
      const diff = molesBase - molesAcid;

      let ph = 7.0;
      if (Math.abs(diff) < 0.005) {
        ph = 7.0;
      } else if (diff < 0) {
        const concH = Math.abs(diff) / totalVol;
        ph = Math.max(1.0, -Math.log10(concH));
      } else {
        const concOH = diff / totalVol;
        const pOH = -Math.log10(concOH);
        ph = Math.min(13.0, 14.0 - pOH);
      }

      const isNeutralized = vBase >= 9.9 && vBase <= 10.3;
      const isOvershot = vBase > 14.0;

      let color = "colorless";
      if (indicator === "phenolphthalein") {
        color = ph < 8.2 ? "colorless" : ph <= 10.0 ? "pale pink" : "deep magenta";
      } else if (indicator === "methylOrange") {
        color = ph < 3.1 ? "red" : ph <= 4.4 ? "orange" : "golden yellow";
      }

      return Response.json({
        success: true,
        experimentType: "titration",
        calculated: {
          ph: Number(ph.toFixed(2)),
          solutionColor: color,
          equivalencePointVolMl: Number(((mAcid * vAcid) / mBase).toFixed(2)),
          isNeutralized,
          isOvershot,
          calculatedAcidMolarity: vBase > 0 ? Number(((mBase * vBase) / vAcid).toFixed(4)) : null,
        },
      });
    }

    if (experimentType === "photosynthesis") {
      const lampDistanceCm = Math.max(10, Number(params.lampDistanceCm) || 30);
      const bicarbonatePercent = Math.max(0, Number(params.bicarbonatePercent) || 1.0);
      const isLampOn = params.isLampOn !== false;

      if (!isLampOn || bicarbonatePercent === 0) {
        return Response.json({
          success: true,
          experimentType: "photosynthesis",
          calculated: {
            bubblesPerMinute: 0,
            oxygenEvolutionRate: "0.00 mL/hr",
            lightIntensityPercent: 0,
            limitationReason: !isLampOn ? "Light is off" : "Zero dissolved CO₂ available",
          },
        });
      }

      const lightFactor = Math.pow(25 / lampDistanceCm, 1.8);
      const co2Factor = bicarbonatePercent / (bicarbonatePercent + 0.3);
      const rate = Math.round(45 * lightFactor * co2Factor);
      const oxygenRateMlHr = (rate * 0.08 * 60) / 10;

      return Response.json({
        success: true,
        experimentType: "photosynthesis",
        calculated: {
          bubblesPerMinute: rate,
          oxygenEvolutionRate: `${oxygenRateMlHr.toFixed(2)} mL/hr`,
          lightIntensityPercent: Math.round(Math.min(100, (25 / lampDistanceCm) * 100)),
          carbonDioxideStatus: bicarbonatePercent >= 1.0 ? "Saturated" : "Limiting",
        },
      });
    }

    if (experimentType === "microscope") {
      const eyepiece = Number(params.eyepieceMag) || 10;
      const objective = Number(params.objectiveMag) || 10;
      const coarse = Number(params.coarseFocusPercent) || 50;
      const fine = Number(params.fineFocusPercent) || 50;

      const totalMag = eyepiece * objective;
      const coarseDiff = Math.abs(coarse - 50);
      const fineDiff = Math.abs(fine - 50);
      const blurAmount = objective === 10 ? coarseDiff * 0.2 + fineDiff * 0.08 : coarseDiff * 0.5 + fineDiff * 0.15;
      const isSharp = blurAmount <= 1.8;

      // Field of view in millimeters
      const fovMm = objective === 10 ? 1.8 : 0.45;

      return Response.json({
        success: true,
        experimentType: "microscope",
        calculated: {
          totalMagnification: `${totalMag}x`,
          isSharp,
          blurAmount: Number(blurAmount.toFixed(2)),
          fieldOfViewMm: fovMm,
          resolutionMicrons: objective === 10 ? 2.5 : 0.65,
        },
      });
    }

    return Response.json(
      {
        success: false,
        error: `Unsupported experimentType: ${experimentType}`,
      },
      { status: 400 }
    );
  } catch (error) {
    logServerError("Simulation failed", error);
    return serverError();
  }
}
