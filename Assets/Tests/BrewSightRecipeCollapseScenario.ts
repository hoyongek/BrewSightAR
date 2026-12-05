import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {BrewPhase, BrewState} from "../Scripts/BrewState"
import {BrewSightLeafInteractor} from "./BrewSightLeafInteractor"

@component
export class BrewSightRecipeCollapseScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new BrewSightLeafInteractor()
    await sleep(1500)

    const setupPanel = findSceneObjectByName("SetupPanel")
    const hudPanel = findSceneObjectByName("HudPanel")
    expect(setupPanel.enabled).toBe(true)
    expect(hudPanel.enabled).toBe(false)

    await interactor.tapButton("RecipeBrightButton", "RecipeRow")
    expect(BrewState.get().recipe.totalMl).toBe(240)

    await interactor.tapButton("StartButton", "StartRow")
    expect(BrewState.get().phase).toBe(BrewPhase.Blooming)
    expect(setupPanel.enabled).toBe(false)
    expect(hudPanel.enabled).toBe(true)

    const headline = interactor.readContentText("PhaseLabel")
    expect(headline.includes("Blooming")).toBe(true)
    expect(headline.includes("45ml")).toBe(true)
  }
}
