"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction, type FormState } from "@/app/actions";
import { ROLES } from "@/lib/constants";
import { LocationPicker } from "@/components/location-picker";

const initial: FormState = {};

function ErrorBox({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="rounded-xl border border-clay/30 bg-[#fdece7] px-3 py-2 text-[0.8rem] font-medium text-clay">
      {message}
    </p>
  );
}

export function LoginForm({ redirectTo = "/panel" }: { redirectTo?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initial);

  return (
    <form action={formAction} className="space-y-3.5">
      <input type="hidden" name="redirect" value={redirectTo} />
      <ErrorBox message={state.error} />
      <div>
        <label htmlFor="login-phone" className="field-label">
          Telefon numarası
        </label>
        <input
          id="login-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className="input"
          placeholder="0532 123 45 67"
          required
        />
      </div>
      <div>
        <label htmlFor="login-password" className="field-label">
          Şifre
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          className="input"
          placeholder="••••••"
          required
        />
      </div>
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Giriş yapılıyor..." : "Giriş yap"}
      </button>
      <p className="text-center text-[0.8rem] text-ink-soft">
        Henüz hesabın yok mu?{" "}
        <Link href={`/kayit?redirect=${encodeURIComponent(redirectTo)}`} className="font-semibold text-forest underline">
          Ücretsiz komşu ol
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({
  defaultRole = "ihtiyac",
  redirectTo = "/panel",
}: {
  defaultRole?: string;
  redirectTo?: string;
}) {
  const [state, formAction, pending] = useActionState(registerAction, initial);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="redirect" value={redirectTo} />
      <ErrorBox message={state.error} />

      <fieldset>
        <legend className="field-label">Nasıl katılmak istersin?</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {ROLES.map((role) => (
            <label
              key={role.value}
              className="cursor-pointer rounded-2xl border border-black/12 bg-white/70 p-3 transition has-checked:border-forest has-checked:bg-mint has-checked:shadow-[0_10px_22px_-18px_rgba(17,64,49,0.9)]"
            >
              <input
                type="radio"
                name="role"
                value={role.value}
                defaultChecked={role.value === defaultRole}
                className="sr-only"
                required
              />
              <span className="text-lg" aria-hidden="true">
                {role.emoji}
              </span>
              <span className="mt-1 block text-[0.82rem] font-bold text-ink">{role.label}</span>
              <span className="mt-0.5 block text-[0.7rem] leading-snug text-ink-soft">
                {role.description}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="reg-name" className="field-label">
            Ad soyad
          </label>
          <input
            id="reg-name"
            name="name"
            className="input"
            autoComplete="name"
            placeholder="Ayşe Yılmaz"
            required
          />
        </div>
        <div>
          <label htmlFor="reg-phone" className="field-label">
            Telefon
          </label>
          <input
            id="reg-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="input"
            placeholder="0532 123 45 67"
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="reg-password" className="field-label">
          Şifre <span className="font-normal text-ink-soft">(en az 6 karakter)</span>
        </label>
        <input
          id="reg-password"
          name="password"
          type="password"
          autoComplete="new-password"
          className="input"
          placeholder="Güvenli bir şifre seç"
          minLength={6}
          required
        />
      </div>

      <LocationPicker idPrefix="reg" />

      <p className="text-[0.72rem] leading-relaxed text-ink-soft">
        Telefon numaran ilanlarda maskelenir. Yalnızca yanıt verdiğin ilanın sahibi ve ilanına
        yanıt veren komşular numaranı görebilir.
      </p>

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Hesap oluşturuluyor..." : "Komşu olarak katıl"}
      </button>
      <p className="text-center text-[0.8rem] text-ink-soft">
        Zaten hesabın var mı?{" "}
        <Link href={`/giris?redirect=${encodeURIComponent(redirectTo)}`} className="font-semibold text-forest underline">
          Giriş yap
        </Link>
      </p>
    </form>
  );
}
