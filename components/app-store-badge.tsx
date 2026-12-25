const APP_STORE_URL = 'https://apps.apple.com/us/app/id6835634839'

export function AppStoreBadge({ className = '' }: { className?: string }) {
  return (
    <a
      href={APP_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-block rounded-lg transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${className}`}
    >
      <img src="/app-store-badge.svg" alt="Download on the App Store" width={162} height={54} className="h-[54px] w-auto" />
    </a>
  )
}
