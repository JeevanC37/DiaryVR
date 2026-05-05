import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const ERROR_TEXTURE_CANDIDATES = [
  '/videos/error.jpg',
  '/videos/error.jpeg',
  '/videos/error.png',
]

const IMAGE_EXTENSIONS = /\.(jpg|jpeg|png|gif|webp|bmp)$/i

function configureTexture(texture) {
  texture.colorSpace = THREE.SRGBColorSpace
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearFilter
  texture.generateMipmaps = false
  return texture
}

function cleanupVideo(video) {
  if (!video) return
  video.pause()
  video.src = ''
  video.removeAttribute('src')
  video.load()
  video.remove()
}

async function loadFallbackTexture(signal) {
  const loader = new THREE.TextureLoader()
  for (const candidate of ERROR_TEXTURE_CANDIDATES) {
    if (signal.aborted) return null
    try {
      const texture = await loader.loadAsync(candidate)
      if (signal.aborted) {
        texture.dispose()
        return null
      }
      return configureTexture(texture)
    } catch {
      // try next
    }
  }
  return null
}

async function loadImageTexture(imagePath, signal) {
  const loader = new THREE.TextureLoader()
  try {
    const texture = await loader.loadAsync(imagePath)
    if (signal.aborted) {
      texture.dispose()
      return null
    }
    console.log('[useVideoTexture] Image texture loaded successfully:', imagePath)
    return configureTexture(texture)
  } catch (error) {
    console.error('Failed to load image texture:', imagePath, error)
    return null
  }
}

/**
 * Creates and manages an HTMLVideoElement and its THREE.VideoTexture.
 *
 * If `src` ends in an image extension (.jpg/.jpeg/.png/.gif/.webp), we skip
 * the video element entirely and load it directly with TextureLoader — much
 * faster and avoids the video-error-fallback round trip.
 */
