import { Bell, UserPlus, AtSign, Info, Check } from "lucide-react";
import { useNotifications } from "@/hooks/use-notifications";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

export function NotificationBell() {
  const { notifications, unreadCount, markRead } = useNotifications();

  const getIcon = (type: string) => {
    switch (type) {
      case 'task_assigned':
        return <UserPlus className="h-4 w-4 text-blue-500" />;
      case 'mention':
        return <AtSign className="h-4 w-4 text-purple-500" />;
      default:
        return <Info className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative hover-elevate no-default-active-elevate">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] animate-in zoom-in duration-300"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0 shadow-lg border-border bg-card">
        <div className="p-4 border-b border-border bg-muted/20 flex items-center justify-between">
          <h4 className="text-sm font-semibold">Notifications</h4>
          {unreadCount > 0 && (
            <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-medium uppercase tracking-wider">
              {unreadCount} New
            </span>
          )}
        </div>
        <ScrollArea className="h-[350px]">
          {notifications?.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              <div className="mb-2 flex justify-center">
                <Bell className="h-8 w-8 opacity-20" />
              </div>
              No notifications yet
            </div>
          ) : (
            notifications?.map((n: any) => (
              <DropdownMenuItem
                key={n.id}
                className={cn(
                  "flex flex-col items-start gap-1 p-4 cursor-default transition-colors border-b border-border/50 last:border-0",
                  !n.read ? "bg-primary/5 hover:bg-primary/10" : "opacity-70 hover:bg-muted/50"
                )}
                onSelect={(e) => {
                  e.preventDefault();
                  if (!n.read) markRead(n.id);
                }}
              >
                <div className="flex items-start gap-3 w-full">
                  <div className="mt-1 flex-shrink-0">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className={cn("text-sm leading-none", !n.read ? "font-semibold" : "font-normal")}>
                        {n.title}
                      </p>
                      <span className="text-[10px] text-muted-foreground/70">
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {n.message}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      {n.link && (
                        <Link href={n.link}>
                          <span className="text-[10px] text-primary hover:underline font-medium cursor-pointer">
                            View details
                          </span>
                        </Link>
                      )}
                      {!n.read && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 rounded-full hover:bg-primary/20 hover:text-primary transition-all no-default-active-elevate"
                          onClick={(e) => {
                            e.stopPropagation();
                            markRead(n.id);
                          }}
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
