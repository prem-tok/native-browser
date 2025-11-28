import React, { useEffect, useState } from 'react'
import { StopCircle, X } from 'lucide-react'
import { useWorkflowRecordingStore } from '../stores/workflowRecordingStore'
import { Button } from './ui/button'
import { Loader2 } from 'lucide-react'

/**
 * Floating indicator showing recording status
 * Appears when recording is active
 */
export function RecordingIndicator() {
  const { 
    isRecording, 
    stopAndProcess, 
    cancelRecording, 
    getDuration,
    processingWorkflow 
  } = useWorkflowRecordingStore()
  const [duration, setDuration] = useState<number>(0)

  // Update duration every second
  useEffect(() => {
    if (!isRecording) {
      setDuration(0)
      return
    }

    const interval = setInterval(() => {
      const currentDuration = getDuration()
      if (currentDuration !== null) {
        setDuration(currentDuration)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [isRecording, getDuration])

  if (!isRecording && !processingWorkflow) {
    return null
  }

  // Show processing state
  if (processingWorkflow) {
    return (
      <div
        className="fixed bottom-4 right-4 bg-blue-500 text-white p-4 rounded-lg shadow-lg z-50 animate-in fade-in slide-in-from-bottom-2"
        role="status"
        aria-live="polite"
        aria-label="Processing workflow and extracting variables"
      >
        <div className="flex items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin" />
          <div className="flex flex-col">
            <span className="text-sm font-medium">Processing Workflow</span>
            <span className="text-xs opacity-90">Extracting variables...</span>
          </div>
        </div>
      </div>
    )
  }

  const formatDuration = (ms: number): string => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const handleStop = async () => {
    try {
      // Stop and process workflow with variable extraction
      const { stopAndProcess, processingWorkflow } = useWorkflowRecordingStore.getState()
      await stopAndProcess()
      // The processed workflow will be available in the store
      // UI can listen to this and show the save dialog
    } catch (error) {
      console.error('Failed to stop and process recording:', error)
    }
  }

  const handleCancel = async () => {
    if (confirm('Are you sure you want to cancel this recording? All progress will be lost.')) {
      try {
        await cancelRecording()
      } catch (error) {
        console.error('Failed to cancel recording:', error)
      }
    }
  }

  return (
    <div
      className="fixed bottom-4 right-4 bg-red-500 text-white p-4 rounded-lg shadow-lg z-50 animate-in fade-in slide-in-from-bottom-2"
      role="status"
      aria-live="polite"
      aria-label={`Recording workflow: ${formatDuration(duration)}`}
    >
      <div className="flex items-center gap-3">
        {/* Recording indicator dot */}
        <div className="w-3 h-3 bg-white rounded-full animate-pulse" aria-hidden="true" />
        
        {/* Duration */}
        <div className="flex flex-col">
          <span className="text-sm font-medium">Recording Workflow</span>
          <span className="text-xs opacity-90">{formatDuration(duration)}</span>
        </div>

        {/* Stop button */}
        <Button
          onClick={handleStop}
          size="sm"
          className="h-8 px-3 bg-white/20 hover:bg-white/30 text-white border-0"
          aria-label="Stop and save recording"
        >
          <StopCircle className="w-4 h-4 mr-1" />
          Stop
        </Button>

        {/* Cancel button */}
        <button
          onClick={handleCancel}
          className="p-1 hover:bg-white/20 rounded transition-colors"
          aria-label="Cancel recording"
          title="Cancel recording"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

