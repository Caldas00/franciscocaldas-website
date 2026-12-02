"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Stickman from "../../components/stickman"
import CursorTrail from "../../components/cursor-trail"
import HelpOverlay from "../../components/help-overlay"
import ScrollToTop from "../../components/scroll-to-top"

export default function YoloLigaPage() {
  const [secondaryColor, setSecondaryColor] = useState("#4A6FA5")
  const [colorIndex, setColorIndex] = useState(0)
  const [showHelp, setShowHelp] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [isLightMode, setIsLightMode] = useState(true)

  const colors = ["#7399C6", "#FFB366", "#98D8A8", "#F08BA0"]
  const lightModeColors = ["#4A6FA5", "#CC8A3D", "#5A9B6B", "#C94F6D"]
  const pipelineStats = [
    { value: "17", label: "Sponsor brands", detail: "Custom YOLO26-L classes" },
    { value: "2 fps", label: "Video sampling", detail: "Frame extraction rate" },
    { value: "10 fps", label: "Pitch tracking", detail: "Optional calibration stage" },
    { value: "1 sec", label: "Calibration cadence", detail: "Keyframes, approximately" },
  ]
  const reportedScores = [
    { label: "Precision", value: "0.88", percent: 88 },
    { label: "Recall", value: "0.87", percent: 87 },
    { label: "mAP50", value: "0.92", percent: 92 },
  ]
  const calibrationStats = [
    { value: "6,263", label: "Frames analysed" },
    { value: "50.15%", label: "Frames with valid calibration" },
    { value: "1.45 px", label: "Median reprojection error" },
    { value: "93%", label: "Open-play coverage reported" },
  ]

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const cycleColor = () => {
    const nextIndex = (colorIndex + 1) % colors.length
    setColorIndex(nextIndex)
    setSecondaryColor(isLightMode ? lightModeColors[nextIndex] : colors[nextIndex])
  }

  const toggleLightMode = () => {
    const newMode = !isLightMode
    setIsLightMode(newMode)
    setSecondaryColor(newMode ? lightModeColors[colorIndex] : colors[colorIndex])
  }

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "c") {
        cycleColor()
      } else if (e.key === "?") {
        setShowHelp(!showHelp)
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [colorIndex, showHelp, isLightMode])

  const bgColor = isLightMode ? "#f5f5f5" : "#000000"
  const textColor = isLightMode ? "#1a1a1a" : "#ffffff"
  const borderColor = isLightMode ? "#1a1a1a" : "#ffffff"

  return (
    <div
      className="min-h-screen relative overflow-x-hidden transition-colors duration-300"
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      {!isMobile && <CursorTrail isLightMode={isLightMode} />}
      <Stickman
        secondaryColor={secondaryColor}
        onColorCycle={cycleColor}
        isLightMode={isLightMode}
        onToggleLightMode={toggleLightMode}
      />
      {!isMobile && <HelpOverlay isVisible={showHelp} />}
      <ScrollToTop secondaryColor={secondaryColor} />

      <div className="pt-24 px-4 pb-16 animate-fade-in">
        <div className="max-w-4xl mx-auto">
          {/* Back link */}
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 mb-8 text-sm uppercase font-bold opacity-80 hover:opacity-100 transition-opacity"
          >
            <span>←</span> Back to Projects
          </Link>

          {/* Project Title */}
          <div className="mb-8">
            <h1
              className="text-[clamp(1.5rem,9vw,3.75rem)] font-black uppercase tracking-tight mb-3"
              style={{ color: secondaryColor }}
            >
              SponsorLens
            </h1>
            <h2 className="text-xl sm:text-2xl font-bold opacity-90">Sponsor Visibility Analysis in Football Broadcasts</h2>
          </div>

          {/* Video Demo */}
          <div className="mb-8 border-2 p-1" style={{ borderColor: secondaryColor }}>
            <video className="w-full h-auto block" autoPlay loop muted playsInline controls preload="auto">
              <source src="/sponsorlens-demo.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>

          <div className="space-y-6 mb-12">
            <p className="text-base sm:text-lg leading-relaxed">
              SponsorLens is a local Python pipeline for analysing sponsor visibility in football broadcasts. It combines logo detections with visual, temporal, audio, and optional pitch-geometry context to help assess when and how sponsors appear on screen.
            </p>
            <p className="text-base sm:text-lg leading-relaxed">
              Analysis can run logo detection directly with the current model or import detections from the earlier tool and enrich them. The match report below used the second route: its logo detections came from the legacy tool, while SponsorLens added people, scene, and OCR analysis. It is not evidence that the current logo model was run on that match.
            </p>
          </div>

          <section className="mb-8" aria-labelledby="pipeline-stats-title">
            <h3 id="pipeline-stats-title" className="text-xl font-black uppercase tracking-wide mb-4">
              Pipeline at a glance
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {pipelineStats.map((stat) => (
                <div
                  key={stat.label}
                  className="border-2 p-4 sm:p-5"
                  style={{ borderColor: secondaryColor, backgroundColor: isLightMode ? "#ffffff" : "#101010" }}
                >
                  <div className="text-3xl sm:text-4xl font-black tracking-tight" style={{ color: secondaryColor }}>
                    {stat.value}
                  </div>
                  <div className="mt-2 text-xs sm:text-sm font-black uppercase">{stat.label}</div>
                  <div className="mt-1 text-xs opacity-70">{stat.detail}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid lg:grid-cols-2 gap-6 mb-8" aria-label="Reported model and calibration results">
            <div className="border-2 p-5 sm:p-6" style={{ borderColor: borderColor }}>
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-xl font-black uppercase" style={{ color: secondaryColor }}>
                    Reported model scores
                  </h3>
                  <p className="text-xs opacity-70 mt-1">Test-set figures from project documents</p>
                </div>
                <span className="text-xs uppercase font-bold border px-2 py-1" style={{ borderColor: secondaryColor, color: secondaryColor }}>
                  YOLO26-L
                </span>
              </div>
              <div className="space-y-4">
                {reportedScores.map((score) => (
                  <div key={score.label}>
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="text-sm font-bold">{score.label}</span>
                      <span className="text-lg font-black" style={{ color: secondaryColor }}>
                        {score.value}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: `${secondaryColor}25` }}>
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${score.percent}%`, backgroundColor: secondaryColor }}
                        role="img"
                        aria-label={`${score.label}: ${score.value}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-xs leading-relaxed opacity-70">
                Reported metrics, not independently reproduced. They describe the test set and do not measure the match report below.
              </p>
            </div>

            <div className="border-2 p-5 sm:p-6" style={{ borderColor: borderColor }}>
              <div className="mb-5">
                <h3 className="text-xl font-black uppercase" style={{ color: secondaryColor }}>
                  Calibration snapshot
                </h3>
                <p className="text-xs opacity-70 mt-1">One match · working image size 960 × 540</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {calibrationStats.map((stat) => (
                  <div key={stat.label} className="border p-3 sm:p-4" style={{ borderColor: `${borderColor}55` }}>
                    <div className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: secondaryColor }}>
                      {stat.value}
                    </div>
                    <div className="mt-1 text-xs leading-snug opacity-80">{stat.label}</div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed opacity-70">
                Calibration covered about half the broadcast; 93% refers to open-play shots in the project status report.
              </p>
            </div>
          </section>

          <div className="border p-6 mb-8" style={{ borderColor: borderColor }}>
            <h3 className="text-2xl font-black uppercase mb-6" style={{ color: secondaryColor }}>
              Video and Detection Pipeline
            </h3>
            <div className="space-y-6 text-sm sm:text-base leading-relaxed opacity-90">
              <div>
                <h4 className="font-bold mb-2">Video and audio</h4>
                <p>
                  ffprobe reads video metadata and ffmpeg samples frames at 2 fps in batches with prefetching, with an OpenCV fallback. Audio is converted to mono and summarised as RMS energy in 0.5-second windows. Segment data is stored in Parquet and JSON.
                </p>
              </div>
              <div>
                <h4 className="font-bold mb-2">Sponsor logo detection</h4>
                <p>
                  The configured custom detector is YOLO26-L with 17 brands, an image size of 1280, an initial confidence threshold of 0.25, IoU of 0.7, and batches of four. The pipeline also accepts detections exported by the first-generation tool.
                </p>
                <p className="mt-2">
                  Training records describe a pretrained YOLO26-L model trained for 150 epochs at 1536 px with batch size 16. Project documents report precision 0.88, recall 0.87, and mAP50 0.92 on a test set; these are reported figures, not independently reproduced results. The training dataset was not available for inspection.
                </p>
              </div>
              <div>
                <h4 className="font-bold mb-2">Visual and text context</h4>
                <ul className="list-disc pl-6 space-y-2">
                  <li>YOLO26n-seg detects people and estimates how much they occlude an area; it segments people, not sponsor logos.</li>
                  <li>OpenCLIP ViT-B/32 with LAION-2B weights classifies scenes using zero-shot prompts for match play, close-ups, crowds, aerial views, and broadcast graphics. It is optional and analysis continues if its model cannot be loaded.</li>
                  <li>Shot type combines scene probabilities with people count and height, and the amount of green in the frame.</li>
                  <li>RapidOCR/PP-OCR reads the match clock and score every five seconds and checks uncertain logo detections against brand keywords. Repeated readings confirm score changes; OCR filters logo detections rather than replacing the logo detector.</li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-2">Exposure events and quality</h4>
                <p>
                  The event engine separates broadcast graphics from stadium appearances, groups detections by brand and frame, and joins appearances separated by up to one second. Appearances shorter than one second are marked brief rather than counted as exposure. Sharpness, people-based occlusion, scoreboard changes, and audio peaks add context.
                </p>
                <p className="mt-2">
                  A configurable Visibility Quality Score combines size, position, sharpness, unobstructed area, and exclusivity. It is a project heuristic, not a measure validated by attention studies.
                </p>
              </div>
            </div>
          </div>

          <div className="border p-6 mb-8" style={{ borderColor: borderColor }}>
            <h3 className="text-2xl font-black uppercase mb-6" style={{ color: secondaryColor }}>
              Optional Pitch Calibration and Tracking
            </h3>
            <div className="space-y-4 text-sm sm:text-base leading-relaxed opacity-90">
              <p>
                Calibration is a separate, optional stage. It uses the PnLCalib HRNet-W48 keypoint network with the MV weights; line detection is disabled. From detected pitch points, SponsorLens estimates an image-to-pitch homography using normalized DLT, adaptive RANSAC, and Levenberg–Marquardt refinement, then estimates an approximate camera. For shots assigned to the same fixed camera, it can jointly estimate a shared camera centre and per-frame rotation and zoom.
              </p>
              <p>
                Shi–Tomasi features and pyramidal KLT with forward–backward checks estimate camera motion at about 10 fps. Homographies use RANSAC; calibration runs about once per second and after cuts, and KLT can propagate it for up to four seconds. Detected pitch-side boards can be followed and short YOLO misses filled for up to two seconds when the board remains visible. This is not a generic tracker for every logo throughout the analysis.
              </p>
              <p>
                When geometry is usable, the system projects a board onto the pitch, assigns a zone and row, and estimates its visible length, height, and area in square metres. Elevated boards use an assumed height of 0.9 m; geometrically incompatible detections may be excluded.
              </p>
            </div>
          </div>

          <div className="border p-6 mb-8" style={{ borderColor: borderColor }}>
            <h3 className="text-2xl font-black uppercase mb-6" style={{ color: secondaryColor }}>
              Results and Scope
            </h3>
            <div className="space-y-4 text-sm sm:text-base leading-relaxed opacity-90">
              <p>
                The saved calibration artefact for this match records 6,263 analysed frames. Calibration was valid for 50.15% of sampled frames, with a 1.45 px median reprojection error on keyframes accepted at a working resolution of 960×540. The project status reports coverage of about half the broadcast and 93% of open-play shots; calibration is not expected to work when the pitch is out of view. These are results from one match, not a general performance guarantee.
              </p>
              <p>
                The analysed artefact covers only the second half of one match. The model covers 17 brands, new creatives may require retraining, and 2 fps sampling can miss small or blurred logos. Scoreboard reading was validated for the Sport TV/Liga Portugal graphics. No manual reference count was made for this match, so its detection accuracy has not been independently measured.
              </p>
            </div>
          </div>

          <div className="border p-6 mb-8" style={{ borderColor: borderColor }}>
            <h3 className="text-2xl font-black uppercase mb-6" style={{ color: secondaryColor }}>
              Project Lineage
            </h3>
            <ul className="list-disc pl-6 space-y-3 text-sm sm:text-base leading-relaxed opacity-90">
              <li>The current project is the local Python analysis pipeline described above.</li>
              <li>
                <span className="font-bold">excel-creator</span> is the earlier tool that ran YOLO on video and calculated box attributes. Its exported detections can be imported; this is distinct from temporal tracking.
              </li>
              <li>
                <span className="font-bold">PnLCalib</span> supplies the keypoint and line networks and weights integrated into calibration; those original networks are not claimed as SponsorLens-developed.
              </li>
              <li>
                A separate older <span className="font-bold">sponsorlens</span> prototype used FastAPI, Celery/Redis, PostgreSQL, and Docker Compose with a basic YOLO worker. It was identified as disconnected from the current pipeline and has not been verified as its production architecture.
              </li>
            </ul>
          </div>

          {/* Sample Output */}
          <div className="border p-6" style={{ borderColor: borderColor }}>
            <h3 className="text-2xl font-black uppercase mb-6" style={{ color: secondaryColor }}>
              Match Report
            </h3>
            <p className="text-sm sm:text-base leading-relaxed opacity-90 mb-6">
              Frame-by-frame report for the second half of Sporting CP vs. AFS (Liga Portugal Betclic, Matchday 14, 14 December 2025). Logo detections were imported from the earlier tool; SponsorLens added people, scene, and OCR enrichment. The detections were also corrected for a known stride offset in the first tool.
            </p>
            <a
              href="/2526_LIGAPORTUGALBETCLIC_J14_SPORTINGCP-AFS_14122025_2P_analysis.xlsx"
              download="SponsorLens_SportingCP-AFS_analysis.xlsx"
              className="inline-flex items-center gap-3 border-2 px-6 py-3 text-sm uppercase font-bold hover:opacity-70 transition-opacity"
              style={{ borderColor: secondaryColor, color: secondaryColor }}
            >
              <span>↓</span> Download Analysis (XLSX, 7.6 MB)
            </a>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-8 px-4 border-t" style={{ borderColor: borderColor }}>
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-sm opacity-80">&copy; 2025 Francisco Caldas. All rights reserved.</div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
      `}</style>
    </div>
  )
}
