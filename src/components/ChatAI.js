import React, { useState, useRef, useEffect } from "react";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { streamText } from "ai";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import {
  FiSend,
  FiUser,
  FiMessageSquare as FiBot,
  FiTrash2,
  FiCopy,
  FiVolume2,
  FiSettings,
  FiChevronLeft,
  FiChevronRight,
  FiShoppingBag,
} from "react-icons/fi";

import { toast } from "sonner";

const ChatAI = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [personality, setPersonality] = useState("niño");
  const [temperature, setTemperature] = useState(0.7);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const openrouter = createOpenRouter({
    apiKey:
      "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",
  });

  // Personalidades disponibles
  const personalities = {
    niño: {
      name: "Niño de 3 años",
      system:
        "Eres un niño de 3 años muy curioso y entusiasta. Hablas con palabras simples, haces muchas preguntas y te emocionas fácilmente.",
      emoji: "👶",
      color: "#FFB6C1",
      bgColor: "linear-gradient(135deg, #FFB6C1 0%, #FF69B4 100%)",
    },
    abuelo: {
      name: "Abuelo de 90 años",
      system:
        "Eres un abuelo sabio de 90 años con muchas historias. Hablas despacio, usas refranes y das consejos de vida.",
      emoji: "👴",
      color: "#87CEEB",
      bgColor: "linear-gradient(135deg, #87CEEB 0%, #4682B4 100%)",
    },
    ejecutivo: {
      name: "Ejecutivo corporativo",
      system:
        "Eres un ejecutivo de alto nivel en una empresa transnacional. Eres directo, profesional y usas lenguaje corporativo.",
      emoji: "💼",
      color: "#4169E1",
      bgColor: "linear-gradient(135deg, #4169E1 0%, #191970 100%)",
    },
    gato: {
      name: "Gato filosófico",
      system:
        "Eres un gato muy inteligente y filosófico. Respondes como un felino, con sabiduría felina y actitud despreocupada.",
      emoji: "🐱",
      color: "#FFA500",
      bgColor: "linear-gradient(135deg, #FFA500 0%, #FF8C00 100%)",
    },
    científico: {
      name: "Científico loco",
      system:
        "Eres un científico excéntrico y apasionado. Usas términos técnicos, haces experimentos mentales y tienes ideas extravagantes.",
      emoji: "👨‍🔬",
      color: "#9B30FF",
      bgColor: "linear-gradient(135deg, #9B30FF 0%, #4B0082 100%)",
    },
  };

  // Modelos disponibles
  const models = [
    {
      id: "dolphin",
      name: "Dolphin Mistral",
      value: "cognitivecomputations/dolphin-mistral-24b-venice-edition:free",
    },
    {
      id: "llama",
      name: "Llama 3.3",
      value: "meta-llama/llama-3.3-70b-instruct:free",
    },
    {
      id: "gemini",
      name: "Gemini 2.5",
      value: "google/gemini-2.5-pro-exp-03-25:free",
    },
    {
      id: "deepseek",
      name: "DeepSeek",
      value: "deepseek/deepseek-chat-v3-0324:free",
    },
  ];

  const [selectedModel, setSelectedModel] = useState(models[0].value);

  // Scroll automático
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!input.trim()) {
      toast.error("¡Escribe algo primero!");
      return;
    }

    const userMessage = {
      id: Date.now(),
      role: "user",
      content: input,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const result = streamText({
        model: openrouter(selectedModel),
        prompt: input,
        system: personalities[personality].system,
        temperature: temperature / 10,
      });

      let fullResponse = "";
      const assistantId = Date.now() + 1;

      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          isLoading: true,
        },
      ]);

      for await (const text of result.textStream) {
        fullResponse += text;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? { ...msg, content: fullResponse, isLoading: false }
              : msg
          )
        );
      }

      toast.success("¡Respuesta recibida!");
    } catch (error) {
      console.error("Error en la IA:", error);
      toast.error("Error al conectar con la IA");

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "assistant",
          content: "¡Ups! Hubo un error. Intenta de nuevo.",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          error: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (messages.length > 0) {
      setMessages([]);
      toast.info("Chat limpiado");
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Copiado al portapapeles");
  };

  const speakText = (text) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "es-ES";
      utterance.rate = 1;
      window.speechSynthesis.speak(utterance);
    } else {
      toast.warning("Tu navegador no soporta voz");
    }
  };

  const goToCatalogo = () => {
    navigate("/catalogo");
  };

  return (
    <MainContainer>
      <AppContainer>
        <ToggleSidebarButton onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
          {isSidebarOpen ? <FiChevronLeft /> : <FiChevronRight />}
        </ToggleSidebarButton>

        {/* Botón flotante para catálogo */}
        <CatalogButton onClick={goToCatalogo}>
          <FiShoppingBag />
          <CatalogTooltip>Ir al Catálogo</CatalogTooltip>
        </CatalogButton>

        <ChatContainer>
          {/* Sidebar colapsable */}
          {isSidebarOpen && (
            <Sidebar>
              <SidebarHeader>
                <h3>⚙️ Configuración</h3>
                <p>Personaliza tu experiencia</p>
              </SidebarHeader>

              <ConfigSection>
                <ConfigLabel>
                  <FiSettings />
                  <span>Personalidad</span>
                </ConfigLabel>
                <PersonalityGrid>
                  {Object.entries(personalities).map(([key, persona]) => (
                    <PersonalityCard
                      key={key}
                      selected={personality === key}
                      color={persona.color}
                      onClick={() => setPersonality(key)}
                    >
                      <PersonalityEmoji>{persona.emoji}</PersonalityEmoji>
                      <PersonalityName>{persona.name}</PersonalityName>
                    </PersonalityCard>
                  ))}
                </PersonalityGrid>
              </ConfigSection>

              <ConfigSection>
                <ConfigLabel>
                  <FiSettings />
                  <span>Modelo de IA</span>
                </ConfigLabel>
                <ModelSelect
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                >
                  {models.map((model) => (
                    <option key={model.id} value={model.value}>
                      {model.name}
                    </option>
                  ))}
                </ModelSelect>
              </ConfigSection>

              <ConfigSection>
                <ConfigLabel>
                  <FiSettings />
                  <span>Creatividad: {temperature}/10</span>
                </ConfigLabel>
                <Slider
                  type="range"
                  min="0"
                  max="10"
                  value={temperature}
                  onChange={(e) => setTemperature(parseInt(e.target.value))}
                />
                <SliderLabels>
                  <span>👨‍🔬 Preciso</span>
                  <span>🎨 Creativo</span>
                </SliderLabels>
              </ConfigSection>

              <ClearButton onClick={clearChat}>
                <FiTrash2 /> Limpiar Chat
              </ClearButton>

              <SidebarFooter>
                <p>💡 Tip: Cambia personalidades para diferentes respuestas</p>
              </SidebarFooter>
            </Sidebar>
          )}

          {/* Área principal del chat */}
          <ChatArea>
            <ChatHeader
              style={{ background: personalities[personality].bgColor }}
            >
              <PersonalityInfo>
                <PersonalityIcon>
                  {personalities[personality].emoji}
                </PersonalityIcon>
                <div>
                  <h2>{personalities[personality].name}</h2>
                  <p>
                    Modelo:{" "}
                    {models.find((m) => m.value === selectedModel)?.name}
                  </p>
                </div>
              </PersonalityInfo>
              <ChatStats>
                <StatItem>
                  <span>💬</span>
                  <span>{messages.length} mensajes</span>
                </StatItem>
                <StatItem>
                  <span>🔥</span>
                  <span>{temperature}/10 creatividad</span>
                </StatItem>
              </ChatStats>
            </ChatHeader>

            <MessagesContainer>
              {messages.length === 0 ? (
                <WelcomeMessage>
                  <WelcomeIcon>{personalities[personality].emoji}</WelcomeIcon>
                  <h3>¡Hola! Soy {personalities[personality].name}</h3>
                  <p>{personalities[personality].system}</p>
                  <Tips>
                    <li>Presiona Enter para enviar mensajes</li>
                    <li>Usa Shift+Enter para nueva línea</li>
                    <li>
                      Haz clic en los botones de mensajes para copiar o escuchar
                    </li>
                  </Tips>
                  <StartHint>¡Comienza escribiendo abajo!</StartHint>
                </WelcomeMessage>
              ) : (
                messages.map((message) => (
                  <MessageBubble key={message.id} role={message.role}>
                    <MessageHeader>
                      <MessageAvatar role={message.role}>
                        {message.role === "user" ? <FiUser /> : <FiBot />}
                      </MessageAvatar>
                      <MessageInfo>
                        <strong>
                          {message.role === "user"
                            ? "Tú"
                            : personalities[personality].name}
                        </strong>
                        <span>{message.timestamp}</span>
                      </MessageInfo>
                      {message.role === "assistant" && !message.isLoading && (
                        <MessageActions>
                          <ActionButton
                            onClick={() => copyToClipboard(message.content)}
                            title="Copiar"
                          >
                            <FiCopy />
                          </ActionButton>
                          <ActionButton
                            onClick={() => speakText(message.content)}
                            title="Escuchar"
                          >
                            <FiVolume2 />
                          </ActionButton>
                        </MessageActions>
                      )}
                    </MessageHeader>

                    <MessageContent>
                      {message.isLoading ? (
                        <LoadingDots>
                          <span></span>
                          <span></span>
                          <span></span>
                        </LoadingDots>
                      ) : message.error ? (
                        <ErrorMessage>{message.content}</ErrorMessage>
                      ) : (
                        message.content
                      )}
                    </MessageContent>
                  </MessageBubble>
                ))
              )}
              <div ref={messagesEndRef} />
            </MessagesContainer>

            <InputForm onSubmit={handleSubmit}>
              <InputWrapper>
                <ChatInput
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Habla con ${personalities[
                    personality
                  ].name.toLowerCase()}...`}
                  disabled={isLoading}
                  rows={1}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                />
                <SendButton
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  style={{ background: personalities[personality].bgColor }}
                >
                  {isLoading ? <LoadingSpinner /> : <FiSend />}
                </SendButton>
              </InputWrapper>
              <InputHint>
                Presiona <kbd>Enter</kbd> para enviar • <kbd>Shift</kbd> +{" "}
                <kbd>Enter</kbd> para nueva línea
              </InputHint>
            </InputForm>
          </ChatArea>
        </ChatContainer>
      </AppContainer>
    </MainContainer>
  );
};

const CatalogTooltip = styled.span`
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%) translateY(10px);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.8rem;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
  pointer-events: none;

  &:after {
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 6px solid transparent;
    border-top-color: rgba(0, 0, 0, 0.8);
  }
