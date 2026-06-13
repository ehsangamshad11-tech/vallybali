import { useState, useEffect, useCallback } from "react";

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const IS_DEV = window.location.hostname === "localhost";
const API_BASE = IS_DEV ? "" : "";

function apiUrl(endpoint) {
  return `${API_BASE}/api${endpoint}`;
}

// ─── MOCK DATA (fallback when no live data) ───────────────────────────────────
const MOCK = {
  matches: {
    live: [
      { id: 1, league: "لیگ ملت‌های والیبال ۲۰۲۶", leagueFlag: "🌍", home: { name: "ایران", flag: "🇮🇷" }, away: { name: "برزیل", flag: "🇧🇷" }, homeSets: 2, awaySets: 1, homePoints: 18, awayPoints: 14, set: "ست ۳" },
      { id: 2, league: "PlusLiga لهستان", leagueFlag: "🇵🇱", home: { name: "ZAKSA", flag: "🏐" }, away: { name: "Jastrzębski", flag: "🏐" }, homeSets: 1, awaySets: 0, homePoints: 22, awayPoints: 19, set: "ست ۲" },
    ],
    upcoming: [
      { id: 3, league: "لیگ ملت‌های والیبال ۲۰۲۶", leagueFlag: "🌍", home: { name: "لهستان", flag: "🇵🇱" }, away: { name: "ایتالیا", flag: "🇮🇹" }, time: "۲۱:۳۰" },
      { id: 4, league: "لیگ برتر ایران", leagueFlag: "🇮🇷", home: { name: "پیکان تهران", flag: "🏐" }, away: { name: "سایپا", flag: "🏐" }, time: "۱۹:۰۰" },
      { id: 5, league: "SuperLega ایتالیا", leagueFlag: "🇮🇹", home: { name: "Trentino", flag: "🏐" }, away: { name: "Perugia", flag: "🏐" }, time: "۲۲:۰۰" },
    ],
    finished: [
      { id: 6, league: "لیگ ملت‌های والیبال ۲۰۲۶", leagueFlag: "🌍", home: { name: "فرانسه", flag: "🇫🇷" }, away: { name: "آمریکا", flag: "🇺🇸" }, homeSets: 3, awaySets: 1 },
      { id: 7, league: "لیگ ملت‌های والیبال ۲۰۲۶", leagueFlag: "🌍", home: { name: "ژاپن", flag: "🇯🇵" }, away: { name: "آرژانتین", flag: "🇦🇷" }, homeSets: 3, awaySets: 0 },
      { id: 8, league: "لیگ برتر ایران", leagueFlag: "🇮🇷", home: { name: "متین ورامین", flag: "🏐" }, away: { name: "کاله مازندران", flag: "🏐" }, homeSets: 2, awaySets: 3 },
    ]
  },
  standings: [
    { rank:1, name:"فرانسه", flag:"🇫🇷", w:8, l:1, pts:23 },
    { rank:2, name:"لهستان", flag:"🇵🇱", w:7, l:2, pts:20 },
    { rank:3, name:"ایران", flag:"🇮🇷", w:7, l:2, pts:19, highlight:true },
    { rank:4, name:"برزیل", flag:"🇧🇷", w:6, l:3, pts:17 },
    { rank:5, name:"ایتالیا", flag:"🇮🇹", w:6, l:3, pts:16 },
    { rank:6, name:"آمریکا", flag:"🇺🇸", w:5, l:4, pts:14 },
    { rank:7, name:"ژاپن", flag:"🇯🇵", w:4, l:5, pts:12 },
    { rank:8, name:"آلمان", flag:"🇩🇪", w:3, l:6, pts:9 },
    { rank:9, name:"اسلوونی", flag:"🇸🇮", w:2, l:7, pts:7 },
    { rank:10, name:"آرژانتین", flag:"🇦🇷", w:1, l:8, pts:4 },
  ],
  highlights: [
    { id:1, title:"ایران ۳-۱ لهستان - خلاصه بازی لیگ ملت‌ها", league:"لیگ ملت‌ها", time:"۲ ساعت پیش", thumb:"https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg", views:"۱۲K" },
    { id:2, title:"فرانسه ۳-۰ آمریکا - بهترین لحظات", league:"لیگ ملت‌ها", time:"۵ ساعت پیش", thumb:"https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg", views:"۸K" },
    { id:3, title:"پیکان ۳-۲ کاله - خلاصه هیجان‌انگیز", league:"لیگ برتر ایران", time:"دیروز", thumb:"https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg", views:"۵K" },
    { id:4, title:"ZAKSA vs Jastrzębski - Best Moments", league:"PlusLiga", time:"دیروز", thumb:"https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg", views:"۳K" },
  ],
  news: [
    { id:1, tag:"لیگ ملت‌ها", time:"۲ ساعت پیش", title:"ایران با پیروزی قاطع مقابل لهستان صدر جدول را حفظ کرد", summary:"تیم ملی والیبال ایران با نتیجه ۳ بر ۱ مقابل لهستان پیروز شد.", emoji:"🇮🇷" },
    { id:2, tag:"لیگ برتر", time:"۵ ساعت پیش", title:"پیکان تهران قهرمان مرحله رفت لیگ برتر شد", summary:"تیم پیکان تهران با کسب ۱۶ امتیاز از ۶ بازی موفق به قهرمانی شد.", emoji:"🏆" },
    { id:3, tag:"جهانی", time:"دیروز", title:"فرانسه همچنان در صدر جدول لیگ ملت‌های والیبال", summary:"تیم ملی فرانسه با شکست آمریکا در ست‌های ۳-۱ صدرنشینی خود را حفظ کرد.", emoji:"🇫🇷" },
    { id:4, tag:"نقل‌وانتقالات", time:"دیروز", title:"ستاره والیبال ایران به لیگ ایتالیا پیوست", summary:"یکی از بازیکنان شاخص تیم ملی ایران قرارداد خود را با باشگاه ایتالیایی امضا کرد.", emoji:"✍️" },
    { id:5, tag:"CEV", time:"۲ روز پیش", title:"قرعه‌کشی یک‌چهارم نهایی لیگ قهرمانان اروپا انجام شد", summary:"تیم‌های برتر اروپا حریفان خود در مرحله حذفی را شناختند.", emoji:"🇪🇺" },
    { id:6, tag:"لیگ ملت‌ها", time:"۳ روز پیش", title:"برزیل با شکست آلمان به صعود امیدوار ماند", summary:"تیم برزیل در بازی حساس مقابل آلمان با نتیجه ۳-۰ پیروز شد.", emoji:"🇧🇷" },
  ]
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function f(n) {
  if (n == null) return "—";
  return String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function formatTime(s) {
  if (!s) return "";
  try {
    const d = new Date(s);
    return f(`${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`);
  } catch { return ""; }
}

function getStatus(m) {
  const s = (m.status || "").toLowerCase();
  if (["inprogress","live","1st set","2nd set","3rd set","4th set","5th set"].some(x => s.includes(x))) return "live";
  if (["finished","ended","ft","completed"].some(x => s.includes(x))) return "finished";
  return "upcoming";
}

function parseMatches(raw) {
  if (!raw || !Array.isArray(raw)) return { live: [], upcoming: [], finished: [] };
  const live = [], upcoming = [], finished = [];
  raw.forEach(m => {
    const st = getStatus(m);
    const home = m.homeTeam || m.home_team || {};
    const away = m.awayTeam || m.away_team || {};
    const score = m.score || {};
    const parsed = {
      id: m.id,
      league: (m.league?.name || m.leagueName || m.tournament || "والیبال").slice(0,40),
      leagueFlag: "🏐",
      home: { name: home.name || "میزبان", flag: "🏐", logo: home.logo },
      away: { name: away.name || "مهمان", flag: "🏐", logo: away.logo },
      homeSets: score.home ?? score.homeScore ?? null,
      awaySets: score.away ?? score.awayScore ?? null,
      homePoints: m.homePoints ?? m.currentSetScore?.home ?? null,
      awayPoints: m.awayPoints ?? m.currentSetScore?.away ?? null,
      set: m.currentSet || m.set || "",
      time: formatTime(m.date || m.startTime || m.datetime),
      status: m.status,
    };
    if (st === "live") live.push(parsed);
    else if (st === "finished") finished.push(parsed);
    else upcoming.push(parsed);
  });
  return { live, upcoming, finished };
}

// ─── API CALLS ────────────────────────────────────────────────────────────────
async function fetchMatches() {
  try {
    const res = await fetch(apiUrl(`/matches?date=${todayStr()}`));
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    const arr = Array.isArray(data) ? data : (data.data || []);
    if (!arr.length) return null;
    return parseMatches(arr);
  } catch { return null; }
}

async function fetchStandings() {
  try {
    const res = await fetch(apiUrl(`/standings?leagueId=1`));
    if (!res.ok) throw new Error();
    const data = await res.json();
    const arr = Array.isArray(data) ? data : (data.data || data.standings || []);
    if (!arr.length) return null;
    return arr.map((t, i) => ({
      rank: t.position || i + 1,
      name: t.team?.name || t.name || `تیم ${i+1}`,
      flag: "🏐",
      logo: t.team?.logo || t.logo,
      w: t.won || t.wins || 0,
      l: t.lost || t.losses || 0,
      pts: t.points || t.pts || 0,
      highlight: (t.team?.name || t.name || "").toLowerCase().includes("iran"),
    }));
  } catch { return null; }
}

async function fetchHighlights() {
  try {
    const res = await fetch(apiUrl(`/highlights?date=${todayStr()}`));
    if (!res.ok) throw new Error();
    const data = await res.json();
    const arr = Array.isArray(data) ? data : (data.data || []);
    if (!arr.length) return null;
    return arr.slice(0, 10).map(h => ({
      id: h.id,
      title: h.title || h.name || "خلاصه بازی",
      league: h.league?.name || h.competition || "والیبال",
      time: h.date || "اخیر",
      thumb: h.thumbnail || h.image || h.thumb || null,
      url: h.url || h.videoUrl || null,
      views: null,
    }));
  } catch { return null; }
}

// ─── STYLE TOKENS ────────────────────────────────────────────────────────────
const C = {
  blue: "#1A6FE8", blueLight: "#EBF2FE", dark: "#0F1923",
  text: "#1A2332", sub: "#7A8FA6", bg: "#F5F7FA", white: "#FFFFFF",
  live: "#E8341A", liveBg: "#FEF0ED", border: "#EEF1F5",
  green: "#16A34A", greenBg: "#F0FDF4",
};

// ─── UI COMPONENTS ────────────────────────────────────────────────────────────
function LiveBadge() {
  return (
    <span style={{ background: C.liveBg, color: C.live, fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 20, display: "inline-flex", alignItems: "center", gap: 5 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: C.live, display: "inline-block", animation: "blink 1s infinite" }} />زنده
    </span>
  );
}

function SecTitle({ children, right }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px 10px" }}>
      <span style={{ fontSize: 14, fontWeight: 800, color: C.dark }}>{children}</span>
      {right && <span style={{ fontSize: 12, color: C.blue, fontWeight: 600, cursor: "pointer" }}>{right}</span>}
    </div>
  );
}

function TeamFlag({ m, side }) {
  const team = side === "home" ? m.home : m.away;
  if (team.logo) return <img src={team.logo} alt="" style={{ width: 26, height: 26, borderRadius: "50%", objectFit: "contain", background: C.bg }} onError={e => { e.target.style.display="none"; }} />;
  return <span style={{ fontSize: 22 }}>{team.flag}</span>;
}

function LiveCard({ m }) {
  const hw = m.homeSets > m.awaySets;
  return (
    <div style={{ background: C.white, margin: "0 16px 10px", borderRadius: 18, border: `1.5px solid rgba(232,52,26,0.2)`, overflow: "hidden", boxShadow: "0 2px 12px rgba(232,52,26,0.06)" }}>
      <div style={{ padding: "12px 16px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, color: C.sub }}>{m.leagueFlag} {m.league}{m.set ? ` · ${m.set}` : ""}</span>
        <LiveBadge />
      </div>
      <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        {[{side:"home",win:hw},{side:"away",win:!hw}].map(({side,win}) => {
          const team = m[side];
          const sets = side==="home" ? m.homeSets : m.awaySets;
          const pts = side==="home" ? m.homePoints : m.awayPoints;
          return (
            <div key={side} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <TeamFlag m={m} side={side} />
                <span style={{ fontSize: 15, fontWeight: win ? 700 : 500, color: win ? C.dark : "#9BA8B5" }}>{team.name}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {pts != null && <span style={{ fontSize: 11, fontWeight: 600, color: C.blue, background: C.blueLight, padding: "2px 8px", borderRadius: 6 }}>{f(pts)}</span>}
                <span style={{ fontSize: 26, fontWeight: 900, color: win ? C.dark : "#C5CDD6", minWidth: 20, textAlign: "center" }}>{f(sets)}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ height: 1, background: C.border, margin: "0 16px" }} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "12px 16px", fontSize: 13, fontWeight: 600, color: C.blue, cursor: "pointer" }}>
        <div style={{ width: 28, height: 28, background: C.blue, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 11 }}>▶</div>
        پخش زنده را تماشا کن
      </div>
    </div>
  );
}

function UpcomingCard({ m }) {
  return (
    <div style={{ background: C.white, margin: "0 16px 10px", borderRadius: 18, border: `1px solid ${C.border}`, overflow: "hidden" }}>
      <div style={{ padding: "10px 16px 0", display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, color: C.sub }}>{m.leagueFlag} {m.league}</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: C.blue, background: C.blueLight, padding: "2px 10px", borderRadius: 20 }}>{m.time || "امروز"}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", padding: "14px 20px" }}>
        {["home","away"].map((side, i) => {
          const team = m[side];
          return (
            <div key={side} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              {team.logo ? <img src={team.logo} alt="" style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "contain", background: C.bg }} /> : <span style={{ fontSize: 32 }}>{team.flag}</span>}
              <span style={{ fontSize: 13, fontWeight: 700, color: C.dark, textAlign: "center" }}>{team.name}</span>
            </div>
          );
        })}
      </div>
      <div style={{ textAlign: "center", paddingBottom: 14, fontSize: 13, fontWeight: 800, color: C.blue }}>{m.time || "—"}</div>
    </div>
  );
}

