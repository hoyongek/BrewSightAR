import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {BrewAudioController} from "../Scripts/BrewAudioController"
import {BrewCuesController} from "../Scripts/BrewCuesController"
import {BrewPhase, BrewState} from "../Scripts/BrewState"
import {BrewSightLeafInteractor} from "./BrewSightLeafInteractor"

@component
export class BrewSightPhaseProgressionScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new BrewSightLeafInteractor()
    await sleep(1500)

    const cues = BrewCuesController.instance
    const audio = BrewAudioController.instance
    expect(cues !== null).toBe(true)
    expect(audio !== null).toBe(true)

    const ringObj = findSceneObjectByName("GuideRing")
    const spiralObj = findSceneObjectByName("GuideSpiral")
    const waveObj = findSceneObjectByName("GuideWave")
    const steamObj = findSceneObjectByName("GuideSteam")

    const initialChimes = audio.chimeCount
    await interactor.tapButton("StartButton", "StartRow")
    expect(BrewState.get().phase).toBe(BrewPhase.Blooming)
    expect(ringObj.enabled).toBe(true)
    expect(spiralObj.enabled).toBe(false)
    expect(audio.chimeCount).toBe(initialChimes + 1)
    expect(audio.lastChime).toBe(BrewPhase.Blooming)

    const radiusStart = cues.ringRadiusCm
    await sleep(1000)
    const radiusLater = cues.ringRadiusCm
    expect(radiusLater < radiusStart).toBe(true)

    await interactor.tapButton("NextPhaseButton", "ButtonRow")
    expect(BrewState.get().phase).toBe(BrewPhase.Pour1)
    expect(ringObj.enabled).toBe(false)
    expect(spiralObj.enabled).toBe(true)
    expect(audio.chimeCount).toBe(initialChimes + 2)
    expect(audio.lastChime).toBe(BrewPhase.Pour1)
    const spiral0 = cues.spiralPhaseRad
    await sleep(400)
    expect(cues.spiralPhaseRad > spiral0).toBe(true)

    await interactor.tapButton("SpeedButton", "ButtonRow")
    expect(BrewState.get().speed).toBe(5)

    await interactor.tapButton("NextPhaseButton", "ButtonRow")
    expect(BrewState.get().phase).toBe(BrewPhase.Pour2)
    expect(spiralObj.enabled).toBe(false)
    expect(waveObj.enabled).toBe(true)
    expect(audio.chimeCount).toBe(initialChimes + 3)
    expect(audio.lastChime).toBe(BrewPhase.Pour2)
    const wave0 = cues.wavePhaseRad
    await sleep(400)
    expect(cues.wavePhaseRad > wave0).toBe(true)

    await interactor.tapButton("NextPhaseButton", "ButtonRow")
    expect(BrewState.get().phase).toBe(BrewPhase.Finished)
    expect(waveObj.enabled).toBe(false)
    expect(steamObj.enabled).toBe(true)
    expect(audio.chimeCount).toBe(initialChimes + 4)
    expect(audio.lastChime).toBe(BrewPhase.Finished)

    const headline = interactor.readContentText("PhaseLabel")
    expect(headline.includes("Brew Complete")).toBe(true)
    expect(headline.includes("225ml")).toBe(true)
  }
}
