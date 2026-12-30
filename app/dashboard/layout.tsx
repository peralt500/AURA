import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { signOut } from '@/lib/actions/auth'
import { isLabelOwner } from '@/lib/label'
import { PanelSwitch } from '@/components/dashboard/PanelSwitch'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: { user } } = await createClient().auth.getUser()
  if (!user) redirect('/login')

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link href="/dashboard" className="font-display text-3xl">Aura</Link>
        <form action={signOut}>
          <button type="submit" className="h-11 text-sm font-medium text-neutral-300 hover:text-white">Cerrar sesión</button>
        </form>
      </div>
      {isLabelOwner(user.id) && <PanelSwitch />}
      <main>{children}</main>
    </div>
  )
}
