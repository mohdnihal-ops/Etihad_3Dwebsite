import { ChevronLeft, ChevronRight, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { EtihadCrestColorIcon } from '@/features/landing/components/EtihadBrandIcons'
import { HashLink } from '@/features/site/components/primitives'
import { BRAND_NAV, PRIMARY_NAV, type NavItem } from '@/features/site/data/navigation'

interface EtihadSidebarProps {
  activeId: NavItem['id']
}

function SidebarLink({
  item,
  active,
  collapsed,
}: {
  item: NavItem
  active: boolean
  collapsed: boolean
}) {
  const [open, setOpen] = useState(false)
  const Icon = item.icon
  const hasMenu = item.children.length > 0

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false)
      }}
    >
      <HashLink
        href={item.href}
        onNavigate={() => setOpen(false)}
        className={`w-full flex items-center rounded-[12px] text-[13px] transition-colors duration-200 ${
          collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5 text-left'
        } ${
          active
            ? 'bg-white/[0.11] text-white font-medium border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
            : 'text-white/75 hover:text-white hover:bg-white/[0.06] border border-transparent'
        }`}
      >
        <Icon
          className={`h-[16px] w-[16px] shrink-0 ${active ? 'text-white' : 'text-white/70'}`}
          strokeWidth={1.75}
        />
        <span className={collapsed ? 'sr-only' : 'truncate'}>{item.label}</span>
      </HashLink>

      {/* The padding bridges the gap, so the menu stays open on the way to it */}
      {open && (hasMenu || collapsed) && (
        <div className="absolute left-full top-0 z-50 pl-4">
          <div className="w-[216px] rounded-[20px] border border-white bg-white/85 p-2 text-[#181A1F] shadow-[0_24px_60px_-18px_rgba(15,23,42,0.4)] backdrop-blur-[28px]">
            <p className="px-3 pt-2 pb-1.5 text-[12px] font-semibold text-[#8E6936]">{item.label}</p>
            {item.children.map((link) => (
              <HashLink
                key={link.label}
                href={link.href}
                onNavigate={() => setOpen(false)}
                className="block rounded-[12px] px-3 py-2 text-[13px] font-medium text-slate-700 hover:bg-[#2A3945]/8 hover:text-[#181A1F] transition-colors"
              >
                {link.label}
              </HashLink>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function EtihadSidebar({ activeId }: EtihadSidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileMenuOpen])

  const allNavItems = [...PRIMARY_NAV, BRAND_NAV]
  const activeNav = allNavItems.find((item) => item.id === activeId) ?? PRIMARY_NAV[0]

  return (
    <>
      {/* Desktop Vertical Dark Charcoal / #2A3945 Rounded Sidebar */}
      <aside
        aria-label="Etihad primary navigation"
        className={`hidden lg:flex flex-col shrink-0 relative rounded-[24px] text-white transition-[width] duration-300 ease-out border border-white/15 shadow-[0_24px_54px_-18px_rgba(15,23,42,0.45)] z-40 lg:sticky lg:top-5 lg:h-[calc(100vh-2.5rem)] lg:max-h-[840px] lg:min-h-[640px] ${
          collapsed ? 'w-[74px]' : 'w-[178px]'
        }`}
        style={{
          background:
            'linear-gradient(180deg, #2A3945 0%, #1F2A33 18%, #181B20 48%, #14171B 100%)',
        }}
      >
        {/* Edge Collapse Toggle */}
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3 top-[60px] z-30 h-6 w-6 rounded-full bg-[#242C35] hover:bg-[#2A3945] border border-white/20 text-white/85 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.28)] transition-colors cursor-pointer"
        >
          {collapsed ? (
            <ChevronRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" />
          )}
        </button>

        {/* Brand Header */}
        <HashLink
          href="#top"
          className={`flex items-center justify-center transition-all ${
            collapsed ? 'px-2.5 pt-5 pb-3' : 'px-4 pt-5 pb-4'
          }`}
        >
          {collapsed ? (
            <EtihadCrestColorIcon className="h-10 w-10 transition-transform duration-300 hover:scale-105" />
          ) : (
            <img
              src="/images/etihad-logo.png"
              alt="Etihad Beyond Borders"
              className="h-[42px] w-auto object-contain select-none"
            />
          )}
        </HashLink>

        {collapsed && (
          <div
            aria-hidden="true"
            className="mx-auto mb-2.5 h-px w-6 bg-white/15"
          />
        )}

        {/* Primary Menu Links */}
        <nav className={`${collapsed ? 'mt-0.5' : 'mt-2'} px-2.5 space-y-1`}>
          {PRIMARY_NAV.map((item) => (
            <SidebarLink
              key={item.id}
              item={item}
              active={activeId === item.id}
              collapsed={collapsed}
            />
          ))}
        </nav>

        {/* Bottom Brand Link */}
        <div className="mt-auto px-2.5 pb-4 pt-4">
          {collapsed && (
            <div
              aria-hidden="true"
              className="mx-auto mb-3 h-px w-6 bg-white/15"
            />
          )}
          <SidebarLink
            item={BRAND_NAV}
            active={activeId === BRAND_NAV.id}
            collapsed={collapsed}
          />
        </div>
      </aside>

      {/* Mobile / Tablet Compact Dark Header + Full Navigation Drawer */}
      <div className="lg:hidden relative z-40">
        <div
          className="min-w-0 rounded-[20px] px-4 py-2.5 text-white flex items-center justify-between gap-3 border border-white/15 shadow-[0_14px_34px_-14px_rgba(15,23,42,0.4)]"
          style={{
            background: 'linear-gradient(90deg, #2A3945 0%, #181B20 100%)',
          }}
        >
          <HashLink href="#top" onNavigate={() => setMobileMenuOpen(false)} className="shrink-0">
            <img
              src="/images/etihad-logo.png"
              alt="Etihad Beyond Borders"
              className="h-8 w-auto object-contain"
            />
          </HashLink>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-white/[0.1] border border-white/15 px-3 py-1 text-[12px] font-medium text-white/90">
              {activeNav.label}
            </span>
            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.14] hover:bg-white/[0.22] border border-white/20 px-3 py-1.5 text-[12px] font-medium text-white transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-3.5 w-3.5" />
              ) : (
                <Menu className="h-3.5 w-3.5" />
              )}
              <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="mt-2 rounded-[20px] border border-white/15 p-3 text-white shadow-[0_24px_54px_-16px_rgba(15,23,42,0.5)]"
            style={{
              background: 'linear-gradient(180deg, #24313C 0%, #161A20 100%)',
            }}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {allNavItems.map((item) => {
                const Icon = item.icon
                const active = activeId === item.id
                return (
                  <HashLink
                    key={item.id}
                    href={item.href}
                    onNavigate={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 rounded-[12px] px-2.5 py-2.5 text-[12px] transition-colors ${
                      active
                        ? 'bg-white/[0.14] text-white font-medium border border-white/20'
                        : 'text-white/80 hover:text-white hover:bg-white/[0.08] border border-transparent'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[#D8B986]" strokeWidth={1.8} />
                    <span className="truncate">{item.label}</span>
                  </HashLink>
                )
              })}
            </div>
          </nav>
        )}
      </div>
    </>
  )
}
