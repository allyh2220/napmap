import React, { useState } from "react";
import { Building2, Trees } from "lucide-react";

// The short form after the student has put the pin on the map.
export default function Suggest({ t, spot, save }) {
  const [indoor, set] = useState(true);
  return (
    <form
      className="suggestForm"
      onSubmit={(e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        if (!d.name.trim()) return;
        save({
          id: "idea-" + Date.now(),
          at: Date.now(),
          x: spot.x,
          y: spot.y,
          name: d.name.trim(),
          where: d.where?.trim() || "",
          note: d.note.trim(),
          indoor,
        });
      }}
    >
      <label>
        {t("這個地方叫什麼？", "What's it called?")}
        <input type="text" name="name" required maxLength={30} autoComplete="off" />
      </label>
      <div className="chips" role="group" aria-label={t("室內或戶外", "Indoors or outdoors")}>
        <button type="button" aria-pressed={indoor} onClick={() => set(true)}>
          <Building2 />
          {t("室內", "Indoors")}
        </button>
        <button type="button" aria-pressed={!indoor} onClick={() => set(false)}>
          <Trees />
          {t("戶外", "Outdoors")}
        </button>
      </div>
      {indoor && (
        <label>
          {t("樓層或房間（可不填）", "Floor or room (optional)")}
          <input type="text" name="where" maxLength={30} autoComplete="off" />
        </label>
      )}
      <label>
        {t("為什麼適合休息？（可不填）", "Why is it good for a nap? (optional)")}
        <textarea name="note" maxLength={200} rows={3} />
      </label>
      <button className="primary">{t("推薦這個空間", "Suggest this space")}</button>
    </form>
  );
}
