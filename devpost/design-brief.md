---
status: approved
---

# Design brief: BrewSight AR

## The one spatial moment
While holding a gooseneck kettle with both hands to brew a V60 pour-over, the user looks down at the coffee bed and sees spatial pouring cues anchored right around the dripper—a shrinking terracotta ring for blooming, a gentle spiral for the first pour, and a steady wave for the second pour & drawdown—paired with a compact side HUD and soft phase chimes.

## Why it belongs on glasses
- Uses: shares your view, draws in the world, leaves your body free.
- Why it's better than the phone or laptop version: Both hands are busy holding the gooseneck kettle and keeping the pour stream steady. Looking at a phone screen on the table breaks focus from the real coffee bed (blooming bubbles and extraction color). SPECS keeps the visual cues in peripheral/ambient view around the dripper while leaving eyes on the coffee and hands free.

## Product or overlay
- Type: overlay (designed to sit over a real V60 dripper and server on a table, with a toggleable 3D stand-in for preview).
- What the real version would sense: A real table surface and physical V60 dripper + server position.
- Stand-in for the preview: A **Simulasi Meja Seduh (Preview Stand-in)** placed ergonomically ~60–75 cm in front of the user and slightly below eye level (seated/bar table height): a warm wood tabletop plane, a clear cylindrical glass server, a ribbed cream/terracotta ceramic V60 dripper cone on top, and a dark brown coffee bed inside. A small **Stand-in Toggle** button hides the 3D table and V60 models so the AR ring and HUD can also be used over a real table/dripper without overlapping.

## Where things live
- Where the user is looking during the main task: Slightly down at the coffee bed inside the V60 dripper (~60–75 cm away, within SPECS's 32° × 37° view), keeping the center view over the coffee bed completely open.
- **Brew Station (Stand-in + Anchor Handle):** Placed at start ~60–75 cm in front, slightly below eye level (desk/bar height, ~30–35 cm below eye level (default)); standard V60 dripper ~12 cm diameter (default) on a ~14 cm tall glass server (default) over a ~50 × 40 cm warm wood tabletop (default). Pinch-and-drag anchor handle at the station base lets the user align it and lock it in 3D space.
- **Spatial Pouring Cues (Guide Ring / Spiral / Wave / Steam):** Anchored directly around/above the V60 dripper rim (~13–15 cm diameter (default)) so the center over the coffee bed stays unobstructed.
- **Control & Status Panel (Setup → Compact HUD):** Floating slightly angled toward the user on the right (or left) side of the dripper, ~18–22 cm to the side at server-rim height. Setup panel is ~16 cm wide × 12 cm tall; collapses during brewing into a ~14 cm × 5 cm compact HUD bar. Uses a frosted dark tint backing only for contrast separation, with bright Warm Autumn additive colors—warm cream, bright terracotta, and amber/mustard—for text, icons, and borders so nothing dark disappears on SPECS's additive display.

## Hands and input
- **Reposition & Lock Anchor:** Pinch-and-drag (SIK `Interactable` / manipulate) on the anchor handle at the station base to align the guide ring with the dripper, then pinch **Lock Anchor** to freeze the station position in 3D space.
- **Recipe Selection (Setup):** Pinch on recipe profile buttons (e.g., `15g / 225ml Standard V60` or `15g / 240ml Bright & Sweet`).
- **Stand-in Toggle:** Pinch small toggle button on the panel corner to show/hide the 3D tabletop and V60 stand-in.
- **Brew Controls:** Pinch **Start** to begin brewing; during brewing, pinch **Pause / Resume** or **Reset** (and **Brew Again / Reset** on completion).
- **Demo / Testing Controls (Optional Side Controls on HUD):** Pinch **Speed Toggle (1× / 5×)** to run the 150s brew in ~30s, or pinch **Next Phase >>** to jump straight through `Blooming → Pour 1 → Pour 2 → Finished`.
- Targets are big and highlight when aimed at.
- Voice (if any) and the button that does the same job: None; all controls use standard SIK pinch buttons.

## When things show
- **Setup Panel (16 × 12 cm):** Shows before **Start** (recipe profiles, **Lock Anchor**, **Stand-in Toggle**, **Start**). Collapses automatically when **Start** is pressed, and reopens on **Reset** / **Brew Again**.
- **Compact HUD Bar (14 × 5 cm):** Shows during brewing with active phase name (e.g., `Blooming — 45ml`), elapsed/target seconds & water weight, **Pause/Resume**, **Reset**, plus **1× / 5×** and **Next Phase >>** controls. At **Finished**, shows `"Brew Complete — 2:30 / 225ml"` (or selected recipe total) and **Brew Again / Reset**.
- **Phase 1 — Blooming (0:00–0:45, target 45ml):** Terracotta ring around the dripper rim lights up and shrinks smoothly as a 45-second countdown without crowded text numbers.
- **Phase 2 — First Pour (0:45–1:30, target 135ml):** Soft animated spiral line above the dripper guides a circular center-to-outer pour motion.
- **Phase 3 — Second Pour & Drawdown (1:30–2:30, target 225ml):** Steady wave indicator up to 225ml, ending with a warm steam animation and completion state.
- **If something needs attention out of view:** Soft spatial audio chime at each phase transition so the user does not have to stare at timer numbers.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. **Anchor Placement & Lock:** The brew station (tabletop + V60 stand-in + guide ring) can be repositioned via pinch-and-drag, and after pressing **Lock Anchor**, dragging no longer moves the station.
2. **Recipe Selection & HUD Collapse:** The user can select a recipe profile (e.g., `15g / 225ml Standard V60` or `15g / 240ml Bright & Sweet`), and pressing **Start** collapses the full setup panel (16 × 12 cm) into the compact HUD bar (14 × 5 cm) showing the active phase and water target.
3. **Phase Progression (Visual & Spatial Audio):** Through the timer (or **5× Speed** / **Next Phase >>**), the 3D cues over the dripper transition across all phases—shrinking terracotta ring during Blooming (0–45s), rotating spiral during Pour 1 (45–90s), steady wave during Pour 2 (90–150s), and warm steam + summary card at Finished—accompanied by a soft chime at each phase transition.
4. **Pause, Resume, and Reset:** Pressing **Pause** freezes the timer and ring animation, **Resume** continues from the paused second, and **Reset** returns the timer to `0:00` and restores the full setup panel.
5. **Stand-in Toggle & Clear Center View:** Pressing **Stand-in Toggle** hides the 3D table and V60 models while keeping the guide ring and HUD visible, and the center area directly over the coffee bed remains open with no text blocking it.

## Out of scope
- Real-world computer vision / object recognition of physical V60 drippers, coffee beds, or Bluetooth scale weight readings.
- Voice commands or custom micro-pinch / gaze-only gestures outside standard SIK interactables.
- Saving custom user recipes or brew logs across sessions.

## Risks and open questions
- Feel unproven: comfort of looking down at the dripper over a full 2:30 pour, and real-world readability of the Warm Autumn additive colors against bright kitchen/cafe countertops on physical SPECS hardware.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
