"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { serializeSignInOutput, type AptosSignInInput } from "@aptos-labs/siwa";

type Track = { id: string; title: string; artist: string; mimeType: string; size: number; createdAt: string; walletAddress?: string | null };

const featured: Track[] = [
  { id: "demo-1", title: "Midnight Air", artist: "Mira Vale", mimeType: "audio/mpeg", size: 0, createdAt: "2026-08-01" },
  { id: "demo-2", title: "Soft Static", artist: "Northern Lines", mimeType: "audio/mpeg", size: 0, createdAt: "2026-07-28" },
  { id: "demo-3", title: "Remain", artist: "Sena Grey", mimeType: "audio/mpeg", size: 0, createdAt: "2026-07-21" },
];

export default function Home() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [active, setActive] = useState<Track | null>(null);
  const [playing, setPlaying] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [fileName, setFileName] = useState("");
  const [walletOpen, setWalletOpen] = useState(false);
  const [sessionAddress, setSessionAddress] = useState<string | null>(null);
  const [walletLoading, setWalletLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { wallets, signIn, disconnect } = useWallet();

  const loadTracks = async () => {
    try { const res = await fetch("/api/tracks"); const data = await res.json() as { tracks: Track[] }; setTracks(data.tracks ?? []); } catch { setTracks([]); }
  };
  useEffect(() => {
    let cancelled = false;
    fetch("/api/tracks")
      .then((response) => response.json() as Promise<{ tracks: Track[] }>)
      .then((data) => { if (!cancelled) setTracks(data.tracks ?? []); })
      .catch(() => { if (!cancelled) setTracks([]); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((response) => response.json() as Promise<{ address: string | null }>)
      .then((data) => setSessionAddress(data.address))
      .catch(() => setSessionAddress(null));
  }, []);

  const shortAddress = (address: string) => `${address.slice(0, 6)}…${address.slice(-4)}`;

  const connectWallet = async (walletName: string) => {
    setWalletLoading(true); setMessage("");
    try {
      const nonceResponse = await fetch("/api/auth/nonce", { cache: "no-store" });
      const { input } = await nonceResponse.json() as { input: AptosSignInInput };
      const output = await signIn({ walletName, input });
      if (!output) throw new Error("Cüzdan girişi iptal edildi.");
      const response = await fetch("/api/auth/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ output: serializeSignInOutput(output) }) });
      const data = await response.json() as { address?: string; error?: string };
      if (!response.ok || !data.address) throw new Error(data.error || "Cüzdan doğrulanamadı.");
      setSessionAddress(data.address); setWalletOpen(false); setMessage("Aptos hesabın bağlandı.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Cüzdan bağlanamadı."); }
    finally { setWalletLoading(false); }
  };

  const signOut = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    try { disconnect(); } catch { /* Wallet may already be disconnected. */ }
    setSessionAddress(null); setMessage("Cüzdan hesabından çıkış yapıldı.");
  };

  const openUpload = () => {
    if (!sessionAddress) { setWalletOpen(true); setMessage("Müzik yüklemek için Aptos cüzdanınla giriş yap."); return; }
    setUploadOpen(true);
  };

  const play = (track: Track) => {
    if (track.id.startsWith("demo-")) { setActive(track); setPlaying(false); setMessage("Örnek parça — kendi müziğini yüklediğinde burada çalacak."); return; }
    if (active?.id === track.id) { if (playing) audioRef.current?.pause(); else audioRef.current?.play(); setPlaying(!playing); return; }
    setActive(track); setPlaying(true); setTimeout(() => audioRef.current?.play(), 0);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setLoading(true); setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const file = form.get("audio");
    const title = String(form.get("title") ?? "").trim();
    const artist = String(form.get("artist") ?? "").trim();
    try {
      if (!(file instanceof File)) throw new Error("Bir ses dosyası seçmelisin.");
      await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
        clientPayload: JSON.stringify({ title, artist }),
      });
      formElement.reset(); setFileName(""); setMessage("Parçan yayında.");
      await new Promise((resolve) => setTimeout(resolve, 700));
      await loadTracks();
      setTimeout(() => setUploadOpen(false), 900);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Yükleme başarısız."); }
    finally { setLoading(false); }
  };

  const displayTracks = tracks.length ? tracks : featured;

  return <main>
    <div className="noise" />
    <header className="nav shell"><button className="brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}><span className="brand-mark"><i /></span>Afterlight</button><nav><a href="#discover">Discover</a><a href="#new">New releases</a><a href="#about">About</a></nav><div className="wallet-actions">{sessionAddress?<button className="wallet-connected" onClick={signOut}><span className="wallet-dot"/>{shortAddress(sessionAddress)}</button>:<button className="connect-wallet" onClick={()=>setWalletOpen(true)}>Connect Aptos</button>}<button className="upload-nav" onClick={openUpload}>Upload music <span>↗</span></button></div></header>

    <section className="hero shell">
      <div className="record" aria-hidden="true"><div /><i /></div>
      <p className="eyebrow">INDEPENDENT SOUND / VOL. 01 / 2026</p>
      <h1>Music for the<br/><em>hours in between.</em></h1>
      <p className="hero-copy">A home for independent sound. Upload what you make, discover what others feel, and let the music stay a little longer.</p>
      <div className="hero-actions"><button className="primary-button" onClick={() => document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" })}>Start listening <span>↓</span></button><button className="text-button" onClick={openUpload}>Share a track <span>↗</span></button></div>
      <div className="hero-meta"><span>SCROLL TO LISTEN</span><span>PLAY IT LOUD / KEEP IT CLOSE</span></div>
    </section>

    <section className="ticker"><div>NEW MUSIC, NO NOISE <b>✦</b> UPLOAD YOUR SOUND <b>✦</b> FIND YOUR NEXT FAVORITE <b>✦</b> NEW MUSIC, NO NOISE <b>✦</b> UPLOAD YOUR SOUND <b>✦</b></div></section>

    <section className="releases shell" id="discover"><div className="section-kicker"><span>Listen now</span><span>{displayTracks.length.toString().padStart(2,"0")} tracks</span></div><div className="release-head"><h2>Fresh from<br/><em>the underground.</em></h2><p>New uploads from independent artists. Press play, stay curious, and share what deserves to travel.</p></div>
      <div className="track-list" id="new">{displayTracks.map((track,index)=><article key={track.id} className={active?.id===track.id?"track active":"track"}><button className="play-button" onClick={()=>play(track)} aria-label={`${track.title} çal`}>{active?.id===track.id&&playing?"Ⅱ":"▶"}</button><span className="track-index">{String(index+1).padStart(2,"0")}</span><div className={`cover cover-${index%4}`}><i/></div><div className="track-title"><h3>{track.title}</h3><p>{track.artist}{track.walletAddress&&<small className="creator-wallet">{shortAddress(track.walletAddress)}</small>}</p></div><span className="format">{track.mimeType.split("/").pop()?.toUpperCase()}</span><span className="date">{new Date(track.createdAt).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})}</span></article>)}</div>
      <button className="wide-upload" onClick={openUpload}><span>＋</span><div><strong>Upload from your Aptos account</strong><small>Connect, sign in and release · max 30 MB</small></div><i>↗</i></button>
    </section>

    <section className="about" id="about"><div className="shell about-inner"><p className="eyebrow">ABOUT AFTERLIGHT</p><h2>Your wallet.<br/>Your <em>sound.</em></h2><p>Your Aptos wallet is your artist account. Every release is linked to the account that signed it—no email, password or separate profile required.</p><button className="primary-button dark" onClick={openUpload}>Upload your first track <span>↗</span></button></div></section>
    <footer className="shell footer"><div className="footer-brand">Afterlight<span>®</span></div><div><span>Independent sound platform</span><span>Open to new voices</span></div><div><span>VOL. 01 — 2026</span><span>Listen differently</span></div></footer>

    {active && !active.id.startsWith("demo-") && <div className="player"><audio ref={audioRef} src={`/api/tracks/${active.id}/audio`} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} /><button onClick={()=>play(active)}>{playing?"Ⅱ":"▶"}</button><div><strong>{active.title}</strong><span>{active.artist}</span></div><div className="player-bars"><i/><i/><i/><i/><i/></div><button className="close-player" onClick={()=>{audioRef.current?.pause();setActive(null)}}>×</button></div>}
    {message && !uploadOpen && <div className="toast">{message}</div>}
    {walletOpen && <div className="modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget)setWalletOpen(false)}}><div className="wallet-modal" role="dialog" aria-modal="true" aria-labelledby="wallet-title"><button className="modal-close" onClick={()=>setWalletOpen(false)}>×</button><p className="eyebrow">APTOS ACCOUNT</p><h2 id="wallet-title">Connect your wallet.</h2><p>Choose an Aptos wallet and sign the secure login message. This signature is free and does not create a transaction.</p><div className="wallet-list">{wallets.map((wallet)=><button key={wallet.name} disabled={walletLoading} onClick={()=>connectWallet(wallet.name)}>{wallet.icon&&<img src={wallet.icon} alt=""/>}<span>{wallet.name}</span><i>↗</i></button>)}</div>{wallets.length===0&&<p className="no-wallet">No Aptos wallet detected. Install Petra, then refresh the page.</p>}{message&&<p className="form-message">{message}</p>}</div></div>}
    {uploadOpen && <div className="modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget)setUploadOpen(false)}}><div className="upload-modal" role="dialog" aria-modal="true" aria-labelledby="upload-title"><button className="modal-close" onClick={()=>setUploadOpen(false)}>×</button><p className="eyebrow">NEW RELEASE</p><h2 id="upload-title">Upload your music.</h2><p>Parçanı yükle; platformdaki herkes dinleyebilsin.</p><form onSubmit={submit}><label>Track title<input name="title" required maxLength={80} placeholder="e.g. Midnight Air" /></label><label>Artist name<input name="artist" required maxLength={80} placeholder="Your artist name" /></label><label className="file-label"><input type="file" name="audio" required accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/aac,audio/flac" onChange={(e)=>setFileName(e.target.files?.[0]?.name||"")} /><span>{fileName||"Choose an audio file"}</span><small>MP3, WAV, OGG, M4A, AAC or FLAC · max 30 MB</small></label>{message&&<p className="form-message">{message}</p>}<button className="primary-button submit-button" disabled={loading}>{loading?"Uploading…":"Release track"}<span>↗</span></button></form></div></div>}
  </main>;
}
