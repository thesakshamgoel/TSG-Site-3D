import { useEffect, useRef, useState } from 'react'
import { PAGES } from '../reels/routes'
import { asset } from '../data/asset'
import './Crafts.css'

const CRAFTS = PAGES.slice(0, 5) // the sixth page is All Works

/** Who he is: his photograph, his name, and a short strip of film with one craft in each frame. */
export default function Crafts({ profile }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <div className={`cr container ${seen ? 'is-seen' : ''}`} ref={ref}>
      <img className="cr__photo" src={profile.photoLowkey || asset('/photo-lowkey.webp')} alt={`Portrait of ${profile.name}`} width="1192" height="1192" decoding="async" />
      <h2 className="cr__name">{profile.name}</h2>
      <ul className="cr__strip">
        {CRAFTS.map((c, i) => (
          <li key={c.name} style={{ '--i': i }}>{c.name}</li>
        ))}
      </ul>
    </div>
  )
}
