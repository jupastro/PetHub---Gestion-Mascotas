import React, { useState, useRef, useEffect, useContext } from 'react';
import { PetContext } from '../../App';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import { initializeChat, sendMessageToGemini } from '../../services/geminiService';
import { ChatMessage } from '../../types';

const AIAssistant: React.FC = () => {
  const { selectedPet } = useContext(PetContext);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const lastGeminiMessageIdRef = useRef<string | null>(null);

  useEffect(() => {
    // Initialize chat when component mounts or selectedPet changes
    const systemInstruction = selectedPet
      ? `You are a helpful assistant for pet owners, providing advice on pet health, nutrition, activity, and well-being. Focus your advice on ${selectedPet.name}, a ${selectedPet.age}-year-old ${selectedPet.breed} (${selectedPet.species}) weighing ${selectedPet.weight}kg. Its current health status is "${selectedPet.healthStatus}" and activity level is "${selectedPet.activityLevel}". Keep your responses concise and informative.`
      : "You are a helpful assistant for pet owners, providing general advice on pet health, nutrition, activity, and well-being. Keep your responses concise and informative.";

    initializeChat(systemInstruction);
    setMessages([]); // Clear messages when context changes
    lastGeminiMessageIdRef.current = null;
    setError(null);
  }, [selectedPet]);

  // Scroll to the bottom of the chat on new messages
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() === '' || isLoading) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      sender: 'user',
      text: input,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    let geminiResponseText = '';
    const currentGeminiMessageId = crypto.randomUUID();
    lastGeminiMessageIdRef.current = currentGeminiMessageId;

    const onNewChunk = (chunk: string) => {
      geminiResponseText += chunk;
      setMessages((prev) => {
        const existingGeminiMessageIndex = prev.findIndex(msg => msg.id === currentGeminiMessageId);
        if (existingGeminiMessageIndex !== -1) {
          // Update existing Gemini message
          const updatedMessages = [...prev];
          updatedMessages[existingGeminiMessageIndex] = {
            ...updatedMessages[existingGeminiMessageIndex],
            text: geminiResponseText,
          };
          return updatedMessages;
        } else {
          // Add new Gemini message if it doesn't exist yet
          return [
            ...prev,
            {
              id: currentGeminiMessageId,
              sender: 'gemini',
              text: geminiResponseText,
              timestamp: new Date().toLocaleTimeString(),
            },
          ];
        }
      });
    };

    const onError = (err: Error) => {
      setError(`Error: ${err.message}. Por favor, inténtalo de nuevo.`);
      setIsLoading(false);
      lastGeminiMessageIdRef.current = null; // Reset for next message attempt
    };

    await sendMessageToGemini(input, onNewChunk, onError);
    setIsLoading(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-4rem)]">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">Asistente IA para {selectedPet?.name || 'Mascotas'}</h2>

      <Card title="Conversación con el Asistente" className="flex-grow flex flex-col overflow-hidden">
        <div ref={chatContainerRef} className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-50 rounded-lg mb-4">
          {messages.length === 0 ? (
            <p className="text-gray-500 italic text-center">
              ¡Hola! ¿En qué puedo ayudarte hoy con tu mascota{selectedPet ? ` ${selectedPet.name}` : ''}?
            </p>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] p-3 rounded-lg shadow-sm ${
                    message.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-none'
                      : 'bg-gray-200 text-gray-800 rounded-bl-none'
                  }`}
                >
                  <p className="text-sm font-semibold mb-1">{message.sender === 'user' ? 'Tú' : 'Asistente'}</p>
                  <p className="text-base whitespace-pre-wrap">{message.text}</p>
                  <p className="text-xs text-right opacity-70 mt-1">{message.timestamp}</p>
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-[70%] p-3 rounded-lg shadow-sm bg-gray-200 text-gray-800 rounded-bl-none">
                <LoadingSpinner />
              </div>
            </div>
          )}
          {error && (
            <div className="flex justify-start">
              <div className="max-w-[70%] p-3 rounded-lg shadow-sm bg-red-100 text-red-800 rounded-bl-none border border-red-300">
                <p className="font-semibold">Error:</p>
                <p>{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Sticky input form for chat */}
        <form onSubmit={handleSendMessage} className="flex gap-2 p-4 bg-white border-t border-gray-200 sticky bottom-0 left-0 right-0 z-10">
          <Input
            id="chat-input"
            type="text"
            placeholder="Escribe tu pregunta..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-grow"
            disabled={isLoading}
          />
          <Button type="submit" variant="primary" disabled={isLoading || input.trim() === ''}>
            Enviar
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default AIAssistant;