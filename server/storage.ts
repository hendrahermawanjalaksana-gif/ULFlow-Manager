import { db } from "./db";
import {
  projects, tasks, users, comments, notifications,
  type Project, type InsertProject, type UpdateProjectRequest,
  type Task, type InsertTask, type UpdateTaskRequest, type User,
  type Comment, type InsertComment, type CommentWithAuthor,
  type Notification, type InsertNotification
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth/storage";

export interface IStorage {
  // Projects
  getProjects(): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: number, updates: UpdateProjectRequest): Promise<Project>;
  deleteProject(id: number): Promise<void>;

  // Tasks
  getTasks(projectId?: number): Promise<Task[]>;
  getTask(id: number): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, updates: UpdateTaskRequest): Promise<Task>;
  deleteTask(id: number): Promise<void>;

  // Comments
  getComments(taskId: number): Promise<CommentWithAuthor[]>;
  createComment(comment: InsertComment): Promise<CommentWithAuthor>;

  // Notifications
  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(notif: InsertNotification): Promise<Notification>;
  markNotificationRead(id: number): Promise<Notification | undefined>;

  // Users
  getUsers(): Promise<User[]>;
  createUser(user: { email: string; firstName: string; lastName: string }): Promise<User>;
  deleteUser(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // ... (existing methods omitted for brevity)
  
  // Notifications
  async getNotifications(userId: string): Promise<Notification[]> {
    return await db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(insertNotif: InsertNotification): Promise<Notification> {
    const [notif] = await db.insert(notifications).values(insertNotif).returning();
    return notif;
  }

  async markNotificationRead(id: number): Promise<Notification | undefined> {
    const [notif] = await db.update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id))
      .returning();
    return notif;
  }

  // Projects
  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db.insert(projects).values(insertProject).returning();
    return project;
  }

  async updateProject(id: number, updates: UpdateProjectRequest): Promise<Project> {
    const [project] = await db
      .update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return project;
  }

  async deleteProject(id: number): Promise<void> {
    // First delete all tasks associated with this project
    const projectTasks = await this.getTasks(id);
    for (const task of projectTasks) {
      await this.deleteTask(task.id);
    }
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Tasks
  async getTasks(projectId?: number): Promise<Task[]> {
    let query = db.select().from(tasks);
    if (projectId) {
      query.where(eq(tasks.projectId, projectId));
    }
    return await query.orderBy(desc(tasks.createdAt));
  }

  async getTask(id: number): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db.insert(tasks).values(insertTask).returning();
    return task;
  }

  async updateTask(id: number, updates: UpdateTaskRequest): Promise<Task> {
    const [task] = await db
      .update(tasks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  async deleteTask(id: number): Promise<void> {
    // Delete comments, notifications, etc. related to the task
    await db.delete(comments).where(eq(comments.taskId, id));
    await db.delete(notifications).where(eq(notifications.link, `/tasks`)); // Approximation, better to have a direct relation if possible
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  // Users
  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async deleteUser(id: string): Promise<void> {
    // Delete related notifications and comments first to avoid FK issues
    await db.delete(notifications).where(eq(notifications.userId, id));
    await db.delete(comments).where(eq(comments.authorId, id));
    // Nullify or handle tasks assigned to this user
    await db.update(tasks).set({ assigneeId: null }).where(eq(tasks.assigneeId, id));
    await db.delete(users).where(eq(users.id, id));
  }

  async createUser(userData: { email: string; firstName: string; lastName: string }): Promise<User> {
    // Note: Replit Auth users are usually created via OIDC, but we can manually insert for "Add User" feature
    // In a real app, you'd likely invite them or use a placeholder
    const [user] = await db.insert(users).values({
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
    }).returning();
    return user;
  }

  // Comments
  async getComments(taskId: number): Promise<CommentWithAuthor[]> {
    const results = await db.select({
      comment: comments,
      author: users
    })
    .from(comments)
    .where(eq(comments.taskId, taskId))
    .innerJoin(users, eq(comments.authorId, users.id))
    .orderBy(desc(comments.createdAt));

    return results.map(r => ({
      ...r.comment,
      author: r.author
    }));
  }
}

export const storage = new DatabaseStorage();
