import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const taskRoutes = Router();

// GET
taskRoutes.get("/", requireAuth, async (req, res) => {
  const tasks = await prisma.task.findMany({
    where: { isArchived: false },
    orderBy: { createdAt: "desc" },
    include: { project: true },
  });
  res.json(tasks);
});

// POST
const createSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().min(2),
  description: z.string().optional().nullable(),
});

taskRoutes.post("/", requireAuth, async (req, res) => {
  const body = createSchema.parse(req.body);

  const task = await prisma.task.create({
    data: {
      projectId: body.projectId,
      title: body.title,
      description: body.description ?? null,
      createdById: req.user.sub,
      status: "NEW",
    },
    include: { project: true },
  });

  res.status(201).json(task);
});

// PATCH
const updateSchema = z.object({
  status: z.enum(["NEW", "DONE"]).optional(),
});

taskRoutes.patch("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  const body = updateSchema.parse(req.body);

  const updated = await prisma.task.update({
    where: { id },
    data: body,
    include: { project: true },
  });

  res.json(updated);
});
