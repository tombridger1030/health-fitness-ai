# FileUpload Component Specification

## Overview

A drag-and-drop file upload component optimized for image uploads with automatic compression. Used throughout the app for capturing skin photos, fitness physique images, and goal reference photos.

**Current Implementation**: `src/components/ui/file-upload.tsx`

---

## Props Interface

```typescript
interface FileUploadProps {
  onUpload: (images: ProcessedImage[]) => void; // Callback with processed images
  maxFiles?: number; // Max files allowed (default: 1)
  maxSizeMB?: number; // Max file size in MB (default: 10)
  label?: React.ReactNode; // Main label text
  sublabel?: string; // Secondary instruction text
  value?: ProcessedImage[]; // Controlled value (existing uploads)
  className?: string; // Additional container classes
}

interface ProcessedImage {
  file: File; // Compressed file object
  preview: string; // Object URL for preview
  base64: string; // Base64 encoded data (for API submission)
}
```

---

## Variants

| Variant | Description                      | Current Status  |
| ------- | -------------------------------- | --------------- |
| Default | Single file upload               | Implemented     |
| Multi   | Multiple files (maxFiles > 1)    | Implemented     |
| Compact | Smaller dropzone for inline use  | Not implemented |
| Avatar  | Circular crop for profile photos | Not implemented |

---

## States

### Implemented States

| State       | Visual Changes                       | Interaction                  |
| ----------- | ------------------------------------ | ---------------------------- |
| Default     | Dashed border `#eaeaea`, Upload icon | Clickable, accepts drop      |
| Hover       | Border darkens to `#999`             | Cursor pointer               |
| Drag Active | Border `#0070f3`, bg `#f0f7ff`       | Visual feedback for drop     |
| Processing  | Spinner, "Processing..." text        | Disabled, cursor-not-allowed |
| Disabled    | opacity-50, cursor-not-allowed       | No interaction               |
| Has Value   | Shows preview grid                   | Can remove images            |

### Missing States (GAPS)

| State       | Required Changes                          |
| ----------- | ----------------------------------------- |
| Focus       | No visible focus ring on dropzone         |
| Error       | No error state for failed uploads         |
| Drag Reject | No visual feedback for invalid file types |

### State Styling Details

**Default**:

```
border-2 border-dashed border-[#eaeaea] rounded-lg p-8
```

**Hover**:

```
hover:border-[#999]
transition-colors
```

**Drag Active**:

```
border-[#0070f3] bg-[#f0f7ff]
```

**Processing**:

```
opacity-50 cursor-not-allowed
+ animated spinner (border-2 border-[#eaeaea] border-t-[#0070f3] animate-spin)
```

**Disabled (max files reached)**:

```
opacity-50 cursor-not-allowed
```

---

## Anatomy

```
┌─────────────────────────────────────────────────────────┐
│                    DROPZONE CONTAINER                   │
│  ┌───────────────────────────────────────────────────┐  │
│  │                                                   │  │
│  │              [Upload Icon h-10 w-10]              │  │
│  │                                                   │  │
│  │              "Drag & drop image"                  │  │
│  │              "or click to browse"                 │  │
│  │              "PNG, JPG up to 10MB"                │  │
│  │                                                   │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │               PREVIEW GRID (if value)            │   │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐         │   │
│  │  │  IMG 1  │  │  IMG 2  │  │  IMG 3  │         │   │
│  │  │   [X]   │  │   [X]   │  │   [X]   │         │   │
│  │  └─────────┘  └─────────┘  └─────────┘         │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘

Parts:
├── Container (div, space-y-4)
├── Dropzone (div with getRootProps)
│   ├── Hidden Input (input with getInputProps)
│   ├── Icon (Upload from lucide-react, h-10 w-10)
│   ├── Label (text-sm text-black)
│   ├── Sublabel (text-xs text-[#666])
│   └── File info (text-xs text-[#999])
├── Processing State (conditional)
│   ├── Spinner (h-8 w-8 animate-spin)
│   └── Processing text
└── Preview Grid (conditional, grid-cols-3 gap-4)
    └── Preview Item (relative group)
        ├── Image (aspect-square object-cover)
        └── Remove Button (absolute, opacity on hover)
```

---

## Animations

| Trigger              | Property           | Duration | Easing             | Current                |
| -------------------- | ------------------ | -------- | ------------------ | ---------------------- |
| Hover border         | border-color       | default  | transition-colors  | Yes                    |
| Remove button reveal | opacity            | default  | transition-opacity | Yes                    |
| Spinner rotation     | rotate             | 1s       | linear             | Yes (animate-spin)     |
| Drag enter           | background, border | -        | instant            | **Gap: no transition** |

---

## Image Processing

The component includes automatic image compression:

```typescript
const options = {
  maxSizeMB: 1, // Compress to max 1MB
  maxWidthOrHeight: 1920, // Max dimension
  useWebWorker: true, // Background processing
};
```

