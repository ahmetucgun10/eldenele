"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { sendMessageAction } from "@/app/actions";

const templates = [
  "Merhaba, ilanınız için yardımcı olabilirim. Uygun olduğunuz saat nedir?",
  "Yarın sabah fırından ekmeği alıp kapınıza bırakabilirim.",
  "Buluşma için mahalle marketinin önü uygun olur mu?",
];

function SendButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      {pending ? "Gönderiliyor..." : "Gönder ➤"}
    </button>
  );
}

export function ChatComposer({ responseId }: { responseId: number }) {
  const [body, setBody] = useState("");

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-1.5">
        {templates.map((template) => (
          <button
            key={template}
            type="button"
            onClick={() => setBody(template)}
            className="chip border border-forest/20 bg-mint/60 text-left text-forest transition hover:bg-mint"
          >
            {template.length > 44 ? `${template.slice(0, 44)}…` : template}
          </button>
        ))}
      </div>
      <form action={sendMessageAction} className="mt-2.5">
        <input type="hidden" name="responseId" value={responseId} />
        <label htmlFor="chat-body" className="sr-only">
          Mesajın
        </label>
        <textarea
          id="chat-body"
          name="body"
          rows={3}
          maxLength={1000}
          className="input"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Komşuna mesaj yaz: buluşma saati, teslim şekli, teşekkür..."
          required
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-[0.7rem] text-ink-soft">
            {body.length}/1000 · Mesajlar portal içinde saklanır, numaran yalnızca bu komşuyla
            paylaşılır.
          </p>
          <SendButton />
        </div>
      </form>
    </div>
  );
}
