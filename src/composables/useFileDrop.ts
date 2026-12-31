import { onScopeDispose, readonly, ref, type Ref } from 'vue'

/** Accepts a file dropped anywhere in the window. */
export function useFileDrop(onFile: (file: File) => void): {
  isDragging: Readonly<Ref<boolean>>
} {
  const isDragging = ref(false)
  // dragenter and dragleave also fire for children, so the depth is tracked.
  let depth = 0

  function hasFiles(event: DragEvent): boolean {
    return event.dataTransfer?.types.includes('Files') ?? false
  }

  function onDragEnter(event: DragEvent): void {
    if (hasFiles(event)) {
      depth++
      isDragging.value = true
    }
  }

  function onDragOver(event: DragEvent): void {
    if (hasFiles(event)) {
      event.preventDefault()
    }
  }

  function onDragLeave(event: DragEvent): void {
    if (hasFiles(event) && --depth <= 0) {
      depth = 0
      isDragging.value = false
    }
  }

  function onDrop(event: DragEvent): void {
    if (!hasFiles(event)) {
      return
    }

    event.preventDefault()
    depth = 0
    isDragging.value = false

    const file = event.dataTransfer?.files[0]

    if (file) {
      onFile(file)
    }
  }

  const listeners = {
    dragenter: onDragEnter,
    dragover: onDragOver,
    dragleave: onDragLeave,
    drop: onDrop,
  } as const
  const types = Object.keys(listeners) as (keyof typeof listeners)[]

  types.forEach((type) => {
    window.addEventListener(type, listeners[type])
  })

  onScopeDispose(() => {
    types.forEach((type) => {
      window.removeEventListener(type, listeners[type])
    })
  })

  return { isDragging: readonly(isDragging) }
}
