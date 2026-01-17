const API_BASE_URL = 'http://localhost:8080/api';

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
};

export const apiService = {
    async fetchPosts() {
        try {
            const response = await fetch(`${API_BASE_URL}/posts.php`, {
                headers: getHeaders()
            });
            if (!response.ok) throw new Error('Erreur réseau');
            return await response.json();
        } catch (error) {
            console.error('Fetch posts error:', error);
            return [];
        }
    },

    async createPost(postData: any) {
        try {
            const response = await fetch(`${API_BASE_URL}/posts.php`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(postData),
            });
            if (!response.ok) throw new Error('Erreur création post');
            return await response.json();
        } catch (error) {
            console.error('Create post error:', error);
            throw error;
        }
    },

    async fetchStats() {
        try {
            const response = await fetch(`${API_BASE_URL}/stats.php`, {
                headers: getHeaders()
            });
            if (!response.ok) throw new Error('Erreur stats');
            return await response.json();
        } catch (error) {
            console.error('Fetch stats error:', error);
            return null;
        }
    },

    async fetchComments(postId: string) {
        try {
            const response = await fetch(`${API_BASE_URL}/comments.php?post_id=${postId}`, {
                headers: getHeaders()
            });
            if (!response.ok) throw new Error('Erreur comments');
            return await response.json();
        } catch (error) {
            console.error('Fetch comments error:', error);
            return [];
        }
    },

    async addComment(postId: string, userId: string, content: string) {
        try {
            const response = await fetch(`${API_BASE_URL}/comments.php`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ post_id: postId, user_id: userId, content }),
            });
            if (!response.ok) throw new Error('Erreur ajout commentaire');
            return await response.json();
        } catch (error) {
            console.error('Add comment error:', error);
            throw error;
        }
    },

    async login(credentials: any) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login.php`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(credentials),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Erreur login');
            return data;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    },

    async register(userData: any) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Erreur register');
            return data;
        } catch (error) {
            console.error('Register error:', error);
            throw error;
        }
    },

    async likePost(postId: string, userId: string) {
        try {
            const response = await fetch(`${API_BASE_URL}/like.php`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ post_id: postId, user_id: userId }),
            });
            if (!response.ok) throw new Error('Erreur like');
            return await response.json();
        } catch (error) {
            console.error('Like error:', error);
            throw error;
        }
    },

    async trackView(postId: string, device: string = 'Desktop') {
        try {
            const response = await fetch(`${API_BASE_URL}/views.php`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ post_id: postId, device }),
            });
            return await response.json();
        } catch (error) {
            console.error('Track view error:', error);
        }
    },

    async fetchNotifications() {
        try {
            const response = await fetch(`${API_BASE_URL}/notifications.php`, {
                headers: getHeaders()
            });
            if (!response.ok) throw new Error('Erreur notifications');
            return await response.json();
        } catch (error) {
            console.error('Fetch notifications error:', error);
            return [];
        }
    },

    async markNotificationAsRead(id: string) {
        try {
            const response = await fetch(`${API_BASE_URL}/notifications.php`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify({ id }),
            });
            if (!response.ok) throw new Error('Erreur mark notification');
            return await response.json();
        } catch (error) {
            console.error('Mark notification error:', error);
            throw error;
        }
    }
};
