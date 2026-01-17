import { PostCard, type Post } from "./PostCard";

interface SavedPageProps {
  posts: Post[];
  onLike: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
  onSave: (postId: string) => void;
  isLoggedIn: boolean;
  user?: any;
}

export function SavedPage({ posts, onLike, onComment, onSave, isLoggedIn, user }: SavedPageProps) {
  const savedPosts = posts.filter((post) => post.isSaved);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Publications sauvegardées</h2>
        <p className="text-muted-foreground">
          Retrouvez toutes vos publications favorites
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-1">
        {savedPosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onLike={onLike}
            onComment={onComment}
            onSave={onSave}
            isLoggedIn={isLoggedIn}
            user={user}
          />
        ))}
      </div>

      {savedPosts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            Aucune publication sauvegardée pour le moment.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Cliquez sur le bouton "Sauvegarder" d'une publication pour la retrouver ici.
          </p>
        </div>
      )}
    </div>
  );
}
