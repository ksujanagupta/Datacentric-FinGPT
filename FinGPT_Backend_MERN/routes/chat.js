const express = require('express');
const router = express.Router();
const fs = require('fs'); // Import file system module
const path = require('path'); // Import path module
const csv = require('csv-parser'); // Import csv-parser
const { GoogleGenerativeAI } = require("@google/generative-ai"); // Re-add Gemini API import
const dotenv = require('dotenv'); // Re-add dotenv for environment variables
const Conversation = require('../models/Conversation');

const CSV_DIRECTORY = path.join(__dirname, '..', '..', 'Finnlp_backend');
let loadedCSVs = [];

dotenv.config(); // Initialize dotenv

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const GEMINI_MODEL_NAME = process.env.GEMINI_MODEL_NAME || "gemini-1.0-pro";

// Function to load all CSVs from the specified directory
async function loadCSVs() {
  loadedCSVs = []; // Clear previous data
  const files = await fs.promises.readdir(CSV_DIRECTORY);
  const csvFiles = files.filter(file => file.endsWith('.csv'));

  if (csvFiles.length === 0) {
    return;
  }

  for (const file of csvFiles) {
    const filePath = path.join(CSV_DIRECTORY, file);
    const results = [];
    await new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => {
          loadedCSVs.push({ filename: file, data: results });
          resolve();
        })
        .on('error', (err) => {
          console.error(`[CHAT_BOT] Error reading ${file}:`, err);
          reject(err);
        });
    });
  }
}

// Load CSVs on server start
loadCSVs().catch(console.error);

