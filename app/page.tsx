"use client";

import { useMemo, useState } from "react";

type Place = {
  title: string;
  category: string;
  naverCategory?: string;
  description?: string;
  address: string;
  roadAddress?: string;
  telephone?: string;
  link?: string;
  reason: string;
  image: string;
  mapx?: string;
  mapy?: string;
};

type WeatherContext = {
  available: boolean;
  locationName: string;
  timezone: string;
  temperature: number | null;
  apparentTemperature: number | null;
  precipitation: number;
  weatherCode: number | null;
  weatherType: string;
  weatherLabel: string;
  isRainy: boolean;
  isSnowy: boolean;
};

type RecommendationContext = {
  region: string;
  companion: string;
  distance: string;
  currentHour: number;
  timePeriod: string;
  timeLabel: string;
  isNight: boolean;
  forceNight: boolean;
  pet: boolean;
  drive: boolean;
  isRainy: boolean;
  forceRain: boolean;
  weather: WeatherContext;
};

type RecommendationResponse = {
  success: boolean;
  recommendation?: Place;
  context?: RecommendationContext;
  message?: string;
  meta?: {
    excludedCount?: number;
    duplicateFallbackUsed?: boolean;
    searchedCategory?: string;
  };
};

const companions = ["혼자", "친구", "연인", "가족"];
const distances = ["5km", "10km", "20km", "40km"];

const MAX_HISTORY = 10;

