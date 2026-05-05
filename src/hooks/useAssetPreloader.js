import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Hook to preload video and image assets for a section
 * Returns a promise that resolves when all assets are loaded
 */
export function useAssetPreloader() {
  const loadingRef = useRef(new Set())
  const [loadedAssets, setLoadedAssets] = useState(new Set())

  const preloadImage = useCallback((url) => {
    return new Promise((resolve) => {
      if (!url) {
        resolve()
        return
      }

      const img = new Image()
      img.onload = () => resolve()
      img.onerror = () => resolve() // Resolve anyway to not block
      img.src = url
    })
  }, [])

  const preloadVideo = useCallback((url) => {
    return new Promise((resolve) => {
      if (!url) {
        resolve()
        return
      }

      const video = document.createElement('video')
      video.crossOrigin = 'anonymous'
      video.preload = 'auto'

      const onCanPlay = () => {
        video.removeEventListener('canplay', onCanPlay)
        video.removeEventListener('error', onError)
        resolve()
      }

      const onError = () => {
        video.removeEventListener('canplay', onCanPlay)
        video.removeEventListener('error', onError)
        resolve() // Resolve anyway to not block
      }

      video.addEventListener('canplay', onCanPlay)
      video.addEventListener('error', onError)
      video.src = url
    })
  }, [])

  const preloadAudio = useCallback((url) => {
    return new Promise((resolve) => {
      if (!url) {
        resolve()
        return
      }

      const audio = new Audio()
      audio.crossOrigin = 'anonymous'
      audio.preload = 'auto'

      const onCanPlayThrough = () => {
        audio.removeEventListener('canplaythrough', onCanPlayThrough)
        audio.removeEventListener('error', onError)
        resolve()
      }

      const onError = () => {
        audio.removeEventListener('canplaythrough', onCanPlayThrough)
        audio.removeEventListener('error', onError)
        resolve() // Resolve anyway to not block
      }

      audio.addEventListener('canplaythrough', onCanPlayThrough)
      audio.addEventListener('error', onError)
      audio.src = url
    })
  }, [])

  /**
   * Preload all assets for a video/section
   */
  const preloadSection = useCallback(async (section) => {
    if (!section) return

    const promises = []

    // Preload images from bgSequence
    if (section.bgSequence && Array.isArray(section.bgSequence)) {
      section.bgSequence.forEach((filename) => {
        if (filename.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
          promises.push(preloadImage(`/videos/${filename}`))
        }
      })
    }

    // Preload main video sources
    if (section.sources) {
      if (section.sources.high) promises.push(preloadVideo(section.sources.high))
      if (section.sources.smooth) promises.push(preloadVideo(section.sources.smooth))
    }

    // Preload audio
    if (section.audio) {
      if (section.audio.en) promises.push(preloadAudio(section.audio.en))
      if (section.audio.kn) promises.push(preloadAudio(section.audio.kn))
    }

    // Wait for all to load
    await Promise.all(promises)
  }, [preloadImage, preloadVideo, preloadAudio])

  return {
    preloadSection,
    preloadImage,
    preloadVideo,
    preloadAudio,
  }
}
