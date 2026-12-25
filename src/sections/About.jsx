import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Reveal from '../components/Reveal'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { emailEnabled, sendEmail } from '../data/email'
import { toast } from '../components/Toast'
import { firebaseEnabled } from '../firebase/config'
import { watchUser, signInVisitor, signOutUser } from '../firebase/auth'
import Crafts from './Crafts'
import KindWords from './KindWords'
import './About.css'

function Chapter({ no, title, children }) {
  return (
    <div className="chapter">
      <Reveal>
        <div className="chapter__head">
          {no && <span className="chapter__no">{no}</span>}
          <h3 className="chapter__title">{title}</h3>
          <motion.span
            className="chapter__rule"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: '0 50%' }}
          />
        </div>
      </Reveal>
      {children}
    </div>
  )
}


// a heading whose letters rise out of a mask when it comes into view
function RollIn({ text, as: Tag = 'h4', className }) {
  return (
    <Tag className={className} aria-label={text}>
      {text.split(' ').map((word, w) => (
        <span key={w} className="rollin__word" aria-hidden="true">
          {Array.from(word).map((ch, k) => (
            <span key={k} className="rollin">
              <motion.span
                initial={{ y: '105%' }}
                whileInView={{ y: '0%' }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.7, delay: (w * 5 + k) * 0.035, ease: [0.22, 1, 0.36, 1] }}
              >
                {ch}
              </motion.span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  )
}

function ContactForm({ email, user }) {
  // prefilled from the visitor's Google account when they're signed in
  const [form, setForm] = useState({
    name: user?.displayName || '',
    email: user?.email || '',
    type: 'Narrative Short / Feature',
    budget: 'Under $2,000',
    timeline: 'Within 2 – 4 weeks',
    message: '',
  })
  const [sent, setSent] = useState(false)
  const [drafted, setDrafted] = useState(false)
  const [sending, setSending] = useState(false)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const mailtoFallback = () => {
    const subject = encodeURIComponent(`New enquiry — ${form.type} — ${form.name}`)
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nProject: ${form.type}\nBudget: ${form.budget}\nTimeline: ${form.timeline}\n\n${form.message}`
    )
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`
  }
  const openDraft = () => {
    try {
      mailtoFallback()
    } catch {
      toast.error(
        `Couldn’t open your email app. Please send this enquiry directly to ${email}.`
      )
      return
    }
    setDrafted(true)
    toast.info(
      'Your email app opened with the message drafted — press Send there to finish.'
    )
  }
  const submit = async (e) => {
    e.preventDefault()
    if (emailEnabled) {
      setSending(true)
      try {
        await sendEmail({
          subject: `New enquiry — ${form.type} — ${form.name}`,
          from_name: form.name,
          replyto: form.email,
          Name: form.name,
          Email: form.email,
          Project: form.type,
          Budget: form.budget,
          Timeline: form.timeline,
          Brief: form.message,
        })
        setSent(true)
        toast.success('Enquiry sent — I’ll reply within 24–48h.')
      } catch {
        openDraft() // relay failed — still deliver via the mail client
      } finally {
        setSending(false)
      }
    } else {
      openDraft() // local mode — straight to the mail client
    }
  }
  return (
    <form className="cform" onSubmit={submit} aria-busy={sending || undefined}>
      <div className="cform__row">
        <label>
          <span>Name</span>
          <input required autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Your name" />
        </label>
        <label>
          <span>Email</span>
          <input required type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@studio.com" />
        </label>
      </div>
      <label>
        <span>Project scope</span>
        <select value={form.type} onChange={(e) => set('type', e.target.value)}>
          <option>Commercial Trailer / Spot</option>
          <option>Official Music Video</option>
          <option>Documentary / Sports Feature</option>
          <option>Narrative Short / Feature</option>
          <option>Colour Grading &amp; Finishing</option>
          <option>Photo &amp; Graphics</option>
          <option>Other</option>
        </select>
      </label>
      <div className="cform__row">
        <label>
          <span>Budget</span>
          <select value={form.budget} onChange={(e) => set('budget', e.target.value)}>
            <option>Under $2,000</option>
            <option>$2,000 – $5,000</option>
            <option>$5,000 – $10,000</option>
            <option>$10,000+</option>
          </select>
        </label>
        <label>
          <span>Timeline</span>
          <select value={form.timeline} onChange={(e) => set('timeline', e.target.value)}>
            <option>Urgent (&lt; 1 week)</option>
            <option>Within 2 – 4 weeks</option>
            <option>1 – 2 months</option>
            <option>Flexible schedule</option>
          </select>
        </label>
      </div>
      <label>
        <span>Brief</span>
        <textarea required rows={4} value={form.message} onChange={(e) => set('message', e.target.value)} placeholder="Tell me about the project, timeline and budget…" />
      </label>
      <div className="cform__foot">
        <button className="btn primary" type="submit" disabled={sending || sent || drafted}>
          {sent ? 'Sent ✓' : drafted ? 'Draft opened' : sending ? 'Sending…' : 'Send enquiry'}
        </button>
        <span className="timecode">Replies within 24–48h</span>
      </div>
    </form>
  )
}

function ReviewForm({ email, user }) {
  const [form, setForm] = useState({
    name: user?.displayName || '',
    role: '',
    rating: 5,
    quote: '',
  })
  const [sent, setSent] = useState(false)
  const [drafted, setDrafted] = useState(false)
  const [sending, setSending] = useState(false)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const mailtoFallback = () => {
    const subject = encodeURIComponent(`New review — ${form.name}`)
    const stars = '★'.repeat(form.rating) + '☆'.repeat(5 - form.rating)
    const account = user?.email ? `\nGoogle account: ${user.email}` : ''
    const body = encodeURIComponent(
      `Name: ${form.name}\nRole / Project: ${form.role}\nRating: ${stars} (${form.rating}/5)${account}\n\n${form.quote}`
    )
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`
  }
  const openDraft = () => {
    try {
      mailtoFallback()
    } catch {
      toast.error(
        `Couldn’t open your email app. Please send this review directly to ${email}.`
      )
      return
    }
    setDrafted(true)
    toast.info(
      'Your email app opened with the review drafted — press Send there to finish.'
    )
  }
  const submit = async (e) => {
    e.preventDefault()
    const stars = '★'.repeat(form.rating) + '☆'.repeat(5 - form.rating)
    if (emailEnabled) {
      setSending(true)
      try {
        const fields = {
          subject: `New review — ${form.name} (${form.rating}/5)`,
          from_name: form.name,
          Name: form.name,
          Role: form.role,
          Rating: `${stars} (${form.rating}/5)`,
          Review: form.quote,
        }
        if (user?.email) {
          // signed-in Google account — verified sender, reply straight to them
          fields.replyto = user.email
          fields['Google account'] = user.email
        }
        await sendEmail(fields)
        setSent(true)
        toast.success('Review sent — thank you!')
      } catch {
        openDraft() // relay failed — still deliver via the mail client
      } finally {
        setSending(false)
      }
    } else {
      openDraft() // local mode — straight to the mail client
    }
  }
  return (
    <form className="cform" onSubmit={submit} aria-busy={sending || undefined}>
      <div className="cform__row">
        <label>
          <span>Name</span>
          <input required autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Your name" />
        </label>
        <label>
          <span>Role / Project</span>
          <input
            required
            autoComplete="organization"
            value={form.role}
            onChange={(e) => set('role', e.target.value)}
            placeholder="Director, 'Question Mark'"
          />
        </label>
      </div>
      <label>
        <span>Rating</span>
        <div className="cform__stars" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={form.rating === n}
              className={`cform__star ${n <= form.rating ? 'is-on' : ''}`}
              onClick={() => set('rating', n)}
            >
              ★
            </button>
          ))}
        </div>
      </label>
      <label>
        <span>Your review</span>
        <textarea
          required
          rows={4}
          value={form.quote}
          onChange={(e) => set('quote', e.target.value)}
          placeholder="What was it like working together?"
        />
      </label>
      <div className="cform__foot">
        <button className="btn primary" type="submit" disabled={sending || sent || drafted}>
          {sent ? 'Sent ✓' : drafted ? 'Draft opened' : sending ? 'Sending…' : 'Send review'}
        </button>
        <span className="timecode">Sent directly to Saksham</span>
      </div>
    </form>
  )
}

export default function About({
  profile,
  projects,
  reviews,
  contactReq,
  children,
}) {
  const reduced = useReducedMotion()
  const [formTab, setFormTab] = useState('project') // 'project' | 'review'

  // "Get in touch" (or any external request) can open a specific contact tab.
  useEffect(() => {
    if (contactReq?.n) setFormTab(contactReq.tab)
  }, [contactReq])

  // Visitor Google login. Viewing the site is always open; starting a project,
  // leaving a review, and seeing direct contact details require signing in.
  // Without Firebase configured there's no auth to check, so nothing is gated.
  const [user, setUser] = useState(null)
  const [authErr, setAuthErr] = useState('')
  useEffect(() => watchUser(setUser), [])
  const gated = firebaseEnabled && !user
  const doSignIn = async () => {
    setAuthErr('')
    try {
      await signInVisitor()
    } catch (e) {
      if (e?.message !== 'firebase-disabled')
        setAuthErr('Sign-in failed — please try again.')
    }
  }
  const toContact = (tab) => {
    setFormTab(tab)
    const el = document.getElementById('contact')
    if (!el) return
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -90, duration: 1.2, force: true })
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  }
  return (
    <section className="about" id="about">
      <Crafts profile={profile} />

      {children}

      <KindWords reviews={reviews} projects={projects} onLeave={() => toContact('review')} />

      <div className="container">
        <Chapter no="" title="Start a project">
          <div className="contact" id="contact">
            <div className="contact__intro">
              <RollIn text="Let's roll." />
              <a href={`mailto:${profile.email}`} className="contact__email">
                {profile.email}
              </a>
              {/* the phone number stays behind sign-in, so scrapers can't lift it */}
              {!gated && profile.phone && (
                <a
                  href={`tel:${profile.phone.replace(/\s/g, '')}`}
                  className="contact__phone timecode"
                >
                  {profile.phone}
                </a>
              )}
              <div className="contact__actions">
                {profile.cv && (
                  <a href={profile.cv} download className="btn">
                    Download CV
                  </a>
                )}
                {profile.instagram && (
                  <a href={profile.instagram} target="_blank" rel="noreferrer" className="btn">
                    @{profile.instagramHandle}
                  </a>
                )}
              </div>
            </div>

            <div className="contact__form-col">
              {firebaseEnabled && user && (
                <div className="contact__signed">
                  {user.photoURL && (
                    <img src={user.photoURL} alt="" referrerPolicy="no-referrer" />
                  )}
                  <span>
                    Signed in as <strong>{user.displayName || user.email}</strong>
                  </span>
                  <button type="button" onClick={() => signOutUser()}>
                    Sign out
                  </button>
                </div>
              )}
              <div className="cform__tabs" role="tablist">
                <button
                  role="tab"
                  aria-selected={formTab === 'project'}
                  className={formTab === 'project' ? 'is-active' : ''}
                  onClick={() => setFormTab('project')}
                >
                  Start a Project
                </button>
                <button
                  role="tab"
                  aria-selected={formTab === 'review'}
                  className={formTab === 'review' ? 'is-active' : ''}
                  onClick={() => setFormTab('review')}
                >
                  Leave a Review
                </button>
              </div>
              {formTab === 'project' ? (
                // enquiries never need an account
                <ContactForm key={user?.uid || 'anon'} email={profile.email} user={user} />
              ) : gated ? (
                // reviews do, so each one comes from a real, named person
                <div className="contact__gate">
                  <h4>Sign in to leave a review</h4>
                  <p>
                    Reviews are tied to a Google account so every one on this
                    site comes from a real person. Enquiries never need one.
                  </p>
                  <button type="button" className="btn primary" onClick={doSignIn}>
                    Sign in with Google
                  </button>
                  {authErr && <span className="contact__gate-err">{authErr}</span>}
                </div>
              ) : (
                <ReviewForm key={user?.uid || 'anon'} email={profile.email} user={user} />
              )}
            </div>
          </div>
        </Chapter>
      </div>
    </section>
  )
}
