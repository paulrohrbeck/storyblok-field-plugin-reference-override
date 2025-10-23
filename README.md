# Storyblok Reference Override Plugin

This React project is a Storyblok field plugin that allows you to override specific fields of referenced components. It automatically detects Reference components in your story, resolves the referenced content, and provides a user-friendly interface to override individual fields while preserving the original structure.

## Features

- **Automatic Reference Detection**: Finds and resolves Reference components in your story
- **Field Override Management**: Select and override specific fields from referenced content
- **Rich Text Support**: Full rich text editing with TipTap editor that matches Storyblok's UI
- **Smart Field Filtering**: Automatically filters out system fields and complex types
- **Type-Aware Inputs**: Different input types based on field data (text, number, boolean, rich text)
- **Component Information**: Passes through referenced component type and title so they can be used in the block preview

## How It Works

1. **Reference Detection**: The plugin automatically finds the `Reference` component where it's being used
2. **Content Resolution**: Uses Storyblok's API to fetch the referenced content with all its fields
3. **Field Selection**: Provides a dropdown to select which fields to override (filters out system fields)
4. **Value Override**: Allows editing of selected fields with appropriate input types
5. **Rich Text Editing**: Special handling for rich text fields with a full-featured editor
6. **Data Storage**: Saves overrides along with component metadata for context

## Usage

For development, run the application locally with

```shell
npm run dev
```

and open the [Sandbox](https://plugin-sandbox.storyblok.com/field-plugin/).

To build the project, run

```shell
npm run build
```

Deploy the field plugin with the CLI. Issue a [personal access token](https://app.storyblok.com/#/me/account?tab=token), rename `.env.local.example` to `.env.example`, open the file, set the value `STORYBLOK_PERSONAL_ACCESS_TOKEN`, and run

```shell
npm run deploy
```

## Technical Details

### Data Structure

The plugin stores data in the following format:

```typescript
{
  fieldOverrides: [
    { fieldName: "title", value: "New Title", fieldType: "text" }
  ],
  referencedComponentType: "footer-form",
  referencedTitle: "Global Footer Form"
}
```

See the `ExampleReferenceComponent.astro` for an example of how it's being rendered.

### Supported Field Types

- **Text**: Simple text inputs
- **Number**: Number inputs with validation
- **Boolean**: Checkbox inputs
- **Rich Text**: Full-featured TipTap editor with Storyblok-compatible output
