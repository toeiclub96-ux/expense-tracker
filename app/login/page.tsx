'use client'

import { FormEvent, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { ThemeToggle } from '../theme-toggle'

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [forgotPassword, setForgotPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return

    /* Client-side validation: passwords must match on signup. */
    if (mode === 'signup' && password !== confirmPassword) {
      setMessage('รหัสผ่านทั้งสองช่องไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง')
      return
    }

    setLoading(true)
    setMessage('')

    const result = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password })

    if (result.error) {
      setMessage(result.error.message)
    } else if (mode === 'signup' && !result.data.session) {
      setMessage('สมัครสมาชิกสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี')
    } else if (mode === 'signup') {
      setMessage('สมัครสมาชิกและเข้าสู่ระบบสำเร็จ')
    } else {
      window.location.href = '/'
    }

    setLoading(false)
  }

  async function sendForgotPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return

    setLoading(true)
    setMessage('')

    try {
      /* Redirect back to the app root after Supabase handles the password reset. */
      const redirectTo = `${window.location.origin}/`

      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo })

      if (error) throw error

      setMessage('ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว กรุณาตรวจสอบกล่องอีเมลของคุณ')
    } catch (error) {
      console.error('Forgot password failed:', error)
      setMessage(error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการส่งลิงก์รีเซ็ตรหัสผ่าน')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 px-4 py-6 sm:px-6 lg:flex lg:items-center lg:justify-center lg:py-10">
      {/* Theme toggle in the top screen corner */}
      <div className="absolute right-4 top-4 z-20">
        <ThemeToggle variant="glass" />
      </div>

      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-2xl lg:grid-cols-2 dark:bg-zinc-900 dark:ring-1 dark:ring-zinc-800">
        <section className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-7 text-white sm:p-10 lg:p-12 dark:from-blue-700 dark:via-indigo-800 dark:to-purple-900">
          <div className="flex h-full flex-col justify-between gap-12">
            <div>
              <div className="mb-10 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-lg font-black">{"\u0E3F"}</div>
                <span className="text-lg font-black tracking-wide">EXPENSE TRACKER</span>
              </div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-blue-100">การเงินส่วนบุคคล</p>
              <h1 className="text-4xl font-black leading-tight sm:text-5xl">จัดการรายจ่ายได้ง่ายขึ้น</h1>
              <p className="mt-5 max-w-md leading-7 text-blue-100">บันทึกรายจ่าย วางแผนงบประมาณ และติดตามการใช้เงินของคุณในที่เดียว</p>
            </div>
            <div className="space-y-3 text-sm text-blue-50">
              {['บันทึกรายจ่ายอย่างรวดเร็ว', 'ติดตามงบประมาณรายเดือน', 'ข้อมูลส่วนตัวปลอดภัย'].map((item) => (
                <div key={item} className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">✓</span>{item}</div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center p-6 sm:p-10 lg:p-12 dark:bg-zinc-900">
          <div className="w-full">
            {forgotPassword ? (
              <>
                <button type="button" onClick={() => setForgotPassword(false)} className="mb-3 text-sm font-bold text-indigo-600 hover:text-purple-600 dark:text-indigo-400 dark:hover:text-purple-400">← กลับไปหน้าเข้าสู่ระบบ</button>
                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">รีเซ็ตรหัสผ่าน</p>
                <h2 className="mt-2 text-3xl font-black text-slate-900 sm:text-4xl dark:text-zinc-100">ลืมรหัสผ่าน 📧</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-zinc-400">กรอกอีเมลที่คุณใช้สมัครสมาชิก เราจะส่งลิงก์รีเซ็ตรหัสผ่านไปให้</p>
              </>
            ) : (
              <>
                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{mode === 'login' ? 'ยินดีต้อนรับกลับ' : 'เริ่มต้นใช้งาน'}</p>
                <h2 className="mt-2 text-3xl font-black text-slate-900 sm:text-4xl dark:text-zinc-100">{mode === 'login' ? 'เข้าสู่ระบบ 👋' : 'สร้างบัญชีของคุณ'}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-zinc-400">{mode === 'login' ? 'เข้าสู่ระบบเพื่อจัดการรายจ่ายของคุณ' : 'เริ่มต้นจัดการรายจ่ายอย่างเป็นระบบ'}</p>
              </>
            )}

            <form onSubmit={forgotPassword ? sendForgotPassword : submit} className="mt-7 space-y-5" noValidate={!forgotPassword}>
              <label htmlFor="login-email" className="block text-sm font-bold text-slate-700 dark:text-zinc-300">อีเมล
                <input id="login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" inputMode="email" placeholder="you@example.com" className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-zinc-100 dark:focus:border-indigo-500" />
              </label>
              {/* Hidden in forgot mode: the new password is set later via the email link, not here. */}
              {!forgotPassword && (
              <label htmlFor="login-password" className="block text-sm font-bold text-slate-700 dark:text-zinc-300">รหัสผ่าน
                <input id="login-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="กรอกรหัสผ่าน" className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-zinc-100 dark:focus:border-indigo-500" />

                {mode === 'login' && !forgotPassword && (
                  <button type="button" onClick={() => { setForgotPassword(true); setMessage('') }} className="mt-2 block min-h-8 text-sm font-bold text-indigo-600 hover:text-purple-600 dark:text-indigo-400 dark:hover:text-purple-400">ลืมรหัสผ่าน?</button>
                )}
              </label>
              )}

              {mode === 'signup' && (
                <label htmlFor="login-confirm-password" className="block text-sm font-bold text-slate-700 dark:text-zinc-300">ยืนยันรหัสผ่าน
                  <input id="login-confirm-password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={6} autoComplete="new-password" placeholder="กรอกรหัสผ่านอีกครั้ง" className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-zinc-100 dark:focus:border-indigo-500" />
                </label>
              )}

              <button type="submit" disabled={loading || (mode === 'signup' && password !== confirmPassword)} className="min-h-12 w-full rounded-2xl bg-indigo-600 px-4 py-3 font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 dark:bg-indigo-500">{loading ? 'กำลังดำเนินการ...' : forgotPassword ? 'ส่งลิงก์รีเซ็ตรหัสผ่าน' : mode === 'login' ? 'เข้าสู่ระบบ' : 'สร้างบัญชี'}</button>
            </form>

            {message && <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600 dark:bg-zinc-800/60 dark:text-zinc-300">{message}</div>}

            {!forgotPassword && (
              <div className="mt-7 border-t border-slate-100 pt-6 text-center dark:border-zinc-800">
                <p className="text-sm text-slate-500 dark:text-zinc-400">{mode === 'login' ? 'ยังไม่มีบัญชี?' : 'มีบัญชีอยู่แล้ว?'}</p>
                <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMessage(''); setConfirmPassword('') }} className="mt-2 min-h-11 font-bold text-indigo-600 hover:text-purple-600 dark:text-indigo-400 dark:hover:text-purple-400">{mode === 'login' ? 'สร้างบัญชีใหม่' : 'กลับไปเข้าสู่ระบบ'}</button>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