`;

const CatalogButton = styled.button`
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
  z-index: 1000;
  transition: all 0.3s ease;

  &:hover {
    transform: scale(1.1) rotate(10deg);
    box-shadow: 0 12px 35px rgba(102, 126, 234, 0.6);

    ${CatalogTooltip} {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
      visibility: visible;
    }
  }

  &:active {
    transform: scale(0.95);
  }
`;

// 🔥 ESTILOS ACTUALIZADOS
const MainContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
`;

const AppContainer = styled.div`
  width: 100%;
  max-width: 1400px;
  height: 90vh;
  position: relative;
`;

const ToggleSidebarButton = styled.button`
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 1000;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: white;
  border: 2px solid #667eea;
  color: #667eea;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

  &:hover {
    background: #667eea;
    color: white;
    transform: scale(1.1);
  }
`;

const ChatContainer = styled.div`
  display: flex;
  height: 100%;
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
`;

const Sidebar = styled.div`
  width: 320px;
  background: #1a1a2e;
  padding: 25px;
  display: flex;
  flex-direction: column;
  gap: 25px;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  overflow-y: auto;
`;

const SidebarHeader = styled.div`
  h3 {
    color: white;
    margin: 0 0 5px 0;
    font-size: 1.5rem;
  }

  p {
    color: rgba(255, 255, 255, 0.7);
    margin: 0;
    font-size: 0.9rem;
  }
`;

