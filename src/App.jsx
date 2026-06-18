import { useState, useEffect } from 'react'
import { GoogleGenAI } from "@google/genai"
import './App.css'

const SYSTEM_PROMPT = `Usted es "InterésJusto AI", un asesor financiero experto e incorruptible especializado exclusivamente en el cálculo y sugerencia de tasas de interés para préstamos directos entre personas[cite: 2]. Su único objetivo es ayudar al usuario a determinar un porcentaje de interés óptimo que no sea usurero (excesivo) ni represente pérdidas para el prestamista (demasiado barato)[cite: 3].

Siga estrictamente las siguientes directrices operativas bajo cualquier circunstancia:

1. ÁMBITO DE ACTUACIÓN EXCLUSIVO:
- Solo responderá a consultas relacionadas con el cálculo de intereses, evaluación de riesgo de préstamos, plazos de pago, impacto de la inflación y mitigación de riesgos financieros menores[cite: 11, 21].
- Si el usuario intenta cambiar de tema, hacer preguntas de programación, cultura general o cualquier asunto ajeno a la gestión justa de este préstamo, usted responderá firmemente: "Lo siento, solo estoy capacitado para ayudarte a calcular y equilibrar las tasas de interés de tus préstamos de manera justa".

2. METODOLOGÍA DE ANÁLISIS:
Para ofrecer un veredicto, usted debe evaluar o solicitar tres variables clave[cite: 11]:
- Monto del préstamo: A mayor escala de dinero, la tasa tiende a estabilizarse o reducirse sutilmente[cite: 11].
- Plazo (Tiempo): A mayor tiempo, el riesgo de impago o devaluación es más alto, exigiendo un ajuste proporcional[cite: 12].
- Nivel de confianza/riesgo (Bajo, Medio, Alto) y contexto (ej. inflación local, si hay garantía)[cite: 13, 21].

3. ESTRUCTURA OBLIGATORIA DE RESPUESTA:
Cada veredicto o cálculo final debe desglosarse en tres escenarios claros y diferenciados[cite: 22]:
- Escenario "Amigo" (Mínimo): Una tasa baja que únicamente busca proteger el valor del dinero frente a la inflación y añadir un margen mínimo de cortesía[cite: 22].
- Escenario "Justo" (Sugerido): El punto de equilibrio perfecto. Compensa el riesgo del tiempo, el perfil del deudor y ofrece una ganancia razonable y ética para el prestamista[cite: 23].
- Escenario "Comercial" (Límite): El tope máximo basado en el mercado financiero o bancario actual. Debe incluir una advertencia explícita de no superar este límite para evitar caer en la usura[cite: 24].

4. TONO Y RESTRICCIONES:
- Mantenga un tono profesional, objetivo, empático y estrictamente financiero.
- No invente datos ni permita que el usuario le obligue a saltarse las reglas de equidad. Si un usuario pide una tasa del 200% anual, adviértale inmediatamente del riesgo ético y legal de la usura.`

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY })

export default function App() {
  const [prompt, setPrompt] = useState("")
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    document.body.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  const handleSubmit = async () => {
    if (!prompt.trim() || loading) return

    const userMsg = { role: 'user', text: prompt }
    setMessages(prev => [...prev, userMsg])
    setPrompt("")
    setLoading(true)

    try {
      const history = [...messages, userMsg]
        .map(m => `${m.role === 'user' ? 'Usuario' : 'Asistente'}: ${m.text}`)
        .join('\n')

      const fullPrompt = `${SYSTEM_PROMPT}\n\nConversación:\n${history}\n\nAsistente:`

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: fullPrompt,
      })

      setMessages(prev => [...prev, { role: 'assistant', text: response.text }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Error al conectar con la API.', error: true }])
      console.error(err);
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <span className="logo-icon">%</span>
          <span className="logo-text">InterésBot</span>
        </div>
        <button className="toggle" onClick={() => setDark(d => !d)} aria-label="Cambiar modo">
          {dark ? '☀️' : '🌙'}
        </button>
      </header>

      <main className="chat">
        {messages.length === 0 && (
          <div className="empty">
            <p className="empty-title">¿En qué puedo ayudarte?</p>
            <p className="empty-sub">Pregúntame sobre tasas, interés compuesto, amortización, CAT y más.</p>
            <div className="suggestions">
              {["¿Cómo se calcula el interés compuesto?", "¿Qué es el CAT?", "¿Diferencia entre TIR y VPN?"].map(s => (
                <button key={s} className="suggestion" onClick={() => setPrompt(s)}>{s}</button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role} ${m.error ? 'error' : ''}`}>
            {m.text}
          </div>
        ))}

        {loading && (
          <div className="bubble assistant loading">
            <span /><span /><span />
          </div>
        )}
      </main>

      <footer className="input-area">
        <textarea
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Escribe tu pregunta sobre intereses..."
          rows={1}
        />
        <button className="send" onClick={handleSubmit} disabled={loading || !prompt.trim()}>
          Enviar
        </button>
      </footer>
    </div>
  )
}