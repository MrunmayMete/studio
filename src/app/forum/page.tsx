
'use client';

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAppContext } from '@/lib/hooks';
import type { ForumPost } from '@/lib/types';
import { MessageSquare, Users } from 'lucide-react';

export default function ForumPage() {
  const { user, forumPosts, setForumPosts } = useAppContext();
  const [newPost, setNewPost] = useState('');
  const [newComments, setNewComments] = useState<Record<string, string>>({});

  const handlePostSubmit = () => {
    if (!newPost.trim() || !user) return;
    const post: ForumPost = {
      id: `p${Date.now()}`,
      user: user.name,
      avatar: user.avatar || '',
      content: newPost,
      comments: [],
    };
    setForumPosts([post, ...forumPosts]);
    setNewPost('');
  };

  const handleCommentSubmit = (postId: string) => {
    if (!newComments[postId]?.trim() || !user) return;
    const updatedPosts = forumPosts.map(p => {
        if (p.id === postId) {
            return {
                ...p,
                comments: [...p.comments, { user: user.name, text: newComments[postId] }]
            }
        }
        return p;
    });
    setForumPosts(updatedPosts);
    setNewComments(prev => ({ ...prev, [postId]: '' }));
  };

  return (
    <div className="container mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Community Forum</h2>
        <p className="text-muted-foreground">Connect and learn with your peers.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Create a New Post</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Share your thoughts or ask a question..."
                value={newPost}
                onChange={e => setNewPost(e.target.value)}
                className="min-h-[100px]"
              />
            </CardContent>
            <CardFooter>
              <Button onClick={handlePostSubmit}>Post to Forum</Button>
            </CardFooter>
          </Card>

          <div className="space-y-6">
            {forumPosts.map(post => (
              <Card key={post.id}>
                <CardHeader>
                    <div className="flex items-start gap-4">
                        <Avatar>
                            <AvatarImage src={post.avatar} />
                            <AvatarFallback>{post.user[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{post.user}</p>
                            <p className="text-sm text-muted-foreground mt-1">{post.content}</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4 pl-16">
                    {post.comments.map((comment, i) => (
                        <div key={i} className="text-sm">
                            <span className="font-semibold">{comment.user}: </span>
                            <span className="text-muted-foreground">{comment.text}</span>
                        </div>
                    ))}
                </CardContent>
                <CardFooter className="pl-16">
                     <div className="flex w-full items-center space-x-2">
                        <Input 
                            type="text" 
                            placeholder="Add a comment..." 
                            value={newComments[post.id] || ''}
                            onChange={e => setNewComments(prev => ({...prev, [post.id]: e.target.value}))}
                        />
                        <Button type="submit" size="sm" onClick={() => handleCommentSubmit(post.id)}>Reply</Button>
                    </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Users /> Peer Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Circle Study Time</span>
                <span className="font-bold">20 hrs this week</span>
              </div>
               <div className="flex justify-between">
                <span className="text-muted-foreground">Active Members</span>
                <span className="font-bold">12</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
