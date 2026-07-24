import { NextRequest, NextResponse } from "next/server";

type NaverLocalItem = {
  title: string;
  link: string;
  category: string;
  description: string;
  telephone: string;
  address: string;
  roadAddress: string;
  mapx: string;
  mapy: string;
};

type NaverLocalResponse = {
  lastBuildDate?: string;
  total?: number;
  start?: number;
  display?: number;
  items?: NaverLocalItem[];
};

type OpenMeteoGeocodingResult = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  country?: string;
  country_code?: string;
  admin1?: string;
  admin2?: string;
  admin3?: string;
};

type OpenMeteoGeocodingResponse = {
  results?: OpenMeteoGeocodingResult[];
};

type OpenMeteoWeatherResponse = {
  latitude?: number;
  longitude?: number;
  timezone?: string;
  current?: {
    time?: string;
    temperature_2m?: number;
    apparent_temperature?: number;
    precipitation?: number;
    rain?: number;
    showers?: number;
    snowfall?: number;
    weather_code?: number;
    cloud_cover?: number;
    wind_speed_10m?: number;
  };
};

type TimePeriod =
  | "morning"
  | "daytime"
  | "evening"
  | "night"
  | "lateNight";

type WeatherType =
  | "clear"
  | "cloudy"
  | "fog"
  | "rain"
  | "snow"
  | "storm"
  | "unknown";

type WeatherInfo = {
  available: boolean;
  locationName: string;
  latitude: number | null;
  longitude: number | null;
  timezone: string;
  temperature: number | null;
  apparentTemperature: number | null;
  precipitation: number;
  weatherCode: number | null;
  weatherType: WeatherType;
  weatherLabel: string;
  isRainy: boolean;
  isSnowy: boolean;
};

type RecommendationContext = {
  region: string;
  companion: string;
  distance: string;
  pet: boolean;
  drive: boolean;

  hour: number;
  timePeriod: TimePeriod;
  timeLabel: string;

  weather: WeatherInfo;

  forceNight: boolean;
  forceRain: boolean;
  isNight: boolean;
  isRainy: boolean;
};

const companionQueries: Record<string, string[]> = {
  혼자: [
    "감성 카페",
    "대형 카페",
    "북카페",
    "전망대",
    "박물관",
    "미술관",
    "서점",
    "산책 명소",
    "드라이브 코스",
  ],

  친구: [
    "볼링장",
    "방탈출",
    "보드게임 카페",
    "오락실",
    "대형 카페",
    "영화관",
    "실내 체험",
    "야경 명소",
    "드라이브 코스",
  ],

  연인: [
    "데이트 카페",
    "분위기 좋은 맛집",
    "야경 명소",
    "전망대",
    "데이트 코스",
    "미술관",
    "공방 체험",
    "드라이브 코스",
  ],

  가족: [
    "가족 식당",
    "대형 카페",
    "박물관",
    "과학관",
    "수목원",
    "동물원",
    "실내 체험",
    "관광 명소",
  ],

  아이: [
    "키즈카페",
    "어린이 체험관",
    "과학관",
    "아쿠아리움",
    "동물원",
    "실내 놀이터",
    "가족 체험",
  ],

  반려견: [
    "애견동반 카페",
    "반려견 동반 식당",
    "애견 운동장",
    "반려견 산책",
    "애견동반 관광지",
  ],
};

const timeQueries: Record<TimePeriod, string[]> = {
  morning: [
    "브런치 카페",
    "베이커리 카페",
    "공원",
    "산책 명소",
    "박물관",
    "전망대",
  ],

  daytime: [
    "실내 체험",
    "박물관",
    "미술관",
    "관광 명소",
    "대형 카페",
    "쇼핑몰",
    "공원",
  ],

  evening: [
    "분위기 좋은 맛집",
    "영화관",
    "볼링장",
    "보드게임 카페",
    "데이트 카페",
    "야경 명소",
  ],

  night: [
    "야경 명소",
    "심야 카페",
    "늦게까지 하는 카페",
    "드라이브 코스",
    "전망대",
    "24시 찜질방",
    "24시 볼링장",
  ],

  lateNight: [
    "24시 카페",
    "심야 카페",
    "24시 찜질방",
    "야경 명소",
    "드라이브 코스",
    "24시 식당",
    "무인 카페",
  ],
};

