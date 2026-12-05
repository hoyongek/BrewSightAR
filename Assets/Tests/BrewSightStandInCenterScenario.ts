import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {BrewState} from "../Scripts/BrewState"
import {BrewSightLeafInteractor} from "./BrewSightLeafInteractor"

@component
export class BrewSightStandInCenterScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new BrewSightLeafInteractor()
    await sleep(1500)

    const standIn = findSceneObjectByName("StandIn")
    const guideRing = findSceneObjectByName("GuideRing")
    const guideCues = findSceneObjectByName("GuideCues")
    const setupPanel = findSceneObjectByName("SetupPanel")
    const station = findSceneObjectByName("BrewStation")

    expect(standIn.enabled).toBe(true)
    expect(guideRing.enabled).toBe(true)

    await interactor.tapButton("StandInToggleButton", "OptionsRow")
    expect(BrewState.get().standInVisible).toBe(false)
    expect(standIn.enabled).toBe(false)
    expect(guideRing.enabled).toBe(true)
    expect(setupPanel.enabled).toBe(true)
    expect(interactor.readContentText("StandInToggleButton").includes("Off")).toBe(true)

    // Verify no Text component lives over the dripper/coffee bed area.
    expect(hasTextDescendant(guideCues)).toBe(false)
    expect(hasTextDescendant(standIn)).toBe(false)

    // Verify the panel sits to the left of the dripper rim by default, leaving the center unobstructed.
    const dripperCenterX = station.getTransform().getWorldPosition().x
    const leftPanelX = setupPanel.getTransform().getWorldPosition().x
    expect(dripperCenterX - leftPanelX).toBeGreaterThan(12)
    expect(BrewState.get().uiOnLeft).toBe(true)

    // Toggle handedness to right-side UI and verify both panels mirror symmetrically.
    await interactor.tapButton("UiSideToggleButton", "OptionsRow")
    expect(BrewState.get().uiOnLeft).toBe(false)
    expect(interactor.readContentText("UiSideToggleButton").includes("Right")).toBe(true)
    const rightPanelX = setupPanel.getTransform().getWorldPosition().x
    expect(rightPanelX - dripperCenterX).toBeGreaterThan(12)
    const hudPanel = findSceneObjectByName("HudPanel")
    expect(hudPanel.getTransform().getWorldPosition().x - dripperCenterX).toBeGreaterThan(12)
  }
}

function hasTextDescendant(root: SceneObject): boolean {
  if (root.getComponents("Component.Text").length > 0) return true
  for (let i = 0; i < root.getChildrenCount(); i++) {
    if (hasTextDescendant(root.getChild(i))) return true
  }
  return false
}
