import { useState, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function PostCard({ post, onUpdate }) {
  const { user } = useContext(AuthContext);
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);

  const liked = post.likes?.includes(user?._id);

  const handleLike = async () => {
    await api.put(`/posts/${post._id}/like`);
    onUpdate(); // re-fetch the post list to reflect the new like count
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await api.post(`/posts/${post._id}/comments`, { text: commentText });
    setCommentText('');
    onUpdate();
  };

  return (
    <div className="post-card">
      <h3>{post.title}</h3>
      <p className="post-meta">by {post.user?.name}</p>
      <p>{post.content}</p>
      <div className="post-tags">
        {post.tags?.map((tag) => (
          <span key={tag} className="tag">#{tag}</span>
        ))}
      </div>
      <div className="post-actions">
        <button onClick={handleLike} className={liked ? 'liked' : ''}>
          👍 {post.likes?.length || 0}
        </button>
        <button onClick={() => setShowComments(!showComments)}>
          💬 {post.comments?.length || 0} comments
        </button>
      </div>

      {showComments && (
        <div className="comments-section">
          {post.comments?.map((c) => (
            <p key={c._id} className="comment">
              <strong>{c.user?.name}:</strong> {c.text}
            </p>
          ))}
          <form onSubmit={handleComment} className="comment-form">
            <input
              type="text"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button type="submit">Post</button>
          </form>
        </div>
      )}
    </div>
  );
}
