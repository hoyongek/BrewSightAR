// BrewAudioController.ts
// Owns: the soft spatial phase chimes (Blooming, Pour 1, Pour 2, Finished).
// Expects: attached to an authored object placed at the dripper; no @inputs needed.
// Must not: run the timer or drive visuals. Listens to BrewState phase changes only.

import {BrewPhase, BrewState} from "./BrewState"

@component
export class BrewAudioController extends BaseScriptComponent {
  public static instance: BrewAudioController | null = null

  @input
  @hint("Chime volume, 0..1. Kept soft on purpose.")
  chimeVolume: number = 0.55

  private state: BrewState = BrewState.get()
  private tracks: {[phase: string]: AudioTrackAsset} = {}
  private chimes: {[phase: string]: AudioComponent} = {}
  private pendingKeys: string[] = []

  // Read by tests.
  public chimeCount: number = 0
  public lastChime: string = "none"

  onAwake() {
    BrewAudioController.instance = this
    this.tracks[BrewPhase.Blooming] = requireAsset("../GeneratedSFX/chime_bloom.wav") as AudioTrackAsset
    this.tracks[BrewPhase.Pour1] = requireAsset("../GeneratedSFX/chime_pour1.wav") as AudioTrackAsset
    this.tracks[BrewPhase.Pour2] = requireAsset("../GeneratedSFX/chime_pour2.wav") as AudioTrackAsset
    this.tracks[BrewPhase.Finished] = requireAsset("../GeneratedSFX/chime_finish.wav") as AudioTrackAsset
    this.pendingKeys = [BrewPhase.Blooming, BrewPhase.Pour1, BrewPhase.Pour2, BrewPhase.Finished]

    const preloadEvent = this.createEvent("UpdateEvent")
    preloadEvent.bind(() => {
      const nextKey = this.pendingKeys.shift()
      if (!nextKey) {
        preloadEvent.enabled = false
        return
      }
      this.ensureAudioComponent(nextKey)
    })

    this.createEvent("OnStartEvent").bind(() => {
      this.state.onPhaseChanged((phase) => this.onPhase(phase))
    })
  }

  private ensureAudioComponent(key: string): AudioComponent | null {
    if (this.chimes[key]) return this.chimes[key]
    const track = this.tracks[key]
    if (!track) return null
    const audio = this.sceneObject.createComponent("Component.AudioComponent") as AudioComponent
    audio.audioTrack = track
    audio.volume = this.chimeVolume
    // World-positioned at the dripper so the cue comes from the brew station.
    audio.spatialAudio.enabled = true
    this.chimes[key] = audio
    return audio
  }

  private onPhase(phase: BrewPhase): void {
    const audio = this.ensureAudioComponent(phase)
    if (!audio) return // Setup has no chime
    audio.play(1)
    this.chimeCount++
    this.lastChime = phase
  }
}
