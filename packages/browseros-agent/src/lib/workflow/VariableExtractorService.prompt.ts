import type { SemanticWorkflow } from '@/lib/teach-mode/types'

/**
 * Generate prompt for variable extraction from workflow
 */
export function generateVariableExtractionPrompt(workflow: SemanticWorkflow): string {
  const stepsDescription = workflow.steps
    .map((step, index) => {
      const stepInfo = [
        `${index + 1}. Intent: ${step.intent}`,
        `   Action: ${step.action.description}`,
        `   Type: ${step.action.type}`
      ]

      // Add state information if available
      if (step.stateBefore?.screenshot) {
        stepInfo.push(`   Has screenshot: Yes`)
      }

      return stepInfo.join('\n')
    })
    .join('\n\n')

  return `
Analyze this browser automation workflow and identify all fields that should be variable/parameterized.

## Workflow Information

**Name:** ${workflow.metadata.name}
**Goal:** ${workflow.metadata.goal}
**Description:** ${workflow.metadata.description || 'N/A'}

## Workflow Steps

${stepsDescription}

## Variable Extraction Guidelines

Identify variables for:
1. **User Input Fields**: Text inputs, textareas, search boxes where users type values
2. **Form Data**: Email addresses, names, phone numbers, dates, etc.
3. **Dynamic Content**: URLs, search queries, file names, etc.
4. **Configuration Values**: Settings, options, preferences

**DO NOT** identify as variables:
- Navigation URLs (unless they contain dynamic parts like IDs)
- Button clicks or UI interactions
- Static text or labels
- System-generated values

## Variable Requirements

For each variable, provide:
1. **name**: Descriptive camelCase name (e.g., "recipientEmail", "postContent", "searchQuery")
2. **type**: One of: string, email, number, date, url, boolean, phone, name, address, textarea
3. **defaultValue**: The actual value from the recording (extract from step description or action)
4. **description**: Clear description of what this variable represents
5. **stepIndex**: Zero-based index of the step where this variable is used
6. **fieldDescription**: Description of the UI field (e.g., "Email input field in Gmail compose", "Subject line input")
7. **validation**: Optional validation rules (required, pattern, minLength, maxLength)

## Examples

### Example 1: Gmail Email
Workflow steps include:
- Type "john@example.com" in "To" field
- Type "Meeting Tomorrow" in "Subject" field
- Type "Hi John..." in email body

Variables:
[
  {
    "id": "var_1",
    "name": "recipientEmail",
    "type": "email",
    "defaultValue": "john@example.com",
    "description": "Email address of the recipient",
    "stepIndex": 1,
    "fieldDescription": "To field in Gmail compose window",
    "validation": { "required": true, "pattern": "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\\\.[a-zA-Z]{2,}$" }
  },
  {
    "id": "var_2",
    "name": "emailSubject",
    "type": "string",
    "defaultValue": "Meeting Tomorrow",
    "description": "Subject line of the email",
    "stepIndex": 2,
    "fieldDescription": "Subject field in Gmail compose window",
    "validation": { "required": true, "maxLength": 200 }
  },
  {
    "id": "var_3",
    "name": "emailBody",
    "type": "textarea",
    "defaultValue": "Hi John...",
    "description": "Body content of the email",
    "stepIndex": 3,
    "fieldDescription": "Email body textarea in Gmail compose",
    "validation": { "required": true, "maxLength": 10000 }
  }
]

### Example 2: LinkedIn Search
Workflow steps include:
- Navigate to linkedin.com
- Type "Software Engineer" in search box
- Click search button

Variables:
[
  {
    "id": "var_1",
    "name": "searchQuery",
    "type": "string",
    "defaultValue": "Software Engineer",
    "description": "Search query for LinkedIn job search",
    "stepIndex": 1,
    "fieldDescription": "Search input field on LinkedIn homepage",
    "validation": { "required": true, "minLength": 1, "maxLength": 100 }
  }
]

## Instructions

1. Analyze each step carefully
2. Look for typed text, form inputs, search queries
3. Extract the actual values from step descriptions
4. Infer variable types from context (email addresses → email, numbers → number, etc.)
5. Provide meaningful variable names
6. Include appropriate validation rules

Return a JSON object with this structure:
{
  "variables": [
    {
      "id": "var_1",
      "name": "variableName",
      "type": "string|email|number|date|url|boolean|phone|name|address|textarea",
      "defaultValue": "extracted value",
      "description": "what this represents",
      "stepIndex": 0,
      "fieldDescription": "where it's used",
      "validation": { "required": true, ... }
    }
  ],
  "reasoning": "brief explanation of why these variables were identified",
  "confidence": 0.95
}

Focus on identifying variables that make sense to parameterize for workflow reuse.
`
}




