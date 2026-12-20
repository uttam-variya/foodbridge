import { useCallback, useEffect, useState } from 'react'
import api from './client.js'

// Small hook that loads a GET endpoint and exposes { data, loading, error, reload }.
export default function useFetch(path, { immediate = true } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get(path)
      setData(res.data)
      return res.data
    } catch (e) {
      setError(e.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [path])

  useEffect(() => {
    if (immediate) load()
  }, [load, immediate])

  return { data, loading, error, reload: load, setData }
}
