import { useEffect, useState } from 'react'
import type { VenueThemeId } from './venueThemes'

const NIGHT_START_HOUR = 18

function venueAt(time: Date): VenueThemeId {
  return time.getHours() >= NIGHT_START_HOUR ? 'starNight' : 'grassDay'
}

export function useVenueByTime() {
  const [venue, setVenue] = useState(() => venueAt(new Date()))

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    function sync() {
      clearTimeout(timer)
      const now = new Date()
      const current = venueAt(now)
      setVenue(current)
      const next = new Date(now)
      next.setHours(current === 'grassDay' ? NIGHT_START_HOUR : 24, 0, 0, 0)
      timer = setTimeout(sync, next.getTime() - now.getTime())
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return venue
}
