import React, { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

// Drop Zone Component (between parents to convert children to parents)
function DropZone({ id, isOver }) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`h-12 border-2 border-dashed rounded-lg flex items-center justify-center transition-all ${
        isOver ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 bg-white'
      }`}
    >
      <p className="text-gray-400 text-xs">
        {isOver ? 'Release to make parent' : 'Drop to make parent'}
      </p>
    </div>
  );
}

// Droppable Parent Area (to add children to a parent)
function DroppableParentArea({ id, isOver, children }) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`transition-all ${isOver ? 'ring-2 ring-indigo-500 ring-opacity-50' : ''}`}
    >
      {children}
    </div>
  );
}

// Droppable Empty Parent Area (for parents with no children)
function DroppableEmptyParentArea({ id, isOver, onAddChild }) {
  const { setNodeRef } = useDroppable({ id });
  const isDraggingParent = id.startsWith('parent-area-');

  return (
    <div
      ref={setNodeRef}
      className={`p-3 border border-dashed rounded-lg transition-all ${
        isOver 
          ? 'border-indigo-400 bg-indigo-50' 
          : isDraggingParent 
            ? 'border-indigo-300 bg-indigo-50'
            : 'border-gray-200 bg-gray-50'
      }`}
    >
      <p className={`text-xs text-center ${isDraggingParent ? 'text-indigo-600' : 'text-gray-400'}`}>
        {isOver ? 'Release to add' : isDraggingParent ? 'Drop to convert' : 'Drop child or '}
        {!isDraggingParent && (
          <button
            onClick={onAddChild}
            className="text-indigo-500 hover:text-indigo-600 underline"
          >
            add child
          </button>
        )}
      </p>
    </div>
  );
}

// Sortable Parent Item Component
function SortableParentItem({ todo, onEdit, onAddChild, onDelete, isOverParent, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className={`bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all ${isOverParent ? 'ring-2 ring-indigo-400' : ''}`}>
      <div className="p-3">
        <div className="flex items-start gap-2.5">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing mt-0.5 hover:bg-gray-100 rounded p-1 -m-1"
          >
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 8h16M4 16h16"
              />
            </svg>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-1">
              <h3
                onClick={() => onEdit(todo.id, todo.text, todo.description)}
                className="text-base font-medium text-gray-800 cursor-pointer hover:text-indigo-600 transition-colors flex-1"
              >
                {todo.text}
              </h3>
              <div className="flex gap-1 flex-shrink-0">
                <button
                  onClick={onAddChild}
                  className="px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                  title="Add child"
                >
                  + Child
                </button>
                <button
                  onClick={onDelete}
                  className="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded transition-colors"
                  title="Delete"
                >
                  Delete
                </button>
              </div>
            </div>
            {todo.description && (
              <p 
                onClick={() => onEdit(todo.id, todo.text, todo.description)}
                className="text-gray-600 text-sm whitespace-pre-wrap cursor-pointer hover:text-indigo-600"
              >
                {todo.description}
              </p>
            )}
            {!todo.description && (
              <p
                onClick={() => onEdit(todo.id, todo.text, todo.description)}
                className="text-gray-400 text-xs italic cursor-pointer hover:text-indigo-400"
              >
                Add description...
              </p>
            )}
          </div>
        </div>
        
        {children}
      </div>
    </div>
  );
}

