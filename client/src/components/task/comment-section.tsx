import { useQuery, useMutation } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useUsers } from "@/hooks/use-users";
import { cn, getUserColor } from "@/lib/utils";

interface CommentSectionProps {
  taskId: number;
}

export function CommentSection({ taskId }: CommentSectionProps) {
  const [content, setContent] = useState("");
  const { toast } = useToast();
  const { data: users } = useUsers();

  const { data: comments, isLoading } = useQuery({
    queryKey: [buildUrl(api.comments.list.path, { taskId })],
  });

  const mutation = useMutation({
    mutationFn: async (newComment: string) => {
      const res = await fetch(buildUrl(api.comments.create.path, { taskId }), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      });
      if (!res.ok) throw new Error("Failed to add comment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [buildUrl(api.comments.list.path, { taskId })] });
      setContent("");
      toast({ title: "Comment added" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    mutation.mutate(content);
  };

  return (
    <div className="space-y-4 mt-6 border-t pt-4">
      <h3 className="text-lg font-semibold">Comments</h3>
      
      <div className="flex flex-wrap gap-2 mb-2">
        <span className="text-xs text-muted-foreground">Mention:</span>
        {users?.map(u => (
          <button
            key={u.id}
            onClick={() => setContent(prev => prev + `@${u.firstName} `)}
            className="text-xs bg-muted hover:bg-primary/10 hover:text-primary px-2 py-1 rounded transition-colors"
          >
            @{u.firstName}
          </button>
        ))}
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-2">
        <Textarea
          placeholder="Add a comment... (use @name to mention)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="min-h-[100px]"
        />
        <Button type="submit" disabled={mutation.isPending}>
          Post Comment
        </Button>
      </form>

      <div className="space-y-4">
        {isLoading ? (
          <p className="text-muted-foreground">Loading comments...</p>
        ) : comments?.length === 0 ? (
          <p className="text-muted-foreground text-sm">No comments yet.</p>
        ) : (
          comments?.map((c: any) => (
            <Card key={c.id}>
              <CardContent className="pt-4 flex gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={c.author.profileImageUrl} />
                  <AvatarFallback className={cn("text-white", getUserColor(c.authorId))}>
                    {c.author.firstName?.[0]}{c.author.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{c.author.firstName} {c.author.lastName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{c.content}</p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