export function useVideoTexture(src, fallbackSrc = null) {
  const videoRef = useRef(null)
  const desiredVolumeRef = useRef(1)
  const [texture, setTexture] = useState(null)
  const [ready, setReady] = useState(false)
  const [ended, setEnded] = useState(false)
  const [isImageTexture, setIsImageTexture] = useState(false)

  useEffect(() => {
    const abortController = new AbortController()
    const createdTextures = []
    const isImage = IMAGE_EXTENSIONS.test(src)

    setReady(false)
    setEnded(false)
    setTexture(null)
    setIsImageTexture(isImage)

    if (videoRef.current) {
      cleanupVideo(videoRef.current)
      videoRef.current = null
    }

    // ---------- Image branch: load via TextureLoader, skip video element ----------
    if (isImage) {
      console.log('[useVideoTexture] Loading image texture:', src)
      
      // Add a timeout to prevent indefinite hanging
      const timeoutId = setTimeout(() => {
        if (!abortController.signal.aborted) {
          console.warn('[useVideoTexture] Image load timeout, loading fallback:', src)
          abortController.abort()
        }
      }, 30000) // 30 second timeout
      
      loadImageTexture(src, abortController.signal).then(async (imageTexture) => {
        clearTimeout(timeoutId)
        
        if (abortController.signal.aborted) {
          imageTexture?.dispose()
          return
        }
        if (imageTexture) {
          createdTextures.push(imageTexture)
          setTexture(imageTexture)
          setReady(true)
          console.log('[useVideoTexture] Image ready:', src)
        } else {
          // Fall back to error texture
          console.warn('[useVideoTexture] Image load failed, attempting fallback')
          const fallback = await loadFallbackTexture(abortController.signal)
          if (fallback && !abortController.signal.aborted) {
            createdTextures.push(fallback)
            setTexture(fallback)
            setReady(true)
            console.log('[useVideoTexture] Fallback image loaded')
          }
        }
      })

      return () => {
        clearTimeout(timeoutId)
        abortController.abort()
        createdTextures.forEach((t) => t.dispose())
        setTexture(null)
      }
    }

    // ---------- Video branch ----------
    const video = document.createElement('video')
    video.crossOrigin = 'anonymous'
    video.loop = true
    video.preload = 'auto'
    video.autoplay = true
    video.defaultMuted = true
    video.muted = true
    video.playsInline = true
    video.disablePictureInPicture = true
    video.disableRemotePlayback = true
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', 'true')
    video.setAttribute('muted', '')
    video.setAttribute('crossorigin', 'anonymous')
    video.style.position = 'fixed'
    video.style.left = '-9999px'
    video.style.top = '0'
    video.style.width = '1px'
    video.style.height = '1px'
    video.style.opacity = '0'
    video.style.pointerEvents = 'none'
    video.src = src
    document.body.appendChild(video)
    videoRef.current = video

    const videoTexture = configureTexture(new THREE.VideoTexture(video))
    createdTextures.push(videoTexture)
    setTexture(videoTexture)

    console.log('[useVideoTexture] Loading video:', src)

    const onReady = () => {
      console.log('[useVideoTexture] Video ready:', src)
      setReady(true)
    }
    const onEnded = () => {
      console.log('[useVideoTexture] Video ended:', src)
      setEnded(true)
    }

    let attemptedFallbackSource = false
    let videoLoadTimeoutId = null

    const onError = async (event) => {
      console.error('Video loading error:', src, event)
      if (videoLoadTimeoutId) clearTimeout(videoLoadTimeoutId)

      if (video.crossOrigin === 'anonymous') {
        video.crossOrigin = ''
        video.src = src
        video.load()
        return
      }

      if (!attemptedFallbackSource && fallbackSrc && fallbackSrc !== src) {
        attemptedFallbackSource = true
        console.log('[useVideoTexture] Attempting fallback video:', fallbackSrc)
        video.crossOrigin = 'anonymous'
        video.src = fallbackSrc
        video.load()
        return
      }

      console.warn('[useVideoTexture] Video load failed, loading fallback image')
      const fallback = await loadFallbackTexture(abortController.signal)
      if (!fallback || abortController.signal.aborted) return
      createdTextures.push(fallback)
      setTexture((prev) => {
        if (prev && prev !== fallback) prev.dispose()
        return fallback
      })
      setIsImageTexture(true)
      setReady(true)
    }

    // Add timeout protection for video loading
    videoLoadTimeoutId = setTimeout(() => {
      if (!abortController.signal.aborted && !video.readyState) {
        console.warn('[useVideoTexture] Video load timeout, attempting to recover:', src)
        onError(new Event('timeout'))
      }
    }, 30000) // 30 second timeout

    video.addEventListener('loadedmetadata', onReady)
    video.addEventListener('loadeddata', onReady)
    video.addEventListener('canplay', onReady)
    video.addEventListener('ended', onEnded)
    video.addEventListener('error', onError)
    video.load()

    return () => {
      if (videoLoadTimeoutId) clearTimeout(videoLoadTimeoutId)
      abortController.abort()
      video.removeEventListener('loadedmetadata', onReady)
      video.removeEventListener('loadeddata', onReady)
      video.removeEventListener('canplay', onReady)
      video.removeEventListener('ended', onEnded)
      video.removeEventListener('error', onError)
      cleanupVideo(video)
      createdTextures.forEach((t) => t.dispose())
      setTexture(null)
    }
  }, [src])

  const play = useCallback(
    async (userInitiated = false) => {
      const video = videoRef.current
      if (!video) return false
      if (isImageTexture) return true

      if (userInitiated) {
        video.muted = desiredVolumeRef.current <= 0.001
      } else {
        video.muted = true
      }

      try {
        await video.play()
        return true
      } catch (error) {
        console.error('Video play failed:', src, error)
        if (!video.muted) {
          video.muted = true
          try {
            await video.play()
            return true
          } catch (mutedError) {
            console.error('Muted video play failed:', src, mutedError)
          }
        }
        return false
      }
    },
    [src, isImageTexture],
  )

  const pause = useCallback(() => {
    videoRef.current?.pause()
  }, [])

  const seek = useCallback((time) => {
    if (videoRef.current) videoRef.current.currentTime = time
  }, [])

  const setVolume = useCallback((value, userInitiated = false) => {
    const video = videoRef.current
    if (!video) return
    desiredVolumeRef.current = value
    video.volume = value
    if (userInitiated) {
      video.muted = value <= 0.001
    }
  }, [])

  return {
    texture,
    video: videoRef.current,
    ready,
    ended,
    isImageTexture,
    play,
    pause,
    seek,
    setVolume,
  }
}
