import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth first
  await setupAuth(app);
  registerAuthRoutes(app);

  // === Projects ===
  app.get(api.projects.list.path, isAuthenticated, async (req, res) => {
    const projects = await storage.getProjects();
    res.json(projects);
  });

  app.get(api.projects.get.path, isAuthenticated, async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  });

  app.post(api.projects.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.projects.create.input.parse(req.body);
      // Auto-assign creator as manager if not specified? 
      // For now, assume managerId comes from frontend or is optional
      const project = await storage.createProject(input);
      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.projects.update.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.projects.update.input.parse(req.body);
      const project = await storage.updateProject(Number(req.params.id), input);
      if (!project) return res.status(404).json({ message: "Project not found" });
      res.json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.projects.delete.path, isAuthenticated, async (req, res) => {
    await storage.deleteProject(Number(req.params.id));
    res.status(204).send();
  });

  // === Tasks ===
  app.get(api.tasks.list.path, isAuthenticated, async (req, res) => {
    const projectId = req.query.projectId ? Number(req.query.projectId) : undefined;
    const tasks = await storage.getTasks(projectId);
    res.json(tasks);
  });

  app.get(api.tasks.get.path, isAuthenticated, async (req, res) => {
    const task = await storage.getTask(Number(req.params.id));
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  });

  app.post(api.tasks.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.tasks.create.input.parse(req.body);
      const task = await storage.createTask(input);
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.tasks.update.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.tasks.update.input.parse(req.body);
      const task = await storage.updateTask(Number(req.params.id), input);
      if (!task) return res.status(404).json({ message: "Task not found" });
      res.json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.tasks.delete.path, isAuthenticated, async (req, res) => {
    await storage.deleteTask(Number(req.params.id));
    res.status(204).send();
  });

  // === Users ===
  app.get(api.users.list.path, isAuthenticated, async (req, res) => {
    const users = await storage.getUsers();
    res.json(users);
  });

  // === Seed Data ===
  // Seed only if no projects exist
  const existingProjects = await storage.getProjects();
  if (existingProjects.length === 0) {
    console.log("Seeding database...");
    
    // Create a demo project
    const project = await storage.createProject({
      name: "Website Redesign",
      description: "Overhaul of the corporate website with new branding.",
      status: "active",
      startDate: new Date(),
      endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days
    });

    // Create some tasks
    await storage.createTask({
      projectId: project.id,
      title: "Design Homepage Mockups",
      description: "Create 3 variations of the homepage design.",
      status: "done",
      priority: "high",
      startDate: new Date(),
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
      progress: 100
    });

    await storage.createTask({
      projectId: project.id,
      title: "Develop Frontend Components",
      description: "Implement the shared UI components in React.",
      status: "in_progress",
      priority: "medium",
      startDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10),
      progress: 40
    });

    await storage.createTask({
      projectId: project.id,
      title: "API Integration",
      description: "Connect frontend to backend endpoints.",
      status: "todo",
      priority: "high",
      startDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10),
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 15),
      progress: 0
    });
  }

  return httpServer;
}
