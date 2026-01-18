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

  app.post(api.tasks.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.tasks.create.input.parse(req.body);
      const task = await storage.createTask(input);
      
      // Notification for assigned user
      if (task.assigneeId) {
        await storage.createNotification({
          userId: task.assigneeId,
          title: "New Task Assigned",
          message: `You have been assigned to task: ${task.title}`,
          type: "task_assigned",
          link: `/tasks`,
          read: false
        });
      }

      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.notifications.list.path, isAuthenticated, async (req: any, res) => {
    const notifs = await storage.getNotifications(req.user.claims.sub);
    res.json(notifs);
  });

  app.patch(api.notifications.markRead.path, isAuthenticated, async (req, res) => {
    const notif = await storage.markNotificationRead(Number(req.params.id));
    if (!notif) return res.status(404).json({ message: "Notification not found" });
    res.json(notif);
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

  // === Comments ===
  app.get(api.comments.list.path, isAuthenticated, async (req, res) => {
    const comments = await storage.getComments(Number(req.params.taskId));
    res.json(comments);
  });

  app.post(api.comments.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.comments.create.input.parse(req.body);
      const comment = await storage.createComment({
        ...input,
        taskId: Number(req.params.taskId),
        authorId: req.user.claims.sub
      });

      // Handle Mentions (@user)
      const mentions = input.content.match(/@(\w+)/g);
      if (mentions) {
        const users = await storage.getUsers();
        for (const mention of mentions) {
          const username = mention.slice(1).toLowerCase();
          const mentionedUser = users.find(u => 
            u.firstName.toLowerCase() === username || 
            u.lastName?.toLowerCase() === username
          );

          if (mentionedUser) {
            await storage.createNotification({
              userId: mentionedUser.id,
              title: "You were mentioned",
              message: `${req.user.claims.given_name} mentioned you in a comment`,
              type: "mention",
              link: `/tasks`,
              read: false
            });
          }
        }
      }

      res.status(201).json(comment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === Users ===
  app.get(api.users.list.path, isAuthenticated, async (req, res) => {
    const users = await storage.getUsers();
    res.json(users);
  });

  app.post(api.users.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.users.create.input.parse(req.body);
      const user = await storage.createUser(input);
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.users.delete.path, isAuthenticated, async (req, res) => {
    await storage.deleteUser(req.params.id);
    res.status(204).send();
  });

  return httpServer;
}
