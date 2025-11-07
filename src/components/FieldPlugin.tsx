import { FunctionComponent, useState, useEffect, useCallback } from 'react'
import { useFieldPlugin } from '@storyblok/field-plugin/react'
import RichTextEditor from './RichTextEditor'
import {
  FieldOverride,
  PluginContent,
  ReferenceData,
  StoryblokComponent,
  ReferenceComponent,
} from '../types'
import { getFieldType, isFieldOverridable, formatFieldName } from '../utils'
import './ReferenceOverride.css'

const FieldPlugin: FunctionComponent = () => {
  const { type, data, actions } = useFieldPlugin()

  const [referenceData, setReferenceData] = useState<ReferenceData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldOverrides, setFieldOverrides] = useState<FieldOverride[]>(
    data?.content &&
      typeof data.content === 'object' &&
      'fieldOverrides' in data.content
      ? (data.content as PluginContent).fieldOverrides
      : [],
  )
  const [referencedComponentType, setReferencedComponentType] =
    useState<string>(
      data?.content &&
        typeof data.content === 'object' &&
        'referencedComponentType' in data.content
        ? (data.content as PluginContent).referencedComponentType
        : '',
    )
  const [referencedTitle, setReferencedTitle] = useState<string>(
    data?.content &&
      typeof data.content === 'object' &&
      'referencedTitle' in data.content
      ? (data.content as PluginContent).referencedTitle
      : '',
  )
  const [isInitialized, setIsInitialized] = useState(false)

  // Find the current Reference component in the story using blockUid
  const findCurrentReference = useCallback(() => {
    if (!data?.story || !data?.blockUid) return null

    const findBlockByUid = (blocks: unknown[]): ReferenceComponent | null => {
      for (const block of blocks) {
        const blockObj = block as StoryblokComponent

        // Check if this is the block we're looking for
        if (blockObj._uid === data.blockUid) {
          return block as ReferenceComponent
        }

        // If this block has children (like a section with body content), search recursively
        if (blockObj.body && Array.isArray(blockObj.body)) {
          const found = findBlockByUid(blockObj.body)
          if (found) return found
        }
      }
      return null
    }

    // Start searching from story.content.body
    if (data.story.content?.body && Array.isArray(data.story.content.body)) {
      return findBlockByUid(data.story.content.body)
    }

    return null
  }, [data?.story, data?.blockUid])

  // Resolve the reference using the access token
  const resolveReference = useCallback(
    async (referenceUuid: string) => {
      if (!data?.token) {
        setError('No access token available')
        return
      }
      setLoading(true)
      setError(null)
      try {
        const response = await fetch(
          `https://api.storyblok.com/v2/cdn/stories/${referenceUuid}?token=${data.token}&find_by=uuid&version=draft`,
        )
        if (!response.ok) {
          throw new Error(`Failed to fetch reference: ${response.statusText}`)
        }
        const result = await response.json()
        setReferenceData(result.story.content)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to resolve reference',
        )
      } finally {
        setLoading(false)
      }
    },
    [data?.token],
  )

  // Load reference data when component mounts
  useEffect(() => {
    const currentReference = findCurrentReference()
    if (currentReference && currentReference.reference && !referenceData) {
      resolveReference(currentReference.reference)
    }
  }, [findCurrentReference, resolveReference, referenceData])

  // Initialize field overrides from saved data
  useEffect(() => {
    if (!isInitialized && data?.content !== undefined) {
      // data.content is now available (could be object or undefined/null)
      if (
        typeof data.content === 'object' &&
        data.content !== null &&
        'fieldOverrides' in data.content
      ) {
        const pluginContent = data.content as PluginContent
        setFieldOverrides(pluginContent.fieldOverrides)
        setReferencedComponentType(pluginContent.referencedComponentType)
        setReferencedTitle(pluginContent.referencedTitle)
      }
      // Set initialized once we know the content state (even if it's empty)
      setIsInitialized(true)
    }
  }, [data?.content, data?.blockUid, isInitialized])

  // Set referenced component type and title when reference data is loaded
  useEffect(() => {
    if (referenceData && referenceData.component && !referencedComponentType) {
      setReferencedComponentType(referenceData.component as string)
    }
    if (referenceData && referenceData.title && !referencedTitle) {
      setReferencedTitle(referenceData.title as string)
    }
  }, [referenceData, referencedComponentType, referencedTitle])

  // Update plugin content when field overrides change (only after initialization)
  useEffect(() => {
    if (actions && isInitialized) {
      const pluginContent: PluginContent = {
        fieldOverrides,
        referencedComponentType,
        referencedTitle,
      }
      actions.setContent(pluginContent)
    }
  }, [
    fieldOverrides,
    referencedComponentType,
    referencedTitle,
    actions,
    isInitialized,
  ])

  const addFieldOverride = () => {
    setFieldOverrides([
      ...fieldOverrides,
      { fieldName: '', value: '', fieldType: 'text' },
    ])
  }

  const updateFieldOverride = (
    index: number,
    updates: Partial<FieldOverride>,
  ) => {
    const newOverrides = [...fieldOverrides]
    const processedUpdates = { ...updates }

    // RichTextEditor already handles transformation to Storyblok format

    newOverrides[index] = { ...newOverrides[index], ...processedUpdates }
    setFieldOverrides(newOverrides)
  }

  const removeFieldOverride = (index: number) => {
    setFieldOverrides(fieldOverrides.filter((_, i) => i !== index))
  }

  const renderFieldInput = (override: FieldOverride, index: number) => {
    const fieldType = getFieldType(override.fieldName, referenceData)

    switch (fieldType) {
      case 'boolean':
        return (
          <input
            type="checkbox"
            checked={override.value === true}
            onChange={(e) =>
              updateFieldOverride(index, { value: e.target.checked })
            }
            className="field-input"
          />
        )
      case 'number':
        return (
          <input
            type="number"
            value={String(override.value || '')}
            onChange={(e) =>
              updateFieldOverride(index, {
                value: parseFloat(e.target.value) || 0,
              })
            }
            className="field-input"
          />
        )
      case 'richtext':
        return (
          <RichTextEditor
            value={String(override.value || '')}
            onChange={(value) =>
              updateFieldOverride(index, { value, fieldType: 'richtext' })
            }
            placeholder="Enter rich text content..."
          />
        )
      default:
        return (
          <input
            type="text"
            value={String(override.value || '')}
            onChange={(e) =>
              updateFieldOverride(index, { value: e.target.value })
            }
            className="field-input"
          />
        )
    }
  }

  if (type !== 'loaded') {
    return <div className="loading">Loading...</div>
  }

  const currentReference = findCurrentReference()

  return (
    <div className="reference-override">
      {loading && !referenceData && (
        <div className="loading">Loading reference data...</div>
      )}

      {error && <div className="error">Error: {error}</div>}

      {!currentReference && (
        <div className="error">
          No Reference component found at this location.
        </div>
      )}

      {referenceData && (
        <div className="content">
          <div>
            <div className="overrides-header">
              <button
                type="button"
                onClick={addFieldOverride}
                className="add-override-btn"
                disabled={
                  !referenceData ||
                  Object.keys(referenceData).filter((fieldName) =>
                    isFieldOverridable(fieldName, referenceData),
                  ).length === 0
                }
              >
                + Add Override
              </button>
            </div>

            {fieldOverrides.length === 0 && (
              <p className="no-overrides">
                {referenceData &&
                Object.keys(referenceData).filter((fieldName) =>
                  isFieldOverridable(fieldName, referenceData),
                ).length === 0
                  ? 'No overridable fields found in this reference.'
                  : 'No field overrides configured.'}
              </p>
            )}

            {fieldOverrides.map((override, index) => (
              <div
                key={index}
                className="field-override"
              >
                <button
                  type="button"
                  onClick={() => removeFieldOverride(index)}
                  className="remove-btn"
                  title="Remove override"
                >
                  ×
                </button>

                <div className="field-row">
                  <select
                    value={override.fieldName}
                    onChange={(e) => {
                      const fieldName = e.target.value
                      const fieldValue = referenceData[fieldName]
                      const fieldType = getFieldType(fieldName, referenceData)

                      // Handle richtext fields - convert object to JSON string
                      let processedValue = fieldValue
                      if (
                        fieldType === 'richtext' &&
                        typeof fieldValue === 'object'
                      ) {
                        processedValue = JSON.stringify(fieldValue)
                      } else if (
                        fieldValue === undefined ||
                        fieldValue === null
                      ) {
                        processedValue = ''
                      }

                      updateFieldOverride(index, {
                        fieldName,
                        value: processedValue,
                        fieldType,
                      })
                    }}
                    className="field-select"
                  >
                    <option value="">Select field to override</option>
                    {Object.keys(referenceData)
                      .filter((fieldName) =>
                        isFieldOverridable(fieldName, referenceData),
                      )
                      .map((fieldName) => (
                        <option
                          key={fieldName}
                          value={fieldName}
                        >
                          {formatFieldName(fieldName)}
                        </option>
                      ))}
                  </select>
                </div>

                {override.fieldName && (
                  <div className="field-input-container">
                    <label className="field-label">Override value:</label>
                    {renderFieldInput(override, index)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default FieldPlugin
