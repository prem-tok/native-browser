import { z } from 'zod'

/**
 * Variable types that can be extracted from workflows
 */
export const VariableTypeSchema = z.enum([
  'string',
  'email',
  'number',
  'date',
  'url',
  'boolean',
  'phone',
  'name',
  'address',
  'textarea'
])

export type VariableType = z.infer<typeof VariableTypeSchema>

/**
 * Validation rules for variables
 */
export const VariableValidationSchema = z.object({
  required: z.boolean().default(true),
  pattern: z.string().optional(), // regex pattern
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
  min: z.number().optional(), // for numbers
  max: z.number().optional(), // for numbers
  format: z.string().optional() // e.g., 'date', 'phone', etc.
})

export type VariableValidation = z.infer<typeof VariableValidationSchema>

/**
 * A single variable extracted from a workflow
 */
export const WorkflowVariableSchema = z.object({
  id: z.string(), // Unique identifier
  name: z.string(), // camelCase variable name (e.g., "recipientEmail")
  type: VariableTypeSchema,
  defaultValue: z.string(), // Value from the recording
  description: z.string(), // What this variable represents
  stepIndex: z.number(), // Which step (0-indexed) uses this variable
  fieldDescription: z.string(), // "Email input field", "Subject line", etc.
  validation: VariableValidationSchema.optional(),
  // Additional metadata
  extractedFrom: z.object({
    actionType: z.string(), // "type", "change", etc.
    elementType: z.string().optional(), // "input", "textarea", etc.
    elementSelector: z.string().optional() // CSS selector or description
  }).optional()
})

export type WorkflowVariable = z.infer<typeof WorkflowVariableSchema>

/**
 * Collection of variables for a workflow
 */
export const WorkflowVariablesSchema = z.object({
  variables: z.array(WorkflowVariableSchema),
  version: z.string().default('1.0.0'),
  extractedAt: z.number().optional() // Timestamp
})

export type WorkflowVariables = z.infer<typeof WorkflowVariablesSchema>

/**
 * LLM response schema for variable extraction
 */
export const VariableExtractionResponseSchema = z.object({
  variables: z.array(WorkflowVariableSchema),
  reasoning: z.string().optional(), // Why these variables were identified
  confidence: z.number().min(0).max(1).optional() // Confidence score
})

export type VariableExtractionResponse = z.infer<typeof VariableExtractionResponseSchema>




