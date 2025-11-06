// src/components/ShareButton.jsx
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { Copy, Share2 } from "lucide-react";

const ShareButton = ({ postId, shareCount = 0 }) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const queryClient = useQueryClient();

  const url = `${window.location.origin}/post/${postId}`;
  const title = "Check out this post!";

  const { mutate: incrementShare } = useMutation({
    mutationFn: async () => {
      await axiosInstance.post(`/posts/${postId}/share`);
    },
    onSuccess: () => {
      toast.success("Post shared successfully!"
        
      );
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
    },
  });

  const handleShare = () => {
    incrementShare();
    if (navigator.share) {
      navigator.share({ title, url });
    } else {
      setOpen(true);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Link copied!");
  };

  const socialShare = (platform) => {
    const links = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      whatsapp: `https://wa.me/?text=${title}%20${url}`,
      telegram: `https://t.me/share/url?url=${url}&text=${title}`,
    };
    window.open(links[platform], "_blank", "width=600,height=400");
  };

  return (
    <div className="relative">
      <button
        onClick={handleShare}
        className="flex items-center gap-2 hover:text-blue-600 transition"
      >
        <Share2 size={18} />
        <span>Share {shareCount > 0 && `(${shareCount})`}</span>
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 bottom-10 w-80 bg-white rounded-xl shadow-2xl border z-50 p-5">
            <h3 className="font-bold mb-4">Share this post</h3>

            <div className="grid grid-cols-5 gap-3 mb-5">
              {["twitter", "facebook", "linkedin", "whatsapp", "telegram"].map((plat) => (
                <button
                  key={plat}
                  onClick={() => socialShare(plat)}
                  className="p-3 hover:bg-gray-100 rounded-xl transition group"
                >
                  <div className="w-9 h-9 mx-auto group-hover:scale-110 transition">
                    <img
                      src={`https://cdn-icons-png.flaticon.com/32/733/${plat === "twitter" ? "579" : plat === "facebook" ? "547" : plat === "linkedin" ? "561" : plat === "whatsapp" ? "585" : "597"}.png`}
                      alt={plat}
                    />
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={copyLink}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-blue-700 transition flex items-center justify-center gap-2"
            >
              <Copy size={18} />
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ShareButton;