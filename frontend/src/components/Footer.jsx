import { Link } from 'react-router-dom'
import { ArrowUp, ArrowUpRight, KeyRound, Lock } from 'lucide-react'

const navColumns = [
  {
    id: 'footer-product',
    index: '01',
    heading: 'PRODUCT',
    items: [
      { label: 'Live Transfer', href: '/live' },
      { label: 'Vault Upload', href: '/send' },
      { label: 'Features', href: '/features', internal: true },
      { label: 'How it Works', href: '/how-it-works', internal: true },
      { label: 'Security', href: '/security', internal: true },
    ],
  },
  {
    id: 'footer-guides',
    index: '02',
    heading: 'USE CASES',
    items: [
      { label: 'Phone to PC', href: '/send-files-phone-to-pc' },
      { label: 'Between Devices', href: '/transfer-files-between-devices' },
      { label: 'Private Sharing', href: '/private-file-sharing' },
      { label: 'Browser Transfer', href: '/browser-file-transfer' },
      { label: 'vs WeTransfer', href: '/wetransfer-alternative' },
    ],
  },
  {
    id: 'footer-resources',
    index: '03',
    heading: 'RESOURCES',
    items: [
      { label: 'Common FAQ', href: '/faq', internal: true },
      { label: 'Encrypted Transfer', href: '/encrypted-file-transfer' },
      { label: 'Secure Transfer', href: '/secure-file-transfer' },
      {
        label: 'GitHub',
        href: 'https://github.com/Mohammed-razin-cr/transfera',
        external: true,
      },
      {
        label: 'MIT License',
        href: 'https://github.com/Mohammed-razin-cr/transfera/blob/main/LICENSE',
        external: true,
      },
    ],
  },
]

const stackBadges = ['WebRTC Direct', 'AES-256-GCM', 'NaCl Secretbox', 'Zero Disk']

function FooterLinkItem({ item }) {
  const arrowIcon = (
    <ArrowUpRight
      className="footer-grid-arrow h-3.5 w-3.5 shrink-0 text-[#FF4D8D]"
      aria-hidden="true"
    />
  )

  if (item.internal) {
    return (
      <Link to={item.href} className="footer-grid-link group/link">
        <span>{item.label}</span>
        {arrowIcon}
      </Link>
    )
  }

  return (
    <a
      href={item.href}
      target={item.external ? '_blank' : undefined}
      rel={item.external ? 'noopener noreferrer' : undefined}
      className="footer-grid-link group/link"
    >
      <span>{item.label}</span>
      {arrowIcon}
    </a>
  )
}

export default function Footer() {
  const scrollToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <footer className="relative border-t border-[#27272A] bg-[#09090B]">
      {/* Subtle pink/crimson top border sheen matching navbar accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F00064]/55 to-transparent"
      />

      <div className="section-container">
        <div className="section-inner border-x border-[#27272A]">
          {/* Architectural Divided Grid Footer */}
          <div className="grid grid-cols-1 divide-y divide-[#27272A] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Brand & Primary Action Cell */}
            <div className="relative flex min-w-0 flex-col justify-between gap-8 overflow-hidden p-6 sm:p-8 lg:col-span-5 lg:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full"
                style={{
                  background: 'radial-gradient(circle, rgba(240, 0, 100, 0.08) 0%, transparent 70%)',
                }}
              />

              <div className="relative flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/"
                  className="inline-flex min-h-[38px] w-fit items-center gap-2.5"
                  aria-label="Transfera home"
                >
                  <img
                    src="/static/logo.png"
                    alt=""
                    width="28"
                    height="28"
                    aria-hidden="true"
                    className="h-7 w-7 object-contain"
                  />
                  <span className="brand-wordmark text-lg text-[#F4F4F5]">
                    Transfera
                  </span>
                </Link>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#27272A] bg-[#111114] px-2.5 py-1 text-[11px] font-medium text-[#D4D4D8]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.7)]" aria-hidden="true" />
                  <span>Gateway active</span>
                </span>
              </div>

              <div className="relative space-y-4">
                <p className="font-display max-w-sm text-2xl font-semibold leading-tight tracking-tight text-[#F4F4F5] sm:text-[1.6875rem]">
                  Direct encrypted transfers. Zero server storage.
                </p>
                <p className="max-w-sm text-sm leading-relaxed text-[#A1A1AA]">
                  End-to-end browser file and clipboard sharing powered by WebRTC DataChannel, hardware AES-256-GCM, and ephemeral NaCl keys.
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <a href="/live" className="footer-cta-primary">
                    <span>Start transfer</span>
                    <ArrowUpRight
                      className="footer-grid-cta-arrow h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                  </a>
                  <a href="/#receive" className="footer-cta-secondary">
                    <KeyRound className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                    <span>Receive with key</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Divided Navigation Cells */}
            <nav
              aria-label="Footer"
              className="grid min-w-0 grid-cols-1 divide-y divide-[#27272A] sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-7"
            >
              {navColumns.map((column) => (
                <div
                  key={column.id}
                  className="flex min-w-0 flex-col gap-4 p-6 transition-colors duration-200 hover:bg-[#111114]/60 sm:p-7 lg:p-9"
                >
                  <h2
                    id={column.id}
                    className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#94949E]"
                  >
                    <span className="text-[#FF4D8D]" aria-hidden="true">{column.index}</span>
                    <span>{column.heading}</span>
                  </h2>
                  <ul aria-labelledby={column.id} className="space-y-1">
                    {column.items.map((item) => (
                      <li key={item.label}>
                        <FooterLinkItem item={item} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Encryption Bar */}
      <div className="border-t border-[#27272A] bg-[#070709]">
        <div className="section-container">
          <div className="section-inner flex flex-col items-start justify-between gap-4 border-x border-[#27272A] px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] text-xs text-[#94949E] sm:px-8 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1.5 text-[#D4D4D8]">
                <Lock className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                <span>© 2026 Transfera</span>
              </span>
              <span className="text-[#3F3F46]" aria-hidden="true">·</span>
              <span>Open-source MIT software</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ul className="flex flex-wrap items-center gap-1.5" aria-label="Supported protocols">
                {stackBadges.map((badge) => (
                  <li
                    key={badge}
                    className="rounded-md border border-[#27272A] bg-[#111114] px-2 py-0.5 font-mono text-[11px] text-[#A1A1AA]"
                  >
                    {badge}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={scrollToTop}
                className="footer-top-btn"
                aria-label="Back to top"
              >
                <span>Top</span>
                <ArrowUp className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
