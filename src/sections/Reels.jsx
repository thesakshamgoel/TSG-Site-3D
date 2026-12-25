import { memo, useLayoutEffect, useRef } from 'react'
import { CARDS_HTML, mountCards } from '../reels/cards'

const html = { __html: CARDS_HTML }

/**
 * The numbers, the six cards and the moving words. They run on their own frame
 * loop outside React, so scrolling never waits for a render.
 */
function Reels({ back, onReady }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const stop = mountCards(ref.current, back)
    onReady?.()
    return stop
    // mounted once: `back` only matters on arrival
  }, [])
  return <div className="rh" ref={ref} dangerouslySetInnerHTML={html} />
}
export default memo(Reels, () => true)
