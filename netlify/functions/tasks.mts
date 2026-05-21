import type { Config, Context } from "@netlify/functions";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { tasks } from "../../db/schema.js";

export default async (req: Request, context: Context) => {
  const { id } = context.params;

  if (id) {
    const taskId = parseInt(id, 10);
    if (isNaN(taskId)) {
      return Response.json({ message: "Invalid task ID" }, { status: 400 });
    }

    if (req.method === "GET") {
      const [task] = await db.select().from(tasks).where(eq(tasks.id, taskId));
      if (!task) {
        return Response.json({ message: "Task not found" }, { status: 404 });
      }
      return Response.json(task);
    }

    if (req.method === "PUT") {
      const [existing] = await db.select().from(tasks).where(eq(tasks.id, taskId));
      if (!existing) {
        return Response.json({ message: "Task not found" }, { status: 404 });
      }
      const { title, description, completed } = await req.json();
      const updates: Partial<typeof existing> = {};
      if (title !== undefined) updates.title = title;
      if (description !== undefined) updates.description = description;
      if (completed !== undefined) updates.completed = completed;
      const [updated] = await db.update(tasks).set(updates).where(eq(tasks.id, taskId)).returning();
      return Response.json(updated);
    }

    if (req.method === "DELETE") {
      const [deleted] = await db.delete(tasks).where(eq(tasks.id, taskId)).returning();
      if (!deleted) {
        return Response.json({ message: "Task not found" }, { status: 404 });
      }
      return new Response(null, { status: 204 });
    }

    return Response.json({ message: "Method not allowed" }, { status: 405 });
  }

  if (req.method === "GET") {
    const allTasks = await db.select().from(tasks);
    return Response.json(allTasks);
  }

  if (req.method === "POST") {
    const { title, description } = await req.json();
    if (!title) {
      return Response.json({ message: "Title is required" }, { status: 400 });
    }
    const [newTask] = await db
      .insert(tasks)
      .values({ title, description: description || "" })
      .returning();
    return Response.json(newTask, { status: 201 });
  }

  return Response.json({ message: "Method not allowed" }, { status: 405 });
};

export const config: Config = {
  path: ["/api/tasks", "/api/tasks/:id"],
};
