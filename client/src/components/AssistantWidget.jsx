import { useEffect, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Bot, MessageCircle, Send, X } from 'lucide-react'
import { apiRequest } from '../services/api.js'

export default function AssistantWidget() {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([{ role: 'assistant', text: '¡Hola! Puedo orientarte sobre planes y cobertura. Si un dato no está confirmado, te conecto con el equipo.' }])
  const endRef = useRef(null)
  const chat = useMutation({ mutationFn: (text) => apiRequest('/assistant/chat', { method: 'POST', body: JSON.stringify({ message: text }) }), onSuccess: (data) => setMessages((items) => [...items, { role: 'assistant', text: data.reply }]), onError: () => setMessages((items) => [...items, { role: 'assistant', text: 'No pude consultar ahora. Podés hablar directamente con nuestro equipo por WhatsApp.' }]) })
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, chat.isPending])
  const send = (event) => {
    event.preventDefault()
    const text = message.trim()
    if (!text || chat.isPending) return
    setMessages((items) => [...items, { role: 'user', text }])
    setMessage('')
    chat.mutate(text)
  }
  return <>
    {open && <section className="assistant-panel" aria-label="Asistente virtual"><header><span className="assistant-avatar"><Bot size={18} /></span><div><strong>Asistente RED ÓPTICA</strong><small>Planes y cobertura</small></div><button aria-label="Cerrar asistente" onClick={() => setOpen(false)}><X size={17} /></button></header><div className="assistant-messages" aria-live="polite">{messages.map((item, index) => <div className={`assistant-message ${item.role}`} key={`${item.role}-${index}`}>{item.text}</div>)}{chat.isPending && <div className="assistant-message assistant typing">Escribiendo…</div>}<div ref={endRef} /></div><form className="assistant-input" onSubmit={send}><input aria-label="Escribí tu consulta" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Escribí tu consulta…" maxLength={1200} /><button aria-label="Enviar consulta" disabled={!message.trim() || chat.isPending}><Send size={16} /></button></form><a className="assistant-human" href="https://wa.me/543813947792" target="_blank" rel="noreferrer">Hablar con una persona por WhatsApp</a></section>}
    <button className="assistant-launcher" aria-label={open ? 'Cerrar asistente virtual' : 'Abrir asistente virtual'} aria-expanded={open} onClick={() => setOpen((value) => !value)}>{open ? <X size={20} /> : <><MessageCircle size={18} /><span>¿Te ayudamos?</span></>}</button>
  </>
}
