import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Send, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import type { Comment } from "./PostCard";
import { apiService } from "../services/api";
import { toast } from "sonner";

interface CommentsSectionProps {
  postId: string;
  isLoggedIn: boolean;
  user?: any;
}

export function CommentsSection({ postId, isLoggedIn, user }: CommentsSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [issubmitting, setIsSubmitting] = useState(false);

  const loadComments = async () => {
    setLoading(true);
    try {
      const data = await apiService.fetchComments(postId);
      setComments(data);
    } catch (error) {
      console.error("Error loading comments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();

    // Polling des commentaires toutes les 5 secondes quand la section est ouverte
    const interval = setInterval(loadComments, 5000);
    return () => clearInterval(interval);
  }, [postId]);

  const handleSubmit = async () => {
    if (!newComment.trim() || !user) return;
    setIsSubmitting(true);
    try {
      await apiService.addComment(postId, user.id, newComment);
      setNewComment("");
      await loadComments();
      toast.success("Commentaire publié !");
    } catch (error: any) {
      console.error("Error submitting comment:", error);
      toast.error(`Erreur: ${error.message || "Erreur inconnue"}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderTimestamp = (ts: string | Date) => {
    const date = typeof ts === 'string' ? new Date(ts) : ts;
    if (date instanceof Date && !isNaN(date.getTime())) {
      return formatDistanceToNow(date, { addSuffix: true, locale: fr });
    }
    return "À l'instant";
  };

  return (
    <div className="w-full space-y-4">
      <div className="space-y-3">
        {loading ? (
          <div className="flex justify-center py-4 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
            Chargement des commentaires...
          </div>
        ) : comments.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Aucun commentaire pour le moment. Soyez le premier à commenter !
          </p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={comment.author.avatar} alt={comment.author.name} />
                <AvatarFallback>
                  {comment.author.name?.substring(0, 2).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 bg-muted rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1 text-sm">
                  <p className="font-semibold">{comment.author.name}</p>
                  <span className="text-xs text-muted-foreground">
                    {renderTimestamp(comment.timestamp)}
                  </span>
                </div>
                <p className="text-sm">{comment.content}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex gap-2">
        <Textarea
          placeholder={isLoggedIn ? "Écrire un commentaire..." : "Connectez-vous pour commenter"}
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          rows={2}
          className="flex-1"
          disabled={!isLoggedIn || issubmitting}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && isLoggedIn) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        <Button
          size="icon"
          onClick={handleSubmit}
          disabled={!newComment.trim() || !isLoggedIn || issubmitting}
        >
          {issubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}
