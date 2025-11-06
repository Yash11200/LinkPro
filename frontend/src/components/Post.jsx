// src/components/Post.jsx
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { Link, useParams } from "react-router-dom";
import { Loader, MessageCircle, Send, ThumbsUp, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

import PostAction from "./PostAction";
import ShareButton from "./ShareButton";

const Post = ({ post }) => {
	const { postId } = useParams();
	const { data: authUser } = useQuery({ queryKey: ["authUser"] });

	const [showComments, setShowComments] = useState(false);
	const [newComment, setNewComment] = useState("");
	const [comments, setComments] = useState(post.comments || []);

	const isOwner = authUser?._id === post.author._id;
	const isLiked = authUser && post.likes.includes(authUser._id);

	const queryClient = useQueryClient();

	const { mutate: deletePost, isPending: isDeletingPost } = useMutation({
		mutationFn: async () => axiosInstance.delete(`/posts/delete/${post._id}`),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["posts"] });
			toast.success("Post deleted");
		},
	});

	const { mutate: likePost } = useMutation({
		mutationFn: async () => axiosInstance.post(`/posts/${post._id}/like`),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["posts"] });
			queryClient.invalidateQueries({ queryKey: ["post", postId] });
		},
	});

	const { mutate: createComment, isPending: isAddingComment } = useMutation({
		mutationFn: async (content) =>
			axiosInstance.post(`/posts/${post._id}/comment`, { content }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["posts"] });
			toast.success("Comment added");
		},
	});

	const handleDeletePost = () => {
		if (window.confirm("Delete this post?")) deletePost();
	};

	const handleLikePost = () => likePost();

	const handleAddComment = (e) => {
		e.preventDefault();
		if (!newComment.trim()) return;
		createComment(newComment);
		setComments([
			...comments,
			{
				_id: Date.now(),
				content: newComment,
				user: {
					_id: authUser._id,
					name: authUser.name,
					profilePicture: authUser.profilePicture,
				},
				createdAt: new Date(),
			},
		]);
		setNewComment("");
	};

	return (
		<div className='bg-secondary rounded-lg shadow mb-4'>
			<div className='p-4'>
				{/* HEADER */}
				<div className='flex items-center justify-between mb-4'>
					<div className='flex items-center'>
						<Link to={`/profile/${post.author.username}`}>
							<img
								src={post.author.profilePicture || "/avatar.png"}
								alt={post.author.name}
								className='size-10 rounded-full mr-3'
							/>
						</Link>
						<div>
							<Link to={`/profile/${post.author.username}`}>
								<h3 className='font-semibold hover:underline'>
									{post.author.name}
								</h3>
							</Link>
							<p className='text-xs text-info'>{post.author.headline}</p>
							<p className='text-xs text-info'>
								{formatDistanceToNow(new Date(post.createdAt), {
									addSuffix: true,
								})}
							</p>
						</div>
					</div>

					{isOwner && (
						<button
							onClick={handleDeletePost}
							className='text-red-500 hover:text-red-700'
						>
							{isDeletingPost ? (
								<Loader size={18} className='animate-spin' />
							) : (
								<Trash2 size={18} />
							)}
						</button>
					)}
				</div>

				{/* CONTENT */}
				<p className='mb-4 whitespace-pre-wrap'>{post.content}</p>
				{post.image && (
					<img
						src={post.image}
						alt='Post'
						className='rounded-lg w-full mb-4 object-cover'
					/>
				)}

				{/* ACTIONS */}
				<div className='flex justify-between text-info'>
					<PostAction
						icon={
							<ThumbsUp
								size={18}
								className={isLiked ? "text-blue-500 fill-blue-300" : ""}
							/>
						}
						text={`Like (${post.likes.length})`}
						onClick={handleLikePost}
					/>

					<PostAction
						icon={<MessageCircle size={18} />}
						text={`Comment (${comments.length})`}
						onClick={() => setShowComments(!showComments)}
					/>

					<ShareButton
						postId={post._id}
						shareCount={post.shares?.length || 0}
					/>
				</div>
			</div>

			{/* COMMENTS */}
			{showComments && (
				<div className='px-4 pb-4 border-t border-base-300'>
					<div className='mb-4 max-h-60 overflow-y-auto'>
						{comments.map((c) => (
							<div
								key={c._id}
								className='mb-3 bg-base-100 p-3 rounded-lg flex gap-3'
							>
								<img
									src={c.user.profilePicture || "/avatar.png"}
									alt={c.user.name}
									className='w-8 h-8 rounded-full'
								/>
								<div className='flex-1'>
									<div className='flex items-center gap-2 mb-1'>
										<span className='font-semibold text-sm'>
											{c.user.name}
										</span>
										<span className='text-xs text-info'>
											{formatDistanceToNow(new Date(c.createdAt), {
												addSuffix: true,
											})}
										</span>
									</div>
									<p className='text-sm'>{c.content}</p>
								</div>
							</div>
						))}
					</div>

					<form onSubmit={handleAddComment} className='flex items-center gap-2'>
						<input
							type='text'
							value={newComment}
							onChange={(e) => setNewComment(e.target.value)}
							placeholder='Write a comment...'
							className='flex-1 input input-bordered input-sm rounded-full'
						/>
						<button
							type='submit'
							disabled={isAddingComment || !newComment.trim()}
							className='btn btn-primary btn-sm rounded-full'
						>
							{isAddingComment ? (
								<Loader size={16} className='animate-spin' />
							) : (
								<Send size={16} />
							)}
						</button>
					</form>
				</div>
			)}
		</div>
	);
};

export default Post;