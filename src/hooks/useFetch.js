import { useEffect, useState } from 'react'

export default function useFetch(url) {
  const [state, setState] = useState({ data: null, status: url ? 'loading' : 'idle', error: null })
  const [reloadIndex, setReloadIndex] = useState(0)

  useEffect(() => {
    if (!url) return
    const controller = new AbortController()
    // eslint-disable-next-line react/set-state-in-effect
    setState((s) => ({ ...s, status: 'loading', error: null }))

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`)
        return res.json()
      })
      .then((data) => setState({ data, status: 'success', error: null }))
      .catch((err) => {
        if (err.name === 'AbortError') return // a stale response is simply ignored
        setState({ data: null, status: 'error', error: err.message })
      })

    return () => controller.abort()
  }, [url, reloadIndex])

  function refetch() {
    setReloadIndex((n) => n + 1)
  }

  return { ...state, refetch }
}