const indoorQueries = [
  "대형 카페",
  "영화관",
  "볼링장",
  "보드게임 카페",
  "방탈출",
  "박물관",
  "미술관",
  "쇼핑몰",
  "실내 체험",
  "찜질방",
];

const snowQueries = [
  "대형 카페",
  "영화관",
  "찜질방",
  "실내 체험",
  "쇼핑몰",
  "박물관",
];

const driveQueries = [
  "드라이브 코스",
  "야경 드라이브",
  "전망대",
  "호수 드라이브",
  "드라이브 카페",
  "대형 카페",
];

const petQueries = [
  "애견동반 카페",
  "반려견 동반 식당",
  "애견 운동장",
  "반려견 산책 명소",
  "애견동반 관광지",
];

const categoryImages: Array<{
  keywords: string[];
  image: string;
}> = [
  {
    keywords: ["카페", "브런치", "베이커리"],
    image:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["야경", "전망대", "드라이브"],
    image:
      "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["공원", "산책", "수목원", "동물원"],
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["영화관", "볼링", "방탈출", "오락실", "보드게임"],
    image:
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["박물관", "미술관", "과학관"],
    image:
      "https://images.unsplash.com/photo-1564399579883-451a5d44ec08?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["맛집", "식당"],
    image:
      "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=80",
  },
];

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const region = searchParams.get("region")?.trim() || "천안";
    const companion = searchParams.get("companion")?.trim() || "친구";
    const distance = searchParams.get("distance")?.trim() || "20km";

    const forceNight = parseBoolean(searchParams.get("night"));
    const forceRain = parseBoolean(searchParams.get("rain"));
    const pet = parseBoolean(searchParams.get("pet"));
    const drive = parseBoolean(searchParams.get("drive"));

    const excludedTitles = parseExcludedTitles(
      searchParams.get("exclude") || "",
    );

    const weather = await getCurrentWeather(region);

    /*
     * 날씨 조회에서 받은 지역 시간대를 우선 사용한다.
     * 조회 실패 시 한국 서비스 기준으로 Asia/Seoul을 사용한다.
     */
    const timezone = weather.timezone || "Asia/Seoul";
    const hour = getCurrentHour(timezone);
    const timePeriod = getTimePeriod(hour);

    const isNight =
      forceNight ||
      timePeriod === "night" ||
      timePeriod === "lateNight";

    const isRainy =
      forceRain ||
      weather.isRainy ||
      weather.isSnowy;

    const context: RecommendationContext = {
      region,
      companion,
      distance,
      pet,
      drive,

      hour,
      timePeriod,
      timeLabel: getTimeLabel(timePeriod),

      weather,

      forceNight,
      forceRain,
      isNight,
      isRainy,
    };

    const queryCandidates = buildQueryCandidates(context);

    if (queryCandidates.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "추천 검색어를 만들지 못했습니다.",
        },
        { status: 500 },
      );
    }

    /*
     * 검색어 하나에서 결과가 없을 수 있으므로
     * 후보 검색어를 섞은 뒤 최대 6개까지 재시도한다.
     */
    const shuffledQueries = shuffleArray(queryCandidates);
    const maxAttempts = Math.min(shuffledQueries.length, 6);

    let selectedItem: NaverLocalItem | null = null;
    let selectedQuery = "";
    let selectedFromExcludedFallback = false;

    for (let index = 0; index < maxAttempts; index += 1) {
      const categoryQuery = shuffledQueries[index];

      const items = await searchNaverPlaces(region, categoryQuery);

      if (items.length === 0) {
        continue;
      }

      const availableItems = items.filter((item) => {
        const normalizedTitle = normalizeTitle(item.title);

        return !excludedTitles.some(
          (excludedTitle) => excludedTitle === normalizedTitle,
        );
      });

      if (availableItems.length > 0) {
        selectedItem = pickRandom(availableItems);
        selectedQuery = categoryQuery;
        break;
      }

      /*
       * 모든 결과가 최근 추천 목록에 포함된 경우를 대비해
       * 마지막 대체 후보를 보관한다.
       */
      if (!selectedItem) {
        selectedItem = pickRandom(items);
        selectedQuery = categoryQuery;
        selectedFromExcludedFallback = true;
      }
    }

    if (!selectedItem) {
      return NextResponse.json(
        {
          success: false,
          message:
            "조건에 맞는 장소를 찾지 못했습니다. 지역이나 조건을 변경해 주세요.",
          context: createContextResponse(context),
        },
        { status: 404 },
      );
    }

    const cleanTitle = stripHtml(selectedItem.title);
    const address =
      selectedItem.roadAddress ||
      selectedItem.address ||
      `${region} 인근`;

    return NextResponse.json({
      success: true,

      recommendation: {
        title: cleanTitle,
        category: selectedQuery,
        naverCategory:
          stripHtml(selectedItem.category) || selectedQuery,
        description:
          stripHtml(selectedItem.description) ||
          createDescription(context, selectedQuery),
        address,
        roadAddress: selectedItem.roadAddress || "",
        telephone: selectedItem.telephone || "",
        link: selectedItem.link || "",
        mapx: selectedItem.mapx || "",
        mapy: selectedItem.mapy || "",
        image: createImage(selectedQuery),
        reason: createReason(context, selectedQuery),
      },

      context: createContextResponse(context),

      meta: {
        excludedCount: excludedTitles.length,
        duplicateFallbackUsed: selectedFromExcludedFallback,
        searchedCategory: selectedQuery,
      },
    });
  } catch (error) {
    console.error("추천 API 오류:", error);

    return NextResponse.json(
      {
        success: false,
        message: "추천 중 오류가 발생했습니다.",
      },
      { status: 500 },
    );
  }
}

