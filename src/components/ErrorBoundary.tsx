import { Component, type ErrorInfo, type ReactNode } from 'react'

// A lazy page's chunk is gone after a redeploy; only a reload fetches the new one. Chrome/Firefox, then Safari.
const isStaleChunk = (e: Error) => /dynamically imported module|Importing a module script failed/i.test(e.message)

// Catches a render error below it so the rest of the site keeps working. React still has no hook for this.
export class ErrorBoundary extends Component<{ what: string; children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`${this.props.what} crashed:`, error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    const stale = isStaleChunk(error)
    return (
      <div role="alert" className="rounded-xl bg-surface p-4 text-sm ring-1 ring-ch/40">
        <p className="text-ink">{stale ? 'The site was updated since this page opened.' : `${this.props.what} hit an error and couldn’t be shown.`}</p>
        <p className="mt-1 font-mono text-xs text-muted">{error.message}</p>
        <button type="button" onClick={() => (stale ? location.reload() : this.setState({ error: null }))}
          className="mt-3 rounded-full px-3 py-1 text-ink ring-1 ring-white/30 hover:ring-white/50">
          {stale ? 'Reload' : 'Try again'}
        </button>
      </div>
    )
  }
}
