# BrewSight AR

**Hands-free spatial V60 pour-over guide for SPECS** — built with Lens Studio for the **Learn AR with SPECS** Devpost hackathon.

BrewSight AR anchors gentle, additive-friendly spatial pouring cues directly around your V60 dripper so your hands stay free on the gooseneck kettle and your eyes stay on the coffee bed.

## Key Features

- **Left / Right UI Toggle (`UI: Left` / `UI: Right`):** Flip the floating HUD to either side of the dripper so a right- or left-handed gooseneck kettle never blocks the interface.
- **Pinch-to-Align & Lock Anchor:** Grab the base anchor handle to align the guide ring with your V60 dripper, then pinch **Lock Anchor** to freeze it in 3D space.
- **Recipe Profiles & Auto-Collapsing HUD:** Choose between `15g / 225ml Standard V60` and `15g / 240ml Bright & Sweet`. Starting the brew collapses the setup panel into a compact peripheral HUD.
- **Spatial Pouring Cues:**
  - **Blooming (`0:00–0:45`):** Shrinking terracotta rim ring.
  - **Pour 1 (`0:45–1:30`):** Animated amber spiral above the rim.
  - **Pour 2 & Drawdown (`1:30–2:30`):** Steady wave cue until drawdown finishes.
  - **Finished:** Rising warm steam and completion summary.
- **Spatial Audio Phase Chimes:** Soft phase transition chimes (`chime_bloom`, `chime_pour1`, `chime_pour2`, `chime_finish`).
- **Stand-in ON / OFF Mode:** Toggle the virtual tabletop and ceramic V60 stand-in off for a transparent additive AR overlay over a physical dripper.
- **Demo Controls:** Built-in `1× / 5×` speed toggle and `Next Phase >>` skip controls.

## Opening the Project in Lens Studio 5.25.1

1. Download and install **Lens Studio 5.25.1** (target platform: **Spectacles**).
2. Clone this repository:
   ```bash
   git clone https://github.com/hoyongek/BrewSightAR
   cd BrewSightAR
   ```
3. Launch **Lens Studio 5.25.1**, select **Open Project**, and choose `BrewSightAR.esproj` in the repository root.
4. Wait for Lens Studio to regenerate `Cache/` and resolve packages on first load.
5. Open the **Preview** panel (Spectacles) to interact with the UI, toggle `Stand-in ON / OFF`, and step through a brew cycle.

## Project Structure

- `BrewSightAR.esproj` — Lens Studio 5.25.1 project manifest (Spectacles target).
- `Assets/Scene.scene` — Main AR scene.
- `Assets/Scripts/` — Modular TypeScript components (`BrewSightMain.ts`, `BrewState.ts`, `BrewStationController.ts`, `BrewCuesController.ts`, `BrewMeshKit.ts`, `BrewSetupPanelUI.ts`, `BrewHudPanelUI.ts`, `BrewUIKitHelpers.ts`, `BrewAudioController.ts`).
- `Assets/Tests/` — 6 automated LEAF test scenarios (`BrewSightAnchorLockScenario.ts`, `BrewSightRecipeCollapseScenario.ts`, `BrewSightPhaseProgressionScenario.ts`, `BrewSightPauseResetScenario.ts`, `BrewSightStandInCenterScenario.ts`, `BrewSightIKReachScenario.ts`).
- `devpost/` — Hackathon design brief, submission copy, and subtitle files.
