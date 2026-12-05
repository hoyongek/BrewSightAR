# BrewSight AR — Devpost & YouTube Submission Kit

> Ready-to-copy submission materials for **Learn AR with SPECS** (Devpost) and YouTube demo upload.

---

## 1. Devpost Form — Quick Fields

### Project Name
`BrewSight AR`

### Tagline (Elevator Pitch — max 200 chars)
`Hands-free spatial V60 pour-over guide for SPECS — floating bloom rings, spiral pour cues, left/right kettle-safe HUD, and soft phase chimes right around your dripper.`

### Built With (Tags)
`Lens Studio`, `Spectacles (SPECS)`, `TypeScript`, `Spectacles Interaction Kit (SIK)`, `Spectacles UI Kit`, `Spatial Audio`, `LEAF Testing`, `Procedural 3D Meshes`

---

## 2. Devpost Story (Copy-Paste Ready)

### Inspiration
Brewing a great V60 pour-over is a mindful, tactile ritual—but it is surprisingly awkward with a phone. Both hands are occupied holding a gooseneck kettle steady, and your eyes need to stay on the coffee bed to watch the bloom bubbles and water level. Looking away at a timer app breaks focus, and for right-handed brewers, the gooseneck kettle naturally blocks anything placed to the right of the dripper.

We designed **BrewSight AR** specifically for **SPECS** smart glasses: keeping your hands completely free, your eyes on the coffee bed, and gentle spatial cues anchored right where the pour happens.

### What it does
BrewSight AR turns your V60 brewing station into a calm, unobstructed spatial guide:

- **Ergonomic Left / Right UI Toggle:** Flip the floating control panel between `UI: Left` and `UI: Right` so right-handed (or left-handed) gooseneck kettle pours never occlude your HUD.
- **Pinch-to-Align & Lock Anchor:** Grab the base anchor handle to align the spatial guide ring with your V60 dripper, then pinch **Lock Anchor** to freeze it in 3D space.
- **Recipe Profiles & Auto-Collapsing HUD:** Choose between `15g / 225ml Standard V60` and `15g / 240ml Bright & Sweet`. Pinch **Start Brew** and the full setup panel (`16 × 12 cm`) collapses automatically into a compact peripheral HUD (`14 × 5 cm`) showing phase, timer, and target weight.
- **Spatial Pouring Cues with an Open Center View:**
  - **Blooming (0:00–0:45):** A warm terracotta ring around the dripper rim smoothly shrinks as a visual countdown—no crowded floating numbers over the grounds.
  - **Pour 1 (0:45–1:30):** A gentle animated amber spiral hovers above the rim to pace a circular center-to-outer pour.
  - **Pour 2 & Drawdown (1:30–2:30):** A steady wave cue maintains consistent flow until drawdown finishes.
  - **Finished:** Warm rising steam and a completion summary signal that your cup is ready.
- **Spatial Audio Phase Chimes:** Custom gentle chimes (`chime_bloom`, `chime_pour1`, `chime_pour2`, `chime_finish`) cue every transition so you never have to stare at the timer.
- **Stand-in ON / OFF (Real-World Overlay Mode):** Includes a toggleable virtual tabletop and ceramic V60 stand-in for Lens Studio preview; toggling **Stand-in OFF** leaves a pure transparent additive AR overlay ready to align directly over a physical V60 dripper on any kitchen counter.
- **Demo Controls:** Built-in `1× / 5×` speed toggle and `Next Phase >>` skip controls make full-cycle testing effortless.

### How we built it
- **Architecture (`Assets/Scripts/`):** Modular TypeScript components extending `BaseScriptComponent`:
  - `BrewSightMain.ts` & `BrewState.ts` — state machine, recipe definitions, timer & speed scaling.
  - `BrewStationController.ts` — pinch-and-drag anchor manipulation, Lock Anchor state, and virtual Stand-in toggle.
  - `BrewCuesController.ts` & `BrewMeshKit.ts` — procedural real-world-scale (cm) 3D meshes for the terracotta bloom ring, animated pour spiral, steady wave, and warm steam.
  - `BrewSetupPanelUI.ts`, `BrewHudPanelUI.ts`, & `BrewUIKitHelpers.ts` — Spectacles Interaction Kit (SIK) & UI Kit panels with Warm Autumn additive-safe colors (cream, bright terracotta, amber) so nothing dark disappears on SPECS's additive optics.
  - `BrewAudioController.ts` — spatial audio chime playback tied to phase transitions.
