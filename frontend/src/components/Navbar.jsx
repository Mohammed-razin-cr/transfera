import { useState, useEffect, useRef, useId } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowUpRight,
  ChevronDown,
  Globe,
  Laptop,
  Lock,
  Menu,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wifi,
  Workflow,
  X,
} from 'lucide-react'

const useCaseItems = [
  { label: 'Phone to PC', href: '/send-files-phone-to-pc', icon: Smartphone },
  { label: 'Between Devices', href: '/transfer-files-between-devices', icon: Laptop },
  { label: 'Private Sharing', href: '/private-file-sharing', icon: Lock },
  { label: 'Browser Transfer', href: '/browser-file-transfer', icon: Globe },
  { label: 'Encrypted Transfer', href: '/encrypted-file-transfer', icon: ShieldCheck },
  { label: 'vs WeTransfer', href: '/wetransfer-alternative', icon: Sparkles },
]

const productItems = [
  { label: 'Live P2P Send', href: '/live', icon: Wifi },
  { label: 'Receive with Key', href: '/#receive', icon: Lock },
  { label: 'Features', href: '/features', internal: true, icon: Sparkles },
  { label: 'How it Works', href: '/how-it-works', internal: true, icon: Workflow },
]

function DropdownGroup({ idPrefix, label, heading, items, isWide, pathname, onNavigate }) {
  const menuId = `${idPrefix}-menu`
  const liRef = useRef(null)
  const triggerRef = useRef(null)
  const listRef = useRef(null)
  const hoverPreviewRef = useRef(false)
  const [narrowOpen, setNarrowOpen] = useState(false)
  const [wideOpen, setWideOpen] = useState(false)

  useEffect(() => {
    const submenu = listRef.current
    if (!submenu) return
    if (isWide) {
      submenu.setAttribute('popover', 'auto')
      submenu.hidden = false
      setNarrowOpen(false)
    } else {
      submenu.removeAttribute('popover')
      submenu.hidden = !narrowOpen
    }
  }, [isWide, narrowOpen])

  useEffect(() => {
    setNarrowOpen(false)
    const submenu = listRef.current
    if (isWide && submenu && submenu.matches(':popover-open') && typeof submenu.hidePopover === 'function') {
      try {
        submenu.hidePopover()
      } catch (_) { }
    }
  }, [pathname, isWide])

  const positionFallback = () => {
    const trigger = triggerRef.current
    const submenu = listRef.current
    if (!trigger || !submenu || CSS.supports('position-area', 'block-end')) return
    const tr = trigger.getBoundingClientRect()
    const sr = submenu.getBoundingClientRect()
    let top = tr.bottom + 8
    if (top + sr.height > window.innerHeight - 12 && tr.top - 8 - sr.height >= 12) {
      top = tr.top - 8 - sr.height
    }
    const left = Math.max(12, Math.min(tr.left, window.innerWidth - sr.width - 12))
    submenu.style.top = `${top}px`
    submenu.style.left = `${left}px`
  }

  const handleToggle = (e) => {
    const open = e.newState === 'open'
    setWideOpen(open)
    if (!open) hoverPreviewRef.current = false
    if (open) positionFallback()
  }

  const handleTriggerClick = (e) => {
    if (isWide) {
      if (hoverPreviewRef.current) {
        hoverPreviewRef.current = false
        e.preventDefault()
      }
      return
    }
    setNarrowOpen((prev) => !prev)
  }

  const handlePointerEnter = (e) => {
    if (!isWide) return
    if (!window.matchMedia('(hover: hover)').matches || e.pointerType === 'touch') return
    hoverPreviewRef.current = true
    const submenu = listRef.current
    const trigger = triggerRef.current
    if (submenu && trigger && typeof submenu.showPopover === 'function' && !submenu.matches(':popover-open')) {
      try {
        submenu.showPopover({ source: trigger })
      } catch (_) { }
    }
  }

  const handlePointerLeave = () => {
    if (!isWide || !hoverPreviewRef.current) return
    hoverPreviewRef.current = false
    const submenu = listRef.current
    if (submenu && typeof submenu.hidePopover === 'function' && submenu.matches(':popover-open')) {
      try {
        submenu.hidePopover()
      } catch (_) { }
    }
  }

  const handleFocusOut = (e) => {
    if (!isWide) return
    if (e.relatedTarget && liRef.current && !liRef.current.contains(e.relatedTarget)) {
      hoverPreviewRef.current = false
      const submenu = listRef.current
      if (submenu && typeof submenu.hidePopover === 'function' && submenu.matches(':popover-open')) {
        try {
          submenu.hidePopover()
        } catch (_) { }
      }
    }
  }

  const expanded = isWide ? wideOpen : narrowOpen

  return (
    <li
      ref={liRef}
      className="nav-dropdown"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onBlur={handleFocusOut}
    >
      <button
        ref={triggerRef}
        type="button"
        className="dropdown-trigger"
        aria-expanded={expanded}
        aria-controls={menuId}
        onClick={handleTriggerClick}
        {...{ popovertarget: menuId }}
      >
        <span>{label}</span>
        <ChevronDown className="dropdown-chevron h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <ul
        ref={listRef}
        id={menuId}
        className="dropdown-list"
        onToggle={handleToggle}
      >
        <li className="dropdown-heading" role="presentation">{heading}</li>
        {items.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.label}>
              {item.internal ? (
                <Link
                  to={item.href}
                  className="dropdown-item-link"
                  aria-current={pathname === item.href ? 'page' : undefined}
                  onClick={onNavigate}
                >
                  <span className="dropdown-item-icon" aria-hidden="true">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span>{item.label}</span>
                </Link>
              ) : (
                <a
                  href={item.href}
                  className="dropdown-item-link"
                  onClick={onNavigate}
                >
                  <span className="dropdown-item-icon" aria-hidden="true">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span>{item.label}</span>
                </a>
              )}
            </li>
          )
        })}
      </ul>
    </li>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [isWide, setIsWide] = useState(false)
  const [isMeasuring, setIsMeasuring] = useState(false)
  const [promoDismissed, setPromoDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('transfera_promo_ribbon_dismissed') === '1'
    } catch (_) {
      return false
    }
  })

  const { pathname } = useLocation()
  const menuId = useId()

  const headerRef = useRef(null)
  const innerRef = useRef(null)
  const menuButtonRef = useRef(null)
  const menuRef = useRef(null)
  const collapsedAtWidthRef = useRef(0)

  useEffect(() => {
    if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
      const script = document.createElement('script')
      script.src = 'https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js'
      script.crossOrigin = 'anonymous'
      document.head.appendChild(script)
    }
  }, [])

  useEffect(() => {
    let frameId = null
    const updateScrollState = () => {
      const nextScrolled = window.scrollY > 16
      setScrolled((current) => (current === nextScrolled ? current : nextScrolled))
      frameId = null
    }
    const handleScroll = () => {
      if (frameId === null) frameId = requestAnimationFrame(updateScrollState)
    }
    updateScrollState()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (frameId !== null) cancelAnimationFrame(frameId)
    }
  }, [])

  useEffect(() => {
    const header = headerRef.current
    const inner = innerRef.current
    const menu = menuRef.current
    if (!header || !inner || !menu) return undefined

    let rafId = null
    const measure = () => {
      const currentlyWide = header.classList.contains('is-wide')
      if (!currentlyWide && header.clientWidth <= collapsedAtWidthRef.current) {
        return
      }

      const wasOpen = !currentlyWide && menu.matches(':popover-open')
      header.classList.add('is-measuring')
      header.classList.add('is-wide')
      menu.removeAttribute('popover')

      const fits = inner.scrollWidth <= inner.clientWidth
      if (fits) {
        collapsedAtWidthRef.current = 0
        setIsWide(true)
      } else {
        collapsedAtWidthRef.current = header.clientWidth
        header.classList.remove('is-wide')
        menu.setAttribute('popover', 'auto')
        setIsWide(false)
        if (wasOpen && typeof menu.showPopover === 'function') {
          try {
            menu.showPopover()
          } catch (_) { }
        }
      }

      setIsMeasuring(true)
      rafId = requestAnimationFrame(() => {
        header.classList.remove('is-measuring')
        setIsMeasuring(false)
      })
    }

    const observer = new ResizeObserver(measure)
    observer.observe(header)
    observer.observe(menu)
    measure()

    const handleMenuToggle = (e) => {
      if (e.newState !== 'open' || header.classList.contains('is-wide')) return
      if (CSS.supports('position-area', 'block-end')) return
      const btn = menuButtonRef.current
      if (!btn) return
      const br = btn.getBoundingClientRect()
      const maxH = Math.max(220, window.innerHeight - br.bottom - 16)
      menu.style.insetBlockStart = `${Math.round(br.bottom + 8)}px`
      menu.style.maxBlockSize = `${maxH}px`
    }
    menu.addEventListener('toggle', handleMenuToggle)

    return () => {
      menu.removeEventListener('toggle', handleMenuToggle)
      observer.disconnect()
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  }, [])

  const closeMenus = () => {
    const menu = menuRef.current
    if (!isWide && menu && menu.matches(':popover-open') && typeof menu.hidePopover === 'function') {
      try {
        menu.hidePopover()
      } catch (_) { }
    }
  }

  useEffect(() => {
    closeMenus()
  }, [pathname, isWide])

  const dismissPromo = () => {
    setPromoDismissed(true)
    try {
      sessionStorage.setItem('transfera_promo_ribbon_dismissed', '1')
    } catch (_) { }
  }

  const headerClass = [
    'site-header',
    scrolled ? 'site-header-scrolled' : '',
    isWide ? 'is-wide' : '',
    isMeasuring ? 'is-measuring' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <header ref={headerRef} className={headerClass}>
      {/* Top Pink / Crimson / Red Gradient Announcement Ribbon */}
      {!promoDismissed && (
        <div className="promo-ribbon">
          <div className="promo-inner">
            <span className="promo-pill-solid">E2EE LIVE</span>
            <span className="promo-secondary">Transfer files directly at full speed with</span>
            <span className="promo-pill-glass font-mono text-[11px]">AES-256-GCM</span>
            <span className="promo-secondary">and zero disk storage.</span>
            <a href="/live" className="promo-pill-glass promo-pill-cta">
              <span>Start transfer</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
          <button
            type="button"
            className="promo-close"
            onClick={dismissPromo}
            aria-label="Dismiss announcement"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Main Winden-Style Header Row */}
      <div className="nav-bar">
        <div ref={innerRef} className="header-inner">
          <Link to="/" className="site-logo" aria-label="Transfera home">
            <span className="brand-seal">
              <img src="/static/logo.png" alt="" width="28" height="28" aria-hidden="true" />
            </span>
            <span>Transfera</span>
          </Link>

          <nav aria-label="Primary" className="site-nav">
            <button
              ref={menuButtonRef}
              type="button"
              className="menu-button"
              aria-controls={menuId}
              aria-label="Open navigation menu"
              {...{ popovertarget: menuId, popovertargetaction: 'toggle' }}
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span className="menu-button-label">Menu</span>
            </button>

            <ul
              ref={menuRef}
              id={menuId}
              className="site-menu"
              {...(!isWide ? { popover: 'auto' } : {})}
            >
              <DropdownGroup
                idPrefix={`${menuId}-usecases`}
                label="Use Cases"
                heading="Use Cases"
                items={useCaseItems}
                isWide={isWide}
                pathname={pathname}
                onNavigate={closeMenus}
              />
              <DropdownGroup
                idPrefix={`${menuId}-product`}
                label="Product"
                heading="Transfer Modes"
                items={productItems}
                isWide={isWide}
                pathname={pathname}
                onNavigate={closeMenus}
              />
              <li>
                <Link
                  to="/security"
                  aria-current={pathname === '/security' ? 'page' : undefined}
                >
                  Security
                </Link>
              </li>
              <li>
                <Link
                  to="/faq"
                  aria-current={pathname === '/faq' ? 'page' : undefined}
                >
                  FAQ
                </Link>
              </li>
            </ul>
          </nav>

          <div className="header-actions">
            <a href="/#receive" className="header-btn-secondary hide-xs">
              Receive
            </a>
            <a href="/live" className="header-btn-primary">
              <span>Start transfer</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