/* -------------------------------------------------------------------------- */
/* 추천 검색어 구성                                                            */
/* -------------------------------------------------------------------------- */

function buildQueryCandidates(
  context: RecommendationContext,
): string[] {
  const weightedQueries: string[] = [];

  const baseQueries =
    companionQueries[context.companion] ||
    companionQueries["친구"];

  /*
   * 같은 검색어를 여러 번 넣으면 무작위 추첨 시
   * 해당 조건의 가중치가 자연스럽게 높아진다.
   */
  weightedQueries.push(...baseQueries);
  weightedQueries.push(...timeQueries[context.timePeriod]);
  weightedQueries.push(...timeQueries[context.timePeriod]);

  if (context.isRainy) {
    weightedQueries.push(...indoorQueries);
    weightedQueries.push(...indoorQueries);
  }

  if (context.weather.isSnowy) {
    weightedQueries.push(...snowQueries);
    weightedQueries.push(...snowQueries);
  }

  if (context.isNight) {
    weightedQueries.push(...timeQueries.night);
    weightedQueries.push(...timeQueries.lateNight);
  }

  if (context.drive) {
    weightedQueries.push(...driveQueries);
    weightedQueries.push(...driveQueries);
  }

  if (context.pet) {
    weightedQueries.push(...petQueries);
    weightedQueries.push(...petQueries);
  }

  let filteredQueries = weightedQueries;

  /*
   * 비나 눈이 올 때는 야외 활동을 완전히 막지는 않지만,
   * 일반 공원·산책·수목원 추천은 제거한다.
   */
  if (context.isRainy) {
    filteredQueries = filteredQueries.filter((query) => {
      const outdoorOnlyKeywords = [
        "공원",
        "산책 명소",
        "수목원",
        "동물원",
        "호수공원",
      ];

      return !outdoorOnlyKeywords.some(
        (keyword) => query === keyword,
      );
    });
  }

  /*
   * 밤에는 운영 종료 가능성이 높은 검색어를 제외한다.
   * 실제 영업 여부를 보장하는 것은 아니며 검색 정확도 개선용이다.
   */
  if (context.isNight) {
    filteredQueries = filteredQueries.filter((query) => {
      const daytimeOnlyKeywords = [
        "박물관",
        "미술관",
        "과학관",
        "동물원",
        "수목원",
        "어린이 체험관",
      ];

      return !daytimeOnlyKeywords.some((keyword) =>
        query.includes(keyword),
      );
    });
  }

  /*
   * 반려동물 옵션이 켜진 경우 일반 장소보다
   * 애견 동반 검색어만 사용해 부정확한 추천을 줄인다.
   */
  if (context.pet) {
    const petOnlyQueries = filteredQueries.filter((query) =>
      [
        "애견",
        "반려견",
        "반려동물",
      ].some((keyword) => query.includes(keyword)),
    );

    if (petOnlyQueries.length > 0) {
      return petOnlyQueries;
    }
  }

  return filteredQueries;
}

