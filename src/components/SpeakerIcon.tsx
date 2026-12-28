type SpeakerIconProps = {
  muted?: boolean
  className?: string
}

export default function SpeakerIcon({
  muted = false,
  className = 'w-5 h-5 sm:w-6 sm:h-6 2xl:w-9 2xl:h-9',
}: SpeakerIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor" fillOpacity={0.18} />
      {muted ? (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      ) : (
        <>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </>
      )}
    </svg>
  )
}
