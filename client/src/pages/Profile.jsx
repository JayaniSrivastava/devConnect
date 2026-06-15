import React, { useEffect, useState } from "react";
import API from "../api";

const Profile = () => {
  const [posts, setPosts] = useState([]);

  const userInfo = JSON.parse(localStorage.getItem("userInfo"));

  const fetchMyPosts = async () => {
    try {
      const res = await fetch(`${API}/api/posts/myposts`, {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      });

      const data = await res.json();
      setPosts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("Error fetching posts:", error);
    }
  };

  useEffect(() => {
    if (userInfo?.token) {
      fetchMyPosts();
    }
  }, []);

  if (!userInfo?.token) {
    return <h3>Please login first 🚫</h3>;
  }

  return (
    <div>
      <h2>{userInfo.name}'s Profile</h2>

      {posts.length === 0 ? (
        <p>No posts yet 😢</p>
      ) : (
        posts.map((post) => (
          <div key={post._id}>
            <p>{post.content}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default Profile;