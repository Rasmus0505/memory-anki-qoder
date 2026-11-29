import { useEffect, useState } from 'react'
import { resolveAmbientTone, type AmbientTone } from '@/shared/ambient/ambientModel'

const CLOCK_MS = 5 * 60 * 1000

function currentHour(date = new Date()) {
  return date.getHours() + date.getMinutes() / 60
}

export function useAmbientTone(_enabled: boolean): AmbientTone {
  const [hour, setHour] = useState(currentHour)

  useEffect(() => {
    const id = window.setInterval(() => setHour(currentHour()), CLOCK_MS)
    return () => window.clearInterval(id)
  }, [])

  return resolveAmbientTone({ hour, progress: 0, examDaysLeft: null })
}
