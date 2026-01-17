import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Heart, MessageCircle, Share2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

export interface Notification {
  id: string;
  type: "like" | "comment" | "share";
  user: {
    name: string;
    avatar: string;
  };
  postId: string;
  postPreview: string;
  timestamp: Date;
  isRead: boolean;
}

interface NotificationsPageProps {
  notifications: Notification[];
  onNotificationClick: (notificationId: string) => void;
}

export function NotificationsPage({
  notifications,
  onNotificationClick,
}: NotificationsPageProps) {
  const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
      case "like":
        return <Heart className="h-5 w-5 text-red-500" />;
      case "comment":
        return <MessageCircle className="h-5 w-5 text-blue-500" />;
      case "share":
        return <Share2 className="h-5 w-5 text-green-500" />;
    }
  };

  const getNotificationText = (notification: Notification) => {
    switch (notification.type) {
      case "like":
        return `${notification.user.name} a aimé votre publication`;
      case "comment":
        return `${notification.user.name} a commenté votre publication`;
      case "share":
        return `${notification.user.name} a partagé votre publication`;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Notifications</h2>
        <p className="text-muted-foreground">
          Restez informé de toutes les interactions sur vos publications
        </p>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                Aucune notification pour le moment.
              </p>
            </CardContent>
          </Card>
        ) : (
          notifications.map((notification) => (
            <Card
              key={notification.id}
              className={`cursor-pointer transition-colors hover:bg-accent ${!notification.isRead ? "bg-accent/50" : ""
                }`}
              onClick={() => onNotificationClick(notification.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <Avatar>
                    <AvatarImage
                      src={notification.user.avatar}
                      alt={notification.user.name}
                    />
                    <AvatarFallback>
                      {notification.user.name?.substring(0, 2).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {getNotificationIcon(notification.type)}
                        <p className="text-sm">
                          {getNotificationText(notification)}
                        </p>
                      </div>
                      {!notification.isRead && (
                        <Badge variant="default" className="shrink-0">
                          Nouveau
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-1">
                      "{notification.postPreview}"
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(notification.timestamp, {
                        addSuffix: true,
                        locale: fr,
                      })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
