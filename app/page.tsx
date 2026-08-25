'use client'

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { ThemeToggle } from './theme-toggle'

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

/* ------------------------------------------------------------------ */
/* Shared styles (Tailwind scans these literals, keep them complete)   */
/* ------------------------------------------------------------------ */

const cardClass =
    'rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/80 dark:bg-zinc-900 dark:ring-zinc-800'

const fieldClass =
    'min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-zinc-100 dark:focus:border-indigo-500'

/* Larger rounded fields for the auth screen */
const authFieldClass =
    'mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-zinc-100 dark:focus:border-indigo-500'

const primaryButtonClass =
    'bg-indigo-600 font-bold text-white transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400'

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const pad = (value: number) => String(value).padStart(2, '0')

const dateKey = (date: Date) =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const monthKey = (date: Date) =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}`

/* First day of the month, e.g. 2026-08-01 (used as budgets.month). */
const monthFirstDay = (date: Date) => `${monthKey(date)}-01`

/* Full money format with baht symbol and satangs, e.g. ฿327.50 */
const money = (amount: number) =>
    `\u0E3F${amount.toLocaleString('th-TH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`

/* Clean integer-only format for calendar cells, e.g. 327 (no ฿, no decimals). */
const calendarAmount = (amount: number) =>
    Math.round(amount).toLocaleString('th-TH', { maximumFractionDigits: 0 })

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
    const [confirmPassword, setConfirmPassword] = useState('')
    const [forgotPassword, setForgotPassword] = useState(false)

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (loading) return

        /* Client-side validation: passwords must match on signup. */
        if (mode === 'signup' && password !== confirmPassword) {
            setError('รหัสผ่านทั้งสองช่องไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง')
            return
        }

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

    async function sendForgotPassword(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (loading) return

        setLoading(true)
        setError('')
        setMessage('')

        try {
            /* Redirect back to the app root after Supabase handles the password reset. */
            const redirectTo = `${window.location.origin}/`

            const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo })

            if (error) throw error

            setMessage('ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว กรุณาตรวจสอบกล่องอีเมลของคุณ')
        } catch (error) {
            console.error('Forgot password failed:', error)
            setError(error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการส่งลิงก์รีเซ็ตรหัสผ่าน')
        } finally {
            setLoading(false)
        }
    }

    function toggleMode() {
        setMode((current) => current === 'login' ? 'signup' : 'login')
        setError('')
        setMessage('')
        setConfirmPassword('')
    }

    return (
        <main className="relative min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 px-4 py-6 sm:px-6 lg:flex lg:items-center lg:justify-center lg:py-10">
            {/* Theme toggle in the top screen corner */}
            <div className="absolute right-4 top-4 z-20">
                <ThemeToggle variant="glass" />
            </div>

            <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-2xl lg:grid-cols-2 dark:bg-zinc-900 dark:ring-1 dark:ring-zinc-800">
                <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-7 text-white sm:p-10 lg:min-h-[680px] lg:p-12 dark:from-blue-700 dark:via-indigo-800 dark:to-purple-900">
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

                <section className="flex items-center bg-white p-6 sm:p-10 lg:min-h-[680px] lg:p-12 dark:bg-zinc-900">
                    <div className="mx-auto w-full max-w-md">
                        <div className="mb-8 lg:hidden">
                            <p className="text-sm font-black tracking-widest text-indigo-600 dark:text-indigo-400">EXPENSE TRACKER</p>
                        </div>

                        <div className="mb-8">
                            {forgotPassword ? (
                                <>
                                    <button type="button" onClick={() => setForgotPassword(false)} className="mb-3 text-sm font-bold text-indigo-600 transition hover:text-purple-600 dark:text-indigo-400 dark:hover:text-purple-400">
                                        ← กลับไปหน้าเข้าสู่ระบบ
                                    </button>

                                    <p className="mb-2 text-sm font-bold text-indigo-600 dark:text-indigo-400">รีเซ็ตรหัสผ่าน</p>
                                    <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl dark:text-zinc-100">
                                        ลืมรหัสผ่าน 📧
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-zinc-400">
                                        กรอกอีเมลที่คุณใช้สมัครสมาชิก เราจะส่งลิงก์รีเซ็ตรหัสผ่านไปให้
                                    </p>
                                </>
                            ) : (
                                <>
                                    <p className="mb-2 text-sm font-bold text-indigo-600 dark:text-indigo-400">{mode === 'login' ? 'ยินดีต้อนรับกลับ' : 'เริ่มต้นใช้งาน'}</p>
                                    <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl dark:text-zinc-100">
                                        {mode === 'login' ? 'เข้าสู่ระบบ 👋' : 'สร้างบัญชีของคุณ'}
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-zinc-400">
                                        {mode === 'login' ? 'เข้าสู่ระบบเพื่อดูและจัดการรายจ่ายของคุณ' : 'เริ่มต้นจัดการรายจ่ายของคุณอย่างเป็นระบบ'}
                                    </p>
                                </>
                            )}
                        </div>

                        <form onSubmit={forgotPassword ? sendForgotPassword : submit} className="space-y-5" noValidate={!forgotPassword}>
                            <label htmlFor="email" className="block text-sm font-bold text-slate-700 dark:text-zinc-300">
                                อีเมล
                                <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" inputMode="email" placeholder="you@example.com" className={authFieldClass} />
                            </label>

                            {/* Hidden in forgot mode: the new password is set later via the email link, not here. */}
                            {!forgotPassword && (
                                <label htmlFor="password" className="block text-sm font-bold text-slate-700 dark:text-zinc-300">
                                    รหัสผ่าน
                                    <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="กรอกรหัสผ่าน" className={authFieldClass} />

                                    {mode === 'login' && !forgotPassword && (
                                        <button type="button" onClick={() => { setForgotPassword(true); setError(''); setMessage('') }} className="mt-2 block min-h-8 text-sm font-bold text-indigo-600 transition hover:text-purple-600 dark:text-indigo-400 dark:hover:text-purple-400">
                                            ลืมรหัสผ่าน?
                                        </button>
                                    )}
                                </label>
                            )}

                            {mode === 'signup' && (
                                <label htmlFor="confirm-password" className="block text-sm font-bold text-slate-700 dark:text-zinc-300">
                                    ยืนยันรหัสผ่าน
                                    <input id="confirm-password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={6} autoComplete="new-password" placeholder="กรอกรหัสผ่านอีกครั้ง" className={authFieldClass} />
                                </label>
                            )}

                            <button type="submit" disabled={loading || (mode === 'signup' && password !== confirmPassword)} className={`min-h-12 w-full rounded-2xl px-4 py-3 shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:shadow-xl ${primaryButtonClass}`}>
                                {loading ? 'กำลังดำเนินการ...' : forgotPassword ? 'ส่งลิงก์รีเซ็ตรหัสผ่าน' : mode === 'login' ? 'เข้าสู่ระบบ' : 'สร้างบัญชี'}
                            </button>
                        </form>

                        {error && <div className="mt-5 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm leading-6 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{error}</div>}
                        {message && <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm leading-6 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">{message}</div>}

                        {!forgotPassword && (
                            <div className="mt-8 border-t border-slate-100 pt-6 text-center dark:border-zinc-800">
                                <p className="text-sm text-slate-500 dark:text-zinc-400">{mode === 'login' ? 'ยังไม่มีบัญชี?' : 'มีบัญชีอยู่แล้ว?'}</p>
                                <button type="button" onClick={toggleMode} className="mt-2 min-h-11 font-bold text-indigo-600 transition hover:text-purple-600 dark:text-indigo-400 dark:hover:text-purple-400">
                                    {mode === 'login' ? 'สร้างบัญชีใหม่' : 'กลับไปเข้าสู่ระบบ'}
                                </button>
                            </div>
                        )}

                        <p className="mt-8 text-center text-xs leading-5 text-slate-400 dark:text-zinc-500">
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

function CalendarApp({ user, authTick }: { user: User; authTick: number }) {
    const today = new Date()
    const todayKey = dateKey(today)

    const [month, setMonth] = useState(
        new Date(today.getFullYear(), today.getMonth(), 1),
    )

    const [transactions, setTransactions] = useState<Transaction[]>([])

    const [form, setForm] = useState({
        date: dateKey(today),
        amount: '',
        category: categories[0],
        note: '',
    })

    const [editingId, setEditingId] = useState<number | null>(null)

    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)

    const [message, setMessage] = useState('')

    const [budget, setBudget] = useState('')
    const [budgetDraft, setBudgetDraft] = useState('')
    const [budgetSaving, setBudgetSaving] = useState(false)

    const [selectedDate, setSelectedDate] = useState(dateKey(today))

    const range = useMemo(
        () => ({
            start: `${month.getFullYear()}-${pad(month.getMonth() + 1)}-01`,
            end: dateKey(new Date(month.getFullYear(), month.getMonth() + 1, 0)),
        }),
        [month],
    )

    /* Latest range kept in a ref so saveTransaction can compare against it without becoming an effect dependency. */
    const rangeRef = useRef(range)

    useEffect(() => {
        rangeRef.current = range
    }, [range])

    const selectedTransactions = transactions.filter(
        (transaction) => transaction.date === selectedDate,
    )

    /* Derived values: recompute only when transactions / month / budget change, not on every keystroke. */

    const totals = useMemo(() => transactions.reduce<Record<string, number>>(
        (result, transaction) => {
            result[transaction.date] =
                (result[transaction.date] || 0) + Number(transaction.amount)
            return result
        },
        {},
    ), [transactions])

    const totalMonth = useMemo(
        () => transactions.reduce((sum, transaction) => sum + Number(transaction.amount), 0),
        [transactions],
    )

    const budgetNumber = Number(budget) || 0
    const remaining = useMemo(() => budgetNumber - totalMonth, [budgetNumber, totalMonth])

    const usage = budgetNumber > 0 ? (totalMonth / budgetNumber) * 100 : 0
    const progress = Math.min(usage, 100)

    const progressClass =
        usage > 100 ? 'bg-rose-500' : usage > 80 ? 'bg-orange-400' : 'bg-emerald-500'

    /* ---------------------------------------------------------
       LOAD BUDGET (Supabase table: budgets)
    --------------------------------------------------------- */

    useEffect(() => {
        let active = true

        async function loadBudget() {
            if (!user?.id) return

            const { data: { session }, error: sessionError } = await supabase.auth.getSession()

            if (sessionError || !session?.user?.id) return

            try {
                const { data, error } = await supabase
                    .from('budgets')
                    .select('amount')
                    .eq('user_id', user.id)
                    .eq('month', monthFirstDay(month))
                    .maybeSingle()

                if (error) throw error

                if (!active) return

                const value = data ? String(data.amount) : ''
                setBudget(value)
                setBudgetDraft(value)
            } catch (error: any) {
                /* Retry อัตโนมัติเมื่อเจอ Token ล้ำหน้า (PGRST303) */
                if (error?.code === 'PGRST303' || error?.message?.includes('JWT issued at future')) {
                    setTimeout(() => {
                        if (active) void loadBudget()
                    }, 1000)
                    return
                }

                console.error('Failed to load budget:', error)

                if (active) {
                    setMessage('โหลดงบประมาณไม่สำเร็จ')
                }
            }
        }

        void loadBudget()

        return () => {
            active = false
        }
    }, [user?.id, authTick, monthFirstDay(month)])

    /* ---------------------------------------------------------
       FETCH TRANSACTIONS
    --------------------------------------------------------- */

    useEffect(() => {
        let active = true

        async function loadTransactions() {
            /* HARD GUARD */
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
                /* Check Supabase Session again before querying. */
                const { data: { session }, error: sessionError } = await supabase.auth.getSession()

                if (sessionError) throw sessionError

                /* Session expired / logout happened. */
                if (!session?.user?.id) {
                    if (active) {
                        setTransactions([])
                        setLoading(false)
                    }
                    return
                }

                const currentUserId = session.user.id

                /* Fetch only current user's data for the visible month. */
                const { data, error } = await supabase
                    .from('transactions')
                    .select('id,user_id,date,amount,category,note,created_at')
                    .eq('user_id', currentUserId)
                    .gte('date', range.start)
                    .lte('date', range.end)
                    .order('date')
                    .order('created_at', { ascending: false })

                if (error) throw error

                if (active) {
                    setTransactions((data ?? []) as Transaction[])
                }
            } catch (error: any) {
                /* Retry อัตโนมัติเมื่อเจอ Token ล้ำหน้า (PGRST303) */
                if (error?.code === 'PGRST303' || error?.message?.includes('JWT issued at future')) {
                    setTimeout(() => {
                        if (active) void loadTransactions()
                    }, 1000)
                    return
                }

                console.error('Failed to load transactions:', error)

                if (active) {
                    setTransactions([])
                    setMessage('โหลดรายการรายจ่ายไม่สำเร็จ')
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
    }, [user?.id, authTick, range.start, range.end])

    /* ---------------------------------------------------------
       KEEP SELECTED DATE IN CURRENT MONTH
    --------------------------------------------------------- */

    useEffect(() => {
        if (selectedDate < range.start || selectedDate > range.end) {
            setSelectedDate(range.start)
        }
    }, [range.start, range.end, selectedDate])

    /* ---------------------------------------------------------
       SAVE / UPDATE
    --------------------------------------------------------- */

    async function saveTransaction(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (saving) return

        /* Guard before write. */
        if (!user?.id) {
            setMessage('กรุณาเข้าสู่ระบบก่อนบันทึกรายจ่าย')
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
                    .insert({ ...payload, user_id: user.id })
            }

            if (result.error) throw result.error

            setMessage(editingId !== null ? 'แก้ไขรายการแล้ว ✓' : 'บันทึกรายการแล้ว ✓')

            setEditingId(null)

            setForm((current) => ({
                ...current,
                amount: '',
                note: '',
            }))

            setSelectedDate(form.date)

            /* Cross-month guard: if the saved date is outside the visible month, jump to that month first so the refresh and the screen agree. */
            const currentRange = rangeRef.current

            if (form.date < currentRange.start || form.date > currentRange.end) {
                const [year, valueMonth] = form.date.split('-').map(Number)

                setMonth(new Date(year, valueMonth - 1, 1))
            }

            /* Refresh exactly the month that is on screen after the possible navigation above (the saved date's month when it was outside, otherwise the visible one). */
            const targetMonthKey = form.date < currentRange.start || form.date > currentRange.end ? form.date : currentRange.start
            const targetStart = `${targetMonthKey.slice(0, 7)}-01`
            const targetEnd = dateKey(
                new Date(Number(targetStart.slice(0, 4)), Number(targetStart.slice(5, 7)), 0),
            )

            const { data, error } = await supabase
                .from('transactions')
                .select('id,user_id,date,amount,category,note,created_at')
                .eq('user_id', user.id)
                .gte('date', targetStart)
                .lte('date', targetEnd)
                .order('date')
                .order('created_at', { ascending: false })

            if (!error) {
                setTransactions((data ?? []) as Transaction[])
            }
        } catch (error) {
            console.error('Save transaction failed:', error)

            setMessage(error instanceof Error ? error.message : 'บันทึกรายการไม่สำเร็จ')
        } finally {
            setSaving(false)
        }
    }

    /* ---------------------------------------------------------
       DELETE
    --------------------------------------------------------- */

    async function deleteTransaction(id: number) {
        if (!user?.id) return

        const confirmed = window.confirm('ยืนยันการลบรายการนี้หรือไม่?')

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
            current.filter((transaction) => transaction.id !== id),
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

        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    /* ---------------------------------------------------------
       BUDGET
    --------------------------------------------------------- */

    async function saveBudget() {
        if (!user?.id || budgetSaving) return

        const value = Number(budgetDraft)

        if (value < 0 || !Number.isFinite(value)) {
            setMessage('กรุณากรอกงบประมาณเป็นตัวเลข')
            return
        }

        setBudgetSaving(true)
        setMessage('')

        try {
            /* Upsert: one budget per user per month (unique user_id,month). */
            const { error } = await supabase
                .from('budgets')
                .upsert(
                    {
                        user_id: user.id,
                        month: monthFirstDay(month),
                        amount: value,
                    },
                    { onConflict: 'user_id,month' },
                )

            if (error) throw error

            setBudget(String(value))
            setMessage('บันทึกงบประมาณแล้ว ✓')
        } catch (error) {
            console.error('Save budget failed:', error)

            setMessage(error instanceof Error ? error.message : 'บันทึกงบประมาณไม่สำเร็จ')
        } finally {
            setBudgetSaving(false)
        }
    }

    /* ---------------------------------------------------------
       EXPORT CSV
    --------------------------------------------------------- */

    async function exportCsv() {
        if (!user?.id) return

        /* Export only the currently viewed month so the CSV content matches its filename. */
        const { data, error } = await supabase
            .from('transactions')
            .select('date,amount,category,note')
            .eq('user_id', user.id)
            .gte('date', range.start)
            .lte('date', range.end)
            .order('date', { ascending: false })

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
                /* Semicolon delimiter: Thai-locale Windows Excel splits columns on ';' correctly. */
                .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(';'))
                .join('\r\n')

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })

        const url = URL.createObjectURL(blob)

        const anchor = document.createElement('a')

        anchor.href = url
        anchor.download = `expense-report-${monthKey(month)}.csv`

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
       CALENDAR GEOMETRY
    --------------------------------------------------------- */

    /* Calendar grid: recomputed only when the viewed month changes. */
    const cells = useMemo(() => {
        const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay()
        const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()

        return [
            ...Array(firstDay).fill(null),
            ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
        ]
    }, [month])

    const monthLabel = month.toLocaleDateString('th-TH', {
        month: 'long',
        year: 'numeric',
    })

    return (
        <main className="min-h-screen bg-[#f6f7f9] p-4 pb-10 text-slate-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100 md:p-8">
            <div className="mx-auto max-w-7xl">
                {/* HEADER */}

                <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[10px] font-bold tracking-[0.2em] text-indigo-500 sm:text-xs dark:text-indigo-400">
                                EXPENSE TRACKER
                            </p>

                            <h1 className="mt-1 text-2xl font-black leading-tight tracking-tight sm:text-3xl md:text-4xl">
                                Financial Dashboard
                            </h1>

                            <p className="mt-1 truncate text-xs text-slate-500 sm:text-sm dark:text-zinc-400">
                                {user.email}
                            </p>
                        </div>

                        {/* Theme toggle: top-right corner of the screen */}
                        <ThemeToggle />
                    </div>

                    {/* MONTHLY SPEND — stacked stat card at every width so long amounts (e.g. ฿1,234,567.89) never clip on desktop */}
                    <section className={`rounded-2xl p-5 ${cardClass.replace('rounded-3xl', '')} lg:w-[240px]`}>
                        <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                            ใช้จ่ายเดือนนี้
                        </p>

                        <p className="mt-1 break-all text-3xl font-black tabular-nums leading-tight text-indigo-600 sm:text-4xl dark:text-indigo-400">
                            {money(totalMonth)}
                        </p>
                    </section>
                </header>

                {/* MAIN: ปฏิทินก่อนบนมือถือ */}

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 xl:gap-6">
                    {/* CALENDAR */}

                    <section className={`order-3 p-3 sm:p-4 md:p-6 ${cardClass} lg:order-2 lg:col-span-2`}>
                        <div className="mb-5 flex items-center justify-between">
                            <button
                                onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
                                aria-label="เดือนก่อนหน้า"
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg text-slate-500 transition hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                            >
                                ←
                            </button>

                            <div className="text-center">
                                <h2 className="text-xl font-black sm:text-2xl">{monthLabel}</h2>

                                <p className="mt-0.5 text-xs text-slate-400 dark:text-zinc-500">
                                    แตะวันที่เพื่อดูรายจ่าย
                                </p>
                            </div>

                            <button
                                onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
                                aria-label="เดือนถัดไป"
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg text-slate-500 transition hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                            >
                                →
                            </button>
                        </div>

                        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 sm:gap-1.5 sm:text-xs dark:text-zinc-500">
                            {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map((day) => (
                                <div key={day} className="py-2">{day}</div>
                            ))}
                        </div>

                        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                            {cells.map((day, index) => {
                                const key = day
                                    ? `${month.getFullYear()}-${pad(month.getMonth() + 1)}-${pad(day)}`
                                    : ''

                                const active = key === selectedDate
                                const isToday = key === todayKey
                                const total = totals[key]

                                return (
                                    <button
                                        key={index}
                                        type="button"
                                        disabled={!day}
                                        onClick={() => {
                                            if (!day) return

                                            setSelectedDate(key)
                                            setForm((current) => ({ ...current, date: key }))
                                        }}
                                        className={`min-h-14 rounded-lg p-1.5 text-left transition sm:min-h-20 sm:rounded-xl sm:p-2 md:min-h-24 ${active
                                                ? 'bg-indigo-50 ring-1 ring-inset ring-indigo-300 dark:bg-indigo-500/15 dark:ring-indigo-500/60'
                                                : 'hover:bg-slate-50 dark:hover:bg-zinc-800/70'
                                            } disabled:cursor-default`}
                                    >
                                        {day && (
                                            <>
                                                <div className={`text-xs font-bold sm:text-sm ${isToday ? 'text-indigo-600 dark:text-indigo-400' : ''}`}>
                                                    {day}
                                                </div>

                                                {isToday && (
                                                    <span className="mx-auto mt-1 block h-1 w-1 rounded-full bg-indigo-500" />
                                                )}

                                                {/* Integer-only amount, no ฿ and no decimals */}
                                                <div
                                                    className={`mt-1 truncate text-[10px] font-bold tabular-nums sm:mt-2 sm:text-xs ${total ? 'text-rose-600 dark:text-rose-400' : 'text-slate-300 dark:text-zinc-600'
                                                        }`}
                                                >
                                                    {total ? calendarAmount(total) : '—'}
                                                </div>
                                            </>
                                        )}
                                    </button>
                                )
                            })}
                        </div>

                        {loading && (
                            <div className="mt-4 flex items-center gap-2 text-xs text-slate-400 dark:text-zinc-500">
                                <div className="h-3 w-3 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-500" />

                                กำลังโหลดรายการ...
                            </div>
                        )}
                    </section>

                    {/* SUMMARY */}
                    <section className="contents">
                        {/* BUDGET INPUT */}
                        <div className={`order-6 p-5 ${cardClass.replace('rounded-3xl', 'rounded-2xl')}`}>
                            <p className="text-sm font-bold text-slate-700 dark:text-zinc-300">งบประมาณเดือนนี้</p>

                            <div className="mt-3 flex gap-2">
                                <input
                                    value={budgetDraft}
                                    onChange={(event) => setBudgetDraft(event.target.value)}
                                    type="number"
                                    min="0"
                                    step="1"
                                    inputMode="decimal"
                                    placeholder="เช่น 15000"
                                    className={`min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-zinc-100`}
                                />

                                <button
                                    onClick={saveBudget}
                                    disabled={budgetSaving}
                                    className={`shrink-0 rounded-xl px-5 text-sm ${primaryButtonClass}`}
                                >
                                    {budgetSaving ? 'กำลังบันทึก...' : 'บันทึก'}
                                </button>
                            </div>
                        </div>

                        {/* BUDGET STATUS */}
                        <div className={`order-7 p-5 ${cardClass.replace('rounded-3xl', 'rounded-2xl')}`}>
                            <p className="text-sm font-bold text-slate-700 dark:text-zinc-300">สถานะงบประมาณ</p>

                            <p className={`mt-1 text-2xl font-black tabular-nums ${usage > 100 ? 'text-rose-600 dark:text-rose-400' : usage > 80 ? 'text-orange-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                {budgetNumber ? `${usage.toFixed(0)}%` : 'ยังไม่ได้ตั้งงบประมาณ'}
                            </p>

                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                                <div className={`h-full rounded-full transition-all ${progressClass}`} style={{ width: `${progress}%` }} />
                            </div>

                            {budgetNumber > 0 && (
                                <p className={`mt-3 text-xs font-semibold tabular-nums ${remaining >= 0 ? 'text-slate-500 dark:text-zinc-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                    {remaining >= 0
                                        ? `คงเหลือ ${money(remaining)}`
                                        : `เกินงบ ${money(-remaining)}`}
                                </p>
                            )}
                        </div>
                    </section>

                    {/* SIDEBAR */}
                    <aside className="contents">
                        {/* FORM */}
                        <section className={`order-4 p-5 ${cardClass}`}>
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h2 className="text-lg font-black">
                                    {editingId !== null ? 'แก้ไขรายจ่าย' : 'บันทึกรายจ่าย'}
                                </h2>

                                {editingId !== null && (
                                    <button
                                        onClick={() => {
                                            setEditingId(null)
                                            setForm((current) => ({ ...current, amount: '', note: '' }))
                                        }}
                                        className="text-xs font-bold text-slate-500 transition hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                                    >
                                        ยกเลิก
                                    </button>
                                )}
                            </div>

                            <form onSubmit={saveTransaction} className="space-y-3">
                                {/* วันที่ถูกกำหนดจากการกดเลือกวันในปฏิทิน — แสดงผลอย่างเดียว ไม่ต้องพิมพ์เอง */}
                                <p className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3 dark:bg-zinc-950/60">
                                    <span className="text-sm font-bold text-slate-500 dark:text-zinc-400">วันที่</span>
                                    <span className="text-sm font-black tabular-nums text-slate-700 dark:text-zinc-200">{form.date}</span>
                                </p>

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    inputMode="decimal"
                                    value={form.amount}
                                    onChange={(event) => setForm({ ...form, amount: event.target.value })}
                                    required
                                    placeholder="จำนวนเงิน"
                                    className={fieldClass}
                                />

                                <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className={fieldClass}>
                                    {categories.map((category) => (
                                        <option key={category} value={category}>{category}</option>
                                    ))}
                                </select>

                                <textarea
                                    value={form.note}
                                    onChange={(event) => setForm({ ...form, note: event.target.value })}
                                    rows={3}
                                    placeholder="หมายเหตุ"
                                    className={`${fieldClass} resize-none`}
                                />

                                <button disabled={saving} className={`w-full rounded-xl py-3 shadow-md shadow-indigo-600/20 ${primaryButtonClass}`}>
                                    {saving ? 'กำลังบันทึก...' : editingId !== null ? 'บันทึกการแก้ไข' : 'บันทึกรายจ่าย'}
                                </button>

                                {message && (
                                    <p className="text-center text-sm font-medium text-slate-500 dark:text-zinc-400">
                                        {message}
                                    </p>
                                )}
                            </form>
                        </section>

                        {/* SELECTED DAY */}
                        <section className={`order-5 p-5 ${cardClass}`}>
                            <div className="mb-3 flex items-center justify-between gap-3">
                                <h2 className="text-lg font-black">รายการวันที่เลือก</h2>

                                <span className="shrink-0 text-xs font-bold tabular-nums text-slate-400 dark:text-zinc-500">
                                    {selectedDate}
                                </span>
                            </div>

                            {selectedTransactions.length === 0 ? (
                                <p className="py-6 text-center text-sm text-slate-400 dark:text-zinc-500">ไม่มีรายการ</p>
                            ) : (
                                <div className="space-y-2.5">
                                    {selectedTransactions.map((transaction) => (
                                        <div key={transaction.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/40">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="font-bold">{transaction.category}</p>

                                                    <p className="mt-0.5 break-words text-xs text-slate-500 dark:text-zinc-400">
                                                        {transaction.note || 'ไม่มีโน้ต'}
                                                    </p>
                                                </div>

                                                <p className="shrink-0 whitespace-nowrap font-black tabular-nums text-rose-600 dark:text-rose-400">
                                                    {money(Number(transaction.amount))}
                                                </p>
                                            </div>

                                            <div className="mt-3 flex gap-2">
                                                <button
                                                    onClick={() => editTransaction(transaction)}
                                                    className="flex-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm ring-1 ring-slate-200/80 transition hover:bg-slate-50 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800"
                                                >
                                                    แก้ไข
                                                </button>

                                                <button
                                                    onClick={() => deleteTransaction(transaction.id)}
                                                    className="flex-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-rose-600 shadow-sm ring-1 ring-rose-200/70 transition hover:bg-rose-50 dark:bg-zinc-900 dark:text-rose-400 dark:ring-rose-500/30 dark:hover:bg-rose-500/10"
                                                >
                                                    ลบ
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </aside>

                    {/* SYSTEM ACTIONS: ด้านล่างสุดบนมือถือ */}
                    <section className={`order-8 flex flex-col gap-3 p-4 sm:flex-row sm:justify-end ${cardClass.replace('rounded-3xl', 'rounded-2xl')} lg:col-span-3`}>
                        <button
                            onClick={exportCsv}
                            className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 sm:w-auto dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-200 dark:hover:bg-zinc-800"
                        >
                            ส่งออก CSV
                        </button>

                        <button
                            onClick={logout}
                            className="min-h-12 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-700 sm:w-auto dark:bg-zinc-800 dark:hover:bg-zinc-700"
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
    const [authTick, setAuthTick] = useState(0)

    useEffect(() => {
        let mounted = true

        async function initializeAuth() {
            try {
                const { data: { session } } = await supabase.auth.getSession()

                if (mounted) {
                    setUser(session?.user ?? null)
                    // เพิ่มการขยับ authTick เพื่อบังคับให้ Effect โหลดข้อมูลทำงานทันทีเมื่อได้ User มาแล้ว
                    setAuthTick((value) => value + 1)
                }
            } catch (error) {
                console.error('Auth initialization failed:', error)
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

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                if (!mounted) return
                setUser(session?.user ?? null)
                setAuthTick((value) => value + 1)
            },
        )

        return () => {
            mounted = false
            subscription.unsubscribe()
        }
    }, [])

    if (authLoading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#f6f7f9] dark:bg-zinc-950">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600 dark:border-zinc-800 dark:border-t-indigo-500" />
                    <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">
                        กำลังตรวจสอบเซสชัน...
                    </p>
                </div>
            </main>
        )
    }

    if (!user?.id) {
        return <AuthScreen />
    }

    return <CalendarApp user={user} authTick={authTick} />
}
