const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, 'data', 'todos.json');

// Middleware
app.use(cors());
app.use(express.json());

// Ensure data directory exists
async function ensureDataDir() {
  const dataDir = path.dirname(DATA_FILE);
  try {
    await fs.access(dataDir);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
  }
}

// Initialize data file with empty structure if it doesn't exist
async function initializeDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    const initialData = {
      title: 'Tasks',
      todos: []
    };
    await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf8');
  }
}

// GET endpoint - fetch todos
app.get('/api/todos', async (req, res) => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    const parsedData = JSON.parse(data);
    
    // Handle both old format (array) and new format (object with title)
    if (Array.isArray(parsedData)) {
      res.json({ title: 'Tasks', todos: parsedData });
    } else {
      res.json(parsedData);
    }
  } catch (error) {
    console.error('Error reading todos:', error);
    res.status(500).json({ error: 'Failed to read todos' });
  }
});

// POST endpoint - save todos
app.post('/api/todos', async (req, res) => {
  try {
    const data = req.body;
    
    // Support both old format (array) and new format (object with title)
    const dataToSave = Array.isArray(data) 
      ? { title: 'Tasks', todos: data }
      : data;
    
    await fs.writeFile(DATA_FILE, JSON.stringify(dataToSave, null, 2), 'utf8');
    res.json({ success: true, message: 'Data saved successfully' });
  } catch (error) {
    console.error('Error saving todos:', error);
    res.status(500).json({ error: 'Failed to save todos' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Start server
async function start() {
  await ensureDataDir();
  await initializeDataFile();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

start();

