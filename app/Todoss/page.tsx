import connectDB from "@/lib/mongodb";
import Todo from "@/models/Todo";

import TodoForm from "./TodoForm";

import {
  searchTodos,
  bulkDeleteTodos,
  markAllTodos,
  toggleTodo,
} from "../actions/todoActions";

type Props = {
  searchParams: Promise<{
    search?: string;
    status?: string;
  }>;
};

function timeAgo(date: Date) {
  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) return `${minutes} minutes ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hours ago`;

  const days = Math.floor(hours / 24);

  return `${days} days ago`;
}

export default async function TodosPage({
  searchParams,
}: Props) {
  await connectDB();

  const params = await searchParams;

  const search = params.search || "";
  const status = params.status || "all";

  const filter: Record<string, unknown> = {};

  // SEARCH USING MONGODB REGEX
  if (search) {
    filter.title = {
      $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    };
  }

  // FILTER BY COMPLETION
  if (status === "completed") {
    filter.completed = true;
  } else if (status === "pending") {
    filter.completed = false;
  }

  // SORT BY PRIORITY
  const priorityOrder = {
    high: 1,
    medium: 2,
    low: 3,
  };

  const todos = await Todo.find(filter)
    .lean()
    .sort({ completed: 1, createdAt: -1 });

  const sortedTodos = [...todos].sort((a, b) => {
    const priorityA =
      priorityOrder[a.priority as keyof typeof priorityOrder] || 2;

    const priorityB =
      priorityOrder[b.priority as keyof typeof priorityOrder] || 2;

    return priorityA - priorityB;
  });

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-8">

      <h1 className="text-3xl font-bold text-center">
        Todo Management System
      </h1>

      <TodoForm />

      {/* SEARCH */}
      <form action={searchTodos} className="flex gap-2">
        <input
          type="text"
          name="search"
          defaultValue={search}
          placeholder="Search todos..."
          className="flex-1 border rounded-lg p-3"
        />

        <button className="bg-blue-600 text-white px-5 rounded-lg">
          Search
        </button>
      </form>

      {/* FILTER */}
      <div className="flex flex-wrap gap-3">
        <a
          href={`/todos?search=${encodeURIComponent(search)}`}
          className="bg-gray-200 px-4 py-2 rounded-lg"
        >
          All
        </a>

        <a
          href={`/todos?search=${encodeURIComponent(search)}&status=pending`}
          className="bg-yellow-200 px-4 py-2 rounded-lg"
        >
          Pending
        </a>

        <a
          href={`/todos?search=${encodeURIComponent(search)}&status=completed`}
          className="bg-green-200 px-4 py-2 rounded-lg"
        >
          Completed
        </a>
      </div>

      {/* BULK OPERATIONS */}
      <form action={bulkDeleteTodos} className="space-y-4">

        <div className="flex gap-3 flex-wrap">
          <button
            type="submit"
            className="bg-red-600 text-white px-4 py-2 rounded-lg"
          >
            Delete Selected
          </button>
        </div>

        {/* TODO LIST */}
        <div className="space-y-3">

          {sortedTodos.map((todo) => (
            <div
              key={todo._id.toString()}
              className="bg-white shadow p-4 rounded-xl flex items-center gap-3"
            >

              <input
                type="checkbox"
                name="ids"
                value={todo._id.toString()}
                className="w-5 h-5"
              />

              <div className="flex-1">

                <h3
                  className={`font-bold ${
                    todo.completed
                      ? "line-through text-gray-400"
                      : ""
                  }`}
                >
                  {todo.title}
                </h3>

                <p className="text-sm text-gray-500">
                  Priority: {todo.priority}
                </p>

                <p className="text-xs text-gray-400">
                  Created: {timeAgo(todo.createdAt)}
                </p>

                <p className="text-xs text-gray-400">
                  Updated: {timeAgo(todo.updatedAt)}
                </p>

              </div>

              <form action={toggleTodo}>
                <input
                  type="hidden"
                  name="id"
                  value={todo._id.toString()}
                />

                <input
                  type="hidden"
                  name="completed"
                  value={String(!todo.completed)}
                />

                <button
                  className="bg-green-600 text-white px-3 py-2 rounded-lg"
                >
                  {todo.completed ? "Undo" : "Complete"}
                </button>
              </form>

            </div>
          ))}

          {sortedTodos.length === 0 && (
            <p className="text-center text-gray-500">
              No todos found.
            </p>
          )}

        </div>
      </form>

      {/* MARK ALL */}
      <div className="flex gap-3">
        <form action={markAllTodos}>
          <input
            type="hidden"
            name="completed"
            value="true"
          />

          <button className="bg-green-600 text-white px-4 py-2 rounded-lg">
            Mark All Complete
          </button>
        </form>

        <form action={markAllTodos}>
          <input
            type="hidden"
            name="completed"
            value="false"
          />

          <button className="bg-orange-600 text-white px-4 py-2 rounded-lg">
            Mark All Incomplete
          </button>
        </form>
      </div>

    </main>
  );
}