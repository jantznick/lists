# AI Created(obviously) Todo List App

A simple drag-and-drop todo list application with parent-child item support. Built with React, Express, and Tailwind CSS.

## Features

- 📝 Add todo items with text descriptions
- 🔄 Drag and drop to reorder items
- 👨‍👧 Parent-child relationships (one level deep)
- 🎯 Drag parents with all children, or drag children independently
- 💾 Persistent storage using JSON file
- 🔄 Refresh button to reload from server
- 🎨 Modern UI with Tailwind CSS
- 🐳 Docker support for easy deployment

## Project Structure

```
lists/
├── backend/          # Express API server
│   ├── server.js     # Main server file
│   ├── data/         # JSON storage directory
│   └── package.json
├── frontend/         # React application
│   ├── src/
│   │   ├── App.js    # Main app component
│   │   └── index.js
│   ├── public/
│   └── package.json
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
└── nginx.conf
```

## Quick Start with Docker

The easiest way to run the application is using Docker Compose:

```bash
# Build and start both backend and frontend
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

To stop the application:

```bash
docker-compose down
```

## Development Setup

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
npm start
```

The backend will run on `http://localhost:3001`

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

The frontend will run on `http://localhost:3000`

**Note**: When running locally without Docker, the frontend expects the backend at `http://localhost:3001`. This is configured in the frontend code's `API_URL` constant.

## Usage

### Adding Items

1. Type your todo description in the input field at the top
2. Press Enter or click the "Add" button
3. The item will be added to the list

### Adding Child Items

1. Click the "+ Child" button on any parent item
2. Enter the child item description in the prompt
3. The child will appear indented under the parent

### Drag and Drop

- **Reorder parents**: Drag a parent item to a new position in the list
- **Move parent to child**: Drag a parent item onto another parent's child area to convert it to a child
- **Reorder children**: Drag children within the same parent or to different parents
- **Convert child to parent**: Drag a child item to the space between parent items

### Deleting Items

- Click the "Delete" button on any parent to remove it and all its children
- Click the "Delete" button on any child to remove just that child

### Refresh

Click the "Refresh" button in the top right to reload data from the server.

## API Endpoints

### GET `/api/todos`
Returns the current list of todos.

**Response:**
```json
[
  {
    "id": "1234567890",
    "text": "Parent todo",
    "children": [
      {
        "id": "0987654321",
        "text": "Child todo"
      }
    ]
  }
]
```

### POST `/api/todos`
Saves the todo list.

**Request Body:**
```json
[
  {
    "id": "1234567890",
    "text": "Parent todo",
    "children": []
  }
]
```

**Response:**
```json
{
  "success": true,
  "message": "Todos saved successfully"
}
```

## Data Persistence

Todo data is stored in `backend/data/todos.json`. When using Docker, this is persisted in a Docker volume named `todo-data`.

## Technology Stack

- **Frontend**: React 18, Tailwind CSS
- **Backend**: Node.js, Express
- **Storage**: JSON file
- **Deployment**: Docker, Docker Compose, Nginx

## Troubleshooting

### Port Already in Use

If you get an error that port 3000 or 3001 is already in use:

```bash
# Stop the conflicting service or change the port in docker-compose.yml
# For example, change "3000:80" to "8080:80" for the frontend
```

### Data Not Persisting

Make sure the Docker volume is properly created:

```bash
docker volume ls
# You should see 'lists_todo-data'

# To reset data, remove the volume:
docker-compose down -v
```

### Frontend Can't Connect to Backend

When running with Docker, the services communicate through the Docker network. Make sure both containers are running:

```bash
docker-compose ps
```


