import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const projectRoutes = Router();

projectRoutes.get("/", requireAuth, async (req, res) => {
  const projects = await prisma.project.findMany({ orderBy: { createdAt: "desc" } });
  res.json(projects);
});

const createSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional().nullable(),
});

projectRoutes.post("/", requireAuth, async (req, res) => {
  const body = createSchema.parse(req.body);

  const project = await prisma.project.create({
    data: {
      name: body.name,
      description: body.description ?? null,
      createdById: req.user.sub,
    },
  });

  res.status(201).json(project);
});
