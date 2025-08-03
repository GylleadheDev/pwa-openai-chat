'use client'
import { useState, useEffect, useRef } from 'react'
import axios from 'axios'

const MODELS = [
  { id: 'gpt-4o', name: 'GPT-4 Omni', description: 'Mais avançado' },
  { id: 'gpt-4o-mini', name: 'GPT-4 Omni Mini', description: 'Rápido e eficiente' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', description: 'Equilibrado' }
]

export default function Home() {
  const [apiKey, setApiKey] = useState('')
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<any[]>([])
  const [model, setModel] = useState(MODELS[0].id)
  const [isLoading, setIsLoading] = useState(false)
  const [showApiKey, setShowApiKey] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const storedKey = localStorage.getItem('openai_api_key')
    if (storedKey) setApiKey(storedKey)
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSend = async () => {
    if (!input.trim() || !apiKey) return
    
    const userMessage = { role: 'user', content: input.trim() }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput('')
    setIsLoading(true)

    try {
      const res = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model,
          messages: newMessages,
          temperature: 0.7,
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      )
      const reply = res.data.choices[0].message
      setMessages([...newMessages, reply])
    } catch (err: any) {
      const errorMessage = err.response?.data?.error?.message || 'Erro ao conectar com a API'
      setMessages([...newMessages, { role: 'assistant', content: `❌ ${errorMessage}` }])
    } finally {
      setIsLoading(false)
    }
  }

  const saveApiKey = () => {
    if (!apiKey.trim()) {
      alert('Por favor, insira uma API Key válida')
      return
    }
    localStorage.setItem('openai_api_key', apiKey)
    alert('✅ API Key salva com sucesso!')
  }

  const clearChat = () => {
    if (confirm('Tem certeza que deseja limpar o chat?')) {
      setMessages([])
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-800">
      {/* Header */}
      <header className="glass-strong mx-4 mt-4 p-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 gradient-primary rounded-full flex items-center justify-center animate-pulse-slow">
              <span className="text-white text-xl">🤖</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold gradient-text">
                AI Chat PWA
              </h1>
              <p className="text-zinc-400 text-sm">Converse com inteligência artificial</p>
            </div>
          </div>
          <button
            onClick={clearChat}
            className="px-4 py-2 text-zinc-400 hover:text-zinc-300 transition-colors"
            title="Limpar chat"
          >
            🗑️
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto p-4 space-y-4">
        {/* API Key Section */}
        <div className="glass p-6 animate-fade-in">
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-zinc-300">🔑</span>
            <h2 className="text-lg font-semibold">Configuração da API</h2>
          </div>
          
          <div className="flex flex-col gap-3 responsive-flex-row">
            <div className="flex-1 relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 rounded-lg text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:border-transparent transition-all"
                placeholder="Cole sua OpenAI API Key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
              <button
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                {showApiKey ? '🙈' : '👁️'}
              </button>
            </div>
            <button 
              onClick={saveApiKey}
              className="gradient-primary px-6 py-3 rounded-lg text-white font-medium hover:opacity-90 transition-opacity"
            >
              Salvar
            </button>
          </div>
        </div>

        {/* Model Selection */}
        <div className="glass p-6 animate-fade-in">
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-zinc-300">⚙️</span>
            <h2 className="text-lg font-semibold">Modelo de IA</h2>
          </div>
          
          <div className="grid grid-cols-1 gap-3 responsive-grid-3">
            {MODELS.map((modelOption) => (
              <button
                key={modelOption.id}
                onClick={() => setModel(modelOption.id)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  model === modelOption.id
                    ? 'border-zinc-500 bg-zinc-500/20'
                    : 'border-zinc-700 bg-zinc-800/30 hover:bg-zinc-800/50'
                }`}
              >
                <div className="text-left">
                  <div className="font-medium">{modelOption.name}</div>
                  <div className="text-sm text-zinc-400">{modelOption.description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="glass-strong h-[500px] overflow-y-auto p-6 animate-fade-in">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-zinc-400">
              <div className="text-6xl mb-4">💬</div>
              <h3 className="text-xl font-semibold mb-2">Bem-vindo ao AI Chat!</h3>
              <p className="max-w-md">
                Configure sua API Key acima e comece a conversar com a inteligência artificial.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-4 rounded-2xl ${
                      message.role === 'user'
                        ? 'gradient-primary text-white'
                        : 'bg-zinc-800/50 text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-sm font-medium">
                        {message.role === 'user' ? 'Você' : '🤖 Assistente'}
                      </span>
                    </div>
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-zinc-800/50 p-4 rounded-2xl">
                    <div className="typing-indicator">
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Section */}
        <div className="glass p-4 animate-fade-in">
          <div className="flex space-x-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 rounded-lg text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:border-transparent resize-none"
                rows={3}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Digite sua mensagem... (Enter para enviar, Shift+Enter para nova linha)"
                disabled={isLoading || !apiKey}
              />
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading || !apiKey}
              className="gradient-secondary px-6 py-3 rounded-lg text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex items-center space-x-2"
            >
              <span>{isLoading ? '⏳' : '🚀'}</span>
              <span>Enviar</span>
            </button>
          </div>
          
          {!apiKey && (
            <div className="mt-3 p-3 bg-zinc-800/50 border border-zinc-700 rounded-lg">
              <p className="text-zinc-300 text-sm">
                ⚠️ Configure sua API Key para começar a conversar
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-zinc-400 text-sm">
        <p>Powered by OpenAI • PWA Chat Interface</p>
      </footer>
    </div>
  )
}