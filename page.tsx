"use client";
import { useEffect, useState, type FormEvent } from "react";
import { collection, doc, increment, limit, onSnapshot, orderBy, query, serverTimestamp, where, writeBatch } from "firebase/firestore";
import { db, visitor } from "../lib/firebase";

type Wish = { id: string; name: string; message: string; category: string; reactionCount: number };
const CATEGORIES = ["Love","Family","Career","Education","Money","Health","Faith","Personal growth","General"];
const DATES = [
  { label: "Christmas", at: "2026-12-25T00:00:00+01:00" },
  { label: "the New Year", at: "2027-01-01T00:00:00+01:00" },
  { label: "Santa Dave’s birthday", at: "2027-01-03T00:00:00+01:00" },
];

function Countdown() {
  const [now, setNow] = useState(0);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const next = DATES.find(d => Date.parse(d.at) > now);
  if (!now || !next) return null;
  const s = Math.floor((Date.parse(next.at) - now) / 1000);
  return <p className="count"><b>{Math.floor(s/86400)}d {Math.floor(s/3600)%24}h {Math.floor(s/60)%60}m {s%60}s</b> to {next.label}</p>;
}

export default function Home() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [size, setSize] = useState(12);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [liked, setLiked] = useState<string[]>([]);

  useEffect(() => {
    try { setLiked(JSON.parse(localStorage.getItem("liked") ?? "[]")); } catch {}
    visitor().catch(() => setNote("Could not connect. Check your internet and reload."));
  }, []);

  useEffect(() => onSnapshot(
    query(collection(db, "wishes"), where("status","==","approved"), orderBy("createdAt","desc"), limit(size)),
    snap => setWishes(snap.docs.map(d => ({ id: d.id, ...d.data() }) as Wish)),
    err => { console.error(err); setNote("Wishes could not load. Please reload."); },
  ), [size]);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form);
    const message = String(data.get("message")).trim();
    if (message.length < 3) return setNote("Write at least 3 characters.");
    setBusy(true);
    try {
      const user = await visitor();
      const batch = writeBatch(db);
      batch.set(doc(collection(db, "wishes")), {
        name: String(data.get("name")).trim() || "Anonymous",
        message, category: data.get("category"),
        status: "pending", reactionCount: 0, createdAt: serverTimestamp(),
      });
      batch.set(doc(db, "limits", user.uid), { at: serverTimestamp() });
      await batch.commit();
      form.reset();
      setNote("Wish sent. It will appear once approved.");
    } catch { setNote("Not sent. Wait one minute between wishes, then try again."); }
    setBusy(false);
  }

  function remember(id: string) {
    setLiked(old => {
      const next = [...old, id];
      try { localStorage.setItem("liked", JSON.stringify(next)); } catch {}
      return next;
    });
  }

  async function like(id: string) {
    try {
      const user = await visitor();
      const batch = writeBatch(db);
      batch.set(doc(db, "wishes", id, "reactions", user.uid), { createdAt: serverTimestamp() });
      batch.update(doc(db, "wishes", id), { reactionCount: increment(1) });
      await batch.commit();
      remember(id);
    } catch (err) {
      if ((err as { code?: string }).code === "permission-denied") remember(id); // already liked
      else setNote("Like not saved. Try again.");
    }
  }

  const share = (text: string) =>
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${location.origin}`)}`, "_blank", "noopener");

  const shown = wishes.filter(w => (filter === "All" || w.category === filter) &&
    `${w.name} ${w.message}`.toLowerCase().includes(search.toLowerCase()));

  return <main>
    <header>
      <p className="brand">Santa Dave’s World, SDTS001</p>
      <h1>A World of Wishes. A Season of Memories.</h1>
      <Countdown />
      <a className="btn" href="#make">Share your Christmas wish</a>{" "}
      <button className="ghost" onClick={() => share("Join me in Santa Dave’s World 🎄")}>Invite friends</button>
    </header>

    <form id="make" onSubmit={send}>
      <h2>Make a wish</h2>
      <input name="name" maxLength={40} placeholder="Your name (leave blank to stay anonymous)" />
      <select name="category" aria-label="Category">{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
      <textarea name="message" required maxLength={500} rows={4} placeholder="I wish…" />
      <button className="btn" disabled={busy}>{busy ? "Sending…" : "Send wish"}</button>
      <p role="status">{note}</p>
    </form>

    <section>
      <h2>Wish wall</h2>
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search loaded wishes" />
      <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter">{["All",...CATEGORIES].map(c => <option key={c}>{c}</option>)}</select>
      {!shown.length && <p>No wishes to show yet.</p>}
      {shown.map(w => <article key={w.id}>
        <p>{w.message}</p>
        <small>{w.name}, {w.category}</small>
        <div>
          <button className="ghost" disabled={liked.includes(w.id)} onClick={() => like(w.id)}>❤️ {w.reactionCount}</button>
          <button className="ghost" onClick={() => share(`“${w.message}” (${w.name})`)}>WhatsApp</button>
        </div>
      </article>)}
      {wishes.length === size && <button className="ghost" onClick={() => setSize(size + 12)}>Load more</button>}
    </section>
    <footer>Santa Dave’s World, SDTS001</footer>
  </main>;
}
