import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

type todo = {
  id: number;
  title: string;
  completed: boolean;
};



export default function TodoList() {
  const [todos, setTodos] = useState<todo[]>([]);
  const [newTask, setNewTask] = useState<string>("");
  const [editing, setEditing] = useState<todo | null>(null);
  const [editTitle, setEditTitle] = useState<string>("");
  const [editError, setEditError] = useState<string>("");
  const [currentFilter, setCurrentFilter] = useState<string>("all");
  const editDialogRef = useRef<HTMLDialogElement>(null);

  const fetchTodoList = async (): Promise<void> => {
    try {
      const res = await axios.get<todo[]>("http://localhost:8000/todos");
      setTodos(res.data);
    } catch (error) {
      console.log("Lỗi xảy ra", error);
    }
  };

  useEffect(() => {
    fetchTodoList();
  }, []);

  // Thêm công việc mới
  const handleAddTask = async () => {
    if (!newTask.trim()) return;
    try {
      const res = await axios.post<todo>("http://localhost:8000/todos", {
        title: newTask,
        completed: false,
      });
      setTodos([...todos, res.data]);
      setNewTask("");
    } catch (error) {
      console.log("Lỗi khi thêm công việc", error);
    }
  };

  // Chuyển đổi trạng thái hoàn thành
  const handleToggleComplete = async (id: number) => {
    const taskToUpdate = todos.find(todo => todo.id === id);
    if (taskToUpdate) {
      try {
        const res = await axios.put<todo>(`http://localhost:8000/todos/${id}`, {
          ...taskToUpdate,
          completed: !taskToUpdate.completed,
        });
        setTodos(todos.map(todo => todo.id === id ? res.data : todo));
      } catch (error) {
        console.log("Lỗi khi cập nhật trạng thái", error);
      }
    }
  };

  // Xóa một công việc cụ thể
  const handleDelete = async (id: number) => {
    try {
      await axios.delete(`http://localhost:8000/todos/${id}`);
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (error) {
      console.log("Lỗi khi xóa công việc", error);
    }
  };

  // Xóa công việc hoàn thành
  const handleDeleteCompleted = async () => {
    const completedTasks = todos.filter(todo => todo.completed);
    try {
      await Promise.all(completedTasks.map(task =>
        axios.delete(`http://localhost:8000/todos/${task.id}`)));
      setTodos(todos.filter(todo => !todo.completed));
    } catch (error) {
      console.log("Lỗi khi xóa công việc hoàn thành", error);
    }
  };

  // Xóa tất cả công việc
  const handleDeleteAll = async () => {
    try {
      await Promise.all(todos.map(todo =>
        axios.delete(`http://localhost:8000/todos/${todo.id}`)));
      setTodos([]);
    } catch (error) {
      console.log("Lỗi khi xóa tất cả", error);
    }
  };

  // Mở dialog chỉnh sửa
  const handleEdit = (task: todo) => {
    setEditing(task);
    setEditTitle(task.title);
    setEditError("");
    editDialogRef.current?.showModal();
  };

  // Lưu chỉnh sửa
  const handleSaveEdit = async () => {
    if (!editTitle.trim()) {
      setEditError("Tiêu đề không được để trống");
      return;
    }
    if (editing) {
      try {
        const res = await axios.put<todo>(`http://localhost:8000/todos/${editing.id}`, {
          ...editing,
          title: editTitle,
        });
        setTodos(todos.map(todo => todo.id === editing.id ? res.data : todo));
        editDialogRef.current?.close();
        setEditing(null);
        setEditTitle("");
      } catch (error) {
        console.log("Lỗi khi lưu chỉnh sửa", error);
      }
    }
  };

  // Đóng dialog chỉnh sửa
  const handleCancelEdit = () => {
    editDialogRef.current?.close();
    setEditing(null);
    setEditTitle("");
    setEditError("");
  };

  // Lọc công việc theo tab
  const getFilteredTodos = (filter: string) => {
    switch (filter) {
      case "completed":
        return todos.filter(todo => todo.completed);
      case "inprogress":
        return todos.filter(todo => !todo.completed);
      default:
        return todos;
    }
  };

  const filteredTodos = getFilteredTodos(currentFilter);

  return (
    <div>
      <h2>Quản lý công việc</h2>
      <input
        type="text"
        value={newTask}
        onChange={(e) => setNewTask(e.target.value)}
        placeholder="Nhập tên công việc"
      />
      <button onClick={handleAddTask}>Thêm công việc</button>

      <div>
        <button onClick={() => setCurrentFilter("all")}>Tất cả</button>
        <button onClick={() => setCurrentFilter("completed")}>Hoàn thành</button>
        <button onClick={() => setCurrentFilter("inprogress")}>Đang thực hiện</button>
      </div>

      <ul>
        {filteredTodos.map(todo => (
          <li key={todo.id}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => handleToggleComplete(todo.id)}
            />
            <span style={{ textDecoration: todo.completed ? "line-through" : "none" }}>
              {todo.title}
            </span>
            <button onClick={() => handleEdit(todo)}>edit</button>
            <button onClick={() => handleDelete(todo.id)}>xóa</button>
          </li>
        ))}
      </ul>

      <button onClick={handleDeleteCompleted}>Xóa công việc hoàn thành</button>
      <button onClick={handleDeleteAll}>Xóa tất cả công việc</button>

      <dialog ref={editDialogRef}>
        <h3>Chỉnh sửa công việc</h3>
        <input
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          placeholder="Nhập tiêu đề mới"
        />
        {editError && <p style={{ color: "red" }}>{editError}</p>}
        <button onClick={handleSaveEdit}>Lưu</button>
        <button onClick={handleCancelEdit}>Hủy</button>
      </dialog>
    </div>
  );
}