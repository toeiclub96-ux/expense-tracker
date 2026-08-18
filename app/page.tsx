'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

type Transaction = {
  id: number
  user_id: string
  date: string
  amount: number
  category: string
  note: string | null
  created_at: string
}

const categories = [
  'อาหาร',
  'เดินทาง',
  'ช้อปปิ้ง',
  'บิล/ค่าสาธารณูปโภค',
  'สุขภาพ',
  'อื่น ๆ',
]

const pad = (value: number) => String(value).padStart(2, '0')

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`

const monthKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}`

const money = (amount: number) =>
  `\u0E3F${amount.toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

/* =========================================================
   AUTH SCREEN
========================================================= */

function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return

    setLoading(true)
    setError('')
    setMessage('')

    try {
      const result = mode === 'login'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password })

      if (result.error) throw result.error

      if (mode === 'login') {
        setMessage('เข้าสู่ระบบสำเร็จ')
      } else if (result.data.session) {
        setMessage('สมัครสมาชิกและเข้าสู่ระบบสำเร็จ')
      } else {
        setMessage('สมัครสมาชิกสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี')
      }
    } catch (error) {
      console.error('Authentication error:', error)
      setError(error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ')
    } finally {
      setLoading(false)
    }
  }

  function toggleMode() {
    setMode((current) => current === 'login' ? 'signup' : 'login')
    setError('')
    setMessage('')
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 px-4 py-6 sm:px-6 lg:flex lg:items-center lg:justify-center lg:py-10">
      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-2xl lg:grid-cols-2">
        <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-7 text-white sm:p-10 lg:min-h-[680px] lg:p-12">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-fuchsia-300/20 blur-3xl" />

          <div className="relative flex h-full flex-col justify-between gap-16">
            <div>
              <div className="mb-10 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-lg font-black backdrop-blur">
                  {"\u0E3F"}
                </div>
                <span className="text-lg font-black tracking-wide">EXPENSE TRACKER</span>
              </div>

              <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-blue-100">การเงินส่วนบุคคล</p>
              <h1 className="max-w-lg text-4xl font-black leading-tight sm:text-5xl">
                ควบคุมการเงินของคุณ
                <span className="mt-2 block text-blue-100">วันละนิดอย่างเป็นระบบ</span>
              </h1>
              <p className="mt-6 max-w-md text-base leading-7 text-blue-100">
                บันทึกรายจ่าย วางแผนงบประมาณ และติดตามการใช้เงินของคุณได้ง่ายในแดชบอร์ดเดียว
              </p>
            </div>

            <div className="space-y-3 text-sm text-blue-50">
              {['บันทึกรายจ่ายได้อย่างรวดเร็ว', 'ติดตามงบประมาณรายเดือน', 'ข้อมูลส่วนตัวปลอดภัยด้วย Supabase'].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15">✓</span>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center bg-white p-6 sm:p-10 lg:min-h-[680px] lg:p-12">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <p className="text-sm font-black tracking-widest text-indigo-600">EXPENSE TRACKER</p>
            </div>

            <div className="mb-8">
              <p className="mb-2 text-sm font-bold text-indigo-600">{mode === 'login' ? 'ยินดีต้อนรับกลับ' : 'เริ่มต้นใช้งาน'}</p>
              <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                {mode === 'login' ? 'เข้าสู่ระบบ 👋' : 'สร้างบัญชีของคุณ'}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {mode === 'login' ? 'เข้าสู่ระบบเพื่อดูและจัดการรายจ่ายของคุณ' : 'เริ่มต้นจัดการรายจ่ายของคุณอย่างเป็นระบบ'}
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <label htmlFor="email" className="block text-sm font-bold text-slate-700">
                อีเมล
                <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" inputMode="email" placeholder="you@example.com" className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100" />
              </label>

              <label htmlFor="password" className="block text-sm font-bold text-slate-700">
                รหัสผ่าน
                <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="กรอกรหัสผ่าน" className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100" />
              </label>

              <button type="submit" disabled={loading} className="min-h-12 w-full rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-4 py-3 font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? 'กำลังดำเนินการ...' : mode === 'login' ? 'เข้าสู่ระบบ' : 'สร้างบัญชี'}
              </button>
            </form>

            {error && <div className="mt-5 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm leading-6 text-rose-700">{error}</div>}
            {message && <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm leading-6 text-emerald-700">{message}</div>}

            <div className="mt-8 border-t border-slate-100 pt-6 text-center">
              <p className="text-sm text-slate-500">{mode === 'login' ? 'ยังไม่มีบัญชี?' : 'มีบัญชีอยู่แล้ว?'}</p>
              <button type="button" onClick={toggleMode} className="mt-2 min-h-11 font-bold text-indigo-600 transition hover:text-purple-600">
                {mode === 'login' ? 'สร้างบัญชีใหม่' : 'กลับไปเข้าสู่ระบบ'}
              </button>
            </div>

            <p className="mt-8 text-center text-xs leading-5 text-slate-400">
              ข้อมูลทางการเงินของคุณได้รับการปกป้องด้วย Supabase Authentication และ RLS
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

/* =========================================================
   CALENDAR APP
========================================================= */

function CalendarApp({ user }: { user: User }) {
  const today = new Date()

  const [month, setMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  )

  const [transactions, setTransactions] = useState<
    Transaction[]
  >([])

  const [form, setForm] = useState({
    date: dateKey(today),
    amount: '',
    category: categories[0],
    note: '',
  })

  const [editingId, setEditingId] = useState<number | null>(
    null,
  )

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [message, setMessage] = useState('')

  const [budget, setBudget] = useState('')
  const [budgetDraft, setBudgetDraft] = useState('')

  const [selectedDate, setSelectedDate] = useState(
    dateKey(today),
  )

  const range = useMemo(
    () => ({
      start: `${month.getFullYear()}-${pad(
        month.getMonth() + 1,
      )}-01`,
      end: dateKey(
        new Date(
          month.getFullYear(),
          month.getMonth() + 1,
          0,
        ),
      ),
    }),
    [month],
  )

  const selectedTransactions = transactions.filter(
    (transaction) => transaction.date === selectedDate,
  )

  const totals = transactions.reduce<Record<string, number>>(
    (result, transaction) => {
      result[transaction.date] =
        (result[transaction.date] || 0) +
        Number(transaction.amount)

      return result
    },
    {},
  )

  const totalMonth = transactions.reduce(
    (sum, transaction) =>
      sum + Number(transaction.amount),
    0,
  )

  const budgetNumber = Number(budget) || 0

  const usage =
    budgetNumber > 0
      ? (totalMonth / budgetNumber) * 100
      : 0

  const progress = Math.min(usage, 100)

  const progressClass =
    usage > 100
      ? 'bg-rose-500'
      : usage > 80
        ? 'bg-orange-400'
        : 'bg-emerald-500'

  /* ---------------------------------------------------------
     LOAD BUDGET
  --------------------------------------------------------- */

  useEffect(() => {
    const key = `expense-budget:${user.id}:${monthKey(
      month,
    )}`

    const stored =
      typeof window !== 'undefined'
        ? localStorage.getItem(key) || ''
        : ''

    setBudget(stored)
    setBudgetDraft(stored)
  }, [user.id, month])

  /* ---------------------------------------------------------
     FETCH TRANSACTIONS
     IMPORTANT:
     Never fetch until user/session exists.
  --------------------------------------------------------- */

  useEffect(() => {
    let active = true

    async function loadTransactions() {
      /*
       * HARD GUARD
       */
      if (!user?.id) {
        if (active) {
          setTransactions([])
          setLoading(false)
        }

        return
      }

      setLoading(true)
      setMessage('')

      try {
        /*
         * Check Supabase Session again before querying.
         */
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession()

        if (sessionError) {
          throw sessionError
        }

        /*
         * Session expired / logout happened.
         */
        if (!session?.user?.id) {
          if (active) {
            setTransactions([])
            setLoading(false)
          }

          return
        }

        const currentUserId = session.user.id

        /*
         * Fetch only current user's data.
         */
        const { data, error } = await supabase
          .from('transactions')
          .select(
            'id,user_id,date,amount,category,note,created_at',
          )
          .eq('user_id', currentUserId)
          .gte('date', range.start)
          .lte('date', range.end)
          .order('date')
          .order('created_at', {
            ascending: false,
          })

        if (error) {
          throw error
        }

        if (active) {
          setTransactions(
            (data ?? []) as Transaction[],
          )
        }
      } catch (error) {
        console.error(
          'Failed to load transactions:',
          error,
        )

        if (active) {
          setTransactions([])
          setMessage(
            'โหลดรายการรายจ่ายไม่สำเร็จ',
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadTransactions()

    return () => {
      active = false
    }
  }, [user?.id, range.start, range.end])

  /* ---------------------------------------------------------
     KEEP SELECTED DATE IN CURRENT MONTH
  --------------------------------------------------------- */

  useEffect(() => {
    if (
      selectedDate < range.start ||
      selectedDate > range.end
    ) {
      setSelectedDate(range.start)
    }
  }, [range.start, range.end, selectedDate])

  /* ---------------------------------------------------------
     SAVE / UPDATE
  --------------------------------------------------------- */

  async function saveTransaction(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (saving) return

    /*
     * Guard before write.
     */
    if (!user?.id) {
      setMessage(
        'กรุณาเข้าสู่ระบบก่อนบันทึกรายจ่าย',
      )

      return
    }

    setSaving(true)
    setMessage('')

    try {
      const payload = {
        date: form.date,
        amount: Number(form.amount),
        category: form.category,
        note: form.note.trim() || null,
      }

      let result

      if (editingId !== null) {
        result = await supabase
          .from('transactions')
          .update(payload)
          .eq('id', editingId)
          .eq('user_id', user.id)
      } else {
        result = await supabase
          .from('transactions')
          .insert({
            ...payload,
            user_id: user.id,
          })
      }

      if (result.error) {
        throw result.error
      }

      setMessage(
        editingId !== null
          ? 'แก้ไขรายการแล้ว ✓'
          : 'บันทึกรายการแล้ว ✓',
      )

      setEditingId(null)

      setForm((current) => ({
        ...current,
        amount: '',
        note: '',
      }))

      setSelectedDate(form.date)

      /*
       * Refresh current month.
       */
      const { data, error } = await supabase
        .from('transactions')
        .select(
          'id,user_id,date,amount,category,note,created_at',
        )
        .eq('user_id', user.id)
        .gte('date', range.start)
        .lte('date', range.end)
        .order('date')
        .order('created_at', {
          ascending: false,
        })

      if (!error) {
        setTransactions(
          (data ?? []) as Transaction[],
        )
      }
    } catch (error) {
      console.error(
        'Save transaction failed:',
        error,
      )

      setMessage(
        error instanceof Error
          ? error.message
          : 'บันทึกรายการไม่สำเร็จ',
      )
    } finally {
      setSaving(false)
    }
  }

  /* ---------------------------------------------------------
     DELETE
  --------------------------------------------------------- */

  async function deleteTransaction(id: number) {
    if (!user?.id) return

    const confirmed = window.confirm(
      'ยืนยันการลบรายการนี้หรือไม่?',
    )

    if (!confirmed) return

    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      setMessage(error.message)
      return
    }

    setTransactions((current) =>
      current.filter(
        (transaction) => transaction.id !== id,
      ),
    )

    setMessage('ลบรายการแล้ว ✓')
  }

  /* ---------------------------------------------------------
     EDIT
  --------------------------------------------------------- */

  function editTransaction(transaction: Transaction) {
    setEditingId(transaction.id)

    setForm({
      date: transaction.date,
      amount: String(transaction.amount),
      category: transaction.category,
      note: transaction.note || '',
    })

    setSelectedDate(transaction.date)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  /* ---------------------------------------------------------
     BUDGET
  --------------------------------------------------------- */

  function saveBudget() {
    if (!user?.id) return

    const value = Number(budgetDraft)

    if (
      value < 0 ||
      !Number.isFinite(value)
    ) {
      return
    }

    const key = `expense-budget:${user.id}:${monthKey(
      month,
    )}`

    localStorage.setItem(key, String(value))

    setBudget(String(value))
    setMessage('บันทึกงบประมาณแล้ว ✓')
  }

  /* ---------------------------------------------------------
     EXPORT CSV
  --------------------------------------------------------- */

  async function exportCsv() {
    if (!user?.id) return

    const { data, error } = await supabase
      .from('transactions')
      .select(
        'date,amount,category,note',
      )
      .eq('user_id', user.id)
      .order('date', {
        ascending: false,
      })

    if (error) {
      setMessage(error.message)
      return
    }

    const rows = [
      ['Date', 'Amount', 'Category', 'Note'],
      ...(data ?? []).map((transaction) => [
        transaction.date,
        String(transaction.amount),
        transaction.category,
        transaction.note || '',
      ]),
    ]

    const csv =
      '\ufeff' +
      rows
        .map((row) =>
          row
            .map(
              (value) =>
                `"${String(value).replaceAll(
                  '"',
                  '""',
                )}"`,
            )
            .join(','),
        )
        .join('\r\n')

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)

    const anchor = document.createElement('a')

    anchor.href = url
    anchor.download = `expense-report-${monthKey(
      month,
    )}.csv`

    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()

    URL.revokeObjectURL(url)
  }

  /* ---------------------------------------------------------
     LOGOUT
  --------------------------------------------------------- */

  async function logout() {
    await supabase.auth.signOut()
  }

  /* ---------------------------------------------------------
     CALENDAR
  --------------------------------------------------------- */

  const firstDay = new Date(
    month.getFullYear(),
    month.getMonth(),
    1,
  ).getDay()

  const days = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate()

  const cells = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: days },
      (_, index) => index + 1,
    ),
  ]

  const monthLabel = month.toLocaleDateString(
    'th-TH',
    {
      month: 'long',
      year: 'numeric',
    },
  )

  return (
    <main className="min-h-screen bg-[#f7f8fb] p-4 text-slate-900 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}

        <header className="mb-6 flex items-center justify-between gap-3 sm:gap-6">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold tracking-[0.2em] text-rose-500 sm:text-xs">
              EXPENSE TRACKER
            </p>

            <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl md:text-4xl">
              Financial Dashboard
            </h1>

            <p className="mt-1 max-w-full truncate text-xs text-slate-500 sm:text-sm">
              {user.email}
            </p>
          </div>

          <div className="w-[132px] shrink-0 rounded-2xl bg-white px-3 py-2.5 shadow-sm ring-1 ring-slate-100 sm:w-[170px] sm:px-4 sm:py-3">
            <p className="text-[10px] font-semibold text-slate-500 sm:text-xs">
              ใช้จ่ายเดือนนี้
            </p>

            <p className="mt-0.5 truncate text-xl font-black leading-tight text-rose-600 sm:text-2xl">
              {money(totalMonth)}
            </p>
          </div>
        </header>

        {/* MAIN: ปฏิทินก่อนบนมือถือ */}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 xl:gap-6">
          {/* CALENDAR */}

          <section className="order-3 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-slate-100 sm:p-4 md:p-6 lg:order-2 lg:col-span-2">
            <div className="mb-5 flex items-center justify-between">
              <button
                onClick={() =>
                  setMonth(
                    new Date(
                      month.getFullYear(),
                      month.getMonth() - 1,
                      1,
                    ),
                  )
                }
                className="min-h-11 min-w-11 rounded-xl px-3 py-2 transition hover:bg-slate-100"
              >
                ←
              </button>

              <div className="text-center">
                <h2 className="text-xl font-black">
                  {monthLabel}
                </h2>

                <p className="text-xs text-slate-400">
                  คลิกวันที่เพื่อดูรายการ
                </p>
              </div>

              <button
                onClick={() =>
                  setMonth(
                    new Date(
                      month.getFullYear(),
                      month.getMonth() + 1,
                      1,
                    ),
                  )
                }
                className="min-h-11 min-w-11 rounded-xl px-3 py-2 transition hover:bg-slate-100"
              >
                →
              </button>
            </div>

            <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-bold text-slate-400 sm:gap-1.5 sm:text-xs md:gap-2">
              {[
                'อา',
                'จ',
                'อ',
                'พ',
                'พฤ',
                'ศ',
                'ส',
              ].map((day) => (
                <div key={day} className="py-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-0.5 sm:gap-1.5 md:gap-2">
              {cells.map((day, index) => {
                const key = day
                  ? `${month.getFullYear()}-${pad(
                      month.getMonth() + 1,
                    )}-${pad(day)}`
                  : ''

                const active =
                  key === selectedDate

                return (
                  <button
                    key={index}
                    type="button"
                    disabled={!day}
                    onClick={() => {
                      if (!day) return

                      setSelectedDate(key)

                      setForm((current) => ({
                        ...current,
                        date: key,
                      }))
                    }}
                    className={`min-h-14 rounded-lg border p-1.5 text-left text-xs transition sm:min-h-20 sm:rounded-xl sm:p-2 sm:text-sm md:min-h-24 ${
                      active
                        ? 'border-blue-400 bg-blue-50'
                        : 'border-slate-100 bg-white hover:border-slate-300'
                    } disabled:cursor-default`}
                  >
                    {day && (
                      <>
                        <div className="text-sm font-bold">
                          {day}
                        </div>

                        <div
                          className={`mt-2 text-xs font-black ${
                            totals[key]
                              ? 'text-rose-600'
                              : 'text-slate-300'
                          }`}
                        >
                          {totals[key]
                            ? money(totals[key])
                            : '—'}
                        </div>
                      </>
                    )}
                  </button>
                )
              })}
            </div>

            {loading && (
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-500" />

                กำลังโหลดรายการ...
              </div>
            )}
          </section>

          {/* SUMMARY */}
          <section className="contents">

            <div className="order-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
              <p className="text-sm text-slate-500">งบประมาณเดือนนี้</p>
              <div className="mt-2 flex gap-2">
                <input value={budgetDraft} onChange={(event) => setBudgetDraft(event.target.value)} type="number" min="0" step="0.01" placeholder="10,000" className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-base outline-none focus:border-indigo-500" />
                <button onClick={saveBudget} className="min-h-11 rounded-lg bg-slate-900 px-4 text-sm font-bold text-white">บันทึก</button>
              </div>
            </div>

            <div className="order-7 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
              <p className="text-sm text-slate-500">สถานะงบประมาณ</p>
              <p className={`mt-1 text-2xl font-black ${usage > 100 ? 'text-rose-600' : usage > 80 ? 'text-orange-500' : 'text-emerald-600'}`}>
                {budgetNumber ? `${usage.toFixed(0)}%` : 'ยังไม่ได้ตั้งงบประมาณ'}
              </p>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full transition-all ${progressClass}`} style={{ width: `${progress}%` }} />
              </div>
            </div>
          </section>

          {/* SIDEBAR */}

          <aside className="contents">
            {/* FORM */}

            <section className="order-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-100 lg:col-span-1">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-black">
                  {editingId !== null
                    ? 'แก้ไขรายจ่าย'
                    : 'บันทึกรายจ่าย'}
                </h2>

                {editingId !== null && (
                  <button
                    onClick={() => {
                      setEditingId(null)

                      setForm((current) => ({
                        ...current,
                        amount: '',
                        note: '',
                      }))
                    }}
                    className="text-xs font-bold text-slate-500"
                  >
                    ยกเลิก
                  </button>
                )}
              </div>

              <form
                onSubmit={saveTransaction}
                className="space-y-3"
              >
                <input
                  type="date"
                  value={form.date}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      date: event.target.value,
                    })
                  }
                  required
                  className="min-h-11 w-full rounded-xl border border-slate-200 px-3 py-3 text-base outline-none focus:border-indigo-500"
                />

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      amount: event.target.value,
                    })
                  }
                  required
                  placeholder="จำนวนเงิน"
                  className="min-h-11 w-full rounded-xl border border-slate-200 px-3 py-3 text-base outline-none focus:border-indigo-500"
                />

                <select
                  value={form.category}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      category: event.target.value,
                    })
                  }
                  className="min-h-11 w-full rounded-xl border border-slate-200 px-3 py-3 text-base outline-none focus:border-indigo-500"
                >
                  {categories.map((category) => (
                    <option
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  ))}
                </select>

                <textarea
                  value={form.note}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      note: event.target.value,
                    })
                  }
                  rows={3}
                  placeholder="หมายเหตุ"
                  className="min-h-11 w-full rounded-xl border border-slate-200 px-3 py-3 text-base outline-none focus:border-indigo-500"
                />

                <button
                  disabled={saving}
                  className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 font-black text-white shadow-md transition hover:shadow-lg disabled:opacity-50"
                >
                  {saving
                    ? 'กำลังบันทึก...'
                    : editingId !== null
                      ? 'บันทึกการแก้ไข'
                      : 'บันทึกรายจ่าย'}
                </button>

                {message && (
                  <p className="text-sm text-slate-500">
                    {message}
                  </p>
                )}
              </form>
            </section>

            {/* SELECTED DAY */}

            <section className="order-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-100 lg:col-span-1">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-black">
                  รายการวันที่เลือก
                </h2>

                <span className="text-xs font-bold text-slate-400">
                  {selectedDate}
                </span>
              </div>

              {selectedTransactions.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">
                  ไม่มีรายการ
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedTransactions.map(
                    (transaction) => (
                      <div
                        key={transaction.id}
                        className="rounded-xl border border-slate-100 p-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-bold">
                              {transaction.category}
                            </p>

                            <p className="text-xs text-slate-500">
                              {transaction.note ||
                                'ไม่มีโน้ต'}
                            </p>
                          </div>

                          <p className="whitespace-nowrap font-black text-rose-600">
                            {money(
                              Number(
                                transaction.amount,
                              ),
                            )}
                          </p>
                        </div>

                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() =>
                              editTransaction(
                                transaction,
                              )
                            }
                            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold transition hover:bg-slate-200"
                          >
                            แก้ไข
                          </button>

                          <button
                            onClick={() =>
                              deleteTransaction(
                                transaction.id,
                              )
                            }
                            className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
                          >
                            ลบ
                          </button>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              )}
            </section>
          </aside>

          {/* SYSTEM ACTIONS: ด้านล่างสุดบนมือถือ */}
          <section className="order-8 flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-100 sm:flex-row sm:justify-end lg:col-span-3">
            <button
              onClick={exportCsv}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold shadow-sm transition hover:bg-slate-50 sm:w-auto"
            >
              ส่งออก CSV
            </button>

            <button
              onClick={logout}
              className="min-h-11 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800 sm:w-auto"
            >
              ออกจากระบบ
            </button>
          </section>
        </div>
      </div>
    </main>
  )
}

/* =========================================================
   ROOT / AUTH GATE
========================================================= */

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function initializeAuth() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (mounted) {
          setUser(session?.user ?? null)
        }
      } catch (error) {
        console.error(
          'Auth initialization failed:',
          error,
        )

        if (mounted) {
          setUser(null)
        }
      } finally {
        if (mounted) {
          setAuthLoading(false)
        }
      }
    }

    void initializeAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return

        setUser(session?.user ?? null)
      },
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  /*
   * NEVER render CalendarApp while auth is unknown.
   */
  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />

          <p className="text-sm font-medium text-slate-500">
            กำลังตรวจสอบเซสชัน...
          </p>
        </div>
      </main>
    )
  }

  /*
   * No user = Login / Sign Up.
   * Calendar is NOT mounted.
   */
  if (!user?.id) {
    return <AuthScreen />
  }

  /*
   * Only authenticated users reach CalendarApp.
   */
  return <CalendarApp user={user} />
}
