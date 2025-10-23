import { ReferenceData } from './types'

/**
 * Get the field type based on the value from reference data
 */
export const getFieldType = (
  fieldName: string,
  referenceData: ReferenceData | null,
): string => {
  if (!referenceData) return 'text'
  const value = referenceData[fieldName]

  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'number') return 'number'
  if (typeof value === 'string') return 'text'
  if (Array.isArray(value)) return 'array'
  if (typeof value === 'object') {
    if ((value as { type: string })?.type === 'doc') return 'richtext'
    return 'object'
  }
  return 'text'
}

/**
 * Check if a field should be overridable
 */
export const isFieldOverridable = (
  fieldName: string,
  referenceData: ReferenceData | null,
): boolean => {
  // Don't allow overriding system fields
  if (fieldName.startsWith('_') || fieldName === 'component') {
    return false
  }

  if (!referenceData) return false

  const fieldType = getFieldType(fieldName, referenceData)

  // Don't allow overriding arrays or objects
  if (fieldType === 'array' || fieldType === 'object') {
    return false
  }

  return true
}

/**
 * Convert camelCase to readable format
 */
export const formatFieldName = (fieldName: string): string => {
  return fieldName
    .replace(/([A-Z])/g, ' $1') // Add space before capital letters
    .replace(/^./, (str) => str.toUpperCase()) // Capitalize first letter
    .trim()
}
