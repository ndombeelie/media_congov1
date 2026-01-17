import { useEffect, useState } from "react";
import { apiService } from "./services/api";
import { CreatePostDialog, type NewPost } from "./components/CreatePostDialog";
import { PostCard, type Post } from "./components/PostCard";
import { DiscoverPage } from "./components/DiscoverPage";
import { NotificationsPage, type Notification } from "./components/NotificationsPage";
import { AuthDialog } from "./components/AuthDialog";
import { Avatar, AvatarFallback, AvatarImage } from "./components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./components/ui/dropdown-menu";
import { Trash2, Plus, Search, X, LogOut, User as UserIcon, House, Compass, Bell, Bookmark } from "lucide-react";
import { SavedPage } from "./components/SavedPage";
import { Toaster } from "./components/ui/sonner";
import { Button } from "./components/ui/button";
import { Badge } from "./components/ui/badge";
import { Input } from "./components/ui/input";
import { toast } from "sonner";

// Les données initiales seront maintenant chargées via l'API




export default function App() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentPage, setCurrentPage] = useState<"home" | "discover" | "notifications" | "saved">("home");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [globalSearch, setGlobalSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  const loadNotifications = async () => {
    if (!localStorage.getItem('token')) return;
    try {
      const data = await apiService.fetchNotifications();
      // Le backend renvoie déjà les dates, on les convertit si besoin
      setNotifications(data.map((n: any) => ({
        ...n,
        timestamp: new Date(n.timestamp)
      })));
    } catch (error) {
      console.error("Error loading notifications:", error);
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
    } else if (savedUser || token) {
      // Nettoyage si l'un des deux manque (incohérence)
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setUser(null);
    }

    const loadPosts = async () => {
      setIsLoading(true);
      const data = await apiService.fetchPosts();
      setPosts(data);
      setIsLoading(false);
    };

    loadPosts();
    loadNotifications();

    // Polling des notifications toutes les 10 secondes
    const interval = setInterval(loadNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleCreatePost = async (newPost: NewPost) => {
    if (!user || user.role !== 'admin') {
      toast.error("Seuls les administrateurs peuvent publier.");
      return;
    }
    try {
      const response = await apiService.createPost({
        ...newPost,
        user_id: user.id
      });

      if (response.id) {
        // Recharger les posts pour voir le nouveau
        const data = await apiService.fetchPosts();
        setPosts(data);
        toast.success("Publication créée avec succès !");
      }
    } catch (error) {
      toast.error("Erreur lors de la création de la publication");
    }
  };

  const handleLike = async (postId: string) => {
    if (!user) {
      toast.error("Connectez-vous pour aimer une publication.");
      return;
    }
    try {
      const response = await apiService.likePost(postId, user.id);

      setPosts(
        posts.map((post) => {
          if (post.id === postId) {
            return {
              ...post,
              isLiked: response.liked,
              likes: response.liked ? post.likes + 1 : post.likes - 1,
            };
          }
          return post;
        })
      );
    } catch (error) {
      toast.error("Erreur lors de l'interaction");
    }
  };

  const handleComment = (postId: string, content: string) => {
    // Désormais géré directement par CommentsSection
  };

  const handleNotificationClick = async (notificationId: string) => {
    try {
      await apiService.markNotificationAsRead(notificationId);
      setNotifications(
        notifications.map((notif) =>
          notif.id === notificationId ? { ...notif, isRead: true } : notif
        )
      );
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleSave = (postId: string) => {
    if (!user) {
      toast.error("Connectez-vous pour sauvegarder des publications.");
      return;
    }
    setPosts(
      posts.map((post) => {
        if (post.id === postId) {
          const newSavedState = !post.isSaved;
          toast.success(newSavedState ? "Publication sauvegardée !" : "Publication retirée des favoris");
          return {
            ...post,
            isSaved: newSavedState,
          };
        }
        return post;
      })
    );
  };

  // Filtrer les posts par recherche globale
  const filteredPosts = posts.filter((post) => {
    if (globalSearch === "") return true;
    return (
      post.content.toLowerCase().includes(globalSearch.toLowerCase()) ||
      post.author.name.toLowerCase().includes(globalSearch.toLowerCase())
    );
  });

  const clearGlobalSearch = () => {
    setGlobalSearch("");
    setShowSearch(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    toast.info("Déconnecté");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold">M</span>
            </div>
            <h1 className="text-xl font-bold">Média Pro</h1>
          </div>

          {/* Barre de recherche globale */}
          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="pl-10 pr-10"
              />
              {globalSearch && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                  onClick={clearGlobalSearch}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Bouton de recherche mobile */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setShowSearch(!showSearch)}
          >
            <Search className="h-5 w-5" />
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant={currentPage === "home" ? "default" : "ghost"}
              size="icon"
              onClick={() => setCurrentPage("home")}
              title="Accueil"
            >
              <House className="h-5 w-5" />
            </Button>
            <Button
              variant={currentPage === "discover" ? "default" : "ghost"}
              size="icon"
              onClick={() => setCurrentPage("discover")}
              title="Découvrir"
            >
              <Compass className="h-5 w-5" />
            </Button>
            <Button
              variant={currentPage === "notifications" ? "default" : "ghost"}
              size="icon"
              onClick={() => setCurrentPage("notifications")}
              title="Notifications"
              className="relative"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {unreadCount}
                </Badge>
              )}
            </Button>
            <Button
              variant={currentPage === "saved" ? "default" : "ghost"}
              size="icon"
              onClick={() => setCurrentPage("saved")}
              title="Sauvegardés"
            >
              <Bookmark className="h-5 w-5" />
            </Button>

            <div className="ml-2 border-l pl-4 h-8 flex items-center">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user.avatar} alt={user.username} />
                        <AvatarFallback>{user?.username?.substring(0, 2).toUpperCase() || "U"}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user.username}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user.role}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Se déconnecter</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <AuthDialog onAuthSuccess={setUser}>
                  <Button variant="default" size="sm" className="hidden sm:flex">
                    Se connecter
                  </Button>
                </AuthDialog>
              )}
            </div>
          </div>
        </div>

        {/* Barre de recherche mobile */}
        {showSearch && (
          <div className="container mx-auto px-4 pb-3 md:hidden">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="pl-10 pr-10"
                autoFocus
              />
              {globalSearch && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                  onClick={clearGlobalSearch}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {currentPage === "home" && (
            <>
              <div className="space-y-6">
                {isLoading ? (
                  <div className="text-center py-12">Chargement des publications...</div>
                ) : (
                  filteredPosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      onLike={handleLike}
                      onComment={handleComment}
                      onSave={handleSave}
                      isLoggedIn={!!user}
                      user={user}
                    />
                  ))
                )}
              </div>

              {filteredPosts.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">
                    {globalSearch
                      ? "Aucune publication ne correspond à votre recherche."
                      : "Aucune publication pour le moment."}
                  </p>
                </div>
              )}
            </>
          )}

          {currentPage === "discover" && (
            <DiscoverPage posts={filteredPosts} onLike={handleLike} onComment={handleComment} onSave={handleSave} isLoggedIn={!!user} user={user} />
          )}

          {currentPage === "notifications" && (
            <NotificationsPage
              notifications={notifications}
              onNotificationClick={handleNotificationClick}
            />
          )}

          {currentPage === "saved" && (
            <SavedPage posts={posts} onLike={handleLike} onComment={handleComment} onSave={handleSave} isLoggedIn={!!user} user={user} />
          )}
        </div>
      </main>

      <Toaster position="bottom-right" />
    </div>
  );
}