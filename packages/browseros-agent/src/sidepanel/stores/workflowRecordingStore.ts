import { create } from 'zustand'
import { WorkflowRecordingService } from '@/lib/services/WorkflowRecordingService'
import { WorkflowProcessingService } from '@/lib/services/WorkflowProcessingService'
import type { TeachModeRecording, SemanticWorkflow } from '@/lib/teach-mode/types'
import type { WorkflowVariables } from '@/lib/workflow/types'
import { Logging } from '@/lib/utils/Logging'

interface WorkflowRecordingStore {
  // State
  isRecording: boolean
  recordingId: string | null
  startTime: number | null
  currentTabId: number | null
  error: string | null
  processingWorkflow: boolean
  processedWorkflow: {
    workflow: SemanticWorkflow
    variables: WorkflowVariables
  } | null

  // Actions
  startRecording: (tabId: number) => Promise<void>
  stopRecording: () => Promise<TeachModeRecording | null>
  stopAndProcess: () => Promise<{ workflow: SemanticWorkflow; variables: WorkflowVariables } | null>
  cancelRecording: () => Promise<void>
  getDuration: () => number | null
  clearError: () => void
  clearProcessedWorkflow: () => void
}

export const useWorkflowRecordingStore = create<WorkflowRecordingStore>((set, get) => ({
  // Initial state
  isRecording: false,
  recordingId: null,
  startTime: null,
  currentTabId: null,
  error: null,
  processingWorkflow: false,
  processedWorkflow: null,

  // Start recording
  startRecording: async (tabId: number) => {
    try {
      set({ error: null })
      
      const service = WorkflowRecordingService.getInstance()
      const recordingId = await service.startRecording(tabId)
      
      set({
        isRecording: true,
        recordingId,
        startTime: Date.now(),
        currentTabId: tabId
      })
      
      Logging.log('WorkflowRecordingStore', `Recording started: ${recordingId}`)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      Logging.log('WorkflowRecordingStore', `Failed to start recording: ${errorMessage}`, 'error')
      set({
        error: errorMessage,
        isRecording: false
      })
      throw error
    }
  },

  // Stop recording
  stopRecording: async () => {
    try {
      const { isRecording } = get()
      if (!isRecording) {
        Logging.log('WorkflowRecordingStore', 'Cannot stop: not recording', 'warning')
        return null
      }

      set({ error: null })
      
      const service = WorkflowRecordingService.getInstance()
      const recording = await service.stopRecording()
      
      set({
        isRecording: false,
        recordingId: null,
        startTime: null,
        currentTabId: null
      })
      
      Logging.log('WorkflowRecordingStore', 'Recording stopped successfully')
      return recording
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      Logging.log('WorkflowRecordingStore', `Failed to stop recording: ${errorMessage}`, 'error')
      set({
        error: errorMessage,
        isRecording: false
      })
      throw error
    }
  },

  // Stop recording and process into workflow with variables
  stopAndProcess: async () => {
    try {
      const { isRecording, recordingId } = get()
      if (!isRecording || !recordingId) {
        Logging.log('WorkflowRecordingStore', 'Cannot process: not recording', 'warning')
        return null
      }

      set({ error: null, processingWorkflow: true })
      
      // Stop recording
      const service = WorkflowRecordingService.getInstance()
      const recording = await service.stopRecording()
      
      if (!recording) {
        set({ processingWorkflow: false })
        return null
      }

      // Process into workflow with variables
      const processingService = WorkflowProcessingService.getInstance()
      const result = await processingService.processRecording(recording, recordingId)
      
      set({
        isRecording: false,
        recordingId: null,
        startTime: null,
        currentTabId: null,
        processingWorkflow: false,
        processedWorkflow: result
      })
      
      Logging.log('WorkflowRecordingStore', 'Workflow processed successfully with variables')
      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      Logging.log('WorkflowRecordingStore', `Failed to process workflow: ${errorMessage}`, 'error')
      set({
        error: errorMessage,
        isRecording: false,
        processingWorkflow: false
      })
      throw error
    }
  },

  // Cancel recording
  cancelRecording: async () => {
    try {
      const { isRecording } = get()
      if (!isRecording) {
        return
      }

      set({ error: null })
      
      const service = WorkflowRecordingService.getInstance()
      await service.cancelRecording()
      
      set({
        isRecording: false,
        recordingId: null,
        startTime: null,
        currentTabId: null
      })
      
      Logging.log('WorkflowRecordingStore', 'Recording cancelled')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      Logging.log('WorkflowRecordingStore', `Failed to cancel recording: ${errorMessage}`, 'error')
      set({
        error: errorMessage,
        isRecording: false
      })
    }
  },

  // Get recording duration
  getDuration: () => {
    const { startTime } = get()
    if (!startTime) {
      return null
    }
    return Date.now() - startTime
  },

  // Clear error
  clearError: () => {
    set({ error: null })
  },

  // Clear processed workflow
  clearProcessedWorkflow: () => {
    set({ processedWorkflow: null })
  }
}))

