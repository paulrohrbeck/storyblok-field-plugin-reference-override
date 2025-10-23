export interface FieldOverride {
  fieldName: string
  value: unknown
  fieldType: string
}

export interface PluginContent {
  fieldOverrides: FieldOverride[]
  referencedComponentType: string
  referencedTitle: string
}

export interface ReferenceData {
  [key: string]: unknown
}

export interface StoryblokComponent {
  component: string
  _uid: string
  [key: string]: unknown
}

export interface ReferenceComponent extends StoryblokComponent {
  component: 'Reference'
  reference: string
}
