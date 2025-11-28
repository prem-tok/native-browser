import { Logging } from '@/lib/utils/Logging'
import { PreprocessAgent } from '@/lib/agent/PreprocessAgent'
import { VariableExtractorService } from '@/lib/workflow/VariableExtractorService'
import type { TeachModeRecording, SemanticWorkflow } from '@/lib/teach-mode/types'
import type { WorkflowVariables } from '@/lib/workflow/types'
import { PubSub } from '@/lib/pubsub'
import { PubSubChannel } from '@/lib/pubsub/PubSubChannel'

/**
 * Service to process recordings into workflows with variable extraction
 * Orchestrates the full workflow processing pipeline
 */
export class WorkflowProcessingService {
  private static instance: WorkflowProcessingService
  private pubsub: PubSubChannel

  private constructor() {
    this.pubsub = PubSub.getChannel('main')
  }

  static getInstance(): WorkflowProcessingService {
    if (!WorkflowProcessingService.instance) {
      WorkflowProcessingService.instance = new WorkflowProcessingService()
    }
    return WorkflowProcessingService.instance
  }

  /**
   * Process a recording into a workflow with variables
   */
  async processRecording(
    recording: TeachModeRecording,
    sessionId: string
  ): Promise<{
    workflow: SemanticWorkflow
    variables: WorkflowVariables
  }> {
    try {
      Logging.log('WorkflowProcessingService', 'Starting workflow processing pipeline')

      // Step 1: Convert recording to semantic workflow
      this.pubsub.publishTeachModeEvent({
        eventType: 'preprocessing_started',
        sessionId,
        data: {
          recordingId: recording.session.id,
          totalEvents: recording.events.filter(
            e => e.action.type !== 'session_start' && e.action.type !== 'session_end'
          ).length
        }
      })

      const preprocessAgent = new PreprocessAgent(this.pubsub, sessionId)
      const workflow = await preprocessAgent.processRecording(recording)

      Logging.log(
        'WorkflowProcessingService',
        `Created workflow with ${workflow.steps.length} steps`,
        'info'
      )

      // Step 2: Extract variables from workflow
      this.pubsub.publishTeachModeEvent({
        eventType: 'variable_extraction_started',
        sessionId,
        data: {
          workflowId: workflow.metadata.recordingId,
          totalSteps: workflow.steps.length
        }
      })

      const variableExtractor = VariableExtractorService.getInstance()
      const variables = await variableExtractor.extractVariables(workflow)

      Logging.log(
        'WorkflowProcessingService',
        `Extracted ${variables.variables.length} variables from workflow`,
        'info'
      )

      // Step 3: Emit completion event
      this.pubsub.publishTeachModeEvent({
        eventType: 'workflow_processing_completed',
        sessionId,
        data: {
          workflowId: workflow.metadata.recordingId,
          workflowSteps: workflow.steps.length,
          variablesCount: variables.variables.length
        }
      })

      return {
        workflow,
        variables
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      Logging.log('WorkflowProcessingService', `Processing failed: ${errorMessage}`, 'error')

      // Emit error event
      this.pubsub.publishTeachModeEvent({
        eventType: 'workflow_processing_failed',
        sessionId,
        data: {
          error: errorMessage
        }
      })

      throw error
    }
  }
}