- **Automated Verification (`Assets/Tests/`):** Built 6 LEAF test scenarios (`BrewSightAnchorLockScenario`, `BrewSightRecipeCollapseScenario`, `BrewSightPhaseProgressionScenario`, `BrewSightPauseResetScenario`, `BrewSightStandInCenterScenario`, and `BrewSightIKReachScenario`) to validate core interactions and ergonomic reach in Lens Studio Preview.

### Challenges we ran into
- **Additive Display Legibility:** On SPECS's additive display, black renders transparent. We designed a Warm Autumn palette using bright cream, terracotta, and amber accents with subtle frosted backing so every label and cue stays readable without visually cluttering the coffee bed.
- **Kettle Ergonomics & Occlusion:** Real-world V60 pouring immediately showed that placing UI on the right side collides visually with a right-handed gooseneck kettle. Adding an instant `UI: Left / UI: Right` toggle solved this cleanly.
- **Keeping the Center Open:** Early prototypes risked placing status text too close to the coffee bed. Anchoring the cues strictly around/above the `13–15 cm` dripper rim while offsetting the HUD `18–22 cm` to the side preserved a completely clear view of the extraction.

### What's proven vs. what still needs physical hardware
- **Logic Proven (in Lens Studio Interactive Preview & LEAF):** Anchor placement & locking, Left/Right UI flipping, recipe selection (`15g / 240ml Bright & Sweet` and `15g / 225ml Standard V60`), setup-to-HUD collapse, full phase progression with visual cues & spatial chimes, pause/resume/reset, and Stand-in ON/OFF overlay switching.
- **Feel Unproven (needs physical SPECS hardware):** Neck comfort looking down over a full 2:30 brew, real-world optical brightness of the Warm Autumn palette against bright sunlit countertops, and real hand-tracking precision while holding a hot kettle.

### What's next
- Optional computer-vision dripper detection for automatic zero-pinch anchoring over a physical V60.
- Bluetooth smart-scale integration (e.g., Acaia / Timemore) for real-time gram-by-gram flow-rate feedback.
- Custom recipe editor and brew journal synced across sessions.

---

## 3. YouTube Upload Kit

### Video Title
`BrewSight AR — Hands-Free V60 Pour-Over Guide on SPECS (Learn AR with SPECS)`

### Video Description (Copy-Paste Ready)
```text
BrewSight AR is a hands-free spatial V60 pour-over brewing guide built for SPECS smart glasses in Lens Studio.

When you're holding a gooseneck kettle, your hands are full and your eyes belong on the coffee bed. BrewSight AR anchors gentle, additive-friendly spatial pouring cues right around your V60 dripper—with a flippable Left/Right HUD so your kettle never blocks the interface, and soft spatial chimes at every phase transition.

✨ Key Features:
• Left / Right UI Toggle — keep the HUD clear of your gooseneck kettle hand
• Pinch-to-Align & Lock Anchor — snap the guide ring to your brew station
• Recipe Profiles — including 15g / 240ml Bright & Sweet & 15g / 225ml Standard V60
• Auto-Collapsing Compact HUD — shrinks out of the way when brewing starts
• Spatial Pouring Cues — shrinking terracotta Bloom ring, amber Pour 1 spiral, steady Pour 2 wave, and rising warm steam
• Spatial Audio Chimes — gentle audio cues for every phase change
• Transparent Overlay Mode (Stand-in OFF) — ready to align directly over a physical V60 dripper

⏱️ Chapters:
0:00 Cozy V60 Setup & The Full-Hands Problem
0:12 Putting On Snap Spectacles (SPECS) & Launching BrewSight AR
0:22 Optical See-Through AR Overlay Over Real V60 Pour
1:05 Interactive Features: Left/Right UI Toggle, 15g/240ml Bright & Sweet & Full Brew Cycle
1:28 Final Cup & BrewSight AR Summary

🛠️ Built with Lens Studio, TypeScript, Spectacles Interaction Kit (SIK), UI Kit, and LEAF automated scenarios for the "Learn AR with SPECS" hackathon.

#BrewSightAR #SPECS #SnapSpectacles #LensStudio #AugmentedReality #V60 #PourOverCoffee #SpatialComputing #Devpost
```

### Video Assets & Subtitle File
- **Final 1080p Demo Video:** `devpost/brewsight-ar-demo.mp4` (clean video without burned-in captions)
- **Synchronized English Subtitles (SRT):** `devpost/brewsight-ar-demo.srt`
- **Isolated English Voiceover Track (WAV):** `devpost/brewsight-ar-voiceover.wav`
