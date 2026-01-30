// import React, { useState, Component } from 'react';
// import { Sidebar } from '../components/Sidebar';
// import { ChevronDownIcon, ChevronRightIcon, ExternalLinkIcon } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { useNavigate } from 'react-router-dom';
// const dataSources = {
//   news: ['CNN', 'BBC', 'Reuters', 'Bloomberg', 'Financial Times'],
//   socialMedia: ['Twitter', 'Reddit', 'LinkedIn', 'StockTwits'],
//   filings: ['SEC Edgar', 'Companies House', 'SEDAR'],
//   datasets: ['Yahoo Finance', 'Alpha Vantage', 'Quandl', 'Federal Reserve']
// };
// export function ScrapData() {
//   const [isDarkMode, setIsDarkMode] = useState(false);
//   const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
//   const [expandedSources, setExpandedSources] = useState<Record<string, boolean>>({});
//   const navigate = useNavigate();
//   const toggleSource = (source: string) => {
//     setExpandedSources(prev => ({
//       ...prev,
//       [source]: !prev[source]
//     }));
//   };
//   const categories = [{
//     id: 'news',
//     label: 'News',
//     icon: '📰'
//   }, {
//     id: 'socialMedia',
//     label: 'Social Media',
//     icon: '💬'
//   }, {
//     id: 'filings',
//     label: 'Filings',
//     icon: '📄'
//   }, {
//     id: 'datasets',
//     label: 'Datasets',
//     icon: '📊'
//   }];
//   return <div className={`w-full min-h-screen flex transition-colors duration-300 ${isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-[#FAF8F5] via-[#F0F4F8] to-[#E8F5F3]'}`}>
//       <Sidebar isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
//       <div className="flex-1 ml-64 h-screen overflow-y-auto p-6">
//         <motion.div initial={{
//         opacity: 0,
//         y: 10
//       }} animate={{
//         opacity: 1,
//         y: 0
//       }} className="max-w-5xl mx-auto">
//           <h1 className="text-2xl font-bold mb-6 bg-gradient-to-r from-teal-600 to-teal-500 bg-clip-text text-transparent">
//             Data Scraper
//           </h1>
//           {!selectedCategory ? <div className="grid md:grid-cols-2 gap-4">
//               {categories.map(category => <motion.button key={category.id} whileHover={{
//             y: -2
//           }} whileTap={{
//             scale: 0.98
//           }} onClick={() => setSelectedCategory(category.id)} className="bg-white/60 backdrop-blur-sm p-6 rounded-xl border border-white/20 hover:bg-white/70 transition-all text-left">
//                   <div className="text-4xl mb-2">{category.icon}</div>
//                   <h3 className="text-lg font-bold text-gray-800">
//                     {category.label}
//                   </h3>
//                 </motion.button>)}
//             </div> : <div>
//               <button onClick={() => setSelectedCategory(null)} className="mb-4 px-4 py-2 rounded-lg bg-white/60 backdrop-blur-sm text-gray-800 hover:bg-white/70 transition-all border border-white/20 text-sm font-medium">
//                 ← Back
//               </button>
//               <div className="space-y-3">
//                 {dataSources[selectedCategory as keyof typeof dataSources].map(source => <div key={source} className="bg-white/60 backdrop-blur-sm rounded-xl border border-white/20 overflow-hidden">
//                       <div className="p-4 flex items-center justify-between">
//                         <div className="flex items-center gap-3">
//                           <button onClick={() => toggleSource(source)} className="p-1 rounded-lg hover:bg-white/50 transition-colors">
//                             {expandedSources[source] ? <ChevronDownIcon className="w-4 h-4 text-gray-800" /> : <ChevronRightIcon className="w-4 h-4 text-gray-800" />}
//                           </button>
//                           <h3 className="text-sm font-semibold text-gray-800">
//                             {source}
//                           </h3>
//                         </div>
//                         <button className="px-4 py-1.5 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-lg hover:shadow-md transition-all text-sm font-medium">
//                           Scrape Data
//                         </button>
//                       </div>
//                       <AnimatePresence>
//                         {expandedSources[source] && <motion.div initial={{
//                   height: 0,
//                   opacity: 0
//                 }} animate={{
//                   height: 'auto',
//                   opacity: 1
//                 }} exit={{
//                   height: 0,
//                   opacity: 0
//                 }} className="border-t border-white/20">
//                             <div className="p-4">
//                               <div className="mb-3 p-3 rounded-lg bg-teal-50/50 border border-teal-100">
//                                 <div className="flex items-center justify-between mb-2">
//                                   <h4 className="font-semibold text-gray-800 text-sm">
//                                     📌 Main Highlights
//                                   </h4>
//                                   <button onClick={() => navigate(`/data-details?source=${encodeURIComponent(source)}&category=${selectedCategory}`)} className="flex items-center gap-1 text-xs text-teal-600 hover:text-teal-700 font-medium">
//                                     View Full Details
//                                     <ExternalLinkIcon className="w-3 h-3" />
//                                   </button>
//                                 </div>
//                                 <ul className="space-y-0.5 text-xs text-gray-600">
//                                   <li>
//                                     • Market sentiment shows positive trends
//                                   </li>
//                                   <li>• Technology sector leading growth</li>
//                                   <li>• Increased trading volume detected</li>
//                                 </ul>
//                               </div>
//                               <div className="overflow-x-auto">
//                                 <table className="w-full text-sm">
//                                   <thead className="bg-gray-50/50 rounded-lg">
//                                     <tr>
//                                       <th className="p-2 text-left text-gray-800 font-semibold">
//                                         Title
//                                       </th>
//                                       <th className="p-2 text-left text-gray-800 font-semibold">
//                                         Date
//                                       </th>
//                                       <th className="p-2 text-left text-gray-800 font-semibold">
//                                         Source
//                                       </th>
//                                     </tr>
//                                   </thead>
//                                   <tbody>
//                                     {[1, 2, 3].map(i => <tr key={i} className="border-t border-gray-100">
//                                         <td className="p-2 text-gray-600">
//                                           Sample Article {i}
//                                         </td>
//                                         <td className="p-2 text-gray-600">
//                                           2024-01-15
//                                         </td>
//                                         <td className="p-2 text-gray-600">
//                                           {source}
//                                         </td>
//                                       </tr>)}
//                                   </tbody>
//                                 </table>
//                               </div>
//                             </div>
//                           </motion.div>}
//                       </AnimatePresence>
//                     </div>)}
//               </div>
//             </div>}
//         </motion.div>
//       </div>
//     </div>;
// }






