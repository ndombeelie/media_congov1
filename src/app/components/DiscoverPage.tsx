import { useState } from "react";
import { PostCard, type Post } from "./PostCard";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Search, ListFilter, X, TrendingUp, Calendar, Clock } from "lucide-react";

interface DiscoverPageProps {
  posts: Post[];
  onLike: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
  onSave: (postId: string) => void;
  isLoggedIn: boolean;
  user?: any;
}

type SortOption = "popular" | "recent" | "likes" | "comments";
type FilterType = "all" | "text" | "image" | "video" | "link";

export function DiscoverPage({ posts, onLike, onComment, onSave, isLoggedIn, user }: DiscoverPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [selectedTag, setSelectedTag] = useState<string>("");

  // Extraire tous les tags uniques
  const allTags = Array.from(new Set(posts.flatMap((post) => post.tags))).sort();

  // Filtrer les posts par recherche et tag
  const searchedPosts = posts.filter((post) => {
    const matchesSearch =
      searchQuery === "" ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = filterType === "all" || post.type === filterType;

    const matchesTag = selectedTag === "" || post.tags.includes(selectedTag);

    return matchesSearch && matchesType && matchesTag;
  });

  // Trier les posts selon l'option choisie
  const sortedPosts = [...searchedPosts].sort((a, b) => {
    const dateA = typeof a.timestamp === 'string' ? new Date(a.timestamp) : a.timestamp;
    const dateB = typeof b.timestamp === 'string' ? new Date(b.timestamp) : b.timestamp;

    switch (sortBy) {
      case "popular":
        return b.views - a.views;
      case "recent":
        return dateB.getTime() - dateA.getTime();
      case "likes":
        return b.likes - a.likes;
      case "comments":
        return b.commentsCount - a.commentsCount;
      default:
        return 0;
    }
  });

  const clearSearch = () => {
    setSearchQuery("");
  };

  const clearTag = () => {
    setSelectedTag("");
  };

  const getTypeCount = (type: FilterType) => {
    if (type === "all") return posts.length;
    return posts.filter((post) => post.type === type).length;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Découvrir</h2>
        <p className="text-muted-foreground">
          Explorez les publications de la communauté
        </p>
      </div>

      {/* Barre de recherche */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Rechercher des publications..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-10"
        />
        {searchQuery && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
            onClick={clearSearch}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Filtres par type */}
      <div className="flex items-center gap-2 flex-wrap">
        <ListFilter className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">Type :</span>
        <Button
          variant={filterType === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterType("all")}
        >
          Tous
          <Badge variant="secondary" className="ml-2">
            {getTypeCount("all")}
          </Badge>
        </Button>
        <Button
          variant={filterType === "text" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterType("text")}
        >
          Texte
          <Badge variant="secondary" className="ml-2">
            {getTypeCount("text")}
          </Badge>
        </Button>
        <Button
          variant={filterType === "image" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterType("image")}
        >
          Image
          <Badge variant="secondary" className="ml-2">
            {getTypeCount("image")}
          </Badge>
        </Button>
        <Button
          variant={filterType === "video" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterType("video")}
        >
          Vidéo
          <Badge variant="secondary" className="ml-2">
            {getTypeCount("video")}
          </Badge>
        </Button>
        <Button
          variant={filterType === "link" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterType("link")}
        >
          Lien
          <Badge variant="secondary" className="ml-2">
            {getTypeCount("link")}
          </Badge>
        </Button>
      </div>

      {/* Filtres par tag */}
      <div className="flex items-center gap-2 flex-wrap">
        <ListFilter className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">Tag :</span>
        <Button
          variant={selectedTag === "" ? "default" : "outline"}
          size="sm"
          onClick={() => setSelectedTag("")}
        >
          Tous
        </Button>
        {allTags.map((tag) => (
          <Button
            key={tag}
            variant={selectedTag === tag ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedTag(tag)}
          >
            {tag}
          </Button>
        ))}
        {selectedTag && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
            onClick={clearTag}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Tri */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">Trier par :</span>
        <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="popular">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Plus populaires
              </div>
            </SelectItem>
            <SelectItem value="recent">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Plus récents
              </div>
            </SelectItem>
            <SelectItem value="likes">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Plus aimés
              </div>
            </SelectItem>
            <SelectItem value="comments">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Plus commentés
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">
          {sortedPosts.length} publication{sortedPosts.length !== 1 ? "s" : ""} trouvée{sortedPosts.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Publications */}
      <div className="grid gap-6 md:grid-cols-1">
        {sortedPosts.map((post) => (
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

      {sortedPosts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            {searchQuery
              ? "Aucune publication ne correspond à votre recherche."
              : "Aucune publication à découvrir pour le moment."}
          </p>
        </div>
      )}
    </div>
  );
}