function FinishedCard({ m }) {
  const hw = m.homeSets > m.awaySets;
  return (
    <div style={{ background: C.white, margin: "0 16px 10px", borderRadius: 18, border: `1px solid ${C.border}`, overflow: "hidden" }}>
      <div style={{ padding: "10px 16px 0", display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, color: C.sub }}>{m.leagueFlag} {m.league}</span>
        <span style={{ fontSize: 10, fontWeight: 600, color: C.green, background: C.greenBg, padding: "2px 9px", borderRadius: 20 }}>پایان یافت</span>
      </div>
      <div style={{ padding: "10px 16px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
        {[{side:"home",win:hw},{side:"away",win:!hw}].map(({side,win}) => {
          const team = m[side];
          const sets = side==="home" ? m.homeSets : m.awaySets;
          return (
            <div key={side} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <TeamFlag m={m} side={side} />
                <span style={{ fontSize: 14, fontWeight: win?700:500, color: win?C.dark:"#9BA8B5" }}>{team.name}</span>
                {win && <span style={{ fontSize: 9, color: C.green, fontWeight: 700 }}>برنده</span>}
              </div>
              <span style={{ fontSize: 24, fontWeight: 900, color: win?C.dark:"#C5CDD6" }}>{f(sets)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function HighlightCard({ h }) {
  return (
    <div style={{ background: C.white, margin: "0 16px 10px", borderRadius: 18, border: `1px solid ${C.border}`, overflow: "hidden", cursor: "pointer" }}
      onClick={() => h.url && window.open(h.url, "_blank")}>
      <div style={{ position: "relative", background: "#0F1923", aspectRatio: "16/9" }}>
        {h.thumb ? (
          <img src={h.thumb} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }} />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>🏐</div>
        )}
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 44, height: 44, background: "rgba(26,111,232,0.9)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 18 }}>▶</div>
        </div>
        <div style={{ position: "absolute", bottom: 8, right: 10, background: "rgba(0,0,0,0.7)", color: "white", fontSize: 10, fontWeight: 600, padding: "2px 7px", borderRadius: 6 }}>
          {h.league}
        </div>
      </div>
      <div style={{ padding: "12px 14px" }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: C.dark, lineHeight: 1.5, marginBottom: 4 }}>{h.title}</p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 11, color: C.sub }}>{h.time}</span>
          {h.views && <span style={{ fontSize: 11, color: C.sub }}>{h.views} بازدید</span>}
        </div>
      </div>
    </div>
  );
}

function NewsCard({ n }) {
  return (
    <div style={{ background: C.white, margin: "0 16px 10px", borderRadius: 18, border: `1px solid ${C.border}`, overflow: "hidden", cursor: "pointer" }}>
      <div style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: C.blue, background: C.blueLight, padding: "2px 9px", borderRadius: 20 }}>{n.tag}</span>
          <span style={{ fontSize: 11, color: C.sub }}>{n.time}</span>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <span style={{ fontSize: 28, lineHeight: 1 }}>{n.emoji}</span>
          <div>
            <p style={{ fontSize: 14, fontWeight: 700, color: C.dark, lineHeight: 1.5, marginBottom: 5 }}>{n.title}</p>
            <p style={{ fontSize: 12, color: C.sub, lineHeight: 1.6 }}>{n.summary}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div style={{ padding: "8px 0" }}>
      {[1,2,3].map(i => (
        <div key={i} style={{ background: C.white, margin: "0 16px 10px", borderRadius: 18, border: `1px solid ${C.border}`, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          {[40,65,65].map((w,j) => (
            <div key={j} style={{ height: 12, width: `${w}%`, borderRadius: 6, background: "linear-gradient(90deg,#E8EDF3 25%,#f5f5f5 50%,#E8EDF3 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }} />
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── TABS ─────────────────────────────────────────────────────────────────────
function MatchesTab({ data, loading, reload }) {
  const [filter, setFilter] = useState("all");
  if (loading) return <Skeleton />;
  const { live, upcoming, finished } = data;
  const total = live.length + upcoming.length + finished.length;
  const tabs = [
    { k:"all", label:`همه (${f(total)})` },
    { k:"live", label:`🔴 زنده (${f(live.length)})` },
    { k:"upcoming", label:`امروز (${f(upcoming.length)})` },
    { k:"finished", label:`پایان‌یافته (${f(finished.length)})` },
  ];
  return (
    <>
      <div style={{ background: C.white, borderBottom: `1px solid ${C.border}`, padding: "0 20px", display: "flex", gap: 2, overflowX: "auto" }}>
        {tabs.map(t => (
          <div key={t.k} onClick={() => setFilter(t.k)}
            style={{ padding: "10px 12px", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap", cursor: "pointer", color: filter===t.k?C.blue:C.sub, borderBottom: filter===t.k?`2px solid ${C.blue}`:"2px solid transparent", transition:"all .15s" }}>
            {t.label}
          </div>
        ))}
      </div>
      <div>
        {(filter==="all"||filter==="live") && live.length>0 && <><SecTitle right="همه">بازی‌های جاری <LiveBadge /></SecTitle>{live.map(m=><LiveCard key={m.id} m={m}/>)}</>}
        {(filter==="all"||filter==="upcoming") && upcoming.length>0 && <><SecTitle right="همه">بازی‌های امروز</SecTitle>{upcoming.map(m=><UpcomingCard key={m.id} m={m}/>)}</>}
        {(filter==="all"||filter==="finished") && finished.length>0 && <><SecTitle>پایان یافته</SecTitle>{finished.map(m=><FinishedCard key={m.id} m={m}/>)}</>}
        {total===0 && <div style={{ textAlign:"center", padding:"50px 20px", color:C.sub }}><div style={{fontSize:44,marginBottom:10}}>🏐</div><p style={{fontSize:13}}>امروز بازی‌ای نیست<br/><small>فردا دوباره چک کن!</small></p></div>}
        <div style={{ textAlign:"center", padding:"8px 0 4px", fontSize:11, color:"#ccc" }}>آپدیت خودکار هر ۳۰ ثانیه · <span style={{color:C.blue,cursor:"pointer"}} onClick={reload}>بروزرسانی</span></div>
      </div>
    </>
  );
}

function StandingsTab({ data, loading }) {
  if (loading) return <Skeleton />;
  return (
    <>
      <SecTitle>🏆 لیگ ملت‌های والیبال ۲۰۲۶</SecTitle>
      <div style={{ margin:"0 16px 16px", borderRadius:18, border:`1px solid ${C.border}`, overflow:"hidden", background:C.white }}>
        <div style={{ display:"flex", alignItems:"center", padding:"10px 16px", background:"#F8FAFC", borderBottom:`1px solid ${C.border}` }}>
          {["#","تیم","","B","W","L","PTS"].map((h,i) => (
            <span key={i} style={{ fontSize:11, color:i===6?C.blue:C.sub, fontWeight:700, width:i===0?24:i===1?0:i===2?8:i===6?36:28, flex:i===1?1:undefined, textAlign:i>2?"center":undefined }}>{h}</span>
          ))}
        </div>
        {data.map((t, i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", padding:"11px 16px", borderBottom:i<data.length-1?`1px solid #F0F4F8`:"none", background:t.highlight?C.blueLight:C.white }}>
            <span style={{ width:24, fontSize:13, fontWeight:700, color:i===0?"#F5A623":i===1?"#8E9BAA":i===2?"#CD7F32":C.sub }}>{i<3?["🥇","🥈","🥉"][i]:f(t.rank)}</span>
            <div style={{ flex:1, display:"flex", alignItems:"center", gap:8 }}>
              {t.logo ? <img src={t.logo} alt="" style={{width:22,height:22,borderRadius:"50%",objectFit:"contain"}} /> : <span style={{fontSize:20}}>{t.flag}</span>}
              <span style={{ fontSize:13, fontWeight:t.highlight?800:600, color:t.highlight?C.blue:C.dark }}>{t.name}</span>
              {t.highlight && <span style={{ fontSize:9, fontWeight:700, color:C.blue, background:"#D1E8FF", padding:"1px 5px", borderRadius:6 }}>ایران</span>}
            </div>
            <span style={{width:28,textAlign:"center",fontSize:12,color:C.sub}}>{f(t.w+t.l)}</span>
            <span style={{width:28,textAlign:"center",fontSize:12,color:C.green,fontWeight:600}}>{f(t.w)}</span>
            <span style={{width:28,textAlign:"center",fontSize:12,color:C.live,fontWeight:600}}>{f(t.l)}</span>
            <span style={{width:36,textAlign:"center",fontSize:14,fontWeight:900,color:C.blue}}>{f(t.pts)}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function HighlightsTab({ data, news, loading }) {
  const [view, setView] = useState("highlights");
  if (loading) return <Skeleton />;
  return (
    <>
      <div style={{ background:C.white, borderBottom:`1px solid ${C.border}`, padding:"0 20px", display:"flex", gap:4 }}>
        {[{k:"highlights",l:"🎬 خلاصه بازی‌ها"},{k:"news",l:"📰 اخبار"}].map(t => (
          <div key={t.k} onClick={()=>setView(t.k)}
            style={{ padding:"10px 14px", fontSize:13, fontWeight:600, cursor:"pointer", color:view===t.k?C.blue:C.sub, borderBottom:view===t.k?`2px solid ${C.blue}`:"2px solid transparent" }}>
            {t.l}
          </div>
        ))}
      </div>
      <div style={{ paddingTop:4 }}>
        {view==="highlights" && (
          <>
            <SecTitle>🎬 خلاصه بازی‌ها</SecTitle>
            {data.map(h => <HighlightCard key={h.id} h={h} />)}
          </>
        )}
        {view==="news" && (
          <>
            <SecTitle>📰 آخرین اخبار</SecTitle>
            {news.map(n => <NewsCard key={n.id} n={n} />)}
          </>
        )}
      </div>
    </>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [nav, setNav] = useState("matches");
  const [matchData, setMatchData] = useState(MOCK.matches);
  const [standings, setStandings] = useState(MOCK.standings);
  const [highlights, setHighlights] = useState(MOCK.highlights);
  const [loadingM, setLoadingM] = useState(true);
  const [loadingS, setLoadingS] = useState(false);
  const [loadingH, setLoadingH] = useState(false);

  const loadMatches = useCallback(async () => {
    setLoadingM(true);
    const data = await fetchMatches();
    if (data) setMatchData(data);
    else setMatchData(MOCK.matches);
    setLoadingM(false);
  }, []);

  const loadStandings = useCallback(async () => {
    setLoadingS(true);
    const data = await fetchStandings();
    if (data) setStandings(data);
    setLoadingS(false);
  }, []);

  const loadHighlights = useCallback(async () => {
    setLoadingH(true);
    const data = await fetchHighlights();
    if (data) setHighlights(data);
    setLoadingH(false);
  }, []);

  useEffect(() => { loadMatches(); }, []);
  useEffect(() => { const t = setInterval(loadMatches, 30000); return () => clearInterval(t); }, []);
  useEffect(() => { if (nav==="standings") loadStandings(); }, [nav]);
  useEffect(() => { if (nav==="highlights") loadHighlights(); }, [nav]);

  const liveCount = matchData.live.length;
  const navItems = [
    { key:"matches", icon:"🏐", label:"نتایج", badge: liveCount>0?liveCount:null },
    { key:"standings", icon:"🏆", label:"جداول" },
    { key:"highlights", icon:"🎬", label:"خلاصه" },
    { key:"profile", icon:"👤", label:"من" },
  ];

  return (
    <div style={{ fontFamily:"'Vazirmatn',sans-serif", background:C.bg, minHeight:"100vh", maxWidth:430, margin:"0 auto", direction:"rtl" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800;900&display=swap');
        @keyframes blink{0%,100%{opacity:1}50%{opacity:.15}}
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
        ::-webkit-scrollbar{display:none}
      `}</style>

      {/* Header */}
      <div style={{ background:C.white, padding:"16px 20px 12px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100, borderBottom:`1px solid ${C.border}` }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="17" fill="#1A6FE8"/>
            <path d="M18 1C18 1 10 9 10 18C10 27 18 35 18 35" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none"/>
            <path d="M18 1C18 1 26 9 26 18C26 27 18 35 18 35" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none"/>
            <path d="M1 18C1 18 9 10 18 10C27 10 35 18 35 18" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".55"/>
          </svg>
          <span style={{ fontSize:21, fontWeight:900, color:C.dark, letterSpacing:-0.5 }}>
            والیبال<span style={{color:C.blue}}>ی</span>
          </span>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <div onClick={loadMatches} style={{ background:"#F0F4F8", borderRadius:"50%", width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, cursor:"pointer" }}>🔄</div>
          <div style={{ background:"#F0F4F8", borderRadius:"50%", width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, cursor:"pointer", position:"relative" }}>
            🔔
            {liveCount>0 && <span style={{ position:"absolute", top:6, right:6, width:8, height:8, background:C.live, borderRadius:"50%", border:"2px solid #fff" }} />}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ paddingBottom:90 }}>
        {nav==="matches" && <MatchesTab data={matchData} loading={loadingM} reload={loadMatches} />}
        {nav==="standings" && <StandingsTab data={standings} loading={loadingS} />}
        {nav==="highlights" && <HighlightsTab data={highlights} news={MOCK.news} loading={loadingH} />}
        {nav==="profile" && (
          <div style={{ textAlign:"center", padding:"60px 20px", color:C.sub }}>
            <div style={{fontSize:52,marginBottom:12}}>👤</div>
            <p style={{fontSize:16,fontWeight:700,color:C.dark,marginBottom:6}}>به زودی</p>
            <p style={{fontSize:13}}>پروفایل کاربری در نسخه بعدی اضافه می‌شود</p>
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <div style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:430, background:C.white, borderTop:`1px solid ${C.border}`, display:"flex", padding:"10px 0 24px", zIndex:100 }}>
        {navItems.map(n => (
          <div key={n.key} onClick={() => setNav(n.key)} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4, cursor:"pointer", position:"relative" }}>
            <span style={{fontSize:22}}>{n.icon}</span>
            <span style={{ fontSize:10, fontWeight:nav===n.key?700:500, color:nav===n.key?C.blue:C.sub }}>{n.label}</span>
            {nav===n.key && <div style={{width:4,height:4,borderRadius:"50%",background:C.blue}}/>}
            {n.badge && <span style={{ position:"absolute", top:0, right:"20%", background:C.live, color:"white", fontSize:9, fontWeight:700, padding:"1px 4px", borderRadius:8, minWidth:14, textAlign:"center" }}>{n.badge}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
