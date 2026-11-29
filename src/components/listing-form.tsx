"use client";

import { useActionState, useState } from "react";
import { createListingAction, type FormState } from "@/app/actions";
import { CATEGORIES, URGENCIES } from "@/lib/constants";
import { LocationPicker } from "@/components/location-picker";
import { MediaUploader } from "@/components/media-uploader";

const initial: FormState = {};

export function ListingForm({
  userId,
  defaultCity = "İstanbul",
  defaultDistrict = "",
  defaultNeighborhood = "",
}: {
  userId: number;
  defaultCity?: string;
  defaultDistrict?: string;
  defaultNeighborhood?: string;
}) {
  const [state, formAction, pending] = useActionState(createListingAction, initial);
  const [category, setCategory] = useState("market");
  const [type, setType] = useState("ihtiyac");
  const [urgency, setUrgency] = useState("normal");
  const [uploading, setUploading] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      {state.error && (
        <p className="rounded-xl border border-clay/30 bg-[#fdece7] px-3 py-2 text-[0.82rem] font-medium text-clay">
          {state.error}
        </p>
      )}

      <fieldset>
        <legend className="field-label">İlan türü</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            {
              value: "ihtiyac",
              title: "İhtiyacım var",
              description: "Komşularımdan destek istiyorum.",
              emoji: "🤲",
            },
            {
              value: "bagis",
              title: "Elimde fazlası var",
              description: "Komşuma bağışlamak istiyorum.",
              emoji: "🎁",
            },
          ].map((option) => (
            <label
              key={option.value}
              className="cursor-pointer rounded-2xl border border-black/12 bg-white/70 p-3.5 transition has-checked:border-forest has-checked:bg-mint"
            >
              <input
                type="radio"
                name="type"
                value={option.value}
                checked={type === option.value}
                onChange={() => setType(option.value)}
                className="sr-only"
              />
              <span className="text-xl" aria-hidden="true">
                {option.emoji}
              </span>
              <span className="mt-1 block text-[0.88rem] font-bold text-ink">{option.title}</span>
              <span className="text-[0.74rem] text-ink-soft">{option.description}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="field-label">Kategori</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CATEGORIES.map((item) => (
            <label
              key={item.slug}
              className="cursor-pointer rounded-xl border border-black/12 bg-white/70 p-2.5 text-center transition has-checked:border-forest has-checked:bg-mint has-checked:shadow-[0_8px_18px_-16px_rgba(17,64,49,0.9)]"
            >
              <input
                type="radio"
                name="category"
                value={item.slug}
                checked={category === item.slug}
                onChange={() => setCategory(item.slug)}
                className="sr-only"
              />
              <span className="block text-lg" aria-hidden="true">
                {item.emoji}
              </span>
              <span className="mt-0.5 block text-[0.72rem] font-semibold text-ink">
                {item.short}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="title" className="field-label">
          İlan başlığı
        </label>
        <input
          id="title"
          name="title"
          className="input"
          maxLength={140}
          required
          placeholder="Örn: 2 somun ekmeğe ihtiyacım var"
        />
      </div>

      <div>
        <label htmlFor="description" className="field-label">
          Açıklama
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          className="input"
          required
          placeholder="İhtiyacını ya da bağışını kısaca anlat: ne kadar, ne zaman, nasıl teslim edilebilir? Kişisel bilgi (adres, kapı no) yazmamaya özen göster."
        />
        <p className="mt-1 text-[0.72rem] text-ink-soft">
          Ev adresi yerine mahalle/semt bilgisi yeterli. Buluşma yerini yanıt geldikten sonra
          mesajla konuşabilirsin.
        </p>
      </div>

      <MediaUploader userId={userId} onBusyChange={setUploading} />

      <fieldset>
        <legend className="field-label">Aciliyet</legend>
        <div className="flex flex-wrap gap-2">
          {URGENCIES.map((option) => (
            <label
              key={option.value}
              className="cursor-pointer rounded-full border border-black/12 bg-white/70 px-4 py-2 text-[0.82rem] font-semibold text-ink-soft transition has-checked:border-forest has-checked:bg-forest has-checked:text-white"
            >
              <input
                type="radio"
                name="urgency"
                value={option.value}
                checked={urgency === option.value}
                onChange={() => setUrgency(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
        <p className="mt-1 text-[0.72rem] text-ink-soft">
          Acil ilanlar panoda öne çıkar. Yalnızca gerçekten acilse işaretle.
        </p>
      </fieldset>

      <LocationPicker
        idPrefix="listing"
        defaultCity={defaultCity || "İstanbul"}
        defaultDistrict={defaultDistrict}
        defaultNeighborhood={defaultNeighborhood}
      />

      <div className="rounded-2xl bg-cream-deep/70 p-4 text-[0.78rem] leading-relaxed text-ink-soft">
        🔒 <strong className="text-ink">Telefonun gizli kalır.</strong> Numarana yalnızca ilanı
        yanıtlayan yardımseverler ulaşabilir. İlanında adres, kapı numarası ya da özel bilgi
        paylaşmamaya özen göster.
      </div>

      <button type="submit" className="btn btn-primary w-full" disabled={pending || uploading}>
        {pending ? "İlan yayınlanıyor..." : uploading ? "Dosyalar yükleniyor..." : "İlanı yayınla"}
      </button>
    </form>
  );
}
