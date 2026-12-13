import { useEffect, useRef } from 'react'

const stack: (() => void)[] = []

/** Ochiq oynani yopadi. Android "orqaga" tugmasi va Esc shu yerdan o'tadi. */
export function closeTop(): boolean {
  const top = stack.at(-1)
  top?.()
  return !!top
}

export function useBackClose(onClose: () => void) {
  const latest = useRef(onClose)
  latest.current = onClose
  useEffect(() => {
    const fn = () => latest.current()
    stack.push(fn)
    return () => void stack.splice(stack.indexOf(fn), 1)
  }, [])
}
