import { useState } from 'react'

function getBotResponse(input) {
  const s = input.toLowerCase()
  if (s.includes('donate')) {
    return 'Go to Donate Food page and fill details.'
  }
  if (s.includes('request')) {
    return 'NGOs can request food from dashboard.'
  }
  if (s.includes('ngo')) {
    return 'NGOs help distribute food to needy people.'
  }
  if (s.includes('contact')) {
    return 'Contact us at support@annasetu.com'
  }
  if (s.includes('safety') || s.includes('hygiene') || s.includes('hygienic')) {
    return 'Ensure food is packed, not expired, and stored hygienically before listing.'
  }
  return "Sorry, I didn't understand. Try asking differently!"
}

export default function FoodMitra() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi! I am FoodMitra 🤖\nI can help you donate food or request food.\nAsk me anything!' },
  ])
  const [input, setInput] = useState('')

  const send = () => {
    const t = input.trim()
    if (!t) return
    setMessages((m) => [...m, { from: 'user', text: t }])
    setInput('')
    setTimeout(() => {
      setMessages((m) => [...m, { from: 'bot', text: getBotResponse(t) }])
    }, 400)
  }

  return (
    <div className="foodmitra">
      <button
        type="button"
        className="foodmitra-toggle"
        aria-label="Open FoodMitra chat"
        onClick={() => setOpen((o) => !o)}
      >
        <i className="fa-solid fa-robot" />
      </button>
      {open && (
        <div className="foodmitra-panel card shadow">
          <div className="foodmitra-head">
            <strong>FoodMitra</strong>
            <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close">
              <i className="fa-solid fa-xmark" />
            </button>
          </div>
          <div className="foodmitra-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`bubble ${msg.from}`}>
                {msg.text}
              </div>
            ))}
          </div>
          <div className="foodmitra-input-row">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Type a message…"
            />
            <button type="button" className="btn btn-primary btn-sm" onClick={send}>
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
