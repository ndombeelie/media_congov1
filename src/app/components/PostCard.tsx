import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Heart, MessageCircle, Share2, Eye, ExternalLink, Bookmark, Tag } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { CommentsSection } from "./CommentsSection";
import { ShareDialog } from "./ShareDialog";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { apiService } from "../services/api";

export interface Post {
  id: string;
  type: "text" | "image" | "video" | "link";
  content: string;
  mediaUrl?: string;
  videoLink?: string;
  author: {
    name: string;
    avatar: string;
  };
  timestamp: string | Date;
  views: number;
  likes: number;
  commentsCount: number;
  isLiked: boolean;
  isSaved: boolean;
  tags: string[];
}

export interface Comment {
  id: string;
  author: {
    name: string;
    avatar: string;
  };
  content: string;
  timestamp: string | Date;
}

interface PostCardProps {
  post: Post;
  onLike: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
  onSave: (postId: string) => void;
  isLoggedIn: boolean;
  user?: any;
}

export function PostCard({ post, onLike, onComment, onSave, isLoggedIn, user }: PostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [showFullContent, setShowFullContent] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [viewTracked, setViewTracked] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewTracked) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Attendre 2 secondes de visibilité pour compter comme une vue
            const timer = setTimeout(() => {
              apiService.trackView(post.id);
              setViewTracked(true);
            }, 2000);
            return () => clearTimeout(timer);
          }
        });
      },
      { threshold: 0.5 } // 50% de visibilité
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, [post.id, viewTracked]);

  const truncatedContent = post.content.length > 200
    ? post.content.substring(0, 200) + "..."
    : post.content;

  const shouldShowReadMore = post.content.length > 200;

  const extractVideoId = (url: string) => {
    // YouTube
    const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
    if (youtubeMatch) return { platform: "youtube", id: youtubeMatch[1] };

    // TikTok
    const tiktokMatch = url.match(/tiktok\.com\/@[\w.-]+\/video\/(\d+)/);
    if (tiktokMatch) return { platform: "tiktok", id: tiktokMatch[1] };

    // Facebook
    const facebookMatch = url.match(/facebook\.com\/[\w.-]+\/videos\/(\d+)/);
    if (facebookMatch) return { platform: "facebook", id: facebookMatch[1] };

    return null;
  };

  const renderVideoEmbed = () => {
    if (!post.videoLink) return null;

    const videoInfo = extractVideoId(post.videoLink);
    if (!videoInfo) {
      return (
        <a
          href={post.videoLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 p-4 border rounded-lg hover:bg-accent transition-colors"
        >
          <ExternalLink className="h-5 w-5" />
          <span>Voir la vidéo</span>
        </a>
      );
    }

    if (videoInfo.platform === "youtube") {
      return (
        <div className="relative w-full pt-[56.25%]">
          <iframe
            className="absolute top-0 left-0 w-full h-full rounded-lg"
            src={`https://www.youtube.com/embed/${videoInfo.id}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }

    if (videoInfo.platform === "tiktok") {
      return (
        <div className="flex items-center gap-2 p-4 border rounded-lg bg-black text-white">
          <Badge variant="secondary" className="bg-white text-black">TikTok</Badge>
          <a
            href={post.videoLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:underline"
          >
            <ExternalLink className="h-4 w-4" />
            Voir sur TikTok
          </a>
        </div>
      );
    }

    if (videoInfo.platform === "facebook") {
      return (
        <div className="flex items-center gap-2 p-4 border rounded-lg bg-blue-600 text-white">
          <Badge variant="secondary" className="bg-white text-blue-600">Facebook</Badge>
          <a
            href={post.videoLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:underline"
          >
            <ExternalLink className="h-4 w-4" />
            Voir sur Facebook
          </a>
        </div>
      );
    }

    return null;
  };

  const postDate = typeof post.timestamp === 'string' ? new Date(post.timestamp) : post.timestamp;

  return (
    <Card className="w-full" ref={cardRef}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={post.author.avatar} alt={post.author.name} />
              <AvatarFallback>{post.author.name?.substring(0, 2).toUpperCase() || "U"}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{post.author.name}</p>
              <p className="text-sm text-muted-foreground">
                {postDate instanceof Date && !isNaN(postDate.getTime())
                  ? formatDistanceToNow(postDate, { addSuffix: true, locale: fr })
                  : "À l'instant"}
              </p>
            </div>
          </div>
          <Badge variant="outline">{post.type}</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <p className="whitespace-pre-wrap">
            {showFullContent || !shouldShowReadMore ? post.content : truncatedContent}
          </p>
          {shouldShowReadMore && (
            <Button
              variant="link"
              className="px-0 h-auto"
              onClick={() => setShowFullContent(!showFullContent)}
            >
              {showFullContent ? "Voir moins" : "Lire la suite"}
            </Button>
          )}
        </div>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <Tag className="h-4 w-4 text-muted-foreground" />
            {post.tags.map((tag, index) => (
              <Badge key={index} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {post.mediaUrl && post.type === "image" && (
          <div className="rounded-lg overflow-hidden">
            <ImageWithFallback
              src={post.mediaUrl}
              alt="Publication"
              className="w-full h-auto max-h-[500px] object-cover"
            />
          </div>
        )}

        {post.mediaUrl && post.type === "video" && (
          <div className="rounded-lg overflow-hidden">
            <video
              src={post.mediaUrl}
              controls
              className="w-full h-auto max-h-[500px] object-cover"
            />
          </div>
        )}

        {post.type === "link" && renderVideoEmbed()}

        <div className="flex items-center gap-6 text-sm text-muted-foreground pt-2">
          <div className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            <span>{(post.views + (viewTracked ? 1 : 0)).toLocaleString()} vues</span>
          </div>
          <div className="flex items-center gap-1">
            <Heart className="h-4 w-4" />
            <span>{post.likes.toLocaleString()} j'aime</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageCircle className="h-4 w-4" />
            <span>{post.commentsCount} commentaires</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex-col gap-4">
        <div className="flex items-center gap-2 w-full">
          <Button
            variant={post.isLiked ? "default" : "outline"}
            size="sm"
            className="flex-1"
            onClick={() => onLike(post.id)}
          >
            <Heart className={`h-4 w-4 mr-2 ${post.isLiked ? "fill-current" : ""}`} />
            J'aime
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => setShowComments(!showComments)}
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Commenter
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => setShareOpen(true)}
          >
            <Share2 className="h-4 w-4 mr-2" />
            Partager
          </Button>
          <Button
            variant={post.isSaved ? "default" : "outline"}
            size="sm"
            className="flex-1"
            onClick={() => onSave(post.id)}
          >
            <Bookmark className={`h-4 w-4 mr-2 ${post.isSaved ? "fill-current" : ""}`} />
            Sauvegarder
          </Button>
        </div>

        {showComments && (
          <CommentsSection
            postId={post.id}
            isLoggedIn={isLoggedIn}
          />
        )}
      </CardFooter>

      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        postId={post.id}
      />
    </Card>
  );
}