import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { Plus, Image, Video, Link, X } from "lucide-react";

export type PostType = "text" | "image" | "video" | "link";

export interface NewPost {
  type: PostType;
  content: string;
  mediaUrl?: string;
  videoLink?: string;
  tags: string[];
}

interface CreatePostDialogProps {
  onCreatePost: (post: NewPost) => void;
  children?: React.ReactNode;
}

export function CreatePostDialog({ onCreatePost, children }: CreatePostDialogProps) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [videoLink, setVideoLink] = useState("");
  const [postType, setPostType] = useState<PostType>("text");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const handleSubmit = () => {
    if (!content.trim()) return;

    onCreatePost({
      type: postType,
      content,
      mediaUrl: mediaUrl || undefined,
      videoLink: videoLink || undefined,
      tags,
    });

    // Reset form
    setContent("");
    setMediaUrl("");
    setVideoLink("");
    setPostType("text");
    setTags([]);
    setTagInput("");
    setOpen(false);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Créer une publication
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer une nouvelle publication</DialogTitle>
        </DialogHeader>
        <Tabs value={postType} onValueChange={(v) => setPostType(v as PostType)} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="text">Texte</TabsTrigger>
            <TabsTrigger value="image">
              <Image className="h-4 w-4 mr-1" />
              Image
            </TabsTrigger>
            <TabsTrigger value="video">
              <Video className="h-4 w-4 mr-1" />
              Vidéo
            </TabsTrigger>
            <TabsTrigger value="link">
              <Link className="h-4 w-4 mr-1" />
              Lien
            </TabsTrigger>
          </TabsList>

          <TabsContent value="text" className="space-y-4">
            <div>
              <Label htmlFor="text-content">Contenu de la publication</Label>
              <Textarea
                id="text-content"
                placeholder="Écrivez votre publication..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                className="mt-2"
              />
            </div>
          </TabsContent>

          <TabsContent value="image" className="space-y-4">
            <div>
              <Label htmlFor="image-content">Contenu de la publication</Label>
              <Textarea
                id="image-content"
                placeholder="Écrivez votre publication..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="image-url">URL de l'image</Label>
              <Input
                id="image-url"
                type="url"
                placeholder="https://exemple.com/image.jpg"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                className="mt-2"
              />
            </div>
          </TabsContent>

          <TabsContent value="video" className="space-y-4">
            <div>
              <Label htmlFor="video-content">Contenu de la publication</Label>
              <Textarea
                id="video-content"
                placeholder="Écrivez votre publication..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="video-url">URL de la vidéo</Label>
              <Input
                id="video-url"
                type="url"
                placeholder="https://exemple.com/video.mp4"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                className="mt-2"
              />
            </div>
          </TabsContent>

          <TabsContent value="link" className="space-y-4">
            <div>
              <Label htmlFor="link-content">Contenu de la publication</Label>
              <Textarea
                id="link-content"
                placeholder="Écrivez votre publication..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="video-link">Lien vidéo (YouTube, TikTok, Facebook)</Label>
              <Input
                id="video-link"
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={videoLink}
                onChange={(e) => setVideoLink(e.target.value)}
                className="mt-2"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Supporte les liens YouTube, TikTok et Facebook
              </p>
            </div>
          </TabsContent>
        </Tabs>

        <div className="space-y-4">
          <Label htmlFor="tags">Tags</Label>
          <div className="flex items-center">
            <Input
              id="tags"
              type="text"
              placeholder="Ajoutez un tag..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={handleTagKeyPress}
              className="mr-2"
            />
            <Button onClick={handleAddTag} disabled={!tagInput.trim()}>
              Ajouter
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge key={tag} className="cursor-pointer" onClick={() => handleRemoveTag(tag)}>
                {tag}
                <X className="ml-2 h-4 w-4" />
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={!content.trim()}>
            Publier
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}