import './globals.css'

export const metadata = { title: 'Expense Calendar Tracker', description: 'ปฏิทินบันทึกรายจ่ายด้วย Next.js และ Supabase' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="th"><body>{children}</body></html>
}