**Processing Pipeline**:

1. File dropped/selected
2. Set `isProcessing = true`
3. Compress with `browser-image-compression`
4. Generate preview URL (`URL.createObjectURL`)
5. Convert to base64 for API submission
6. Call `onUpload` with processed images
7. Set `isProcessing = false`

---

## Accessibility Audit

### Current Implementation

| Requirement         | Status  | Notes                                  |
| ------------------- | ------- | -------------------------------------- |
| Semantic HTML       | Partial | Uses `<input type="file">` but hidden  |
| Keyboard accessible | Yes     | Via react-dropzone                     |
| Focus indicator     | **No**  | Missing visible focus ring             |
| ARIA labels         | **No**  | Input lacks explicit label association |
| Screen reader text  | Partial | Visual text only                       |
| Touch target        | Yes     | p-8 provides large area                |

### Required Fixes

1. **Add focus ring to dropzone**:

```jsx
"focus-within:ring-2 focus-within:ring-[#0070f3] focus-within:ring-offset-2";
```

2. **Associate label with input**:

```jsx
<input {...getInputProps()} id="file-upload" aria-label={label} />
```

3. **Add aria-describedby for file requirements**:

```jsx
<span id="file-requirements" className="sr-only">
  Accepts PNG and JPG files up to {maxSizeMB} megabytes
</span>
<input aria-describedby="file-requirements" />
```

4. **Remove button needs aria-label**:

```jsx
<button aria-label={`Remove image ${index + 1}`}>
```

---

## Token Usage Analysis

### Current (Hardcoded)

| Usage             | Current Value | Should Be               |
| ----------------- | ------------- | ----------------------- |
| Border default    | `#eaeaea`     | `var(--border)`         |
| Border hover      | `#999`        | `var(--border-hover)`   |
| Border active     | `#0070f3`     | `var(--accent)`         |
| Background active | `#f0f7ff`     | `var(--accent-light)`   |
| Text label        | `text-black`  | `var(--foreground)`     |
| Text sublabel     | `#666`        | `var(--text-secondary)` |
| Text muted        | `#999`        | `var(--text-muted)`     |
| Spinner border    | `#eaeaea`     | `var(--border)`         |
| Spinner accent    | `#0070f3`     | `var(--accent)`         |

### Recommended Token Migration

```jsx
// Before
"border-[#eaeaea] hover:border-[#999]";
"border-[#0070f3] bg-[#f0f7ff]";

// After
"border-border hover:border-border-hover";
"border-accent bg-accent-light";
```

---

## Edge Cases

| Case              | Current Handling              | Recommended                      |
| ----------------- | ----------------------------- | -------------------------------- |
| Max files reached | opacity-50, disabled          | Add "Maximum files reached" text |
| Invalid file type | Silently rejected             | Show error toast/message         |
| File too large    | Silently rejected             | Show size error                  |
| Compression fails | console.error, continues      | Show error state                 |
| Memory cleanup    | URL.revokeObjectURL on remove | Add cleanup on unmount           |
| Drag non-image    | No visual feedback            | Show rejection styling           |

---

## Implementation Checklist

### Current Status

- [x] Basic dropzone functionality
- [x] Multi-file support
- [x] Image compression
- [x] Base64 conversion
- [x] Preview grid
- [x] Remove functionality
- [x] Processing state with spinner
- [x] Disabled when max reached
- [x] Drag active styling

### Missing Features

- [ ] Focus ring on dropzone
- [ ] Error state UI
- [ ] Drag rejection styling
- [ ] ARIA labels
- [ ] Token migration (hardcoded colors)
- [ ] Unmount cleanup for object URLs
- [ ] Error handling UI (not just console)
- [ ] File type validation feedback
- [ ] Size validation feedback

---

## Related Components

- `ZoneCard` - Wraps FileUpload for skin analysis zones
- `CaptureModal` - Camera capture alternative
- `CameraCapture` - Real-time camera component

---

## Recommended Improvements

### Priority 1: Accessibility

```jsx
// Add to dropzone div
className={cn(
  "...",
  "focus-within:ring-2 focus-within:ring-accent focus-within:outline-none"
)}

// Add to remove button
aria-label={`Remove uploaded image ${index + 1}`}
```

### Priority 2: Token Migration

Replace all hardcoded hex values with CSS variables for theming support.

### Priority 3: Error Handling

```typescript
interface FileUploadProps {
  // ... existing
  onError?: (error: FileUploadError) => void;
  errorMessage?: string;
}

type FileUploadError =
  | { type: "size"; file: string; maxSize: number }
  | { type: "type"; file: string; acceptedTypes: string[] }
  | { type: "compression"; file: string; error: Error };
```

### Priority 4: Cleanup

```typescript
// Add useEffect for cleanup
React.useEffect(() => {
  return () => {
    value.forEach((img) => URL.revokeObjectURL(img.preview));
  };
}, []);
```