export default function Home() {
  const [region, setRegion] = useState("천안");
  const [distance, setDistance] = useState("20km");
  const [companion, setCompanion] = useState("친구");

  const [night, setNight] = useState(false);
  const [rain, setRain] = useState(false);
  const [pet, setPet] = useState(false);
  const [drive, setDrive] = useState(false);

  const [showOptions, setShowOptions] = useState(false);

  const [place, setPlace] = useState<Place | null>(null);
  const [context, setContext] =
    useState<RecommendationContext | null>(null);

  const [recentPlaces, setRecentPlaces] = useState<string[]>(
    []
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const optionSummary = useMemo(() => {
    const values = [
      night && "야간",
      rain && "비 와도 가능",
      pet && "반려견",
      drive && "드라이브"
    ].filter(Boolean);

    return values.length
      ? values.join(" · ")
      : "선택 안 함";
  }, [night, rain, pet, drive]);

  async function recommend() {
    if (loading) {
      return;
    }

    const trimmedRegion = region.trim();

    if (!trimmedRegion) {
      setError("출발 지역을 입력해 주세요.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        region: trimmedRegion,
        distance,
        companion,
        night: String(night),
        rain: String(rain),
        pet: String(pet),
        drive: String(drive)
      });

      if (recentPlaces.length > 0) {
        params.set("exclude", recentPlaces.join(","));
      }

      const response = await fetch(
        `/api/recommend?${params.toString()}`,
        {
          method: "GET",
          cache: "no-store"
        }
      );

      let data: RecommendationResponse;

      try {
        data =
          (await response.json()) as RecommendationResponse;
      } catch {
        throw new Error(
          "서버 응답을 읽지 못했습니다."
        );
      }

      if (
        !response.ok ||
        !data.success ||
        !data.recommendation
      ) {
        throw new Error(
          data.message || "추천에 실패했습니다."
        );
      }

      const nextPlace = data.recommendation;

      if (!nextPlace.title) {
        throw new Error(
          "추천 장소 정보가 올바르지 않습니다."
        );
      }

      setPlace(nextPlace);
      setContext(data.context ?? null);

      setRecentPlaces((previous) => {
        const withoutDuplicate = previous.filter(
          (title) => title !== nextPlace.title
        );

        return [
          nextPlace.title,
          ...withoutDuplicate
        ].slice(0, MAX_HISTORY);
      });
    } catch (errorValue) {
      setError(
        errorValue instanceof Error
          ? errorValue.message
          : "추천에 실패했습니다."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetRecommendationHistory() {
    setRecentPlaces([]);
    setPlace(null);
    setContext(null);
    setError("");
  }

  function handleImageError(
    event: React.SyntheticEvent<
      HTMLImageElement,
      Event
    >
  ) {
    event.currentTarget.onerror = null;
    event.currentTarget.src =
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80";
  }

  const resultAddress =
    place?.roadAddress ||
    place?.address ||
    "주소 정보 없음";

  const naverMapUrl = place
    ? `https://map.naver.com/p/search/${encodeURIComponent(
        `${place.title} ${resultAddress}`
      )}`
    : "#";

  const kakaoMapUrl = place
    ? `https://map.kakao.com/link/search/${encodeURIComponent(
        `${place.title} ${resultAddress}`
      )}`
    : "#";

  return (
    <main className="shell">
      <section className="hero">
        <div className="logo">?</div>

        <p className="eyebrow">
          오늘의 랜덤 추천
        </p>

        <h1>오늘 어디 가지?</h1>

        <p className="lead">
          고민은 여기까지. 조건만 고르면 오늘 갈 만한 곳
          하나를 정해드립니다.
        </p>

        <div className="panel">
          <label>
            <span>출발 지역</span>

            <input
              value={region}
              onChange={(event) =>
                setRegion(event.target.value)
              }
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !loading
                ) {
                  void recommend();
                }
              }}
              placeholder="예: 천안"
            />
          </label>

          <div className="field">
            <span>최대 이동거리</span>

            <div className="chips">
              {distances.map((value) => (
                <button
                  className={
                    distance === value
                      ? "chip active"
                      : "chip"
                  }
                  onClick={() =>
                    setDistance(value)
                  }
                  key={value}
                  type="button"
                  disabled={loading}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span>누구와 가나요?</span>

            <div className="chips">
              {companions.map((value) => (
                <button
                  className={
                    companion === value
                      ? "chip active"
                      : "chip"
                  }
                  onClick={() =>
                    setCompanion(value)
                  }
                  key={value}
                  type="button"
                  disabled={loading}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <button
            className="optionsToggle"
            onClick={() =>
              setShowOptions((previous) => !previous)
            }
            type="button"
            disabled={loading}
          >
            고급 옵션{" "}
            <small>{optionSummary}</small>
          </button>

          {showOptions && (
            <div className="options">
              <label className="check">
                <input
                  type="checkbox"
                  checked={night}
                  onChange={(event) =>
                    setNight(event.target.checked)
                  }
                  disabled={loading}
                />

                <span>야간 추천</span>
              </label>

              <label className="check">
                <input
                  type="checkbox"
                  checked={rain}
                  onChange={(event) =>
                    setRain(event.target.checked)
                  }
                  disabled={loading}
                />

                <span>비 와도 가능</span>
              </label>

              <label className="check">
                <input
                  type="checkbox"
                  checked={pet}
                  onChange={(event) =>
                    setPet(event.target.checked)
                  }
                  disabled={loading}
                />

                <span>반려견 동반</span>
              </label>

              <label className="check">
                <input
                  type="checkbox"
                  checked={drive}
                  onChange={(event) =>
                    setDrive(event.target.checked)
                  }
                  disabled={loading}
                />

                <span>드라이브하기 좋음</span>
              </label>
            </div>
          )}

          <button
            className="primary"
            onClick={() => void recommend()}
            disabled={
              loading || !region.trim()
            }
            type="button"
          >
            {loading
              ? "추천 고르는 중..."
              : "랜덤 추천받기"}
          </button>

          {recentPlaces.length > 0 && (
            <button
              type="button"
              className="again"
              onClick={
                resetRecommendationHistory
              }
              disabled={loading}
            >
              추천 기록 초기화
            </button>
          )}

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </div>
      </section>

      {place && (
        <section className="result">
          <img
            src={place.image}
            alt={`${place.title} 대표 이미지`}
            onError={handleImageError}
          />

          <div className="resultBody">
            {context && (
              <div className="weatherInfo">
                <p>
                  현재 {context.timeLabel}
                  {Number.isFinite(
                    context.currentHour
                  ) &&
                    ` · ${context.currentHour}시`}
                </p>

                {context.weather?.available ? (
                  <p>
                    {context.weather.weatherLabel}

                    {context.weather.temperature !==
                      null &&
                      ` · ${context.weather.temperature}℃`}

                    {context.weather
                      .apparentTemperature !== null &&
                      ` · 체감 ${context.weather.apparentTemperature}℃`}
                  </p>
                ) : (
                  <p>
                    날씨 정보는 불러오지 못했지만 추천은
                    정상 반영됐습니다.
                  </p>
                )}

                {(context.forceNight ||
                  context.forceRain) && (
                  <p>
                    {[
                      context.forceNight &&
                        "야간 옵션",
                      context.forceRain &&
                        "비 오는 날 옵션"
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>
            )}

            <p className="category">
              {place.naverCategory ||
                place.category}
            </p>

            <h2>{place.title}</h2>

            {place.description && (
              <p className="description">
                {place.description}
              </p>
            )}

            <p className="reason">
              {place.reason}
            </p>

            <p className="address">
              {resultAddress}
            </p>

            {place.telephone && (
              <p className="telephone">
                전화번호: {place.telephone}
              </p>
            )}

            <div className="actions">
              <a
                href={naverMapUrl}
                target="_blank"
                rel="noreferrer"
              >
                네이버지도
              </a>

              <a
                href={kakaoMapUrl}
                target="_blank"
                rel="noreferrer"
              >
                카카오맵
              </a>

              {place.link && (
                <a
                  href={place.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  장소 정보
                </a>
              )}
            </div>

            <button
              className="again"
              onClick={() => void recommend()}
              disabled={loading}
              type="button"
            >
              {loading
                ? "다른 장소 찾는 중..."
                : "다른 곳 다시 추천"}
            </button>
          </div>
        </section>
      )}

      <footer>
        <a href="/about">
          서비스 소개
        </a>

        <a href="/privacy">
          개인정보처리방침
        </a>

        <a href="/contact">
          문의
        </a>
      </footer>
    </main>
  );
}