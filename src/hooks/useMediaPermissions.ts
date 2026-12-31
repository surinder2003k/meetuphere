'use client'

import { useState, useCallback, useRef, useEffect } from 'react'

interface MediaState {
  stream: MediaStream | null
  error: string | null
  loading: boolean
  isVideoOn: boolean
  facingMode: 'user' | 'environment'
}

export function useMediaPermissions() {
  const [state, setState] = useState<MediaState>({
    stream: null,
    error: null,
    loading: false,
    isVideoOn: false,
    facingMode: 'user',
  })
  const streamRef = useRef<MediaStream | null>(null)
  const facingModeRef = useRef<'user' | 'environment'>('user')
  const loadingRef = useRef(false)

  const requestMedia = useCallback(
    async (options?: { video?: boolean }) => {
      if (loadingRef.current) return streamRef.current
      loadingRef.current = true
      setState((s) => ({ ...s, loading: true, error: null }))
      try {
        // Always request video track but start with it DISABLED (camera off by default).
        // This avoids a second permission prompt when user later turns camera on.
        const wantVideo = true // always request video capability

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop())
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: facingModeRef.current,
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30 },
          },
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            sampleRate: 48000,
          },
        })

        // Start with video track DISABLED (camera off by default)
        stream.getVideoTracks().forEach((t) => (t.enabled = false))

        streamRef.current = stream
        loadingRef.current = false
        setState({
          stream,
          error: null,
          loading: false,
          isVideoOn: false, // camera starts OFF
          facingMode: facingModeRef.current,
        })
        return stream
      } catch (err: any) {
        let errorMsg = 'Failed to access camera and microphone.'
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          errorMsg =
            'Camera and microphone access denied. Please allow permissions in your browser settings.'
        } else if (err.name === 'NotFoundError') {
          errorMsg = 'No camera or microphone found.'
        } else if (err.name === 'NotReadableError') {
          errorMsg = 'Your camera or microphone is being used by another app.'
        }
        setState({
          stream: null,
          error: errorMsg,
          loading: false,
          isVideoOn: false,
          facingMode: facingModeRef.current,
        })
        loadingRef.current = false
        return null
      }
    },
    []
  )

  // Switch between front ('user') and back ('environment') camera.
  const switchCamera = useCallback(async () => {
    if (!streamRef.current) return null
    const newFacingMode = facingModeRef.current === 'user' ? 'environment' : 'user'

    const videoTracks = streamRef.current.getVideoTracks()
    // If video is off (no tracks), just remember the preferred facing mode for next time.
    if (videoTracks.length === 0) {
      facingModeRef.current = newFacingMode
      setState((s) => ({ ...s, facingMode: newFacingMode }))
      return streamRef.current
    }

    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: newFacingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
        audio: false,
      })

      const newVideoTrack = newStream.getVideoTracks()[0]
      if (!newVideoTrack) {
        newStream.getTracks().forEach((t) => t.stop())
        return null
      }

      const oldStream = streamRef.current
      const oldVideoTrack = oldStream.getVideoTracks()[0]
      oldVideoTrack.stop()
      oldStream.removeTrack(oldVideoTrack)
      oldStream.addTrack(newVideoTrack)

      // Release the temporary stream used only to obtain the new track
      newStream.getTracks().forEach((t) => t.stop())

      facingModeRef.current = newFacingMode
      // Preserve the enabled state of the new track (match old track's enabled state)
      newVideoTrack.enabled = oldVideoTrack.enabled
      setState((s) => ({ ...s, facingMode: newFacingMode }))

      return oldStream
    } catch (err) {
      console.error('[Media] Camera switch failed:', err)
      return null
    }
  }, [])

  const toggleMic = useCallback((on: boolean) => {
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((t) => (t.enabled = on))
    }
  }, [])

  const toggleVideo = useCallback((on: boolean) => {
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach((t) => (t.enabled = on))
      setState((s) => ({ ...s, isVideoOn: on }))
    }
  }, [])

  const cleanup = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    facingModeRef.current = 'user'
    setState({
      stream: null,
      error: null,
      loading: false,
      isVideoOn: false,
      facingMode: 'user',
    })
  }, [])

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop())
      }
    }
  }, [])

  return {
    ...state,
    requestMedia,
    switchCamera,
    toggleMic,
    toggleVideo,
    cleanup,
  }
}