import { useState, useEffect } from "react";
import { Sidebar } from "../components/Sidebar";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  ExternalLinkIcon,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

// ✅ Define types for better safety
interface DataSourceItem {
  name: string;
  endpoint: string;
}

interface DataSourceCategory {
  [key: string]: DataSourceItem[];
}

interface DataResponse {
  message?: string;
  rows?: number;
  preview?: Record<string, any>[];
  [key: string]: any;
}

type ExpandedState = Record<string, boolean>;
type LoadingState = Record<string, boolean>;
type ErrorState = Record<string, string | null>;
type DataMapState = Record<string, DataResponse | null>;

interface ProcessedDataResponse extends DataResponse {
  processed_file?: string;
  original_rows?: number;
  processed_rows?: number;
}

type ProcessedDataMapState = Record<string, ProcessedDataResponse | null>;

// ✅ Data sources definition
const dataSources: DataSourceCategory = {
  news: [
    { name: "CCTV News", endpoint: "cctv-news" },
    { name: "Finnhub News", endpoint: "finnhub-news" },
    { name: "AAPL News", endpoint: "aapl-news" },
    { name: "CNBC News", endpoint: "cnbc-news" },
    { name: "Yahoo News", endpoint: "yahoo-news" },
  ],
  socialMedia: [
    { name: "Twitter", endpoint: "twitter" },
    { name: "Reddit", endpoint: "reddit" },
    { name: "LinkedIn", endpoint: "linkedin" },
  ],
  filings: [{ name: "SEC Edgar", endpoint: "sec-edgar" }],
  datasets: [
    { name: "Stocknet", endpoint: "datasets/load/stocknet" },
    { name: "Yahoo Finance", endpoint: "yahoo-news" },
    { name: "Alpha Vantage", endpoint: "alpha-vantage" },
  ],
};

