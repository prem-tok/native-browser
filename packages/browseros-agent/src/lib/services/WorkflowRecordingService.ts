import { TeachModeService } from './TeachModeService'
import { Logging } from '@/lib/utils/Logging'
import type { TeachModeRecording } from '@/lib/teach-mode/types'

/**
 * Service to manage workflow recording
 * Wraps TeachModeService for workflow-specific recording needs
 */
export class WorkflowRecordingService {
  private static instance: WorkflowRecordingService
  private recordingId: string | null = null
  private startTime: number | null = null
  private currentTabId: number | null = null

  private constructor() {}

  static getInstance(): WorkflowRecordingService {
    if (!WorkflowRecordingService.instance) {
      WorkflowRecordingService.instance = new WorkflowRecordingService()
    }
    return WorkflowRecordingService.instance
  }

  /**
   * Start recording workflow on a specific tab
   */
  async startRecording(tabId: number): Promise<string> {
    try {
      Logging.log('WorkflowRecordingService', `Starting workflow recording on tab ${tabId}`)
      
      const teachModeService = TeachModeService.getInstance()
      await teachModeService.startRecording(tabId)
      
      this.recordingId = `workflow_${Date.now()}`
      this.startTime = Date.now()
      this.currentTabId = tabId
      
      Logging.log('WorkflowRecordingService', `Recording started with ID: ${this.recordingId}`)
      return this.recordingId
    } catch (error) {
      Logging.log('WorkflowRecordingService', `Failed to start recording: ${error}`, 'error')
      throw error
    }
  }

  /**
   * Stop recording and return the recording data
   */
  async stopRecording(): Promise<TeachModeRecording | null> {
    try {
      if (!this.isRecording()) {
        throw new Error('Not currently recording')
      }

      Logging.log('WorkflowRecordingService', `Stopping workflow recording: ${this.recordingId}`)
      
      const teachModeService = TeachModeService.getInstance()
      const recording = await teachModeService.stopRecording()
      
      const recordingId = this.recordingId
      this.recordingId = null
      this.startTime = null
      this.currentTabId = null
      
      Logging.log('WorkflowRecordingService', `Recording stopped: ${recordingId}`)
      return recording
    } catch (error) {
      Logging.log('WorkflowRecordingService', `Failed to stop recording: ${error}`, 'error')
      throw error
    }
  }

  /**
   * Cancel recording without saving
   */
  async cancelRecording(): Promise<void> {
    try {
      if (!this.isRecording()) {
        return
      }

      Logging.log('WorkflowRecordingService', `Cancelling workflow recording: ${this.recordingId}`)
      
      const teachModeService = TeachModeService.getInstance()
      await teachModeService.stopRecording()
      
      this.recordingId = null
      this.startTime = null
      this.currentTabId = null
      
      Logging.log('WorkflowRecordingService', 'Recording cancelled')
    } catch (error) {
      Logging.log('WorkflowRecordingService', `Failed to cancel recording: ${error}`, 'error')
      throw error
    }
  }

  /**
   * Check if currently recording
   */
  isRecording(): boolean {
    return this.recordingId !== null && this.startTime !== null
  }

  /**
   * Get recording status
   */
  getRecordingStatus(): { isRecording: boolean; duration?: number; recordingId?: string } {
    if (!this.isRecording()) {
      return { isRecording: false }
    }

    const duration = this.startTime ? Date.now() - this.startTime : 0
    return {
      isRecording: true,
      duration,
      recordingId: this.recordingId || undefined
    }
  }

  /**
   * Get current tab ID being recorded
   */
  getCurrentTabId(): number | null {
    return this.currentTabId
  }
}

