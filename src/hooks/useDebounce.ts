import { useEffect, useState } from 'react'

// Returns a copy of `value` that lags behind by `delay` ms.
// Seeded with `value` so the first render is not an empty placeholder.
export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value)
    }, delay)

    // Each new value cancels the pending timer - that is the whole mechanism
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
