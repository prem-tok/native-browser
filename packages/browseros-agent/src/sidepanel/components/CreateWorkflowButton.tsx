import React from 'react'
import { Button } from './ui/button'
import { Workflow, Loader2 } from 'lucide-react'
import { useWorkflowRecordingStore } from '../stores/workflowRecordingStore'
import { useAnalytics } from '../hooks/useAnalytics'

interface CreateWorkflowButtonProps {
  className?: string
}

/**
 * Button to start/stop workflow recording
 * Integrates with WorkflowRecordingService
 */
export function CreateWorkflowButton({ className }: CreateWorkflowButtonProps) {
  const { isRecording, startRecording, stopRecording, error } = useWorkflowRecordingStore()
  const { trackClick } = useAnalytics()

  const handleClick = async () => {
    try {
      if (isRecording) {
        trackClick('workflow_stop_recording')
        await stopRecording()
      } else {
        trackClick('workflow_start_recording')
        // Get current active tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
        if (!tab.id) {
          throw new Error('No active tab found')
        }
        await startRecording(tab.id)
      }
    } catch (error) {
      console.error('Failed to toggle recording:', error)
      // Error is stored in the store and can be displayed elsewhere
    }
  }

  return (
    <Button
      onClick={handleClick}
      disabled={!!error}
      variant="ghost"
      size="sm"
      className={`h-9 px-3 rounded-xl hover:bg-brand/10 hover:text-brand transition-all duration-300 flex items-center gap-2 ${
        isRecording ? 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400' : ''
      } ${className || ''}`}
      aria-label={isRecording ? 'Stop workflow recording' : 'Start workflow recording'}
      title={isRecording ? 'Stop recording workflow' : 'Create new workflow'}
    >
      {isRecording ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-xs font-medium">Recording</span>
        </>
      ) : (
        <>
          <Workflow className="w-4 h-4" />
          <span className="text-xs font-medium">Create Workflow</span>
        </>
      )}
    </Button>
  )
}






