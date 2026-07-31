import { ref, computed } from 'vue'

export function useCursorAnchor() {
  const anchor = ref({ x: 0, y: 0 })

  const reference = computed(() => ({
    getBoundingClientRect: () =>
      ({
        width: 0,
        height: 0,
        left: anchor.value.x,
        right: anchor.value.x,
        top: anchor.value.y,
        bottom: anchor.value.y,
        x: anchor.value.x,
        y: anchor.value.y,
      }) as DOMRect,
  }))

  function onPointerMove(e: PointerEvent) {
    anchor.value = { x: e.clientX, y: e.clientY }
  }

  return { anchor, reference, onPointerMove }
}
