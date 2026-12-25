"use server";

import connectDB from "@/lib/mongodb";
import Todo from "@/models/Todo";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

type FormState = {
  success: boolean;
  message: string;
};

export async function createTodoAction(
  previousState: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    await connectDB();

    const title = formData.get("title")?.toString().trim();
    const priority = formData.get("priority")?.toString();

    if (!title) {
      return {
        success: false,
        message: "Please enter a Todo title",
      };
    }

    if (!["low", "medium", "high"].includes(priority || "")) {
      return {
        success: false,
        message: "Invalid priority",
      };
    }

    await Todo.create({
      title,
      priority,
    });

    revalidatePath("/todos");

    return {
      success: true,
      message: "Todo created successfully!",
    };
  } catch {
    return {
      success: false,
      message: "Something went wrong!",
    };
  }
}

// SEARCH USING SERVER ACTION
export async function searchTodos(formData: FormData) {
  const search = formData.get("search")?.toString() || "";

  redirect(`/todos?search=${encodeURIComponent(search)}`);
}

// BULK DELETE
export async function bulkDeleteTodos(formData: FormData) {
  await connectDB();

  const ids = formData
    .getAll("ids")
    .map((id) => id.toString())
    .filter((id) => /^[a-f\d]{24}$/i.test(id));

  if (ids.length > 0) {
    await Todo.deleteMany({
      _id: { $in: ids },
    });
  }

  revalidatePath("/todos");
}

// MARK ALL COMPLETE OR INCOMPLETE
export async function markAllTodos(formData: FormData) {
  await connectDB();

  const completed = formData.get("completed") === "true";

  await Todo.updateMany(
    {},
    { $set: { completed } }
  );

  revalidatePath("/todos");
}

// UPDATE ONE TODO
export async function toggleTodo(formData: FormData) {
  await connectDB();

  const id = formData.get("id")?.toString();
  const completed = formData.get("completed") === "true";

  if (!id || !/^[a-f\d]{24}$/i.test(id)) return;

  await Todo.findByIdAndUpdate(id, {
    completed,
  });

  revalidatePath("/todos");
}