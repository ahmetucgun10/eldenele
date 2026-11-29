"use client";

import { useEffect, useMemo, useState } from "react";
import { PROVINCES, provinceFileUrl } from "@/lib/provinces";

export type DistrictEntry = { name: string; neighborhoods: string[] };

const cache = new Map<string, DistrictEntry[]>();

export function useDistricts(city: string) {
  const url = provinceFileUrl(city);
  const [loaded, setLoaded] = useState<{ url: string; data: DistrictEntry[] } | null>(null);

  useEffect(() => {
    if (!url || cache.has(url)) return;
    let cancelled = false;
    fetch(url)
      .then((response) => (response.ok ? response.json() : []))
      .then((data: DistrictEntry[]) => {
        cache.set(url, data);
        if (!cancelled) setLoaded({ url, data });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ url, data: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (!url) return { districts: [] as DistrictEntry[], loading: false };
  const cached = cache.get(url);
  if (cached) return { districts: cached, loading: false };
  if (loaded?.url === url) return { districts: loaded.data, loading: false };
  return { districts: [] as DistrictEntry[], loading: true };
}

export function LocationPicker({
  defaultCity = "İstanbul",
  defaultDistrict = "",
  defaultNeighborhood = "",
  idPrefix = "loc",
}: {
  defaultCity?: string;
  defaultDistrict?: string;
  defaultNeighborhood?: string;
  idPrefix?: string;
}) {
  const [city, setCity] = useState(defaultCity);
  const [district, setDistrict] = useState(defaultDistrict);
  const [neighborhood, setNeighborhood] = useState(defaultNeighborhood);
  const { districts, loading } = useDistricts(city);

  const neighborhoods = useMemo(
    () => districts.find((item) => item.name === district)?.neighborhoods ?? [],
    [districts, district],
  );

  const totalDistricts = 973;
  const totalNeighborhoods = 49582;

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idPrefix}-city`} className="field-label">
            İl <span className="font-normal text-ink-soft">(81 il)</span>
          </label>
          <select
            id={`${idPrefix}-city`}
            name="city"
            className="input"
            value={city}
            onChange={(event) => {
              setCity(event.target.value);
              setDistrict("");
              setNeighborhood("");
            }}
            required
          >
            {PROVINCES.map((province) => (
              <option key={province.plate} value={province.name}>
                {String(province.plate).padStart(2, "0")} · {province.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${idPrefix}-district`} className="field-label">
            İlçe <span className="font-normal text-ink-soft">({totalDistricts} ilçe)</span>
          </label>
          <select
            id={`${idPrefix}-district`}
            name="district"
            className="input"
            value={district}
            onChange={(event) => {
              setDistrict(event.target.value);
              setNeighborhood("");
            }}
            required
          >
            <option value="">{loading ? "İlçeler yükleniyor..." : "İlçe seçin"}</option>
            {defaultDistrict && !districts.some((item) => item.name === defaultDistrict) && (
              <option value={defaultDistrict}>{defaultDistrict}</option>
            )}
            {districts.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-neighborhood`} className="field-label">
          Mahalle{" "}
          <span className="font-normal text-ink-soft">
            {district ? `(${neighborhoods.length} mahalle · yazarak arayın)` : "(önce ilçe seçin)"}
          </span>
        </label>
        <input
          id={`${idPrefix}-neighborhood`}
          name="neighborhood"
          className="input"
          list={`${idPrefix}-neighborhood-list`}
          value={neighborhood}
          onChange={(event) => setNeighborhood(event.target.value)}
          placeholder={district ? "Örn. Caferağa" : "İlçe seçtikten sonra yazabilirsiniz"}
          maxLength={120}
          autoComplete="off"
        />
        <datalist id={`${idPrefix}-neighborhood-list`}>
          {neighborhoods.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <p className="mt-1 text-[0.7rem] leading-relaxed text-ink-soft">
          Türkiye&apos;nin {totalDistricts} ilçesi ve {totalNeighborhoods.toLocaleString("tr-TR")}{" "}
          mahallesi listelenir. Mahalleniz listede yoksa adını yazarak devam edebilirsiniz.
        </p>
      </div>
    </div>
  );
}

export function ListingLocationFilter({
  defaultCity = "",
  defaultDistrict = "",
}: {
  defaultCity?: string;
  defaultDistrict?: string;
}) {
  const [city, setCity] = useState(defaultCity);
  const [district, setDistrict] = useState(defaultDistrict);
  const { districts, loading } = useDistricts(city);

  return (
    <>
      <div>
        <label htmlFor="sehir" className="field-label">
          İl
        </label>
        <select
          id="sehir"
          name="sehir"
          className="input"
          value={city}
          onChange={(event) => {
            setCity(event.target.value);
            setDistrict("");
          }}
        >
          <option value="">Tüm Türkiye</option>
          {PROVINCES.map((province) => (
            <option key={province.plate} value={province.name}>
              {province.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="ilce" className="field-label">
          İlçe
        </label>
        <select
          id="ilce"
          name="ilce"
          className="input"
          value={district}
          onChange={(event) => setDistrict(event.target.value)}
          disabled={!city}
        >
          <option value="">{!city ? "Önce il seçin" : loading ? "Yükleniyor..." : "Tüm ilçeler"}</option>
          {districts.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
