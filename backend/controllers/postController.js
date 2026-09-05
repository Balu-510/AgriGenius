const asyncHandler = require('express-async-handler');
const Post = require('../models/Post');

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
const getPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find()
    .populate('user', 'name avatar')
    .populate('comments.user', 'name avatar')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: posts.length, data: posts });
});

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
const createPost = asyncHandler(async (req, res) => {
  const { title, content, tags } = req.body;

  if (!title || !content) {
    res.status(400);
    throw new Error('Title and content are required');
  }

  const post = await Post.create({
    user: req.user._id,
    title,
    content,
    tags: tags || [],
  });

  const populated = await post.populate('user', 'name avatar');
  res.status(201).json({ success: true, data: populated });
});

// @desc    Toggle like on a post
// @route   PUT /api/posts/:id/like
// @access  Private
const toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const alreadyLiked = post.likes.some(
    (userId) => userId.toString() === req.user._id.toString()
  );

  if (alreadyLiked) {
    // unlike
    post.likes = post.likes.filter(
      (userId) => userId.toString() !== req.user._id.toString()
    );
  } else {
    post.likes.push(req.user._id);
  }

  await post.save();
  res.json({ success: true, likesCount: post.likes.length, liked: !alreadyLiked });
});

// @desc    Add a comment to a post
// @route   POST /api/posts/:id/comments
// @access  Private
const addComment = asyncHandler(async (req, res) => {
  const { text } = req.body;

  if (!text) {
    res.status(400);
    throw new Error('Comment text is required');
  }

  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  post.comments.push({ user: req.user._id, text });
  await post.save();

  const populated = await post.populate('comments.user', 'name avatar');
  res.status(201).json({ success: true, data: populated.comments });
});

// @desc    Delete a post (owner only)
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  if (post.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this post');
  }

  await post.deleteOne();
  res.json({ success: true, message: 'Post removed' });
});

module.exports = { getPosts, createPost, toggleLike, addComment, deletePost };
