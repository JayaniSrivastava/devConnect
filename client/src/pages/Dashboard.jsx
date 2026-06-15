import { useEffect, useState } from "react";
import API from "../api";
import "../index.css";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [content, setContent] = useState("");
  const [posts, setPosts] = useState([]);
  const [commentText, setCommentText] = useState({});
  const [editText, setEditText] = useState({});
  const [editingPostId, setEditingPostId] = useState(null);

  const userInfo = JSON.parse(localStorage.getItem("userInfo"));

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("userInfo");
    window.location.href = "/login";
  };

  useEffect(() => {
    if (!userInfo) {
      window.location.href = "/login";
      return;
    }

    fetchProfile();
    fetchPosts();
  }, []);

  // PROFILE
  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API}/api/users/profile`, {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      });

      const data = await res.json();
      setUser(data);
    } catch (error) {
      console.log("Profile error:", error);
    }
  };

  // POSTS
  const fetchPosts = async () => {
    try {
      const res = await fetch(`${API}/api/posts`, {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      });

      const data = await res.json();
      setPosts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("Posts error:", error);
    }
  };

  // CREATE POST
  const handlePost = async () => {
    if (!content.trim()) return alert("Post cannot be empty ❌");

    await fetch(`${API}/api/posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${userInfo.token}`,
      },
      body: JSON.stringify({ content }),
    });

    setContent("");
    fetchPosts();
  };

  // DELETE POST
  const handleDelete = async (postId) => {
    await fetch(`${API}/api/posts/${postId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${userInfo.token}`,
      },
    });

    fetchPosts();
  };

  // LIKE POST
  const handleLike = async (postId) => {
    await fetch(`${API}/api/posts/${postId}/like`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${userInfo.token}`,
      },
    });

    fetchPosts();
  };

  // EDIT POST
  const handleEdit = async (postId) => {
    await fetch(`${API}/api/posts/${postId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${userInfo.token}`,
      },
      body: JSON.stringify({
        content: editText[postId],
      }),
    });

    setEditingPostId(null);
    fetchPosts();
  };

  // COMMENT
  const handleComment = async (postId) => {
    if (!commentText[postId]?.trim()) return;

    await fetch(`${API}/api/posts/${postId}/comment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${userInfo.token}`,
      },
      body: JSON.stringify({
        text: commentText[postId],
      }),
    });

    setCommentText({
      ...commentText,
      [postId]: "",
    });

    fetchPosts();
  };

  // DELETE COMMENT
  const handleDeleteComment = async (postId, commentId) => {
    await fetch(`${API}/api/posts/${postId}/comment/${commentId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${userInfo.token}`,
      },
    });

    fetchPosts();
  };

  return (
    <div className="app">

      {/* NAVBAR (UNCHANGED UI) */}
      <div className="navbar">
        <h1>DevConnect</h1>
        <button className="btn btn-dark" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* USER INFO */}
      <div className="card profile-card">
        {user ? (
          <>
            <h2>Welcome, {user.name} 👋</h2>
            <p>{user.email}</p>
          </>
        ) : (
          <p>Loading...</p>
        )}
      </div>

      {/* CREATE POST */}
      <div className="card create-post">
        <input
          type="text"
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button className="btn btn-primary" onClick={handlePost}>
          Post
        </button>
      </div>

      {/* POSTS */}
      <div className="posts-section">
        {posts.map((post) => (
          <div key={post._id} className="card post-card">

            {/* USER NAME */}
            <h4>{post.user?.name || "Unknown User"}</h4>

            {/* EDIT MODE */}
            {editingPostId === post._id ? (
              <div className="edit-box">
                <input
                  value={editText[post._id] || ""}
                  onChange={(e) =>
                    setEditText({
                      ...editText,
                      [post._id]: e.target.value,
                    })
                  }
                />
                <button
                  className="btn btn-success"
                  onClick={() => handleEdit(post._id)}
                >
                  Save
                </button>
              </div>
            ) : (
              <p className="post-content">{post.content}</p>
            )}

            {/* ACTIONS */}
            <div className="actions">
              <button
                className="btn btn-like"
                onClick={() => handleLike(post._id)}
              >
                ❤️ {post.likes?.length || 0}
              </button>

              <button
                className="btn btn-danger"
                onClick={() => handleDelete(post._id)}
              >
                Delete
              </button>

              <button
                className="btn btn-secondary"
                onClick={() => {
                  setEditingPostId(post._id);
                  setEditText({
                    ...editText,
                    [post._id]: post.content,
                  });
                }}
              >
                Edit
              </button>
            </div>

            {/* COMMENT BOX */}
            <div className="comment-box">
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentText[post._id] || ""}
                onChange={(e) =>
                  setCommentText({
                    ...commentText,
                    [post._id]: e.target.value,
                  })
                }
              />
              <button
                className="btn btn-primary"
                onClick={() => handleComment(post._id)}
              >
                Comment
              </button>
            </div>

            {/* COMMENTS */}
            <div className="comments">
              {post.comments?.map((c) => (
                <div key={c._id} className="comment">
                  <span>
                    <strong>{c.user?.name}:</strong> {c.text}
                  </span>
                  <button
                    className="delete-comment"
                    onClick={() =>
                      handleDeleteComment(post._id, c._id)
                    }
                  >
                    ✖
                  </button>
                </div>
              ))}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;