export function ScrapData() {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedSources, setExpandedSources] = useState<ExpandedState>({});
  const [dataMap, setDataMap] = useState<DataMapState>({});
  const [loading, setLoading] = useState<LoadingState>({});
  const [error, setError] = useState<ErrorState>({});
  const [isProcessing, setIsProcessing] = useState<LoadingState>({}); // New state for processing
  const [processedDataMap, setProcessedDataMap] = useState<ProcessedDataMapState>({}); // New state for processed data
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Array<any>>([]); // New state
  const [isConversationsLoading, setIsConversationsLoading] = useState(true); // New state
  // Replaced generic stockSymbolInput with specific ones
  const [aaplStockSymbol, setAaplStockSymbol] = useState<string>(""); // For AAPL News
  const [aaplStartDate, setAaplStartDate] = useState<string>(""); // For AAPL News start date
  const [aaplEndDate, setAaplEndDate] = useState<string>(""); // For AAPL News end date
  const [cnbcKeyword, setCnbcKeyword] = useState<string>(""); // For CNBC News
  const [cnbcStartDate, setCnbcStartDate] = useState<string>(""); // For CNBC News start date
  const [cnbcEndDate, setCnbcEndDate] = useState<string>(""); // For CNBC News end date
  const [finnhubStockSymbol, setFinnhubStockSymbol] = useState<string>(""); // For Finnhub News
  const [finnhubStartDate, setFinnhubStartDate] = useState<string>(""); // For Finnhub News start date
  const [finnhubEndDate, setFinnhubEndDate] = useState<string>(""); // For Finnhub News end date
  const [yahooStockSymbol, setYahooStockSymbol] = useState<string>(""); // For Yahoo News
  const [yahooStartDate, setYahooStartDate] = useState<string>(""); // For Yahoo News start date
  const [yahooEndDate, setYahooEndDate] = useState<string>(""); // For Yahoo News end date
  const [cctvStartDate, setCctvStartDate] = useState<string>(""); // For CCTV News start date
  const [cctvEndDate, setCctvEndDate] = useState<string>(""); // For CCTV News end date
  const [stocknetStockSymbol, setStocknetStockSymbol] = useState<string>(""); // For Stocknet dataset
  // const [startDateInput, setStartDateInput] = useState<string>(""); // For date range filtering
  // const [endDateInput, setEndDateInput] = useState<string>("");     // For date range filtering

  const API_BASE_URL = "http://127.0.0.1:8000";

  // ✅ Typed function parameters
  const toggleSource = (source: string) => {
    setExpandedSources((prev) => ({
      ...prev,
      [source]: !prev[source],
    }));
  };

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
      } else {
        console.error('Error fetching conversations for data scraper:', data.msg);
      }
    } catch (error) {
      console.error('Error fetching conversations for data scraper:', error);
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

  const handleScrape = async (endpoint: string, sourceName: string) => {
    setLoading((prev) => ({ ...prev, [sourceName]: true }));
    setError((prev) => ({ ...prev, [sourceName]: null }));

    try {
      let url = `${API_BASE_URL}/${endpoint}`;

      // Determine which stock symbol/keyword to use based on sourceName
      let currentStockSymbol = "";
      if (sourceName === "AAPL News") {
        currentStockSymbol = aaplStockSymbol;
      } else if (sourceName === "CNBC News") {
        currentStockSymbol = cnbcKeyword;
      } else if (sourceName === "Finnhub News") {
        currentStockSymbol = finnhubStockSymbol;
      } else if (sourceName === "Yahoo News") {
        currentStockSymbol = yahooStockSymbol;
      } else if (sourceName === "Stocknet") {
        currentStockSymbol = stocknetStockSymbol;
      }

      const requiresStockSymbol = ["AAPL News", "CNBC News", "Yahoo News"].includes(sourceName);
      const isFinnhubNews = sourceName === "Finnhub News";

      if (sourceName === "Stocknet" && currentStockSymbol) {
        url += `?stock_symbol=${currentStockSymbol}`;
      } else if (requiresStockSymbol && currentStockSymbol) {
        url += `?stock=${currentStockSymbol}`;
      } else if (isFinnhubNews && currentStockSymbol) {
        url += `?stock=${currentStockSymbol}`;
      } else if (sourceName === "CNBC News" && cnbcKeyword && cnbcStartDate && cnbcEndDate) {
        url += `?stock=${cnbcKeyword}&start_date=${cnbcStartDate}&end_date=${cnbcEndDate}`;
      } else if (requiresStockSymbol && !currentStockSymbol) {
        // This case should be prevented by the disabled state of the button, but added for robustness
        setError((prev) => ({ ...prev, [sourceName]: "Please enter a stock symbol or keyword." }));
        setLoading((prev) => ({ ...prev, [sourceName]: false }));
        return;
      }

      // Add date range parameters if supported and provided
      let currentStartDate = "";
      let currentEndDate = "";

      if (sourceName === "AAPL News") {
        currentStartDate = aaplStartDate;
        currentEndDate = aaplEndDate;
      } else if (sourceName === "Finnhub News") {
        currentStartDate = finnhubStartDate;
        currentEndDate = finnhubEndDate;
      } else if (sourceName === "Yahoo News") {
        currentStartDate = yahooStartDate;
        currentEndDate = yahooEndDate;
      } else if (name === "CCTV News") {
        currentStartDate = cctvStartDate;
        currentEndDate = cctvEndDate;
      }

      const supportsDateRange = ["AAPL News", "Finnhub News", "Yahoo News", "CCTV News"].includes(sourceName);
      if (supportsDateRange && currentStartDate && currentEndDate) {
        url += `${url.includes("?") ? "&" : "?"}start_date=${currentStartDate}&end_date=${currentEndDate}`;
      } else if (supportsDateRange && (currentStartDate || currentEndDate)) {
        setError((prev) => ({ ...prev, [sourceName]: "Please provide both start and end dates." }));
        setLoading((prev) => ({ ...prev, [sourceName]: false }));
        return;
      }

      const response = await fetch(url);
      const data: DataResponse = await response.json();

      if (response.ok) {
        setDataMap((prev) => ({ ...prev, [sourceName]: data }));
      } else {
        setError((prev) => ({
          ...prev,
          [sourceName]: data.error || "Error fetching data",
        }));
      }
    } catch (err) {
      setError((prev) => ({
        ...prev,
        [sourceName]: "Server not reachable",
      }));
    } finally {
      setLoading((prev) => ({ ...prev, [sourceName]: false }));
      setExpandedSources((prev) => ({ ...prev, [sourceName]: true }));
    }
  };

  const handleProcessData = async (fileName: string, sourceName: string) => {
    setIsProcessing((prev) => ({ ...prev, [sourceName]: true }));
    setError((prev) => ({ ...prev, [sourceName]: null }));

    try {
      const response = await fetch(`${API_BASE_URL}/process-scraped-data?file_name=${fileName}`, {
        method: 'POST',
      });
      const data: ProcessedDataResponse = await response.json();

      if (response.ok) {
        setProcessedDataMap((prev) => ({ ...prev, [sourceName]: data }));
      } else {
        setError((prev) => ({ ...prev, [sourceName]: data.error || "Error processing data" }));
      }
    } catch (err) {
      setError((prev) => ({ ...prev, [sourceName]: "Server not reachable or network error during processing" }));
    } finally {
      setIsProcessing((prev) => ({ ...prev, [sourceName]: false }));
    }
  };

  const categories = [
    { id: "news", label: "News", icon: "📰" },
    { id: "socialMedia", label: "Social Media", icon: "💬" },
    { id: "filings", label: "Filings", icon: "📄" },
    { id: "datasets", label: "Datasets", icon: "📊" },
  ];

  return (
    <div
      className={`w-full min-h-screen flex transition-colors duration-300 ${
        isDarkMode
          ? "bg-gray-900"
          : "bg-gradient-to-br from-[#FAF8F5] via-[#F0F4F8] to-[#E8F5F3]"
      }`}
    >
      <Sidebar
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        conversations={conversations}
        onNewChat={handleNewChat}
        isConversationsLoading={isConversationsLoading}
        onSelectConversation={handleSelectConversation}
      />
      <div className="flex-1 ml-64 h-screen overflow-y-auto p-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-5xl mx-auto"
        >
          <h1 className="text-2xl font-bold mb-6 bg-gradient-to-r from-teal-600 to-teal-500 bg-clip-text text-transparent">
            Data Scraper
          </h1>

          {/* Category Selection */}
          {!selectedCategory ? (
            <div className="grid md:grid-cols-2 gap-4">
              {categories.map((category) => (
                <motion.button
                  key={category.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedCategory(category.id)}
                  className="bg-white/60 backdrop-blur-sm p-6 rounded-xl border border-white/20 hover:bg-white/70 transition-all text-left"
                >
                  <div className="text-4xl mb-2">{category.icon}</div>
                  <h3 className="text-lg font-bold text-gray-800">
                    {category.label}
                  </h3>
                </motion.button>
              ))}
            </div>
          ) : (
            <div>
              <button
                onClick={() => setSelectedCategory(null)}
                className="mb-4 px-4 py-2 rounded-lg bg-white/60 backdrop-blur-sm text-gray-800 hover:bg-white/70 transition-all border border-white/20 text-sm font-medium"
              >
                ← Back
              </button>

              <div className="space-y-3">
                {dataSources[selectedCategory]?.map(({ name, endpoint }) => (
                  <div
                    key={name}
                    className="bg-white/60 backdrop-blur-sm rounded-xl border border-white/20 overflow-hidden"
                  >
                    <div className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleSource(name)}
                          className="p-1 rounded-lg hover:bg-white/50 transition-colors"
                        >
                          {expandedSources[name] ? (
                            <ChevronDownIcon className="w-4 h-4 text-gray-800" />
                          ) : (
                            <ChevronRightIcon className="w-4 h-4 text-gray-800" />
                          )}
                        </button>
                        <h3 className="text-sm font-semibold text-gray-800">
                          {name}
                        </h3>
                      </div>

                      <div className="flex gap-2">
                        {/* Stock Symbol/Keyword Input for relevant news */}
                        {(name === "AAPL News" || name === "CNBC News" || name === "Finnhub News" || name === "Yahoo News" || name === "Stocknet") && (
                          <input
                            type="text"
                            value={name === "AAPL News" ? aaplStockSymbol : name === "CNBC News" ? cnbcKeyword : name === "Finnhub News" ? finnhubStockSymbol : name === "Yahoo News" ? yahooStockSymbol : stocknetStockSymbol}
                            onChange={(e) => {
                              const value = e.target.value.toUpperCase();
                              if (name === "AAPL News") setAaplStockSymbol(value);
                              else if (name === "CNBC News") setCnbcKeyword(value);
                              else if (name === "Finnhub News") setFinnhubStockSymbol(value);
                              else if (name === "Yahoo News") setYahooStockSymbol(value);
                              else if (name === "Stocknet") setStocknetStockSymbol(value);
                            }}
                            placeholder="Stock Symbol"
                            className="w-32 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 ease-in-out hover:border-teal-300 hover:shadow-md"
                          />
                        )}

                        {name === "CNBC News" && (
                          <input
                            type="date"
                            value={cnbcStartDate}
                            onChange={(e) => setCnbcStartDate(e.target.value)}
                            className="w-32 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 ease-in-out hover:border-teal-300 hover:shadow-md"
                            title="Start Date"
                          />
                        )}

                        {name === "CNBC News" && (
                          <input
                            type="date"
                            value={cnbcEndDate}
                            onChange={(e) => setCnbcEndDate(e.target.value)}
                            className="w-32 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 ease-in-out hover:border-teal-300 hover:shadow-md"
                            title="End Date"
                          />
                        )}

                        {/* Date Range Inputs for relevant news */}
                        {name === "AAPL News" && (
                          <div className="flex gap-2">
                            <input
                              type="date"
                              value={aaplStartDate}
                              onChange={(e) => setAaplStartDate(e.target.value)}
                              className="w-32 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 ease-in-out hover:border-teal-300 hover:shadow-md"
                              title="Start Date"
                            />
                            <input
                              type="date"
                              value={aaplEndDate}
                              onChange={(e) => setAaplEndDate(e.target.value)}
                              className="w-32 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 ease-in-out hover:border-teal-300 hover:shadow-md"
                              title="End Date"
                            />
                          </div>
                        )}

                        {name === "Finnhub News" && (
                          <div className="flex gap-2">
                            <input
                              type="date"
                              value={finnhubStartDate}
                              onChange={(e) => setFinnhubStartDate(e.target.value)}
                              className="w-32 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 ease-in-out hover:border-teal-300 hover:shadow-md"
                              title="Start Date"
                            />
                            <input
                              type="date"
                              value={finnhubEndDate}
                              onChange={(e) => setFinnhubEndDate(e.target.value)}
                              className="w-32 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 ease-in-out hover:border-teal-300 hover:shadow-md"
                              title="End Date"
                            />
                          </div>
                        )}

                        {name === "Yahoo News" && (
                          <div className="flex gap-2">
                            <input
                              type="date"
                              value={yahooStartDate}
                              onChange={(e) => setYahooStartDate(e.target.value)}
                              className="w-32 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 ease-in-out hover:border-teal-300 hover:shadow-md"
                              title="Start Date"
                            />
                            <input
                              type="date"
                              value={yahooEndDate}
                              onChange={(e) => setYahooEndDate(e.target.value)}
                              className="w-32 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 ease-in-out hover:border-teal-300 hover:shadow-md"
                              title="End Date"
                            />
                          </div>
                        )}

                        {name === "CCTV News" && (
                          <div className="flex gap-2">
                            <input
                              type="date"
                              value={cctvStartDate}
                              onChange={(e) => setCctvStartDate(e.target.value)}
                              className="w-32 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 ease-in-out hover:border-teal-300 hover:shadow-md"
                              title="Start Date"
                            />
                            <input
                              type="date"
                              value={cctvEndDate}
                              onChange={(e) => setCctvEndDate(e.target.value)}
                              className="w-32 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 ease-in-out hover:border-teal-300 hover:shadow-md"
                              title="End Date"
                            />
                          </div>
                        )}

                        {/* Scrape Data Button */}
                        <button
                          onClick={() => handleScrape(endpoint, name)}
                          disabled={loading[name] || isProcessing[name] || 
                                    (name === "AAPL News" && (!aaplStockSymbol || !aaplStartDate || !aaplEndDate)) ||
                                    (name === "CNBC News" && (!cnbcKeyword || !cnbcStartDate || !cnbcEndDate)) ||
                                    (name === "Yahoo News" && (!yahooStockSymbol || !yahooStartDate || !yahooEndDate)) ||
                                    (name === "CCTV News" && (!cctvStartDate || !cctvEndDate)) || // CCTV now requires dates
                                    (name === "Finnhub News" && ((finnhubStockSymbol && (!finnhubStartDate || !finnhubEndDate)))) || // Finnhub can be general or stock with dates
                                    (name === "Stocknet" && !stocknetStockSymbol) // Stocknet requires a stock symbol
                                  }
                          className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-lg hover:shadow-md transition-all text-sm font-medium"
                        >
                          {loading[name] ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Scraping...
                            </>
                          ) : (
                            "Scrape Data"
                          )}
                        </button>

                        {/* Process Data Button (Conditional) */}
                        {dataMap[name]?.csv_file && !processedDataMap[name] && (
                          <button
                            onClick={() => handleProcessData(dataMap[name]?.csv_file, name)}
                            disabled={isProcessing[name] || loading[name]}
                            className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:shadow-md transition-all text-sm font-medium"
                          >
                            {isProcessing[name] ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Processing...
                              </>
                            ) : (
                              "Process Data"
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Expanded Content */}
                    <AnimatePresence>
                      {expandedSources[name] && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-white/20"
                        >
                          <div className="p-4">
                            {error[name] ? (
                              <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
                                ⚠️ {error[name]}
                              </div>
                            ) : processedDataMap[name] ? (
                              // Display Processed Data
                              <>
                                <div className="mb-3 p-3 rounded-lg bg-blue-50/50 border border-blue-100">
                                  <div className="flex items-center justify-between mb-2">
                                    <h4 className="font-semibold text-gray-800 text-sm">
                                      ✨ Processed Data Highlights
                                    </h4>
                                    <span className="text-xs text-gray-600">
                                      {processedDataMap[name]?.processed_rows} records ({((processedDataMap[name]?.processed_rows / processedDataMap[name]?.original_rows) * 100 || 0).toFixed(1)}% of original)
                                    </span>
                                  </div>
                                  <ul className="space-y-0.5 text-xs text-gray-600">
                                    <li>• {processedDataMap[name]?.message || "Data processed successfully"}</li>
                                    <li>• Output file: `{processedDataMap[name]?.processed_file}`</li>
                                  </ul>
                                </div>
                                <button
                                  onClick={() => {
                                    const fullPath = processedDataMap[name]?.processed_file || '';
                                    const fileName = fullPath.split('/').pop()?.split('\\').pop() || '';
                                    navigate(`/data-details?processed_file=${encodeURIComponent(fileName)}`);
                                  }}
                                  className="mb-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm font-medium"
                                >
                                  View Processed Details
                                </button>
                                <div className="overflow-x-auto">
                                  <table className="w-full text-sm">
                                    <thead className="bg-gray-50/50 rounded-lg">
                                      <tr>
                                        {processedDataMap[name]?.preview &&
                                          Object.keys(processedDataMap[name]?.preview[0] || {}).map((key) => (
                                            <th key={key} className="p-2 text-left text-gray-800 font-semibold capitalize">
                                              {key}
                                            </th>
                                          ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {processedDataMap[name]?.preview?.slice(0, 2).map((row, index) => (
                                        <tr key={index} className="border-t border-gray-100">
                                          {Object.values(row).map((val, i) => (
                                            <td key={i} className="p-2 text-gray-600">
                                              {String(val) || "-"}
                                            </td>
                                          ))}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </>
                            ) : dataMap[name] ? (
                              // Display Raw Scraped Data
                              <>
                                <div className="mb-3 p-3 rounded-lg bg-teal-50/50 border border-teal-100">
                                  <div className="flex items-center justify-between mb-2">
                                    <h4 className="font-semibold text-gray-800 text-sm">
                                      📌 Highlights
                                    </h4>
                                    <button
                                      onClick={() => {
                                        let currentStockParam = '';
                                        if (name === "AAPL News") {
                                          currentStockParam = aaplStockSymbol;
                                        } else if (name === "CNBC News") {
                                          currentStockParam = cnbcKeyword;
                                        } else if (name === "Finnhub News") {
                                          currentStockParam = finnhubStockSymbol;
                                        } else if (name === "Yahoo News") {
                                          currentStockParam = yahooStockSymbol;
                                        }
                                        const stockQuery = currentStockParam ? `&stock_symbol=${currentStockParam}` : '';

                                        let currentStartDateParam = '';
                                        let currentEndDateParam = '';

                                        if (name === "AAPL News") {
                                          currentStartDateParam = aaplStartDate;
                                          currentEndDateParam = aaplEndDate;
                                        } else if (name === "CNBC News") {
                                          currentStartDateParam = cnbcStartDate;
                                          currentEndDateParam = cnbcEndDate;
                                        } else if (name === "Finnhub News") {
                                          currentStartDateParam = finnhubStartDate;
                                          currentEndDateParam = finnhubEndDate;
                                        } else if (name === "Yahoo News") {
                                          currentStartDateParam = yahooStartDate;
                                          currentEndDateParam = yahooEndDate;
                                        } else if (name === "CCTV News") {
                                          currentStartDateParam = cctvStartDate;
                                          currentEndDateParam = cctvEndDate;
                                        }

                                        const dateQuery = (currentStartDateParam && currentEndDateParam) ? `&start_date=${currentStartDateParam}&end_date=${currentEndDateParam}` : '';
                                        navigate(
                                          `/data-details?source=${encodeURIComponent(
                                            name
                                          )}&category=${selectedCategory}${stockQuery}${dateQuery}`
                                        );
                                      }}
                                      className="flex items-center gap-1 text-xs text-teal-600 hover:text-teal-700 font-medium"
                                    >
                                      View Full Details
                                      <ExternalLinkIcon className="w-3 h-3" />
                                    </button>
                                  </div>
                                  <ul className="space-y-0.5 text-xs text-gray-600">
                                    <li>
                                      •{" "}
                                      {dataMap[name]?.message ||
                                        "Data fetched successfully"}
                                    </li>
                                    <li>
                                      • {dataMap[name]?.rows ?? 0} records found
                                    </li>
                                  </ul>
                                </div>

                                {/* Data Table */}
                                <div className="overflow-x-auto">
                                  <table className="w-full text-sm">
                                    <thead className="bg-gray-50/50 rounded-lg">
                                      <tr>
                                        {dataMap[name]?.preview &&
                                          Object.keys(
                                            dataMap[name]?.preview[0] || {}
                                          ).map((key) => (
                                            <th
                                              key={key}
                                              className="p-2 text-left text-gray-800 font-semibold capitalize"
                                            >
                                              {key}
                                            </th>
                                          ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {dataMap[name]?.preview
                                        ?.slice(0, 2) // ✅ only first 2 rows
                                        .map((row, index) => (
                                          <tr key={index} className="border-t border-gray-100">
                                            {Object.values(row).map((val, i) => (
                                              <td key={i} className="p-2 text-gray-600">
                                                {String(val) || "-"}
                                              </td>
                                            ))}
                                          </tr>
                                        ))}
                                    </tbody>
                                  </table>
                                </div>
                              </>
                            ) : (
                              <p className="text-sm text-gray-500">
                                Click “Scrape Data” to fetch latest data.
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
