import './globals.css'

export const metadata = { title: 'Expense Calendar Tracker', description: 'ปฏิทินบันทึกรายจ่ายด้วย Next.js และ Supabase' }

/*
 * Apply the saved theme (or system preference) BEFORE first paint so dark mode
 * does not flash. The matching key is written by ThemeToggle in app/page.tsx.
 */
const themeScript = `(function(){try{var t=localStorage.getItem('expense-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark')}}catch(e){}})();`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  )
}