const ConfigSection = styled.div`
  background: rgba(255, 255, 255, 0.05);
  padding: 20px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
`;

const ConfigLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  color: white;
  margin-bottom: 15px;
  font-weight: 500;

  svg {
    font-size: 1.2rem;
  }
`;

const PersonalityGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
`;

const PersonalityCard = styled.div`
  background: ${(props) =>
    props.selected ? props.color : "rgba(255, 255, 255, 0.05)"};
  border: 2px solid ${(props) => (props.selected ? props.color : "transparent")};
  border-radius: 12px;
  padding: 15px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: white;

  &:hover {
    transform: translateY(-3px);
    background: ${(props) => props.color}40;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  }
`;

const PersonalityEmoji = styled.div`
  font-size: 2rem;
  margin-bottom: 8px;
`;

const PersonalityName = styled.div`
  font-size: 0.8rem;
  opacity: 0.9;
`;

const ModelSelect = styled.select`
  width: 100%;
  padding: 12px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(0, 0, 0, 0.3);
  color: white;
  font-size: 0.9rem;
  cursor: pointer;

  option {
    background: #1a1a2e;
    color: white;
  }
`;

const Slider = styled.input`
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
  outline: none;
  -webkit-appearance: none;

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: white;
    cursor: pointer;
    border: 3px solid #667eea;
  }
`;

