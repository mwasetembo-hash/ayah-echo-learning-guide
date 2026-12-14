import { ExternalLink, Music, Play, X } from "lucide-react";
import { useState } from "react";

const COLLECTIONS = [
  { name: "Awakening25 · Top 25 Maher Zain songs", embed: "dSjVPh2gy-E", url: "https://www.youtube.com/watch?v=dSjVPh2gy-E" },
  { name: "Maher Zain · Channel uploads", embed: "videoseries?list=UUMBXjVFU51CJ047U1Wp3JKQ", url: "https://www.youtube.com/@maherzain/videos" },
  { name: "Awakening Records · Channel uploads", embed: "videoseries?list=UUBq5hp6DvwWam2XOXw6lYJA", url: "https://www.youtube.com/@awakeningrecords/videos" },
] as const;

export function MusicLibrary({ onStart }: { onStart: () => void }) {
  const [selected, setSelected] = useState(0);
  const [started, setStarted] = useState(false);
  const collection = COLLECTIONS[selected] ?? COLLECTIONS[0];
  return <section className="extras-section music-section" id="music" aria-labelledby="music-title">
    <div className="extras-heading"><div><span className="section-kicker"><Music size={14} /> A moment to listen</span><h2 id="music-title">Maher Zain &amp; Awakening.</h2></div><span className="network-tag">OFFICIAL YOUTUBE SOURCES</span></div>
    <p>Listen here through the official YouTube player, with its video and playback controls visible.</p>
    <label className="music-choice">Choose a collection<select value={selected} onChange={(event) => { setSelected(Number(event.target.value)); setStarted(false); }}>{COLLECTIONS.map((item, index) => <option key={item.embed} value={index}>{item.name}</option>)}</select></label>
    <div className="music-player">
      {started ? <iframe key={collection.embed} title={collection.name} src={`https://www.youtube-nocookie.com/embed/${collection.embed}`} width="800" height="450" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /> : <div className="music-cover"><Music size={34} /><h3>{collection.name}</h3><button className="button-primary" type="button" onClick={() => { onStart(); setStarted(true); }}><Play size={16} />Load YouTube player</button><small>Loading connects to YouTube. Then press play in the player.</small></div>}
    </div>
    <div className="music-links"><a href={collection.url} target="_blank" rel="noopener noreferrer">Open collection on YouTube <ExternalLink size={14} /></a>{started ? <button type="button" onClick={() => setStarted(false)}><X size={14} />Close music player</button> : null}</div>
    <p className="extras-note">Channel collections include the channels’ available uploads, not a verified complete song catalogue. Some videos may require opening YouTube. Audio-only, downloads, and background playback are not provided by these embeds; a separate audio library requires licensed audio files.</p>
  </section>;
}