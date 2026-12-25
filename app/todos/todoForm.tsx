"use client";

import { useActionState } from "react";
import { createTodoAction } from "../actions/todoActions";

const initialState = {
  success: false,
  message: "",
};

export default function TodoForm() {
  const [state, formAction, isPending] = useActionState(
    createTodoAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="bg-white p-6 rounded-xl shadow-md space-y-4"
    >
      <h2 className="text-xl font-bold">
        Create New Todo
      </h2>

      <input
        type="text"
        name="title"
        placeholder="Enter todo title..."
        required
        className="w-full border p-3 rounded-lg"
      />

      <select
        name="priority"
        defaultValue="medium"
        className="w-full border p-3 rounded-lg"
      >
        <option value="low">Low Priority</option>
        <option value="medium">Medium Priority</option>
        <option value="high">High Priority</option>
      </select>

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {isPending ? "Creating..." : "Add Todo"}
      </button>

      {state.message && (
        <p
          className={
            state.success
              ? "text-green-600"
              : "text-red-600"
          }
        >
          {state.message}
        </p>
      )}
    </form>
  );
}