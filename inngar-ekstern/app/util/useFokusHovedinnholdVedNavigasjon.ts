import { useEffect, useRef } from "react"
import { useLocation } from "react-router"

export function useFokusHovedinnholdVedNavigasjon() {
  const location = useLocation()
  const forrigeKey = useRef(location.key)

  useEffect(() => {
    if (forrigeKey.current === location.key) return
    forrigeKey.current = location.key
    document.getElementById("maincontent")?.focus({ preventScroll: true })
  }, [location.key])
}

