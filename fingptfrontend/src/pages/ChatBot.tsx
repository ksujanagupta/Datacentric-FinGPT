import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { ChatInput } from '../components/ChatInput';
import { motion } from 'framer-motion';
import { SparklesIcon, TrendingUpIcon, DatabaseIcon, BotIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
export function ChatBot() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Array<{
    role: string;
    content: string;
    citation?: string[]; // Added citation field
  }>>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Array<any>>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isConversationsLoading, setIsConversationsLoading] = useState(true);
  const [chatMode, setChatMode] = useState<"csv" | "fingpt">("fingpt"); // Default to FinGPT

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (userId) {
      fetchConversations(userId);
    } else {
      navigate('/auth');
    }
  }, []);

  const fetchConversations = async (userId: string) => {
    setIsConversationsLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/chat/${userId}`);
      const data = await response.json();
      if (response.ok) {
        setConversations(data);
        if (data.length > 0) {
          setMessages(data[0].messages);
          setCurrentConversationId(data[0]._id);
        } else {
          setMessages([]);
          setCurrentConversationId(null);
        }
      } else {
        console.error('Error fetching conversations:', data.msg);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setIsConversationsLoading(false);
    }
  };

  const handleSendMessage = async (content: string) => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      alert('Please log in to chat.');
      navigate('/auth');
      return;
    }

    const newMessage = { role: 'user', content };
    setMessages((prevMessages) => [...prevMessages, newMessage]);
    setIsLoading(true);

    try {
      const payload = {
        userId,
        message: content,
        conversationId: currentConversationId,
        chatMode: chatMode, // Include chatMode in the payload
      };

      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setMessages((prevMessages) => [...prevMessages, { role: 'bot', content: data.response }]);
        if (!currentConversationId) {
          setCurrentConversationId(data.conversationId);
          // After creating a new conversation, refetch the list to update sidebar
          fetchConversations(userId);
        }
      } else {
        console.error('Error from AI API:', data.msg);
        setMessages((prevMessages) => [...prevMessages, { role: 'bot', content: 'Error: Unable to get a response from the AI.' }]);
      }
    } catch (error) {
      console.error('Error sending message to AI API:', error);
      setMessages((prevMessages) => [...prevMessages, { role: 'bot', content: 'Error: Network issue or server error.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setCurrentConversationId(null);
  };

  const handleSelectConversation = (conversationId: string, messages: Array<any>) => {
    setCurrentConversationId(conversationId);
    setMessages(messages);
  };

  const suggestionCards = [{
    icon: TrendingUpIcon,
    title: 'Analyze Market Trends',
    description: 'Get insights on current market sentiment and trading opportunities',
    gradient: 'from-blue-400 to-cyan-400'
  }, {
    icon: DatabaseIcon,
    title: 'Query Financial Data',
    description: 'Access real-time data from 34+ sources for comprehensive analysis',
    gradient: 'from-teal-400 to-emerald-400'
  }, {
    icon: BotIcon,
    title: 'Portfolio Optimization',
    description: 'Get AI-powered recommendations to optimize your investment portfolio',
    gradient: 'from-orange-400 to-amber-400'
  }];
  return <div className={`w-full min-h-screen flex transition-colors duration-300 ${isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-[#FAF8F5] via-[#F0F4F8] to-[#E8F5F3]'}`}>
      <Sidebar
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        conversations={conversations}
        onNewChat={handleNewChat}
        isConversationsLoading={isConversationsLoading}
        onSelectConversation={handleSelectConversation}
      />
      <div className="flex-1 ml-64 flex flex-col h-screen">
        <div className="flex-1 overflow-y-auto p-6">
          {/* Chat Mode Selection */}
          <div className="flex justify-center mb-4 space-x-4">
            <label className="inline-flex items-center">
              <input
                type="radio"
                value="fingpt"
                checked={chatMode === "fingpt"}
                onChange={() => setChatMode("fingpt")}
                className="form-radio text-teal-600"
              />
              <span className={`ml-2 text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>General</span>
            </label>
            <label className="inline-flex items-center">
              <input
                type="radio"
                value="csv"
                checked={chatMode === "csv"}
                onChange={() => setChatMode("csv")}
                className="form-radio text-blue-600"
              />
              <span className={`ml-2 text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Processed Data</span>
            </label>
          </div>
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="max-w-4xl w-full">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="text-center mb-12"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', duration: 0.6 }}
                    className="inline-flex items-center justify-center mb-6"
                  >
                    <div className="w-20 h-20 bg-gradient-to-br from-teal-400 to-teal-600 rounded-2xl flex items-center justify-center shadow-xl">
                      <SparklesIcon className="w-10 h-10 text-white" />
                    </div>
                  </motion.div>
                  <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                    className={`text-4xl md:text-5xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}
                  >
                    Hi, Ready to Achieve Great Things?
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                    className={`text-lg ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}
                  >
                    Ask me anything about finance, investments, or data analysis
                  </motion.p>
                </motion.div>
                <div className="grid md:grid-cols-3 gap-4">
                  {suggestionCards.map((card, index) => (
                    <motion.button
                      key={card.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + index * 0.1, duration: 0.6 }}
                      whileHover={{ y: -5, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSendMessage(card.description)}
                      className={`p-6 rounded-2xl text-left transition-all duration-300 ${isDarkMode ? 'bg-gray-800 hover:bg-gray-750 border border-gray-700' : 'bg-white/60 backdrop-blur-sm hover:bg-white/80 border border-white/20 shadow-lg hover:shadow-xl'}`}
                    >
                      <div className={`w-12 h-12 bg-gradient-to-br ${card.gradient} rounded-xl flex items-center justify-center mb-4 shadow-md`}>
                        <card.icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className={`text-base font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                        {card.title}
                      </h3>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {card.description}
                      </p>
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-4">
              {messages.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`${message.role === 'user' ? 'ml-auto max-w-md' : 'max-w-md'}`}
                >
                  <div
                    className={`px-4 py-3 rounded-xl text-sm ${message.role === 'user' ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white' : isDarkMode ? 'bg-gray-800 text-gray-200 border border-gray-700' : 'bg-white/60 backdrop-blur-sm text-gray-800 border border-white/20'}`}
                  >
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                    {message.citation && message.citation.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-white/20 text-xs text-gray-400">
                        <p className="font-semibold">Sources:</p>
                        <ul className="list-disc list-inside">
                          {message.citation.map((source, srcIndex) => (
                            <li key={srcIndex}>{source}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="max-w-md"
                >
                  <div
                    className={`px-4 py-3 rounded-xl text-sm ${isDarkMode ? 'bg-gray-800 text-gray-200 border border-gray-700' : 'bg-white/60 backdrop-blur-sm text-gray-800 border border-white/20'}`}
                  >
                    <p>Thinking...</p>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
        <ChatInput onSend={handleSendMessage} isDarkMode={isDarkMode} isLoading={isLoading} />
      </div>
    </div>;
}