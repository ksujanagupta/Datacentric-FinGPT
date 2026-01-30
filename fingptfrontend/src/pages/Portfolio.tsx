import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { ChatInput } from '../components/ChatInput';
import { TrendingUpIcon, TrendingDownIcon, PlusIcon, Trash2Icon, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';

interface PortfolioItem {
  _id: string;
  symbol: string;
  quantity: number;
  purchasePrice: number;
  purchaseDate: string;
  currentPrice?: number; // Added
  gainLoss?: number;      // Added
}

export function Portfolio() {
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [isLoadingPortfolio, setIsLoadingPortfolio] = useState(true);
  const [totalPortfolioGainLoss, setTotalPortfolioGainLoss] = useState<number>(0); // Added
  const [geminiSuggestion, setGeminiSuggestion] = useState<string | null>(null);
  const [isSendingSuggestion, setIsSendingSuggestion] = useState(false);
  const [conversations, setConversations] = useState<Array<any>>([]); // New state
  const [isConversationsLoading, setIsConversationsLoading] = useState(true); // New state

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (userId) {
      fetchPortfolio(userId);
      fetchConversations(userId); // Fetch conversations as well
    } else {
      navigate('/auth');
    }
  }, []);

  const fetchPortfolio = async (userId: string) => {
    setIsLoadingPortfolio(true);
    try {
      const response = await fetch(`http://localhost:5000/api/portfolio/${userId}`);
      const data = await response.json();
      if (response.ok) {
        setPortfolioItems(data.portfolio); // Adjusted to data.portfolio
        setTotalPortfolioGainLoss(data.totalGainLoss); // Set total gain/loss
      } else {
        console.error('Error fetching portfolio:', data.msg);
      }
    } catch (error) {
      console.error('Error fetching portfolio:', error);
    } finally {
      setIsLoadingPortfolio(false);
    }
  };

  const fetchConversations = async (userId: string) => {
    setIsConversationsLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/chat/${userId}`);
      const data = await response.json();
      if (response.ok) {
        setConversations(data);
      } else {
        console.error('Error fetching conversations for portfolio:', data.msg);
      }
    } catch (error) {
      console.error('Error fetching conversations for portfolio:', error);
    } finally {
      setIsConversationsLoading(false);
    }
  };

  const handleNewChat = () => {
    // This will typically navigate to the ChatBot page to start a new chat
    navigate('/chatbot');
  };

  const handleSelectConversation = (conversationId: string, messages: Array<any>) => {
    // This will typically navigate to the ChatBot page to view a specific conversation
    navigate('/chatbot');
    // Optionally, you could store the selected conversation ID in local storage or a global state
    // so the ChatBot page can pick it up and display the selected conversation.
  };

  const handleAddStock = async (symbol: string, quantity: number, purchasePrice: number) => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      alert('Please log in to manage your portfolio.');
      navigate('/auth');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, symbol, quantity, purchasePrice }),
      });
      const data = await response.json();
      if (response.ok) {
        fetchPortfolio(userId); // Re-fetch to get updated prices and calculations
      } else {
        alert(data.msg || 'Error adding stock');
      }
    } catch (error) {
      console.error('Error adding stock:', error);
      alert('Server error when adding stock.');
    }
  };

  const handleRemoveStock = async (id: string) => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      alert('Please log in to manage your portfolio.');
      navigate('/auth');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/portfolio/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchPortfolio(userId); // Re-fetch to get updated calculations
      } else {
        const data = await response.json();
        alert(data.msg || 'Error removing stock');
      }
    } catch (error) {
      console.error('Error removing stock:', error);
      alert('Server error when removing stock.');
    }
  };

  const handleSendPortfolioQuery = async (userQuery: string) => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      alert('Please log in to get suggestions.');
      navigate('/auth');
      return;
    }

    setIsSendingSuggestion(true);
    setGeminiSuggestion(null);
    try {
      const response = await fetch(`http://localhost:5000/api/portfolio/suggest/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userQuery }),
      });
      const data = await response.json();
      if (response.ok) {
        setGeminiSuggestion(data.suggestion);
      } else {
        alert(data.msg || 'Error getting suggestions');
      }
    } catch (error) {
      console.error('Error getting suggestions:', error);
      alert('Server error getting suggestions.');
    } finally {
      setIsSendingSuggestion(false);
    }
  };

  const totalValue = portfolioItems.reduce((sum, item) => sum + (item.currentPrice !== undefined && item.currentPrice !== null ? item.currentPrice : item.purchasePrice) * item.quantity, 0);
  const activePositions = portfolioItems.length;

  const portfolioChartData = portfolioItems.map(item => ({
    name: item.symbol,
    value: (item.currentPrice !== undefined && item.currentPrice !== null ? item.currentPrice : item.purchasePrice) * item.quantity
  }));

  const alerts = [
    { type: 'positive', message: 'AAPL stock up 5.2% today', time: '2 hours ago' },
    { type: 'negative', message: 'Portfolio volatility increased', time: '5 hours ago' },
  ];

  return (
    <div className={`w-full min-h-screen flex transition-colors duration-300 ${isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-[#FAF8F5] via-[#F0F4F8] to-[#E8F5F3]'}`}>
      <Sidebar isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} conversations={conversations} onNewChat={handleNewChat} isConversationsLoading={isConversationsLoading} onSelectConversation={handleSelectConversation} />
      <div className="flex-1 ml-64 flex flex-col h-screen">
        <div className="flex-1 overflow-y-auto p-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-6xl mx-auto">
            <h1 className="text-2xl font-bold mb-6 bg-gradient-to-r from-teal-600 to-teal-500 bg-clip-text text-transparent">
              Portfolio Dashboard
            </h1>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white/20">
                <p className="text-xs text-gray-600 mb-1">Total Value</p>
                <p className="text-2xl font-bold text-gray-800">${totalValue.toFixed(2)}</p>
                <p className="text-green-500 text-xs mt-1 flex items-center gap-1">
                  <TrendingUpIcon className="w-3 h-3" />
                  +12.5% this month
                </p>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white/20">
                <p className="text-xs text-gray-600 mb-1">Total Gain/Loss</p>
                <p className={`text-2xl font-bold ${totalPortfolioGainLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>${totalPortfolioGainLoss.toFixed(2)}</p>
                <p className="text-green-500 text-xs mt-1">+14.4% overall</p>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white/20">
                <p className="text-xs text-gray-600 mb-1">Active Positions</p>
                <p className="text-2xl font-bold text-gray-800">{activePositions}</p>
                <p className="text-xs mt-1 text-gray-600">Across 4 sectors</p>
              </motion.div>
            </div>

            {/* Add Stock Form */}
            <div className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white/20 mb-6">
                <h3 className="text-sm font-bold mb-3 text-gray-800">Add New Stock</h3>
                <form onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.target as HTMLFormElement;
                    const symbol = (form.elements.namedItem('symbol') as HTMLInputElement).value;
                    const quantity = parseFloat((form.elements.namedItem('quantity') as HTMLInputElement).value);
                    const purchasePrice = parseFloat((form.elements.namedItem('purchasePrice') as HTMLInputElement).value);
                    if (symbol && quantity > 0 && purchasePrice >= 0) {
                        handleAddStock(symbol, quantity, purchasePrice);
                        form.reset();
                    }
                }} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                    <input type="text" name="symbol" placeholder="Symbol (e.g., AAPL)" className="w-full px-3 py-2 text-sm bg-white/50 backdrop-blur-sm border border-white/20 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-500" required />
                    <input type="number" name="quantity" placeholder="Quantity" min="1" step="1" className="w-full px-3 py-2 text-sm bg-white/50 backdrop-blur-sm border border-white/20 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-500" required />
                    <input type="number" name="purchasePrice" placeholder="Purchase Price" min="0" step="0.01" className="w-full px-3 py-2 text-sm bg-white/50 backdrop-blur-sm border border-white/20 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-500" required />
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="w-full py-2 text-sm bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-lg font-medium shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2">
                        <PlusIcon className="w-4 h-4" />
                        Add Stock
                    </motion.button>
                </form>
            </div>

            {/* Portfolio Holdings Table */}
            <div className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white/20 mb-6">
                <h3 className="text-sm font-bold mb-3 text-gray-800">Your Holdings</h3>
                {isLoadingPortfolio ? (
                    <div className="flex items-center justify-center py-4 text-gray-500">
                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                        Loading portfolio...
                    </div>
                ) : portfolioItems.length === 0 ? (
                    <p className="text-sm text-gray-500">No stocks in your portfolio yet. Add one above!</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50/50 rounded-lg">
                                <tr>
                                    <th className="p-2 text-left text-gray-800 font-semibold">Symbol</th>
                                    <th className="p-2 text-left text-gray-800 font-semibold">Quantity</th>
                                    <th className="p-2 text-left text-gray-800 font-semibold">Purchase Price</th>
                                    <th className="p-2 text-left text-gray-800 font-semibold">Current Price</th> {/* Added */}
                                    <th className="p-2 text-left text-gray-800 font-semibold">Gain/Loss</th> {/* Added */}
                                    <th className="p-2 text-left text-gray-800 font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {portfolioItems.map((item) => (
                                    <tr key={item._id} className="border-t border-gray-100">
                                        <td className="p-2 text-gray-600">{item.symbol}</td>
                                        <td className="p-2 text-gray-600">{item.quantity}</td>
                                        <td className="p-2 text-gray-600">${item.purchasePrice.toFixed(2)}</td>
                                        <td className="p-2 text-gray-600">
                                            {item.currentPrice !== undefined && item.currentPrice !== null ?
                                                `$${item.currentPrice.toFixed(2)}` : 'N/A'}
                                        </td>
                                        <td className={`p-2 ${item.gainLoss !== undefined && item.gainLoss !== null ? (item.gainLoss >= 0 ? 'text-green-500' : 'text-red-500') : 'text-gray-600'}`}>
                                            {item.gainLoss !== undefined && item.gainLoss !== null ?
                                                `${item.gainLoss >= 0 ? '+' : ''}${(item.gainLoss).toFixed(2)}` : 'N/A'}
                                        </td>
                                        <td className="p-2">
                                            <motion.button
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleRemoveStock(item._id)}
                                                className="p-1.5 bg-red-500 text-white rounded-lg hover:shadow-md transition-all"
                                            >
                                                <Trash2Icon className="w-4 h-4" />
                                            </motion.button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Portfolio Value Chart */}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white/20">
                <h3 className="text-sm font-bold mb-3 text-gray-800">
                  Portfolio Value
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={portfolioChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', border: 'none', borderRadius: '8px', fontSize: '12px' }} />
                    <Line type="monotone" dataKey="value" stroke="#14B8A6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white/20">
                <h3 className="text-sm font-bold mb-3 text-gray-800">
                  Monthly Performance
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={portfolioChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', border: 'none', borderRadius: '8px', fontSize: '12px' }} />
                    <Bar dataKey="value" fill="#14B8A6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Gemini Suggestions */}
            <div className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white/20 mb-6">
                <h3 className="text-sm font-bold mb-3 text-gray-800">AI Investment Suggestions</h3>
                {isSendingSuggestion ? (
                    <div className="flex items-center justify-center py-4 text-gray-500">
                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                        Getting suggestions from Gemini...
                    </div>
                ) : geminiSuggestion ? (
                    <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-lg text-sm text-gray-800">
                        <p className="font-medium mb-2">Gemini's Advice:</p>
                        <p>{geminiSuggestion}</p>
                    </div>
                ) : (
                    <p className="text-sm text-gray-500">Ask Gemini for personalized investment suggestions using the chat input below.</p>
                )}
            </div>

            {/* Alerts & Notifications */}
            <div className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white/20">
              <h3 className="text-sm font-bold mb-3 text-gray-800">
                Alerts & Notifications
              </h3>
              <div className="space-y-2">
                {alerts.map((alert, index) => (
                  <div key={index} className={`p-3 rounded-lg flex items-start gap-2 text-sm ${alert.type === 'positive' ? 'bg-green-50/50 border border-green-100' : 'bg-red-50/50 border border-red-100'}`}>
                    {alert.type === 'positive' ? <TrendingUpIcon className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" /> : <TrendingDownIcon className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />}
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">
                        {alert.message}
                      </p>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {alert.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
        <ChatInput onSend={handleSendPortfolioQuery} isDarkMode={isDarkMode} isLoading={isSendingSuggestion} />
      </div>
    </div>
  );
}