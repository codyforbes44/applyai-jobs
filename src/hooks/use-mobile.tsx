
import * as React from "react"

// Updated breakpoints for better device type detection
const MOBILE_BREAKPOINT = 640 // sm breakpoint
const TABLET_PORTRAIT_BREAKPOINT = 768 // md breakpoint  
const TABLET_LANDSCAPE_BREAKPOINT = 1024 // lg breakpoint

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}

export function useDeviceType() {
  const [deviceType, setDeviceType] = React.useState<'mobile' | 'tabletPortrait' | 'tabletLandscape' | 'desktop'>('mobile')

  React.useEffect(() => {
    const updateDeviceType = () => {
      const width = window.innerWidth
      if (width < MOBILE_BREAKPOINT) {
        setDeviceType('mobile')
      } else if (width < TABLET_PORTRAIT_BREAKPOINT) {
        setDeviceType('tabletPortrait')
      } else if (width < TABLET_LANDSCAPE_BREAKPOINT) {
        setDeviceType('tabletLandscape')
      } else {
        setDeviceType('desktop')
      }
    }

    updateDeviceType()
    window.addEventListener('resize', updateDeviceType)
    return () => window.removeEventListener('resize', updateDeviceType)
  }, [])

  return deviceType
}

export function useIsTablet() {
  const [isTablet, setIsTablet] = React.useState<boolean>(false)

  React.useEffect(() => {
    const updateIsTablet = () => {
      const width = window.innerWidth
      setIsTablet(width >= MOBILE_BREAKPOINT && width < TABLET_LANDSCAPE_BREAKPOINT)
    }

    updateIsTablet()
    window.addEventListener('resize', updateIsTablet)
    return () => window.removeEventListener('resize', updateIsTablet)
  }, [])

  return isTablet
}
