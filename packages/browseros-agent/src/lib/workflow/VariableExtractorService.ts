import { SystemMessage, HumanMessage } from '@langchain/core/messages'
import { getLLM, getStructuredLLM } from '@/lib/llm/LangChainProvider'
import { Logging } from '@/lib/utils/Logging'
import { invokeWithRetry } from '@/lib/utils/retryable'
import type { SemanticWorkflow } from '@/lib/teach-mode/types'
import {
  type WorkflowVariables,
  type WorkflowVariable,
  type VariableExtractionResponse,
  VariableExtractionResponseSchema,
  WorkflowVariablesSchema
} from './types'
import { generateVariableExtractionPrompt } from './VariableExtractorService.prompt'

/**
 * Service to extract variables from semantic workflows
 * Uses LLM to identify parameterizable fields
 */
export class VariableExtractorService {
  private static instance: VariableExtractorService

  private constructor() {}

  static getInstance(): VariableExtractorService {
    if (!VariableExtractorService.instance) {
      VariableExtractorService.instance = new VariableExtractorService()
    }
    return VariableExtractorService.instance
  }

  /**
   * Extract variables from a semantic workflow
   */
  async extractVariables(workflow: SemanticWorkflow): Promise<WorkflowVariables> {
    try {
      Logging.log('VariableExtractorService', `Extracting variables from workflow: ${workflow.metadata.name}`)

      // Build the extraction prompt
      const prompt = generateVariableExtractionPrompt(workflow)

      // Use structured LLM for reliable JSON output
      const structuredLLM = await getStructuredLLM(
        VariableExtractionResponseSchema,
        {
          temperature: 0.1, // Low temperature for consistent extraction
          maxTokens: 4000
        }
      )

      // Invoke with retry logic
      const messages = [
        new SystemMessage(
          'You are a workflow analyzer specialized in identifying variable fields that should be parameterized. ' +
          'Analyze the workflow steps and identify all user inputs, form fields, search queries, and other dynamic values ' +
          'that should be made into variables for reuse.'
        ),
        new HumanMessage(prompt)
      ]

      const response = await invokeWithRetry<VariableExtractionResponse>(
        structuredLLM,
        messages,
        3 // maxRetries
      )

      // Response is already structured, but validate it
      const extractionResult = VariableExtractionResponseSchema.parse(response)

      // Validate and enhance variables
      const validatedVariables = this._validateAndEnhanceVariables(
        extractionResult.variables,
        workflow
      )

      // Create WorkflowVariables object
      const workflowVariables: WorkflowVariables = {
        variables: validatedVariables,
        version: '1.0.0',
        extractedAt: Date.now()
      }

      Logging.log(
        'VariableExtractorService',
        `Extracted ${validatedVariables.length} variables from workflow`,
        'info'
      )

      return workflowVariables
    } catch (error) {
      Logging.log(
        'VariableExtractorService',
        `Failed to extract variables: ${error instanceof Error ? error.message : String(error)}`,
        'error'
      )
      throw error
    }
  }

  /**
   * Validate and enhance extracted variables
   */
  private _validateAndEnhanceVariables(
    variables: WorkflowVariable[],
    workflow: SemanticWorkflow
  ): WorkflowVariable[] {
    const validated: WorkflowVariable[] = []
    const seenNames = new Set<string>()

    for (const variable of variables) {
      // Validate step index is within bounds
      if (variable.stepIndex < 0 || variable.stepIndex >= workflow.steps.length) {
        Logging.log(
          'VariableExtractorService',
          `Skipping variable ${variable.name}: invalid stepIndex ${variable.stepIndex}`,
          'warning'
        )
        continue
      }

      // Ensure unique variable names
      let uniqueName = variable.name
      let counter = 1
      while (seenNames.has(uniqueName)) {
        uniqueName = `${variable.name}${counter}`
        counter++
      }
      seenNames.add(uniqueName)

      // Enhance with validation based on type
      const enhancedVariable: WorkflowVariable = {
        ...variable,
        name: uniqueName,
        validation: this._inferValidation(variable)
      }

      validated.push(enhancedVariable)
    }

    return validated
  }

  /**
   * Infer validation rules based on variable type and default value
   */
  private _inferValidation(variable: WorkflowVariable): WorkflowVariable['validation'] {
    const baseValidation = variable.validation || { required: true }

    switch (variable.type) {
      case 'email':
        return {
          ...baseValidation,
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
          required: true
        }

      case 'url':
        return {
          ...baseValidation,
          pattern: '^https?://.+',
          required: true
        }

      case 'phone':
        return {
          ...baseValidation,
          pattern: '^[\\d\\s\\-\\+\\(\\)]+$',
          minLength: 10,
          maxLength: 20
        }

      case 'number':
        return {
          ...baseValidation,
          min: variable.defaultValue ? parseFloat(variable.defaultValue) : undefined
        }

      case 'string':
        // Infer max length from default value if reasonable
        if (variable.defaultValue.length > 0 && variable.defaultValue.length < 1000) {
          return {
            ...baseValidation,
            maxLength: Math.max(variable.defaultValue.length * 2, 100)
          }
        }
        return baseValidation

      case 'textarea':
        return {
          ...baseValidation,
          minLength: 0,
          maxLength: 10000 // Large limit for textareas
        }

      default:
        return baseValidation
    }
  }
}

