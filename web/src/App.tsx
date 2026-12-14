import { useEffect, useState, type ReactNode } from 'react'
import { AppShell, matchRoute, navigate, useRoute, type NavItem } from '@proappstore/sdk'
import { UpdateNotice } from '@proappstore/sdk/ui'
import { app } from './api'
import { Link, Section } from './components'
import { WorkspaceProvider, useWorkspace } from './workspace'
import { Onboarding } from './pages/Onboarding'
import { Dashboard } from './pages/Dashboard'
import { Records, RecordPage, RecordForm } from './pages/Records'
import { Approvals } from './pages/Approvals'
import { Reports } from './pages/Reports'
import { Team } from './pages/Team'
import { Activity } from './pages/Activity'
import { Settings } from './pages/Settings'

/** The app's screens. AppShell renders them as its main navigation (<nav aria-label="Main">). */
const NAV: NavItem[] = [
  { label: 'Dashboard', href: '/' }, { label: 'Records', href: '/records' }, { label: 'Approvals', href: '/approvals' },
  { label: 'Reports', href: '/reports' }, { label: 'Team', href: '/team' }, { label: 'Activity', href: '/activity' },
  { label: 'Settings', href: '/settings' },
]

export default function App() {
  return (
    <>
      <AppShell
        app={app}
        appName="APPNAME"
        branding="app"
        nav={NAV}
        onNavigate={navigate}
        renderTopbar={({ nav, profileMenu, textSizeToggle }) => <Header nav={nav} right={<>{textSizeToggle}{profileMenu}</>} />}
      >
        <WorkspaceProvider>
          <Screens />
        </WorkspaceProvider>
      </AppShell>
      <UpdateNotice />
    </>
  )
}

function Screens() {
  const { path } = useRoute()
  const { active, loading } = useWorkspace()
  if (loading) return <p className="p-8 text-sm text-muted">Loading your workspaces…</p>
  if (!active || path === '/join') return <Onboarding join={path === '/join'} />
  if (path === '/') return <Dashboard />
  if (path === '/records') return <Records />
  if (path === '/records/new') return <RecordForm />
  const record = matchRoute('/records/:id', path)
  if (record) return <RecordPage key={record.id} id={record.id} />
  const edit = matchRoute('/records/:id/edit', path)
  if (edit) return <RecordForm key={edit.id} id={edit.id} />
  if (path === '/approvals') return <Approvals />
  if (path === '/reports') return <Reports />
  if (path === '/team') return <Team />
  if (path === '/activity') return <Activity />
  if (path === '/settings') return <Settings />
  return <Section title="Page not found"><Link href="/" className="text-accent underline">Go to the dashboard</Link></Section>
}

/** A custom topbar only to add the workspace switcher; the navigation is AppShell's (`nav`), placed here. */
function Header({ nav, right }: { nav: ReactNode; right: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-panel-strong backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="display-font text-lg font-bold text-ink">APPNAME</Link>
        {nav}
        <WorkspaceSwitcher />
        <div className="flex items-center gap-2">{right}</div>
      </div>
    </header>
  )
}

function WorkspaceSwitcher() {
  // Rendered inside AppShell's topbar, which sits outside WorkspaceProvider — so it carries its own tiny state.
  const [ws, setWs] = useState<{ id: string; name: string }[]>([])
  const [current, setCurrent] = useState('')
  useEffect(() => {
    import('./api').then(({ q, ACTIVE_WORKSPACE_KEY }) =>
      Promise.all([q<{ id: string; name: string }>('list_my_workspaces'), app.kv.get<string>(ACTIVE_WORKSPACE_KEY).catch(() => null)]).then(([list, id]) => {
        setWs(list)
        setCurrent(id && list.some((w) => w.id === id) ? id : list[0]?.id ?? '')
      }),
    )
  }, [])
  if (ws.length < 2) return null
  return (
    <select
      aria-label="Workspace"
      value={current}
      onChange={async (e) => {
        const { ACTIVE_WORKSPACE_KEY } = await import('./api')
        await app.kv.set(ACTIVE_WORKSPACE_KEY, e.target.value)
        location.reload()
      }}
      className="rounded-pas-sm border border-line-strong bg-panel-strong px-2 py-1 text-xs text-ink"
    >
      {ws.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
    </select>
  )
}
