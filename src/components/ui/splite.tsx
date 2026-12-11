'use client'

import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import type { Application } from '@splinetool/runtime'
import { observeVisibility } from '@/lib/offscreen'
const Spline = lazy(() => import('@splinetool/react-spline'))

interface SplineSceneProps {
  scene: string
  className?: string
}

export function SplineScene({ scene, className }: SplineSceneProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const appRef = useRef<Application | null>(null)
  const visibleRef = useRef(false)
  // Don't load the scene at page start: while loading, Spline renders flat out for
  // several seconds, right during the preloader and the hero scroll animation.
  // Start loading once the section is within ~2 screens of the viewport instead.
  const [shouldLoad, setShouldLoad] = useState(false)

  useEffect(() => {
    const el = wrapRef.current
    if (!el || shouldLoad) return
    let stop = () => {}
    stop = observeVisibility(el, (near) => {
      if (near) {
        setShouldLoad(true)
        stop()
      }
    }, '200% 0px')
    return () => stop()
  }, [shouldLoad])

  // Spline runs its own WebGL render loop from the moment it loads. Pause it while
  // the scene is off screen so it doesn't compete with the hero scroll animation.
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    return observeVisibility(el, (visible) => {
      visibleRef.current = visible
      const app = appRef.current
      if (!app) return
      if (visible) app.play()
      else app.stop()
    })
  }, [])

  const handleLoad = (app: Application) => {
    appRef.current = app
    if (!visibleRef.current) app.stop()
  }

  const loader = (
    <div className="w-full h-full flex items-center justify-center">
      <span className="spline-loader" />
    </div>
  )

  return (
    <div ref={wrapRef} className="w-full h-full">
      {shouldLoad ? (
        <Suspense fallback={loader}>
          <Spline scene={scene} className={className} onLoad={handleLoad} />
        </Suspense>
      ) : (
        loader
      )}
    </div>
  )
}