// Sortable Child Item Component
function SortableChildItem({ child, parentId, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `${parentId}-${child.id}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="p-2.5 bg-gray-50 rounded border border-gray-200 hover:border-indigo-200 transition-all"
    >
      <div className="flex items-start gap-2">
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing mt-0.5 hover:bg-gray-200 rounded p-0.5 -m-0.5"
        >
          <svg
            className="w-3.5 h-3.5 text-gray-400 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 8h16M4 16h16"
            />
          </svg>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4
              onClick={() => onEdit(child.id, child.text, child.description)}
              className="text-sm font-medium text-gray-700 cursor-pointer hover:text-indigo-600 transition-colors flex-1"
            >
              {child.text}
            </h4>
            <button
              onClick={onDelete}
              className="px-1.5 py-0.5 text-xs text-red-600 hover:bg-red-50 rounded transition-colors flex-shrink-0"
              title="Delete"
            >
              Delete
            </button>
          </div>
          {child.description && (
            <p 
              onClick={() => onEdit(child.id, child.text, child.description)}
              className="text-gray-600 text-xs whitespace-pre-wrap cursor-pointer hover:text-indigo-600 mt-0.5"
            >
              {child.description}
            </p>
          )}
          {!child.description && (
            <p
              onClick={() => onEdit(child.id, child.text, child.description)}
              className="text-gray-400 text-xs italic cursor-pointer hover:text-indigo-400 mt-0.5"
            >
              Add description...
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function App() {
  const [todos, setTodos] = useState([]);
  const [listTitle, setListTitle] = useState('Tasks');
  const [editingTitle, setEditingTitle] = useState(false);
  const [newTodoText, setNewTodoText] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [addingChildTo, setAddingChildTo] = useState(null);
  const [newChildText, setNewChildText] = useState('');
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Load todos from backend
  const loadTodos = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/todos`);
      const data = await response.json();
      
      // Handle new format with title
      if (data.title) {
        setListTitle(data.title);
      }
      
      const todosArray = data.todos || data;
      const normalizedData = todosArray.map(todo => ({
        ...todo,
        description: todo.description || '',
        children: (todo.children || []).map(child => ({
          ...child,
          description: child.description || ''
        }))
      }));
      setTodos(normalizedData);
    } catch (error) {
      console.error('Error loading todos:', error);
      alert('Failed to load todos');
    } finally {
      setLoading(false);
    }
  };

  // Save todos to backend
  const saveTodos = async (updatedTodos, updatedTitle = listTitle) => {
    try {
      await fetch(`${API_URL}/api/todos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: updatedTitle,
          todos: updatedTodos,
        }),
      });
    } catch (error) {
      console.error('Error saving todos:', error);
      alert('Failed to save todos');
    }
  };

  // Save title
  const saveTitle = (newTitle) => {
    setListTitle(newTitle);
    saveTodos(todos, newTitle);
  };

  useEffect(() => {
    loadTodos();
  }, []);

  // Add new todo
  const addTodo = () => {
    if (!newTodoText.trim()) return;

    const newTodo = {
      id: Date.now().toString(),
      text: newTodoText,
      description: '',
      children: [],
    };

    const updatedTodos = [...todos, newTodo];
    setTodos(updatedTodos);
    saveTodos(updatedTodos);
    setNewTodoText('');
  };

  // Start adding child
  const startAddingChild = (parentId) => {
    setAddingChildTo(parentId);
    setNewChildText('');
  };

  // Add child
  const addChild = (parentId) => {
    if (!newChildText.trim()) return;

    const updatedTodos = todos.map((todo) => {
      if (todo.id === parentId) {
        return {
          ...todo,
          children: [
            ...todo.children,
            {
              id: Date.now().toString(),
              text: newChildText,
              description: '',
            },
          ],
        };
      }
      return todo;
    });

    setTodos(updatedTodos);
    saveTodos(updatedTodos);
    setAddingChildTo(null);
    setNewChildText('');
  };

  // Cancel adding child
  const cancelAddingChild = () => {
    setAddingChildTo(null);
    setNewChildText('');
  };

  // Start editing
  const startEditing = (id, currentText, currentDescription) => {
    setEditingId(id);
    setEditText(currentText);
    setEditDescription(currentDescription || '');
  };

  // Save edit for parent
  const saveEdit = (todoId) => {
    if (!editText.trim()) return;

    const updatedTodos = todos.map((todo) => {
      if (todo.id === todoId) {
        return { ...todo, text: editText, description: editDescription };
      }
      // Check if it's a child
      return {
        ...todo,
        children: todo.children.map((child) =>
          child.id === todoId ? { ...child, text: editText, description: editDescription } : child
        ),
      };
    });

    setTodos(updatedTodos);
    saveTodos(updatedTodos);
    setEditingId(null);
    setEditText('');
    setEditDescription('');
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
    setEditDescription('');
  };

  // Delete todo
  const deleteTodo = (todoId) => {
    const updatedTodos = todos.filter((todo) => todo.id !== todoId);
    setTodos(updatedTodos);
    saveTodos(updatedTodos);
  };

  // Delete child
  const deleteChild = (parentId, childId) => {
    const updatedTodos = todos.map((todo) => {
      if (todo.id === parentId) {
        return {
          ...todo,
          children: todo.children.filter((child) => child.id !== childId),
        };
      }
      return todo;
    });

    setTodos(updatedTodos);
    saveTodos(updatedTodos);
  };

  // Handle drag start
  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  // Handle drag over (for visual feedback)
  const handleDragOver = (event) => {
    // This will be used for visual feedback
  };

  // Handle drag end
  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over || active.id === over.id) return;

    const activeId = active.id;
    const overId = over.id;

    // Parse IDs
    const activeIdParts = activeId.toString().split('-');
    const overIdParts = overId.toString().split('-');

    const isActiveParent = activeIdParts.length === 1;
    const isActiveChild = activeIdParts.length === 2;
    const isOverParent = overIdParts.length === 1;
    const isOverChild = overIdParts.length === 2;
    const isOverDropZone = overId.toString().startsWith('dropzone-');
    const isOverParentArea = overId.toString().startsWith('parent-area-');

    // Case 1: Parent to Parent (reorder parents)
    if (isActiveParent && isOverParent) {
      const activeParentIndex = todos.findIndex(t => t.id === activeId);
      const overParentIndex = todos.findIndex(t => t.id === overId);

      if (activeParentIndex !== -1 && overParentIndex !== -1) {
        const newTodos = [...todos];
        const [removed] = newTodos.splice(activeParentIndex, 1);
        newTodos.splice(overParentIndex, 0, removed);
        setTodos(newTodos);
        saveTodos(newTodos);
      }
      return;
    }

    // Case 2: Child to DropZone (convert child to parent)
    if (isActiveChild && isOverDropZone) {
      const [activeParentId, activeChildId] = activeIdParts;
      const dropZoneIndex = parseInt(overId.toString().replace('dropzone-', ''));

      const updatedTodos = [...todos];
      const activeParent = updatedTodos.find(t => t.id === activeParentId);

      if (!activeParent) return;

      const childIndex = activeParent.children.findIndex(c => c.id === activeChildId);
      if (childIndex === -1) return;

      const [movedChild] = activeParent.children.splice(childIndex, 1);

      // Create new parent from child
      const newParent = {
        id: movedChild.id,
        text: movedChild.text,
        description: movedChild.description || '',
        children: [],
      };

      updatedTodos.splice(dropZoneIndex, 0, newParent);

      setTodos(updatedTodos);
      saveTodos(updatedTodos);
      return;
    }

    // Case 3: Child to Parent Area (add child to parent) - handles both parent-area and empty-parent
    if (isActiveChild && (isOverParentArea || overId.toString().startsWith('empty-parent-'))) {
      const [activeParentId, activeChildId] = activeIdParts;
      const targetParentId = overId.toString().replace('parent-area-', '').replace('empty-parent-', '');

      const updatedTodos = [...todos];
      const activeParent = updatedTodos.find(t => t.id === activeParentId);
      const targetParent = updatedTodos.find(t => t.id === targetParentId);

      if (!activeParent || !targetParent || activeParentId === targetParentId) return;

      const childIndex = activeParent.children.findIndex(c => c.id === activeChildId);
      if (childIndex === -1) return;

      const [movedChild] = activeParent.children.splice(childIndex, 1);
      targetParent.children.push(movedChild);

      setTodos(updatedTodos);
      saveTodos(updatedTodos);
      return;
    }

    // Case 3b: Parent to Parent Area or Child (convert parent to child)
    // WARNING: This will orphan any children of the dragged parent!
    if (isActiveParent && (isOverParentArea || isOverChild)) {
      const targetParentId = isOverParentArea 
        ? overId.toString().replace('parent-area-', '')
        : overIdParts[0];

      // Don't allow dropping on itself
      if (activeId === targetParentId) return;

      const updatedTodos = [...todos];
      const activeParentIndex = updatedTodos.findIndex(t => t.id === activeId);
      const targetParent = updatedTodos.find(t => t.id === targetParentId);

      if (activeParentIndex === -1 || !targetParent) return;

      const [removedParent] = updatedTodos.splice(activeParentIndex, 1);

      // Convert to child (lose all its children since we only support one level)
      const newChild = {
        id: removedParent.id,
        text: removedParent.text,
        description: removedParent.description || '',
      };

      if (isOverChild) {
        const [, overChildId] = overIdParts;
        const insertIndex = targetParent.children.findIndex(c => c.id === overChildId);
        if (insertIndex !== -1) {
          targetParent.children.splice(insertIndex, 0, newChild);
        } else {
          targetParent.children.push(newChild);
        }
      } else {
        targetParent.children.push(newChild);
      }

      setTodos(updatedTodos);
      saveTodos(updatedTodos);
      return;
    }

    // Case 4: Child to Child (reorder within parent or move to different parent)
    if (isActiveChild && isOverChild) {
      const [activeParentId, activeChildId] = activeIdParts;
      const [overParentId, overChildId] = overIdParts;

      const updatedTodos = [...todos];
      const activeParent = updatedTodos.find(t => t.id === activeParentId);
      const overParent = updatedTodos.find(t => t.id === overParentId);

      if (!activeParent || !overParent) return;

      const activeChildIndex = activeParent.children.findIndex(c => c.id === activeChildId);
      const overChildIndex = overParent.children.findIndex(c => c.id === overChildId);

      if (activeChildIndex === -1) return;

      const [movedChild] = activeParent.children.splice(activeChildIndex, 1);

      if (activeParentId === overParentId) {
        // Same parent - reorder
        if (overChildIndex !== -1) {
          activeParent.children.splice(overChildIndex, 0, movedChild);
        }
      } else {
        // Different parent - move
        if (overChildIndex !== -1) {
          overParent.children.splice(overChildIndex, 0, movedChild);
        } else {
          overParent.children.push(movedChild);
        }
      }

      setTodos(updatedTodos);
      saveTodos(updatedTodos);
    }
  };

  return (
      <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container mx-auto px-4 py-6 max-w-3xl">
          {/* Header */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-3">
              {editingTitle ? (
                <input
                  type="text"
                  value={listTitle}
                  onChange={(e) => setListTitle(e.target.value)}
                  onBlur={() => {
                    setEditingTitle(false);
                    saveTitle(listTitle);
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      setEditingTitle(false);
                      saveTitle(listTitle);
                    }
                  }}
                  className="text-2xl font-semibold text-gray-800 bg-transparent border-b-2 border-indigo-400 focus:outline-none focus:border-indigo-600 px-1 -mx-1"
                  autoFocus
                  onFocus={(e) => e.target.select()}
                />
              ) : (
                <h1 
                  onClick={() => setEditingTitle(true)}
                  className="text-2xl font-semibold text-gray-800 cursor-pointer hover:text-indigo-600 transition-colors"
                  title="Click to edit"
                >
                  {listTitle}
                </h1>
              )}
              <button
                onClick={loadTodos}
                disabled={loading}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-white rounded-lg transition-all disabled:opacity-50"
                title="Refresh"
              >
                <svg
                  className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </button>
            </div>

            {/* Add todo input */}
            <div className="relative">
              <input
                type="text"
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTodo()}
                placeholder="Add a new task..."
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent shadow-sm"
              />
              {newTodoText && (
                <button
                  onClick={addTodo}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Editing Modal */}
          {editingId && (
            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl shadow-2xl p-5 max-w-lg w-full">
                <h2 className="text-lg font-semibold mb-3 text-gray-800">Edit Task</h2>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    placeholder="Task name"
                    className="w-full px-3 py-2 text-base font-medium border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    autoFocus
                  />
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Description (optional)"
                    rows="3"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                  />
                  <div className="flex gap-2 justify-end pt-1">
                    <button
                      onClick={cancelEdit}
                      className="px-4 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => saveEdit(editingId)}
                      className="px-4 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Todo List */}
          <div className="space-y-2">
            {/* Drop zone at top */}
            {activeId && activeId.toString().includes('-') && (
              <DropZone id="dropzone-0" isOver={false} />
            )}

            <SortableContext items={todos.map(t => t.id)} strategy={verticalListSortingStrategy}>
              {todos.map((todo, index) => (
                <React.Fragment key={todo.id}>
                  <DroppableParentArea id={`parent-area-${todo.id}`} isOver={false}>
                    <SortableParentItem
                      todo={todo}
                      onEdit={startEditing}
                      onAddChild={() => startAddingChild(todo.id)}
                      onDelete={() => deleteTodo(todo.id)}
                      isOverParent={false}
                    >
                      {/* Children or empty state */}
                      {todo.children.length > 0 || addingChildTo === todo.id ? (
                        <div className="mt-2 ml-7 space-y-1.5">
                          {/* Drop zone for converting parent to child (at start of children) */}
                           {activeId && !activeId.toString().includes('-') && activeId !== todo.id && (
                             <div className="relative">
                               <DroppableParentArea id={`parent-area-${todo.id}`} isOver={false}>
                                 <div className="h-10 border border-dashed rounded-lg flex items-center justify-center transition-all border-indigo-300 bg-indigo-50 hover:bg-indigo-100">
                                   <p className="text-indigo-600 text-xs">
                                     Drop to convert to child
                                   </p>
                                 </div>
                               </DroppableParentArea>
                             </div>
                           )}

                          <SortableContext 
                            items={todo.children.map(c => `${todo.id}-${c.id}`)} 
                            strategy={verticalListSortingStrategy}
                          >
                            {todo.children.map((child) => (
                              <SortableChildItem
                                key={child.id}
                                child={child}
                                parentId={todo.id}
                                onEdit={startEditing}
                                onDelete={() => deleteChild(todo.id, child.id)}
                              />
                            ))}
                          </SortableContext>

                          {/* Add child input */}
                          {addingChildTo === todo.id && (
                            <div className="relative">
                              <input
                                type="text"
                                value={newChildText}
                                onChange={(e) => setNewChildText(e.target.value)}
                                onKeyPress={(e) => {
                                  if (e.key === 'Enter') addChild(todo.id);
                                  if (e.key === 'Escape') cancelAddingChild();
                                }}
                                placeholder="New child task..."
                                className="w-full px-3 py-2 text-sm bg-white border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                autoFocus
                              />
                              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex gap-1">
                                <button
                                  onClick={() => addChild(todo.id)}
                                  className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors"
                                  title="Add"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                </button>
                                <button
                                  onClick={cancelAddingChild}
                                  className="p-1 text-gray-500 hover:bg-gray-100 rounded transition-colors"
                                  title="Cancel"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Empty parent - show drop zone */
                        <div className="mt-2 ml-7">
                          {activeId && (
                            <DroppableEmptyParentArea 
                              id={activeId.toString().includes('-') ? `empty-parent-${todo.id}` : `parent-area-${todo.id}`}
                              isOver={false}
                              onAddChild={() => startAddingChild(todo.id)}
                            />
                          )}
                        </div>
                      )}
                    </SortableParentItem>
                  </DroppableParentArea>

                  {/* Drop zone between parents (only show when dragging a child) */}
                  {activeId && activeId.toString().includes('-') && (
                    <DropZone id={`dropzone-${index + 1}`} isOver={false} />
                  )}
                </React.Fragment>
              ))}
            </SortableContext>

            {todos.length === 0 && !loading && (
              <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
                <p className="text-gray-400 text-sm">No tasks yet. Add one above to get started.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <DragOverlay>
        {activeId ? (
          <div className="bg-white rounded-lg shadow-xl p-4 opacity-90">
            <div className="flex items-center gap-3">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span className="font-medium">Dragging...</span>
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

export default App;
