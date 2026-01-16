import { Project } from "@shared/schema";
import { format } from "date-fns";
import { MoreVertical, Calendar, User, Clock } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (id: number) => void;
}

export function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
  const statusColors = {
    active: "bg-blue-100 text-blue-700 border-blue-200",
    completed: "bg-green-100 text-green-700 border-green-200",
    archived: "bg-gray-100 text-gray-700 border-gray-200",
  };

  return (
    <div className="group bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-200 flex flex-col p-5 relative overflow-hidden">
      {/* Decorative accent bar */}
      <div className={`absolute top-0 left-0 w-1 h-full ${
        project.status === 'active' ? 'bg-primary' : 
        project.status === 'completed' ? 'bg-green-500' : 'bg-gray-300'
      }`} />

      <div className="flex justify-between items-start mb-4 pl-3">
        <div>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors[project.status as keyof typeof statusColors]}`}>
            {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
          </span>
          <h3 className="text-lg font-bold text-foreground mt-2 line-clamp-1 group-hover:text-primary transition-colors">
            {project.name}
          </h3>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(project)}>
              Edit Project
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => onDelete(project.id)}>
              Delete Project
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <p className="text-muted-foreground text-sm mb-6 line-clamp-2 pl-3 flex-1">
        {project.description || "No description provided."}
      </p>

      <div className="pl-3 mt-auto space-y-3">
        <div className="flex items-center text-xs text-muted-foreground gap-2">
          <Calendar className="h-3.5 w-3.5" />
          <span>
            {project.startDate ? format(new Date(project.startDate), 'MMM d, yyyy') : 'TBD'} 
            {' - '}
            {project.endDate ? format(new Date(project.endDate), 'MMM d, yyyy') : 'TBD'}
          </span>
        </div>
      </div>
    </div>
  );
}
