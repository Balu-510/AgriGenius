import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import PostCard from '../components/PostCard';
import Loader from '../components/Loader';
import { AuthContext } from '../context/AuthContext';

export default function Community() {
  const { user } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState({ title: '', content: '', tags: '' });
  const [error, setError] = useState('');

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/posts');
      setPosts(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleChange = (e) =>
    setNewPost({ ...newPost, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (!user) {
      setError('Please log in to post.');
      return;
    }
    try {
      const tagsArray = newPost.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await api.post('/posts', { ...newPost, tags: tagsArray });
      setNewPost({ title: '', content: '', tags: '' });
      fetchPosts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    }
  };

  return (
    <div className="page-container">
      <h2>Community Forum</h2>

      {user && (
        <form onSubmit={handleCreate} className="crop-form">
          <label>Title</label>
          <input name="title" value={newPost.title} onChange={handleChange} required />
          <label>What's on your mind?</label>
          <textarea name="content" value={newPost.content} onChange={handleChange} required />
          <label>Tags (comma separated)</label>
          <input name="tags" value={newPost.tags} onChange={handleChange} placeholder="pest-control, organic" />
          {error && <p className="error-text">{error}</p>}
          <button type="submit">Post</button>
        </form>
      )}

      {loading ? (
        <Loader />
      ) : (
        <div className="post-list">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} onUpdate={fetchPosts} />
          ))}
        </div>
      )}
    </div>
  );
}
