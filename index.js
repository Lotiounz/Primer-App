import { useState, useEffect } from "react";
import { useSession, signIn, signOut } from "next-auth/react";

export default function Home() {
  const { data: session } = useSession();
  const [content, setContent] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const [emoji, setEmoji] = useState("");
  const [stories, setStories] = useState([]);

  useEffect(() => {
    fetch("/api/story").then(res => res.json()).then(data => setStories(data));
  }, []);

  const uploadStory = async () => {
    const res = await fetch("/api/story", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content,
        isVerified: isVerified && session.user.isPremium,
        emojis: session.user.isPremium ? emoji : "",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setStories([data, ...stories]);
      setContent(""); setIsVerified(false); setEmoji("");
    } else { alert(data.error); }
  };

  const upgradePremium = async () => {
    const res = await fetch("/api/upgrade", { method: "POST" });
    if (res.ok) alert("Anda sekarang User Premium🎉!");
  };

  if (!session) return <button onClick={() => signIn()}>Login</button>;

  return (
    <div>
      <h1>Primer Premium</h1>
      <p>Hi, {session.user.email}</p>
      <button onClick={() => signOut()}>Logout</button>
      <div style={{ marginTop: 20 }}>
        <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Tulis story..." />
        {session.user.isPremium && (
          <div>
            <label><input type="checkbox" checked={isVerified} onChange={e => setIsVerified(e.target.checked)} /> Centang Biru ✅</label>
            <input type="text" placeholder="Emoji premium" value={emoji} onChange={e => setEmoji(e.target.value)} />
          </div>
        )}
        {!session.user.isPremium && <p>Upgrade premium 20k untuk centang biru & emoji premium</p>}
        <button onClick={uploadStory}>Upload Story</button>
        {!session.user.isPremium && <button onClick={upgradePremium}>Upgrade Premium 20k</button>}
      </div>

      <h2>Stories</h2>
      {stories.map(s => (
        <div key={s.id}>
          <strong>{s.User.email}</strong> {s.isVerified && <img src="/blue-check.png" style={{width:16,height:16,marginLeft:4}} />} {s.emojis || ""}: {s.content}
        </div>
      ))}
    </div>
  );
}