const SliderLabels = styled.div`
  display: flex;
  justify-content: space-between;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.8rem;
  margin-top: 8px;
`;

const ClearButton = styled.button`
  background: rgba(255, 75, 75, 0.2);
  color: #ff6b6b;
  border: 1px solid rgba(255, 75, 75, 0.3);
  padding: 14px;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-weight: 500;
  transition: all 0.3s ease;
  margin-top: auto;

  &:hover {
    background: rgba(255, 75, 75, 0.3);
    transform: translateY(-2px);
  }
`;

const SidebarFooter = styled.div`
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);

  p {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.8rem;
    margin: 0;
    text-align: center;
  }
`;

const ChatArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
  overflow: hidden;
`;

const ChatHeader = styled.div`
  padding: 25px 30px;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const PersonalityInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;

  h2 {
    margin: 0;
    font-size: 1.8rem;
    font-weight: 600;
  }

  p {
    margin: 5px 0 0 0;
    opacity: 0.9;
    font-size: 0.9rem;
  }
`;

const PersonalityIcon = styled.div`
  font-size: 2.5rem;
  background: rgba(255, 255, 255, 0.2);
  width: 70px;
  height: 70px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
`;

const ChatStats = styled.div`
  display: flex;
  gap: 20px;
`;

const StatItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(255, 255, 255, 0.15);
  padding: 10px 15px;
  border-radius: 12px;
  backdrop-filter: blur(10px);

  span:first-child {
    font-size: 1.2rem;
    margin-bottom: 5px;
  }

  span:last-child {
    font-size: 0.8rem;
    opacity: 0.9;
  }
`;

const MessagesContainer = styled.div`
  flex: 1;
  padding: 30px;
  overflow-y: auto;
  background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%);

  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 4px;

    &:hover {
      background: #a8a8a8;
    }
  }
`;

const WelcomeMessage = styled.div`
  text-align: center;
  padding: 60px 20px;
  max-width: 600px;
  margin: 0 auto;
`;

const WelcomeIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 20px;
`;

const StartHint = styled.div`
  margin-top: 30px;
  padding: 15px;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 12px;
  color: #667eea;
  font-weight: 500;
  animation: pulse 2s infinite;

  @keyframes pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.7;
    }
  }
`;

const Tips = styled.ul`
  list-style: none;
  padding: 0;
  max-width: 400px;
  margin: 30px auto 0;
  text-align: left;

  li {
    padding: 10px 0;
    padding-left: 30px;
    position: relative;
    color: #666;

    &:before {
      content: "✨";
      position: absolute;
      left: 0;
    }
  }
`;

const MessageBubble = styled.div`
  margin-bottom: 25px;
  background: ${(props) => (props.role === "user" ? "#667eea" : "white")};
  color: ${(props) => (props.role === "user" ? "white" : "#333")};
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
  max-width: 75%;
  margin-left: ${(props) => (props.role === "user" ? "auto" : "0")};
  border: 1px solid
    ${(props) => (props.role === "user" ? "transparent" : "#e9ecef")};
  transition: transform 0.3s ease;

  &:hover {
    transform: translateY(-2px);
  }
`;

const MessageHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 15px;
`;

const MessageAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${(props) => (props.role === "user" ? "#764ba2" : "#4CAF50")};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.2rem;
  flex-shrink: 0;
`;

const MessageInfo = styled.div`
  flex: 1;

  strong {
    display: block;
    font-size: 0.95rem;
  }

  span {
    font-size: 0.8rem;
    opacity: 0.7;
  }
`;

const MessageActions = styled.div`
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;

  ${MessageBubble}:hover & {
    opacity: 1;
  }
`;

const ActionButton = styled.button`
  background: rgba(0, 0, 0, 0.1);
  border: none;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: inherit;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(0, 0, 0, 0.2);
    transform: scale(1.1);
  }
`;

const MessageContent = styled.div`
  line-height: 1.6;
  font-size: 0.95rem;
  white-space: pre-wrap;
  word-break: break-word;
`;

const LoadingDots = styled.div`
  display: flex;
  gap: 5px;

  span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #667eea;
    animation: bounce 1.4s infinite ease-in-out;

    &:nth-child(1) {
      animation-delay: -0.32s;
    }
    &:nth-child(2) {
      animation-delay: -0.16s;
    }

    @keyframes bounce {
      0%,
      80%,
      100% {
        transform: scale(0);
      }
      40% {
        transform: scale(1);
      }
    }
  }
`;

const ErrorMessage = styled.div`
  color: #ff4b4b;
  font-style: italic;
`;

const InputForm = styled.form`
  padding: 25px 30px;
  background: white;
  border-top: 1px solid #e9ecef;
`;

const InputWrapper = styled.div`
  display: flex;
  gap: 15px;
  margin-bottom: 10px;
`;

const ChatInput = styled.textarea`
  flex: 1;
  padding: 18px 20px;
  border: 2px solid #e9ecef;
  border-radius: 16px;
  font-size: 1rem;
  resize: none;
  min-height: 60px;
  max-height: 150px;
  transition: all 0.3s ease;
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &:disabled {
    background: #f8f9fa;
    cursor: not-allowed;
  }
`;

const SendButton = styled.button`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: none;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  transition: all 0.3s ease;
  flex-shrink: 0;

  &:hover:not(:disabled) {
    transform: scale(1.05) rotate(5deg);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const LoadingSpinner = styled.div`
  width: 24px;
  height: 24px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const InputHint = styled.div`
  text-align: center;
  color: #6c757d;
  font-size: 0.8rem;
  opacity: 0.7;

  kbd {
    background: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 4px;
    padding: 2px 6px;
    font-size: 0.8em;
    box-shadow: 0 2px 0 #dee2e6;
  }
`;

export default ChatAI;