/* -------------------------------------------------------------------------- */
/* 네이버 지역 검색                                                            */
/* -------------------------------------------------------------------------- */

async function searchNaverPlaces(
  region: string,
  categoryQuery: string,
): Promise<NaverLocalItem[]> {
  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "NAVER_CLIENT_ID 또는 NAVER_CLIENT_SECRET이 설정되지 않았습니다.",
    );
  }

  const query = `${region} ${categoryQuery}`;

  const url = new URL(
    "https://openapi.naver.com/v1/search/local.json",
  );

  url.searchParams.set("query", query);
  url.searchParams.set("display", "5");
  url.searchParams.set("start", "1");
  url.searchParams.set("sort", "comment");

  const response = await fetch(url.toString(), {
    headers: {
      "X-Naver-Client-Id": clientId,
      "X-Naver-Client-Secret": clientSecret,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();

    console.error("네이버 지역검색 오류:", {
      status: response.status,
      body: errorText,
      query,
    });

    return [];
  }

  const data = (await response.json()) as NaverLocalResponse;

  return Array.isArray(data.items) ? data.items : [];
}

/* -------------------------------------------------------------------------- */
/* 날씨                                                                        */
/* -------------------------------------------------------------------------- */

async function getCurrentWeather(
  region: string,
): Promise<WeatherInfo> {
  const fallback: WeatherInfo = {
    available: false,
    locationName: region,
    latitude: null,
    longitude: null,
    timezone: "Asia/Seoul",
    temperature: null,
    apparentTemperature: null,
    precipitation: 0,
    weatherCode: null,
    weatherType: "unknown",
    weatherLabel: "날씨 정보 없음",
    isRainy: false,
    isSnowy: false,
  };

  try {
    const location = await geocodeRegion(region);

    if (!location) {
      return fallback;
    }

    const weatherUrl = new URL(
      "https://api.open-meteo.com/v1/forecast",
    );

    weatherUrl.searchParams.set(
      "latitude",
      String(location.latitude),
    );
    weatherUrl.searchParams.set(
      "longitude",
      String(location.longitude),
    );
    weatherUrl.searchParams.set(
      "current",
      [
        "temperature_2m",
        "apparent_temperature",
        "precipitation",
        "rain",
        "showers",
        "snowfall",
        "weather_code",
        "cloud_cover",
        "wind_speed_10m",
      ].join(","),
    );
    weatherUrl.searchParams.set(
      "timezone",
      location.timezone || "Asia/Seoul",
    );
    weatherUrl.searchParams.set("forecast_days", "1");

    const response = await fetch(weatherUrl.toString(), {
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(
        "Open-Meteo 날씨 조회 실패:",
        response.status,
      );

      return {
        ...fallback,
        locationName: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
        timezone: location.timezone || "Asia/Seoul",
      };
    }

    const data =
      (await response.json()) as OpenMeteoWeatherResponse;

    const weatherCode = data.current?.weather_code ?? null;
    const weatherType = getWeatherType(weatherCode);

    const rain =
      (data.current?.rain ?? 0) +
      (data.current?.showers ?? 0);

    const snowfall = data.current?.snowfall ?? 0;
    const precipitation = data.current?.precipitation ?? 0;

    const isRainy =
      weatherType === "rain" ||
      weatherType === "storm" ||
      rain > 0 ||
      precipitation > 0;

    const isSnowy =
      weatherType === "snow" || snowfall > 0;

    return {
      available: true,
      locationName: createLocationName(location),
      latitude: location.latitude,
      longitude: location.longitude,
      timezone:
        data.timezone ||
        location.timezone ||
        "Asia/Seoul",
      temperature: data.current?.temperature_2m ?? null,
      apparentTemperature:
        data.current?.apparent_temperature ?? null,
      precipitation,
      weatherCode,
      weatherType,
      weatherLabel: getWeatherLabel(weatherCode),
      isRainy,
      isSnowy,
    };
  } catch (error) {
    /*
     * 날씨 API가 실패하더라도 장소 추천은 중단하지 않는다.
     */
    console.error("날씨 연동 오류:", error);
    return fallback;
  }
}

async function geocodeRegion(
  region: string,
): Promise<OpenMeteoGeocodingResult | null> {
  const geocodingUrl = new URL(
    "https://geocoding-api.open-meteo.com/v1/search",
  );

  geocodingUrl.searchParams.set("name", region);
  geocodingUrl.searchParams.set("count", "10");
  geocodingUrl.searchParams.set("language", "ko");
  geocodingUrl.searchParams.set("format", "json");
  geocodingUrl.searchParams.set("countryCode", "KR");

  const response = await fetch(geocodingUrl.toString(), {
    cache: "no-store",
  });

  if (!response.ok) {
    return null;
  }

  const data =
    (await response.json()) as OpenMeteoGeocodingResponse;

  if (!data.results || data.results.length === 0) {
    return null;
  }

  /*
   * 사용자가 "충남 천안"처럼 입력한 경우를 고려해
   * 지역명 전체와 가장 비슷한 결과를 우선 선택한다.
   */
  const normalizedRegion = normalizeLocationText(region);

  const bestMatch =
    data.results.find((result) => {
      const fullName = normalizeLocationText(
        [
          result.name,
          result.admin1,
          result.admin2,
          result.admin3,
        ]
          .filter(Boolean)
          .join(" "),
      );

      return (
        fullName.includes(normalizedRegion) ||
        normalizedRegion.includes(
          normalizeLocationText(result.name),
        )
      );
    }) || data.results[0];

  return bestMatch;
}

/* -------------------------------------------------------------------------- */
/* 시간                                                                        */
/* -------------------------------------------------------------------------- */

function getCurrentHour(timezone: string): number {
  try {
    const parts = new Intl.DateTimeFormat("ko-KR", {
      timeZone: timezone,
      hour: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());

    const hourPart = parts.find(
      (part) => part.type === "hour",
    );

    const parsedHour = Number(hourPart?.value);

    if (Number.isInteger(parsedHour)) {
      return parsedHour;
    }
  } catch (error) {
    console.error("시간대 변환 오류:", error);
  }

  /*
   * 시간대 처리 실패 시 UTC+9 기준으로 계산한다.
   */
  return (new Date().getUTCHours() + 9) % 24;
}

function getTimePeriod(hour: number): TimePeriod {
  if (hour >= 6 && hour < 11) {
    return "morning";
  }

  if (hour >= 11 && hour < 17) {
    return "daytime";
  }

  if (hour >= 17 && hour < 22) {
    return "evening";
  }

  if (hour >= 22 || hour < 1) {
    return "night";
  }

  return "lateNight";
}

function getTimeLabel(timePeriod: TimePeriod): string {
  const labels: Record<TimePeriod, string> = {
    morning: "오전",
    daytime: "낮",
    evening: "저녁",
    night: "밤",
    lateNight: "심야",
  };

  return labels[timePeriod];
}

/* -------------------------------------------------------------------------- */
/* 날씨 코드 처리                                                              */
/* -------------------------------------------------------------------------- */

function getWeatherType(
  weatherCode: number | null,
): WeatherType {
  if (weatherCode === null) {
    return "unknown";
  }

  if (weatherCode === 0) {
    return "clear";
  }

  if ([1, 2, 3].includes(weatherCode)) {
    return "cloudy";
  }

  if ([45, 48].includes(weatherCode)) {
    return "fog";
  }

  if (
    [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82]
      .includes(weatherCode)
  ) {
    return "rain";
  }

  if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) {
    return "snow";
  }

  if ([95, 96, 99].includes(weatherCode)) {
    return "storm";
  }

  return "unknown";
}

function getWeatherLabel(
  weatherCode: number | null,
): string {
  if (weatherCode === null) {
    return "날씨 정보 없음";
  }

  const labels: Record<number, string> = {
    0: "맑음",
    1: "대체로 맑음",
    2: "부분적으로 흐림",
    3: "흐림",

    45: "안개",
    48: "서리 안개",

    51: "약한 이슬비",
    53: "이슬비",
    55: "강한 이슬비",
    56: "약한 어는 이슬비",
    57: "강한 어는 이슬비",

    61: "약한 비",
    63: "비",
    65: "강한 비",
    66: "약한 어는 비",
    67: "강한 어는 비",

    71: "약한 눈",
    73: "눈",
    75: "강한 눈",
    77: "싸락눈",

    80: "약한 소나기",
    81: "소나기",
    82: "강한 소나기",

    85: "약한 눈 소나기",
    86: "강한 눈 소나기",

    95: "뇌우",
    96: "우박을 동반한 뇌우",
    99: "강한 우박을 동반한 뇌우",
  };

  return labels[weatherCode] || "알 수 없는 날씨";
}

/* -------------------------------------------------------------------------- */
/* 추천 문구                                                                   */
/* -------------------------------------------------------------------------- */

function createReason(
  context: RecommendationContext,
  categoryQuery: string,
): string {
  const reasons: string[] = [];

  if (context.forceNight) {
    reasons.push("야간 추천을 선택해서 밤에 어울리는 장소를 골랐어요");
  } else if (
    context.timePeriod === "night" ||
    context.timePeriod === "lateNight"
  ) {
    reasons.push(
      `현재 ${context.timeLabel} 시간대에 어울리는 장소예요`,
    );
  } else {
    reasons.push(
      `현재 ${context.timeLabel} 시간대에 방문하기 좋아요`,
    );
  }

  if (context.forceRain) {
    reasons.push("비 오는 날 옵션을 반영했어요");
  } else if (context.weather.isSnowy) {
    reasons.push("현재 눈이 내려 실내 활동을 우선했어요");
  } else if (context.weather.isRainy) {
    reasons.push("현재 비가 내려 실내 활동을 우선했어요");
  } else if (
    context.weather.available &&
    context.weather.weatherType === "clear"
  ) {
    reasons.push("현재 날씨가 맑아 이동하기 좋아요");
  }

  if (context.pet) {
    reasons.push("반려동물 동반 조건을 반영했어요");
  }

  if (context.drive) {
    reasons.push("차량 이동과 드라이브 조건을 반영했어요");
  }

  if (reasons.length === 0) {
    reasons.push(
      `${context.companion}와 가기 좋은 ${categoryQuery} 장소예요`,
    );
  }

  return reasons.join(". ") + ".";
}

function createDescription(
  context: RecommendationContext,
  categoryQuery: string,
): string {
  return `${context.region}에서 ${context.companion}와 함께 방문하기 좋은 ${categoryQuery} 장소입니다.`;
}

function createContextResponse(
  context: RecommendationContext,
) {
  return {
    region: context.region,
    companion: context.companion,
    distance: context.distance,

    currentHour: context.hour,
    timePeriod: context.timePeriod,
    timeLabel: context.timeLabel,
    isNight: context.isNight,
    forceNight: context.forceNight,

    pet: context.pet,
    drive: context.drive,

    isRainy: context.isRainy,
    forceRain: context.forceRain,

    weather: {
      available: context.weather.available,
      locationName: context.weather.locationName,
      timezone: context.weather.timezone,
      temperature: context.weather.temperature,
      apparentTemperature:
        context.weather.apparentTemperature,
      precipitation: context.weather.precipitation,
      weatherCode: context.weather.weatherCode,
      weatherType: context.weather.weatherType,
      weatherLabel: context.weather.weatherLabel,
      isRainy: context.weather.isRainy,
      isSnowy: context.weather.isSnowy,
    },
  };
}

/* -------------------------------------------------------------------------- */
/* 공통 유틸리티                                                               */
/* -------------------------------------------------------------------------- */

function parseBoolean(value: string | null): boolean {
  return value === "true" || value === "1";
}

function parseExcludedTitles(value: string): string[] {
  return value
    .split(",")
    .map((title) => normalizeTitle(title))
    .filter(Boolean);
}

function normalizeTitle(title: string): string {
  return stripHtml(title)
    .replace(/\s+/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();
}

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function normalizeLocationText(value: string): string {
  return value
    .replace(/\s+/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();
}

function createLocationName(
  location: OpenMeteoGeocodingResult,
): string {
  return [
    location.admin1,
    location.admin2,
    location.name,
  ]
    .filter(Boolean)
    .filter(
      (value, index, array) =>
        array.indexOf(value) === index,
    )
    .join(" ");
}

function createImage(categoryQuery: string): string {
  const matchedImage = categoryImages.find(({ keywords }) =>
    keywords.some((keyword) =>
      categoryQuery.includes(keyword),
    ),
  );

  return (
    matchedImage?.image ||
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80"
  );
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffleArray<T>(items: T[]): T[] {
  const copied = [...items];

  for (let index = copied.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(
      Math.random() * (index + 1),
    );

    [copied[index], copied[randomIndex]] = [
      copied[randomIndex],
      copied[index],
    ];
  }

  return copied;
}