router.post('/', async (req, res) => {
  const { userId, message, conversationId, chatMode } = req.body; // Receive chatMode

  try {
    let botResponse = "I couldn't find any information related to your query."; // Changed default message
    let citations = []; // Initialize citations as empty
    const MAX_SNIPPETS = 3; // Limit the number of snippets to combine
    let relevantSnippets = [];
    let foundCitations = new Set(); // Use a Set to store unique citations

    if (chatMode === "csv") {
      // Logic for CSV search
      const queryKeywords = message.toLowerCase().split(/\s+/).filter(keyword => keyword.length > 2);

      if (queryKeywords.length === 0) {
        botResponse = "Please provide more specific keywords for CSV data search.";
        // We need to save the conversation and send the response even if no keywords are found.
        let conversation;
        if (conversationId) {
          conversation = await Conversation.findById(conversationId);
          conversation.messages.push({ role: 'user', content: message });
          conversation.messages.push({ role: 'bot', content: botResponse, citation: citations });
          await conversation.save();
        } else {
          conversation = new Conversation({
            userId,
            messages: [
              { role: 'user', content: message },
              { role: 'bot', content: botResponse, citation: citations },
            ],
          });
          await conversation.save();
        }
        res.json({ conversationId: conversation._id, response: botResponse, citation: citations });
        return; // Return early after sending response
      }

      let csvsToSearch = [];
      let primaryCSVs = [];
      let secondaryCSVs = [];

      // Prioritize CSVs where the filename matches a query keyword
      for (const csvFile of loadedCSVs) {
        const filenameLower = csvFile.filename.toLowerCase();
        const isFilenameMatch = queryKeywords.some(keyword => filenameLower.includes(keyword));
        if (isFilenameMatch) {
          primaryCSVs.push(csvFile);
        } else {
          secondaryCSVs.push(csvFile);
        }
      }
      csvsToSearch = [...primaryCSVs, ...secondaryCSVs]; // Search primary first, then secondary

      for (const csvFile of csvsToSearch) {
        for (const row of csvFile.data) {
          let rowMatched = false; // Flag to check if this row has any match
          let potentialSnippets = []; // Collect all relevant parts of the row
          let hasTextualContent = false; // Flag to indicate if non-URL textual content was found

          for (const key in row) {
            const cellValue = String(row[key]);
            const cellValueLower = cellValue.toLowerCase();
            const isMatch = queryKeywords.some(keyword => cellValueLower.includes(keyword));

            if (isMatch) {
              rowMatched = true;
              // Prioritize more descriptive fields for snippets, avoid just raw URLs
              if (key.toLowerCase().includes('title') || key.toLowerCase().includes('headline') || key.toLowerCase().includes('description') || key.toLowerCase().includes('text') || key.toLowerCase().includes('content')) {
                potentialSnippets.push(cellValue);
                hasTextualContent = true;
              } else if (key.toLowerCase() !== 'url') {
                // Include other non-URL fields that matched, but with their key
                potentialSnippets.push(`${key}: ${cellValue}`);
                hasTextualContent = true;
              }
              // Only add URL if no other textual content was found for this match
              if (key.toLowerCase() === 'url' && !hasTextualContent) {
                  potentialSnippets.push(`URL: ${cellValue}`);
              }
            }
          }

          if (rowMatched && potentialSnippets.length > 0) {
            const snippetText = potentialSnippets.join(' | ');
            relevantSnippets.push(snippetText);
            foundCitations.add(csvFile.filename);
            if (relevantSnippets.length >= MAX_SNIPPETS) {
              break; // Stop collecting after MAX_SNIPPETS
            }
          }
        }
        if (relevantSnippets.length >= MAX_SNIPPETS) {
          break; // Stop collecting after MAX_SNIPPETS
        }
      }

      if (relevantSnippets.length > 0) {
        try {
          // Construct a prompt for FinGPT using the user's query and the relevant snippets
          const contextualMessage = `You are a helpful financial assistant whose sole purpose is to answer questions based *only* on the provided CSV data. Do NOT use any outside knowledge. If the answer cannot be found in the provided data, state that you cannot find the information in the local data.\n\nBased on the following information from local CSV files:\n\n${relevantSnippets.map(s => `- ${s}`).join('\n')}\n\nAnswer the following question, summarizing the key points from the provided data. Do NOT use outside knowledge:\n\n${message}`;
          const model = genAI.getGenerativeModel({ model: GEMINI_MODEL_NAME });
          const result = await model.generateContent(contextualMessage);
          const response = await result.response;
          botResponse = response.text();
          citations = Array.from(foundCitations); // Populate citations from found CSV files
        } catch (finGPTError) {
          console.error('Error communicating with FinGPT API for CSV mode:', finGPTError);
          botResponse = "I encountered an error trying to generate a response from the processed data. Please try again later.";
          citations = [];
        }
      } // Else, botResponse remains the default and citations remain empty
    } else if (chatMode === "fingpt") {
      // Logic for FinGPT API call (General mode)
      try {
        const model = genAI.getGenerativeModel({ model: GEMINI_MODEL_NAME });
        const result = await model.generateContent(message);
        const response = await result.response;
        botResponse = response.text();
        // Citations remain empty for FinGPT responses
      } catch (finGPTError) {
        console.error('Error communicating with FinGPT API:', finGPTError);
        botResponse = "I encountered an error trying to generate a response with FinGPT. Please try again later.";
        // Citations remain empty even on FinGPT error
      }
    } else {
      botResponse = "Invalid chat mode selected. Please choose either 'General' or 'Processed Data'.";
      // Citations remain empty for invalid mode
    }

    let conversation;
    if (conversationId) {
      conversation = await Conversation.findById(conversationId);
      conversation.messages.push({ role: 'user', content: message });
      conversation.messages.push({ role: 'bot', content: botResponse, citation: citations });
      await conversation.save();
    } else {
      conversation = new Conversation({
        userId,
        messages: [
          { role: 'user', content: message },
          { role: 'bot', content: botResponse, citation: citations },
        ],
      });
      await conversation.save();
    }

    res.json({ conversationId: conversation._id, response: botResponse, citation: citations });
  } catch (error) {
    console.error('Error processing chat request:', error);
    res.status(500).json({ msg: 'Error processing your request.' });
  }
});

router.get('/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const conversations = await Conversation.find({ userId }).sort({ createdAt: -1 });
    res.json(conversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ msg: 'Error fetching conversations.' });
  }
});

module.exports = router;
