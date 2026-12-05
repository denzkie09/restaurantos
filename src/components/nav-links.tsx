'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

type NavItem = { href: string; label: string }

export default function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname()

  return (
    <nav className="flex flex-wrap items-center gap-2">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`)

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={
              active
                ? 'inline-flex min-h-11 items-center rounded bg-black px-4 text-sm text-white'
                : 'inline-flex min-h-11 items-center rounded border px-4 text-sm'
            }
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}