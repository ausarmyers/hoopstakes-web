export function GooglePlaySoon() {
  return (
    <div className="inline-flex h-[54px] items-center gap-2.5 rounded-lg border border-[#a6a6a6] bg-black px-3.5 text-left text-white">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 shrink-0">
        <path fill="#00C3FF" d="M3 1.8v20.4L13.2 12z" />
        <path fill="#00E676" d="M3 1.8 13.2 12l3.4-3.4z" />
        <path fill="#FF3D47" d="M3 22.2 13.2 12l3.4 3.4z" />
        <path fill="#FFCE00" d="M16.6 8.6 13.2 12l3.4 3.4 6-3.4z" />
      </svg>
      <span className="flex flex-col">
        <span className="text-[10px] font-bold uppercase leading-tight tracking-wider text-[#FF8A5C]">Coming soon</span>
        <span className="whitespace-nowrap text-lg font-semibold leading-tight">Google Play</span>
      </span>
    </div>
  )
}
