import { useState } from 'react'
import { isMuted, toggleMuted } from '../engine/audio'
import SpeakerIcon from './SpeakerIcon'

export default function MuteButton() {
  const [muted, setMuted] = useState(isMuted)

  return (
    <button
      type="button"
      onClick={() => setMuted(toggleMuted())}
      aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
      title={muted ? 'Nyalakan suara' : 'Matikan suara'}
      className={`rounded-full bg-white p-2 sm:p-2.5 2xl:p-4 shadow-sm hover:shadow-md active:scale-95 transition-all flex items-center justify-center ${
        muted ? 'text-gray-400' : 'text-gray-700'
      }`}
    >
      <SpeakerIcon muted={muted} />
    </button>
  )
}
