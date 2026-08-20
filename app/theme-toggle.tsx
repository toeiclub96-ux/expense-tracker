'use client'

import { useEffect, useState } from 'react'

/* localStorage key for the theme toggle (read by app/layout.tsx pre-paint script). */
export const THEME_STORAGE_KEY = 'expense-theme'

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
    </svg>
  )
}

/* Shared theme toggle: `card` = inline in app headers, `glass` = floating over the auth gradient */
export function ThemeToggle({ variant = 'card' }: { variant?: 'card' | 'glass' }) {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    /* Initial state is already applied by the pre-paint script in layout.tsx. */
    setDark(document.documentElement.classList.contains('dark'))
  }, [])

  function toggle() {
    const next = !document.documentElement.classList.contains('dark')
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light')
    } catch {
      /* private-mode / storage full — theme still works for this session */
    }
    setDark(next)
  }

  const classes =
    variant === 'glass'
      ? 'bg-white/10 text-white ring-1 ring-white/25 backdrop-blur hover:bg-white/20'
      : 'bg-white text-slate-500 shadow-sm ring-1 ring-slate-200/80 transition hover:bg-slate-50 active:scale-95 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
      title={dark ? 'โหมดสว่าง' : 'โหมดมืด'}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${classes}`}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}
