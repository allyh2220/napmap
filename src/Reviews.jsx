import React, { useState } from "react";
import {
  ThumbsUp,
  Star,
  ChevronRight,
  MessageCircle,
  PenLine,
} from "lucide-react";
import { feelings } from "./Visit.jsx";
import "./reviews.css";

const examples = {
  "a004-5117": [
    [
      5, 0,
      "兩堂課中間只有十分鐘，在一樓坐一下剛剛好，省了等電梯的時間。",
      "I had ten minutes between classes. Staying on the first floor saved me the elevator wait.",
    ],
  ],
  "a004-5118": [
    [
      4, 0,
      "空堂時很安靜，翻完一章筆記還有時間閉目養神。記得先看下一堂課幾點開始。",
      "It was quiet between classes. I reviewed a chapter and rested my eyes. Check when the next class starts.",
    ],
  ],
  "a004-5152": [
    [
      5, 0,
      "午休時幾乎沒人說話，趴著睡了二十分鐘，醒來精神好多了。",
      "It was almost silent at lunch. I felt much better after a twenty-minute nap at my desk.",
    ],
  ],
  "a004-5153": [
    [
      4, 0,
      "有人在準備報告，偶爾會聽到討論聲。整理筆記還可以，想睡覺的話我會帶耳塞。",
      "I could hear a group rehearsing a presentation. Fine for sorting notes, but I’d bring earplugs for a nap.",
    ],
  ],
  "a004-5155": [
    [
      4, 0,
      "冷氣吹久了有點涼，還好有帶外套。下午在這裡改簡報很舒服。",
      "It got a little chilly, so I was glad I had my jacket. A comfortable spot to edit slides in the afternoon.",
    ],
  ],
  "a004-5156": [
    [
      5, 0,
      "大家都在安靜做自己的事，我把手機調成靜音，總算讀完那篇論文了。",
      "Everyone was working quietly. I silenced my phone and finally finished reading that paper.",
    ],
  ],
  "a004-5157": [
    [
      5, 0,
      "下午來小睡了一會兒，連走廊的聲音都很少聽到。用震動鬧鐘就能安心休息。",
      "I barely heard the hallway during my afternoon nap. A vibrating alarm helped me relax without disturbing anyone.",
    ],
  ],
  "a004-6.5": [
    [
      5,
      12,
      "下午來寫作業，靠裡面的座位比較少人走動，很容易專心。",
      "I got a lot done in the afternoon. The inner seats had less foot traffic.",
    ],
    [
      4,
      7,
      "冷氣有點強，想休息久一點的話可以帶件薄外套。",
      "The AC felt strong. Bring a light jacket for a longer break.",
    ],
    [
      5,
      3,
      "上完課來坐了十五分鐘，剛好能讓眼睛休息一下。",
      "A fifteen-minute break here after class was just right for resting my eyes.",
    ],
  ],
  "a004-open": [
    [
      5,
      6,
      "人少時沙發很舒服，午休前記得先看看有沒有活動。",
      "The sofa is comfortable when quiet. Check for events first.",
    ],
    [
      4,
      3,
      "下課時聊天聲比較多，適合短暫歇腳。",
      "A good quick stop, though it gets chatty after class.",
    ],
  ],
  "hr-07": [
    [
      5,
      4,
      "我喜歡下午來樹下吹風，記得帶防蚊液。",
      "I like the afternoon breeze under the tree. Bring mosquito repellent.",
    ],
  ],
};
export function reviewData(data, s, t, cloud) {
  const entries = data.reports
    .filter((r) => r.id === s.id && !r.safety)
    .map((r) => ({ ...r, key: r.reviewId || r.id + "@" + r.at }));
  const demos = (examples[s.id] || []).map(([score, votes, zh, en], i) => ({
    key: s.id + "-demo-" + i,
    score,
    votes,
    note: t(zh, en),
    demo: true,
    at: "2026-12-" + (12 + i) + "T06:00:00Z",
  }));
  const shared = (cloud.snapshot?.reviews || []).filter(r=>r.id===s.id).map(r=>({...r,shared:true}));
  const items = [...shared,...entries, ...demos].map((r) => cloud.snapshot && (r.shared || r.demo) ? {
    ...r, liked:!!cloud.snapshot.likes[r.key]?.[1],
    total:(r.votes||0)+(cloud.snapshot.likes[r.key]?.[0]||0),
  } : ({
    ...r,
    liked: !!data.likes?.[r.key],
    total: (r.votes || 0) + Number(!!data.likes?.[r.key]),
  }));
  const scored = items.filter((r) => r.score);
  const average = scored.length
    ? (scored.reduce((n, r) => n + r.score, 0) / scored.length).toFixed(1)
    : null;
  return { items, average, cloud };
}
export function ReviewLink({ review, s, t, open }) {
  return (
    <button className="rating" onClick={() => open("reviews")}>
      <Star fill="currentColor" />
      {review.average ?? s.score} ·{" "}
      {review.average
        ? t(review.items.length + " 則評價", review.items.length === 1 ? "1 review" : review.items.length + " reviews")
        : t("模擬評分", "Demo rating")}
      <ChevronRight />
    </button>
  );
}
export function Reviews({ review, s, t, open, vote, post, preview = false }) {
  const [recent, sort] = useState(false);
  const [writing, write] = useState(false);
  const [score, rate] = useState(0);
  const [note, type] = useState("");
  const [publish, setPublish] = useState(false);
  const [busy, wait] = useState(false);
  const [sent, confirm] = useState(false);
  const ordered = [...review.items].sort(
    (a, b) =>
      (recent ? 0 : b.total - a.total) || Date.parse(b.at) - Date.parse(a.at),
  );
  return (
    <div className="reviews">
      {preview ? (
        <button className="reviewHeading" onClick={() => open("reviews")}>
          <MessageCircle />
          {t("學生評價與回報", "Student reviews")}
          <small>
            {t("查看全部", "See all")} ({ordered.length})
          </small>
          <ChevronRight />
        </button>
      ) : (
        <>
          <h3>{t(...s.name)}</h3>
          <div className="reviewSummary">
            <Star fill="currentColor" />
            {review.average ?? "—"} / 5{" "}
            <small>
              {review.cloud.snapshot ? t(ordered.length+" 則 · 已連線",ordered.length+" · Online") : t(
                "共 " + ordered.length + " 則 · 僅本機",
                ordered.length === 1 ? "1 entry · Local only" : ordered.length + " entries · Local only",
              )}
            </small>
          </div>
          <button
            className="primary compose"
            onClick={() => {
              write(!writing);
              confirm(false);
            }}
          >
            <PenLine />
            {writing ? t("收起", "Cancel") : t("寫評價", "Write a review")}
          </button>
          {writing && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!score && !note.trim()) return;
                if (busy || (publish && !score)) return;
                wait(true);
                const ok = await post({
                  id: s.id,
                  reviewId: crypto.randomUUID?.() ?? Date.now().toString(),
                  at: new Date().toISOString(),
                  comment: true,
                  score: score || null,
                  note: note.trim(),
                },publish);
                wait(false);
                if(publish && !ok) return confirm("error");
                type("");
                rate(0);
                write(false);
                sort(true);
                confirm(publish ? "public" : "local");
                setPublish(false);
              }}
            >
              <div className="reviewStars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    aria-label={n + " ★"}
                    aria-pressed={score === n}
                    onClick={() => rate(n === score ? 0 : n)}
                  >
                    <Star fill={score >= n ? "currentColor" : "none"} />
                  </button>
                ))}
              </div>
              <label>
                {t("分享使用心得", "Share your experience")}
                <textarea
                  name="comment"
                  maxLength={300}
                  rows={3}
                  value={note}
                  onChange={(e) => type(e.target.value)}
                  placeholder={t(
                    "例如哪個位置比較安靜？",
                    "Which seats were quieter?",
                  )}
                />
              </label>
              {(review.cloud.snapshot || publish) && <label>
                <input type="checkbox" checked={publish} onChange={e=>setPublish(e.target.checked)}/>
                {t("匿名公開星等與留言（須選星等，請勿填個資）","Publish anonymously with stars. Omit personal information.")}
              </label>}
              <button disabled={busy || (publish ? !score : !score && !note.trim())} className="primary">
                {t("儲存評價", "Save review")}
              </button>
            </form>
          )}
          {sent && (
            <p role="status">
              {sent==="error" ? t("未確認發布，請先重新整理查看","Unable to confirm. Refresh to check.") : sent==="public" ? t("已公開","Published") : t("已儲存在此瀏覽器", "Saved in this browser")}
            </p>
          )}
          <div className="tabs">
            {[t("最有幫助", "Most helpful"), t("最新", "Newest")].map(
              (v, i) => (
                <button
                  key={i}
                  className={recent === !!i ? "chosen" : ""}
                  onClick={() => {
                    sort(!!i);
                    confirm(false);
                  }}
                >
                  {v}
                </button>
              ),
            )}
          </div>
        </>
      )}
      {!ordered.length && (
        <p>
          {t(
            "尚無評價，分享你的休息體驗吧。",
            "Be the first to leave a review.",
          )}
        </p>
      )}
      {ordered.slice(0, preview ? 2 : undefined).map((r) => (
        <div className="reviewItem" key={r.key}>
          <small>
            {r.shared ? t("公開評價","Public review") : r.demo
              ? t("模擬留言", "Demo review")
              : r.comment
                ? t("我的留言", "My comment")
                : r.survey
                  ? t("離場回饋", "Exit feedback")
                  : t("學生回報", "Student report")}{" "}
            ·{" "}
            {new Date(r.at).toLocaleString(t("zh-TW", "en-US"), {
              dateStyle: "short",
              timeStyle: "short",
            })}
          </small>
          <b>
            {r.score ? r.score + " ★" : ""}
            {r.feel ? (r.score ? " · " : "") + feelings(t)[r.feel - 1] : ""}
          </b>
          {r.note && <p>{r.note}</p>}
          {!r.survey && !r.comment && !r.demo && r.free != null && (
            <small>
              {t("回報時空位 ", "Free at report time: ")}
              {r.free} / {r.seats ?? "?"}
            </small>
          )}
          <button
            className="helpful"
            aria-pressed={r.liked}
            onClick={() => vote(r.key)}
          >
            <ThumbsUp />
            {t("有幫助", "Helpful")} {r.total}
          </button>
        </div>
      ))}
      {preview && (
        <button className="compose" onClick={() => open("reviews")}>
          {t("查看全部與寫評價", "All reviews & comments")} →
        </button>
      )}
    </div>
  );
}
