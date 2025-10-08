import { useReducer, useEffect } from "react";
import axios from "axios";
import { IoClose } from "react-icons/io5";
import { IoClipboardOutline } from "react-icons/io5";
import {FaTrash} from "react-icons/fa";
import { MdModeEditOutline, MdOutlineDone } from "react-icons/md";

function App() {
  const initialState = {
    todos: [],
    newTodo: "",
    editingTodo: null,
    editedText: ""
  };

  function reducer(state, action) {
    switch (action.type) {
      case "SET_TODOS":
        return { ...state, todos: action.payload };
      case "SET_NEW_TODO":
        return { ...state, newTodo: action.payload };
      case "ADD_TODO":
        return { ...state, todos: [...state.todos, action.payload], newTodo: "" };
      case "DELETE_TODO":
        return { ...state, todos: state.todos.filter(todo => todo._id !== action.payload) };
      case "START_EDITING":
        return { ...state, editingTodo: action.payload._id, editedText: action.payload.text };
      case "SET_EDITED_TEXT":
        return { ...state, editedText: action.payload };
      case "SAVE_EDIT":
        return {
          ...state,
          todos: state.todos.map(todo =>
            todo._id === action.payload._id ? action.payload : todo
          ),
          editingTodo: null,
          editedText: ""
        };
      case "COMPLETE_TODO":
        return {
          ...state,
          todos: state.todos.map(todo =>
            todo._id === action.payload._id ? action.payload : todo
          )
        };
      default:
        return state;
    }
  }

  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const res = await axios.get("/api/todos");
        dispatch({ type: "SET_TODOS", payload: res.data });
      } catch (error) {
        console.error("Error fetching todos:", error);
      }
    };
    fetchTodos();
  }, []);

  const addTodo = async (e) => {
    e.preventDefault();
    if (!state.newTodo.trim()) return;
    try {
      const res = await axios.post("/api/todos", { text: state.newTodo });
      dispatch({ type: "ADD_TODO", payload: res.data });
    } catch (error) {
      console.error("Error adding todo:", error);
    }
  };

  const startEditing = (todo) => {
    dispatch({ type: "START_EDITING", payload: todo });
  };

const completeTodo = async (todo) => {
  try {
    const res = await axios.patch(`/api/todos/${todo._id}`, { completed: !todo.completed });
    dispatch({ type: "COMPLETE_TODO", payload: res.data });
  } catch (error) {
    console.error("Error updating todo:", error);
  }
};


  const saveEdit = async (todoId) => {
    try {
      const res = await axios.patch(`/api/todos/${todoId}`, { text: state.editedText });
      dispatch({ type: "SAVE_EDIT", payload: res.data });
    } catch (error) {
      console.error("Error updating todo:", error);
    }
  };
const deleteTodo = async (todoId) => {
  try {
    await axios.delete(`/api/todos/${todoId}`);
    const res = await axios.get("/api/todos");
    dispatch({ type: "SET_TODOS", payload: res.data });
    // Or just update local state:
    // dispatch({ type: "DELETE_TODO", payload: todoId });
  } catch (error) {
    console.error("Error deleting todo:", error);
  }
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 flex justify-center items-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-lg">
        <h1 className="text-4xl font-bold mb-8 text-center">Task manager</h1>
        <form
          onSubmit={addTodo}
          className="flex items-center gap-4 border border-gray-300 rounded-lg"
        >
          <input
            className="flex-1 outline-none px-4 py-2 w-full focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
            type="text"
            value={state.newTodo}
            onChange={(e) => {
              dispatch({ type: "SET_NEW_TODO", payload: e.target.value });
            }}
            placeholder="Add a new task"
            required
          />
          <button
            type="submit"
            className=" bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors cursor-pointer"
          >
            Add Task
          </button>
        </form>
        <div>
          {state.todos.length === 0 ? (
            <p className="text-gray-500 mt-4">No tasks added yet.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {state.todos.map((todo) => (
                <div key={todo._id}>
                  {state.editingTodo === todo._id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={state.editedText}
                        onChange={(e) => dispatch({ type: "SET_EDITED_TEXT", payload: e.target.value })}
                        className="flex-1 rounded-lg outline-none focus:ring-2 focus:ring-blue-300 text-grey-700 p-3 border border-gray-200"
                      />
                      <div className="flex gap-2">
                        <button onClick={()=>saveEdit(todo._id)} className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors cursor-pointer">
                          <MdOutlineDone  />
                        </button>
                        <button onClick={() => dispatch({ type: "START_EDITING", payload: { _id: null, text: "" } })} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors cursor-pointer">
                          <IoClose />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-gray-100 p-3 rounded-lg">
                      <div className="flex items-center gap-4">
                        <button onClick={() => completeTodo(todo)} className={`h-6 w-6 border rounded-full flex items-center justify-center ${todo.completed ? 'bg-green-500 border-green-500' : 'bg-white border-gray-300 hover:border-blue-400' }`}>
                          {todo.completed && <MdOutlineDone />}
                        </button>
                        <span className={`${todo.completed ? 'line-through':''}`}>{todo.text}</span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => startEditing(todo)} className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors cursor-pointer">
                        <MdModeEditOutline />
                        </button>
                        <button onClick={()=>deleteTodo(todo._id)} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors cursor-pointer">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
