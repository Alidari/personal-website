"use client";

import { useState, useEffect } from "react";
import { getSubscribers, deleteSubscriber } from "@/app/actions/subscribers";
import { Trash2, Loader2, Mail, Calendar, UserCheck } from "lucide-react";

export default function SubscribersAdmin() {
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubscribers();
  }, []);

  const loadSubscribers = async () => {
    setLoading(true);
    try {
      const data = await getSubscribers();
      setSubscribers(data);
    } catch (e) {
      console.error("Failed to load subscribers:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this subscriber?")) return;
    try {
      const res = await deleteSubscriber(id);
      if (res.success) {
        setSubscribers(subscribers.filter(s => s.id !== id));
      } else {
        alert(res.error || "Failed to delete subscriber.");
      }
    } catch (e) {
      alert("Failed to delete subscriber.");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans select-none">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-zinc-100 flex items-center gap-2">
            <Mail className="size-5.5 text-primary" />
            Newsletter Subscribers
          </h1>
          <p className="text-xs text-zinc-500">
            View and manage users who subscribed to your dev letters from the blog page.
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-semibold shadow-sm">
          <UserCheck className="size-4 text-emerald-400" />
          {subscribers.length} total
        </div>
      </div>

      <div className="bg-zinc-900/30 backdrop-blur-xl border border-zinc-900 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-zinc-500 text-xs font-medium">
            <Loader2 className="size-6 animate-spin text-zinc-400" />
            Loading subscribers...
          </div>
        ) : subscribers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-zinc-300">
              <thead>
                <tr className="border-b border-zinc-900/80 bg-zinc-950/20 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Email Address</th>
                  <th className="px-6 py-4">Subscribed At</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/40 text-xs">
                {subscribers.map((subscriber) => (
                  <tr 
                    key={subscriber.id} 
                    className="hover:bg-zinc-900/10 transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-zinc-200">
                      {subscriber.email}
                    </td>
                    <td className="px-6 py-4 text-zinc-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="size-3.5 text-zinc-600" />
                        {new Date(subscriber.createdAt).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(subscriber.id)}
                        className="p-2 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all cursor-pointer"
                        title="Delete subscriber"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-zinc-500 text-xs font-medium text-center">
            <Mail className="size-8 text-zinc-700 mb-3" />
            <p>No subscribers yet.</p>
            <p className="text-[10px] text-zinc-600 mt-1">Subscribers from your blog publication will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
