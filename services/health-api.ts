import { MEAL_TYPES, type MealType } from '@/constants/meal';
import { apiUrl } from '@/services/api-base';
import { type CitationLink, parseCitations } from '@/services/citations';
import {
  apiFetch,
  ensure,
  ensureList,
  ensureOk,
  isRecord,
  JSON_HEADERS,
  oneOf,
  readOk,
  toNumber,
} from '@/services/http';

export type { MealType } from '@/constants/meal';

// 서버 필드는 snake_case를 그대로 유지한다 (docs/CODE_STYLE.md).
// 아래 타입은 kcalAI-model/docs/DATA_MODEL.md 3~5장의 테이블/산출식 계약을 따른다.
// Numeric 컬럼은 서버 직렬화 설정에 따라 number 또는 문자열("70.5")로 올 수 있어,
// 검증 단계에서 유한수로 강제 변환한 뒤 반환한다 (반환 타입은 항상 number).

const SEXES = ['male', 'female'] as const;
const ACTIVITY_LEVELS = ['sedentary', 'light', 'moderate', 'active', 'very_active'] as const;
const GOAL_TYPES = ['loss', 'maintain', 'gain'] as const;
const MEAL_ITEM_SOURCES = ['ai', 'manual'] as const;

export type Sex = (typeof SEXES)[number];
export type ActivityLevel = (typeof ACTIVITY_LEVELS)[number];
export type GoalType = (typeof GOAL_TYPES)[number];
export type MealItemSource = (typeof MEAL_ITEM_SOURCES)[number];

export type ProfileRequest = {
  sex: Sex;
  birth_year: number;
  height_cm: number;
  weight_kg: number;
  activity_level: ActivityLevel;
};

// BMI 분류 코드 (대한비만학회 2022 — 한국 기준이라 WHO 기준과 다르다).
const BMI_CATEGORIES = ['underweight', 'normal', 'pre_obese', 'obese_1', 'obese_2', 'obese_3'] as const;

export type BmiCategory = (typeof BMI_CATEGORIES)[number];

// 주당 권장 신체활동량 (보건복지부 2023). 개인 처방이 아니라 연령대별 일반 권고다.
export type ActivityGuide = {
  moderate_min_minutes: number;
  moderate_max_minutes: number;
  vigorous_min_minutes: number;
  // 65세 이상은 고강도 상한이 낮다 (150 → 100분).
  vigorous_max_minutes: number;
  strength_days: number;
  // 평형성 운동은 65세 이상에만 있는 축 — 성인은 null.
  balance_days: number | null;
  is_senior: boolean;
  tips: string[];
  source: string;
  notice: string;
};

export type ProfileResponse = {
  id: number;
  user_id: number;
  sex: Sex;
  birth_year: number;
  height_cm: number;
  weight_kg: number;
  activity_level: ActivityLevel;
  // 서버가 응답 시 계산해 내려준다 — **앱에서 다시 계산하지 않는다**.
  // 목표 칼로리 산식이 서버·앱 양쪽에 있어 갈릴 위험을 이미 안고 있어서, BMI는 서버를 단일 진실로 둔다
  // (kcalAI-model/docs/ACTIVITY_GUIDANCE.md 3-1). 구버전 서버면 전부 null.
  bmi: number | null;
  bmi_category: BmiCategory | null;
  bmi_category_label: string | null;
  bmi_notice: string | null;
  activity_guide: ActivityGuide | null;
};

export type GoalRequest = {
  goal_type: GoalType;
  // 미지정 시 서버가 Mifflin-St Jeor로 산출한다. 지정 시 사용자 수동 덮어쓰기.
  target_kcal?: number;
  target_weight_kg?: number | null;
};

export type GoalResponse = {
  id: number;
  user_id: number;
  goal_type: GoalType;
  target_kcal: number;
  target_weight_kg: number | null;
  started_at: string;
  ended_at: string | null;
};

// 끼니 4종은 서버가 항상 전부 채워 보낸다 (배열이 아니라 객체 맵). 기록 없으면 0.
export type MealBreakdown = {
  breakfast: number;
  lunch: number;
  dinner: number;
  snack: number;
};

// 질환 축 하루 누적 (2026-07-23, 서버 DATA_MODEL.md 28장).
export type DayNutrientAxis = {
  nutrient: 'sodium' | 'potassium' | 'phosphorus';
  label: string;
  consumed_mg: number;
  // 1일 상한. **나트륨에만 있다** — 칼륨·인은 지침이 혈청 수치 기반 개인화라 상한이 없다
  // (KDOQI 2020). null이면 게이지를 그리지 않고 수치만 보여준다.
  limit_mg: number | null;
  // 상한이 아니라 투석 환자에게 흔히 쓰이는 실무 참고치. **게이지로 쓰지 않는다.**
  reference_mg: number | null;
  basis: string | null;
  // 이 축의 실측을 찾은 항목 수. total_items보다 작으면 합계가 과소평가다 — 화면이 밝힌다.
  measured_items: number;
};

export type DayNutrients = {
  axes: DayNutrientAxis[];
  total_items: number;
  notice: string;
  // 축의 basis·notice 와 칼륨·인 '하루 상한 없음'의 근거 문헌 링크 (2026-10-20, 서버 DATA_MODEL 34장).
  // 옛 서버엔 없어 빈 배열이다.
  citations: CitationLink[];
};

export type DaySummary = {
  date: string;
  // 목표 미설정이면 null (0이 아니다). 홈 화면이 "목표를 설정해주세요" CTA를 띄우는 근거.
  target_kcal: number | null;
  consumed_kcal: number;
  remaining_kcal: number | null;
  meals: MealBreakdown;
  // 질환 축 하루 누적. 해당 질환이 없으면 null → 홈은 칼로리만 그린다.
  // 옛 서버는 이 필드를 주지 않으므로 null로 흘린다(화면이 막히지 않는다).
  nutrients: DayNutrients | null;
};

export type NutritionEstimate = {
  food_label: string;
  kcal_per_serving: number;
  serving_desc: string;
  carbs_g: number | null;
  protein_g: number | null;
  fat_g: number | null;
  // 1인분이 몇 g인지 — g↔인분 환산 계수. 원물 등 1회 제공량 미상이면 null (g 입력 불가).
  serving_size_g: number | null;
  // 1인분 실측 나트륨·칼륨·인. 미측정·AI 추정 행은 null (kcalAI-model CKD_NUTRITION.md 3-5).
  // 신장병 사용자가 먹은 음식의 수치를 확인한다. 표시할 땐 선택한 양(serving_ratio)을 곱한다.
  sodium_mg: number | null;
  potassium_mg: number | null;
  phosphorus_mg: number | null;
  source: string;
};

export type MealItemInput = {
  food_label: string;
  serving_ratio: number;
  kcal: number;
  source: MealItemSource;
  confidence?: number | null;
};

export type CreateMealRequest = {
  meal_type: MealType;
  // 미지정 시 서버가 현재 시각(UTC)으로 저장한다.
  logged_at?: string;
  items: MealItemInput[];
};

export type MealItem = {
  id: number;
  food_label: string;
  serving_ratio: number;
  kcal: number;
  source: MealItemSource;
  confidence: number | null;
  // 기록 시점 영양 스냅샷. **먹은 양 기준**(1인분 실측 × serving_ratio)이고 실측이 없으면 null이다
  // (서버 리비전 0025, 응답 노출은 2026-08-03). DB 값이 나중에 바뀌어도 이 수치는 변하지 않는다 —
  // 과거 기록이 말하는 근거는 **기록된 시점의 것**이어야 하기 때문이다.
  // 등급(tier)은 여기 없다. 수치는 사실이라 굳히지만 등급은 해석이라 볼 때마다 다시 판정한다
  // (`kcalAI-model/docs/CARE_LOOP.md` §0-3).
  sodium_mg: number | null;
  potassium_mg: number | null;
  phosphorus_mg: number | null;
  sugar_g: number | null;
};

export type MealLog = {
  id: number;
  meal_type: MealType;
  logged_at: string;
  total_kcal: number;
  photo_s3_key: string | null;
  items: MealItem[];
};

// 저장된 항목(MealItem)을 그대로 다시 보낼 때 쓰는 변환. PUT은 전체 교체라 기존 항목을
// 보존하려면 조회 응답을 저장 요청 모양으로 되감아야 한다 — 끼니 구성 화면의 항목 보존
// 두 곳이 같은 5필드를 반복해 옮겨 적고 있었다.
export function toMealItemInput(item: MealItem): MealItemInput {
  return {
    food_label: item.food_label,
    serving_ratio: item.serving_ratio,
    kcal: item.kcal,
    source: item.source,
    confidence: item.confidence,
  };
}

// estimate의 404(데이터셋·캐시·AI 추정까지 모두 실패)를 일반 오류와 구분하는 명시적 오류 타입
// (DATA_MODEL.md 13·19장). 화면은 catch에서 instanceof로 판별해 에러 배너 대신 kcal 수동 입력으로
// 유도한다. 404는 결정적이라 재시도해도 같은 결과다 — 재시도 버튼을 띄우지 않는다.
export class NutritionNotFoundError extends Error {
  name = 'NutritionNotFoundError';
}

// estimate의 503(추정 백엔드 일시 장애 — Gemini 타임아웃·과부하) (DATA_MODEL.md 19장).
// 404와 달리 **일시적**이라 재시도하면 성공할 수 있다. 화면은 재시도 버튼을 유지한 채
// 수동 입력도 열어 둔다 — 사용자를 막다른 길에 두지 않는다.
export class NutritionUnavailableError extends Error {
  name = 'NutritionUnavailableError';
}

// 주/월 섭취 집계 — 케어 탭(도장판·그래프)·진료 탭(진료까지의 길)이 쓴다 (DATA_MODEL.md 15장). days는 범위 내 모든 날짜를 오름차순으로 채운다.
// 기록 없는 날도 0으로 존재한다. target_kcal은 목표 미설정 시 null (0이 아니다 — summary와 동일 규칙).
export type TrendDay = {
  date: string;
  consumed_kcal: number;
  meal_count: number;
};

export type NutrientTrendDay = {
  date: string;
  consumed_mg: number;
  measured_items: number;
  total_items: number;
};

export type NutrientTrendAxis = {
  nutrient: 'sodium' | 'potassium' | 'phosphorus';
  label: string;
  days: NutrientTrendDay[];
  // **기록한 날만** 나눈 평균. 기록 없는 날을 0으로 넣으면 "적게 먹었다"로 읽힌다.
  average_mg: number | null;
  recorded_days: number;
  limit_mg: number | null;
  // 상한이 있을 때만 셀 수 있다(나트륨). 기록 없는 날은 넘었는지 알 수 없어 제외된다.
  days_over_limit: number | null;
  reference_mg: number | null;
  basis: string | null;
};

export type NutrientTrends = {
  axes: NutrientTrendAxis[];
  notice: string;
  // DayNutrients.citations 와 같은 규칙 (2026-10-20, 34장).
  citations: CitationLink[];
};

export type TrendsResponse = {
  start_date: string;
  end_date: string;
  target_kcal: number | null;
  days: TrendDay[];
  // 질환 축 기간 추이. 해당 질환이 없으면 null (2026-07-25). 옛 서버는 안 주므로 null로 흘린다.
  nutrients: NutrientTrends | null;
};


// ── 진료 지참용 리포트 (2026-07-25) ─────────────────────────────────────────
// 목표 지표의 첫 항목("진료·영양상담에서 실제로 열어 보였는가", 서버 PRODUCT_STRATEGY §0-2)을
// 측정 가능하게 만드는 기능이다. 이 앱은 판단을 대신 내리지 않고 **판단할 사람에게 근거를
// 건넨다** — 그 사람에는 의료진·영양사가 포함된다.

export type ReportMealItem = {
  food_label: string;
  serving_ratio: number;
  kcal: number;
  // 기록 시점 스냅샷. 실측이 없던 음식은 null이고 화면도 그대로 비워 둔다 — 0으로 바꾸면
  // "안 먹었다"가 된다.
  sodium_mg: number | null;
  potassium_mg: number | null;
  phosphorus_mg: number | null;
};

export type ReportMeal = {
  date: string;
  logged_at: string;
  meal_type: MealType;
  total_kcal: number;
  items: ReportMealItem[];
};

export type ReportLabResult = {
  measured_on: string;
  panel: string;
  label: string;
  value: number;
  unit: string;
  // 지침이 정한 정상범위 문장. 근거가 없는 항목(혈압)은 null이다.
  reference: string | null;
  note: string | null;
  // 리포트 기간 이전의 검사인가. 검사 주기(3개월)가 리포트 기간보다 길어 직전 값을 함께
  // 싣기 때문에, 화면이 "기간 이전" 사실을 밝혀야 한다.
  is_before_period: boolean;
};

// 리포트 기간은 서버가 정한다 (서버 `docs/DATA_MODEL.md` 32-5). 무료는 최근 14일(레거시 회원 30일),
// 플러스는 최대 365일이고 기본은 지난 진료일부터 오늘이다. 상한보다 긴 요청은 400 이 아니라
// start_date 를 당겨 자르고 clamped=true 로 알린다 — 앱이 숫자를 하드코딩하지 않고 max_days 를 쓴다.
const REPORT_PLANS = ['free', 'plus'] as const;

export type ReportPlan = (typeof REPORT_PLANS)[number];

export type ReportRange = {
  plan: ReportPlan;
  max_days: number;
  last_visit_on: string | null;
  clamped: boolean;
  default_start_date: string;
};

export type MedicalReport = {
  start_date: string;
  end_date: string;
  generated_at: string;
  // 옛 서버(32장 이전)는 주지 않는다 — null 이면 화면이 무료·플러스 구분 없이 예전처럼 그린다.
  range: ReportRange | null;
  conditions: string[];
  ckd_stage_label: string | null;
  kcal: {
    target: number | null;
    average: number | null;
    recorded_days: number;
    total_days: number;
  };
  nutrients: NutrientTrends | null;
  // 검사 수치 — 케어 루프의 결과 축. 식단 요약과 나란히 놓여야 근거가 된다.
  labs: ReportLabResult[];
  meals: ReportMeal[];
  notice: string;
  // 이 문서에 실린 질환 축·검사 정상범위의 근거 문헌 링크 (2026-10-20, 34장). 문서 끝 '출처'에 그린다.
  // 옛 서버·민감정보를 싣지 않은 리포트는 빈 배열이다.
  citations: CitationLink[];
};

// period 를 생략하면 서버 기본 기간(무료 = 상한만큼 최근, 플러스 = 지난 진료일부터 오늘)이다.
export async function getMedicalReport(
  period: { start_date: string; end_date: string } | null = null
): Promise<MedicalReport> {
  const query =
    period === null
      ? ''
      : `?start_date=${encodeURIComponent(period.start_date)}&end_date=${encodeURIComponent(period.end_date)}`;
  const response = await apiFetch(`${HEALTH_API_URL}/me/report${query}`);

  const data = await readOk(response, '리포트 조회 실패');

  if (!isRecord(data) || !Array.isArray(data.meals) || typeof data.notice !== 'string') {
    throw new Error('서버 응답 형식이 올바르지 않습니다.');
  }

  return {
    ...data,
    range: parseReportRange(data.range),
    // 옛 서버(2026-08-03 이전)는 `labs`를 주지 않는다. 그대로 두면 화면이 undefined에
    // .map()을 걸어 리포트 전체가 크래시한다 — 검사 수치는 부가 정보이므로 빈 배열로 흘린다.
    labs: Array.isArray(data.labs) ? data.labs : [],
    // trends 와 같은 구조라 같은 파서로 읽는다 — citations 를 채우고, 어긋나면 영양 칸만 접는다.
    nutrients: parseNutrientTrends(data.nutrients),
    citations: parseCitations(data.citations),
  } as unknown as MedicalReport;
}

// 지난 진료 구간과 이번 구간을 같은 모양으로 (32-5, 플러스 전용 — 무료면 402 → apiFetch 가
// PlanLimitError 로 던진다). **판정하지 않는다** — 좋아졌다·나빠졌다는 서버도 앱도 말하지 않는다.
export type ReportIntervalNutrient = {
  nutrient: string;
  label: string;
  unit: string;
  daily_avg: number | null;
  measured_days: number;
};

export type ReportInterval = {
  start_date: string;
  end_date: string;
  total_days: number;
  recorded_days: number;
  kcal_daily_avg: number | null;
  nutrients: ReportIntervalNutrient[];
};

export type ReportCompare = {
  current: ReportInterval;
  // 지난 진료가 하나뿐이면 null — 화면이 비교 표를 숨긴다.
  previous: ReportInterval | null;
};

export async function getReportCompare(): Promise<ReportCompare> {
  const response = await apiFetch(`${HEALTH_API_URL}/me/report/compare`);
  const data = await readOk(response, '구간 비교 조회 실패');

  if (!isRecord(data)) {
    throw new Error('서버 응답 형식이 올바르지 않습니다.');
  }

  return {
    current: ensure(parseReportInterval(data.current)),
    previous: data.previous === null ? null : ensure(parseReportInterval(data.previous)),
  };
}

// 기록 직전 알러지·질병 경고 판정 (DATA_MODEL.md 16장). source는 판별 유니온 —
// 모르는 값은 recommendation-api.ts의 excluded 처리와 같은 방식으로 응답 전체를 형식 오류로 취급한다.
const FOOD_WARNING_SOURCES = ['condition', 'allergy'] as const;

export type FoodWarningSource = (typeof FOOD_WARNING_SOURCES)[number];

// 신장병·고혈압 등 영양 제한 질병 경고면 어느 영양소가 높은지. 키워드 경고·구버전 서버는 null.
// sugar 는 2026-07-25 추가(당뇨 — 첨가당). 다른 축과 달리 **등급(tier)이 없고 단위가 g** 이다.
const FOOD_WARNING_NUTRIENTS = ['sodium', 'potassium', 'phosphorus', 'sugar'] as const;

export type FoodWarningNutrient = (typeof FOOD_WARNING_NUTRIENTS)[number];

// 수치의 상대 위치. 서버가 지침 분류와 실측 mg 중 엄격한 쪽으로 판정한다
// (kcalAI-model/docs/CKD_NUTRITION.md 3-4). 나트륨은 등급을 매기지 않아 항상 null 이다.
// 추천 API의 칼륨·인 등급(recommendation-api.ts NutrientTier)도 같은 세 값이라 이 목록을 함께 쓴다.
export const NUTRIENT_TIERS = ['low', 'mid', 'high'] as const;

export type FoodWarningTier = (typeof NUTRIENT_TIERS)[number];

export type FoodWarning = {
  source: FoodWarningSource;
  code: string;
  label: string;
  // 실측 수치만으로 발동한 경고는 걸린 키워드가 없어 빈 문자열이다 (CKD_NUTRITION.md 3-5).
  matched_keyword: string;
  matched_label: string;
  nutrient: FoodWarningNutrient | null;
  // 그 축의 1인분 실측값·등급. 미측정 음식이면 null 이고 경고는 이름 기반이다.
  nutrient_mg: number | null;
  // 위 수치의 단위. **당류만 'g'** 이고 나머지는 'mg' 다. 옛 서버는 안 주므로 null → mg 로 읽는다.
  nutrient_unit: 'mg' | 'g' | null;
  tier: FoodWarningTier | null;
};

export type FoodWarningsResult = {
  warnings: FoodWarning[];
  // **판정하지 못한 음식 이름.** 경고가 없는 것과 안전한 것은 다르다 — 실측이 없고 지침
  // 키워드에도 없으면 경고가 한 건도 안 나가는데, 화면에서는 그게 "괜찮다"로 읽힌다.
  // 근거가 없다는 사실 자체를 사용자에게 돌려준다 (서버 PRODUCT_STRATEGY.md §0-1).
  unmeasured: string[];
  // 등급(tier)을 노출할 때 서버가 함께 주는 고지문. 등급 경고가 없으면 null.
  // 1인분 경계는 지침 컷오프가 아니라 1일 상한을 끼니로 나눈 정책값이라, 등급만 보여주고
  // 이 문구를 빼면 안 된다 (서버 docs/CHRONIC_NUTRITION_SOURCES.md §6 노출 원칙).
  notice: string | null;
  // 질환 경고가 기대는 지침의 원문 링크 (2026-10-20, 34장). 질환 경고가 없거나 옛 서버면 빈 배열.
  citations: CitationLink[];
};

export type CreateWeightRequest = {
  weight_kg: number;
  // 미지정 시 서버가 현재 시각(UTC)으로 저장한다.
  measured_at?: string;
};

export type WeightLog = {
  id: number;
  weight_kg: number;
  measured_at: string;
};

const HEALTH_API_URL = apiUrl('/api');

// 로컬 달력 날짜(YYYY-MM-DD). summary·meals 조회의 date 파라미터에 쓴다.
export function formatDateParam(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// 캘린더 셀 D(YYYY-MM-DD)에 추가한 끼니가 그 셀에서 다시 보이려면, 저장하는 logged_at의
// UTC 날짜가 D와 같아야 한다 — 서버는 끼니 하루를 UTC 자정으로 나누고(GET /api/meals?date=D도
// UTC 날짜 D로 필터), 추이 캘린더도 UTC 날짜로 버킷팅한다. 정오(UTC)로 앵커하면 어느 타임존에서
// 저장해도 UTC 날짜가 항상 D로 고정된다 (자정 근처 경계 밀림 방지).
//
// **지금 먹은 끼니에는 지금 시각을 쓴다** — 앵커는 과거 날짜를 위한 장치인데(서버
// `docs/DATA_MODEL.md` 4장도 "과거 날짜는 UTC 정오 앵커"로 적고 있다) 오늘 기록까지 정오로
// 눌러 두 가지가 깨져 있었다. (1) 아침에 먹은 것도 목록에 21:00(KST)으로 뜬다. (2) 하루의
// 끼니가 전부 같은 시각이 되어 시각 정렬이 무의미해지고, 항목을 더한 끼니가 목록 맨 뒤로
// 밀린다 — 사용자에겐 "방금 추가한 게 안 보인다"로 읽힌다.
//
// 단 지금 시각의 UTC 날짜가 D와 어긋나면(KST 새벽·심야) 앵커로 되돌아간다. 표시 시각의
// 정확도보다 **그 날짜 칸에서 사라지지 않는 것**이 우선이다.
export function dayAnchorLoggedAt(date: string): string {
  const now = new Date();

  if (formatDateParam(now) === date && now.toISOString().slice(0, 10) === date) {
    return now.toISOString();
  }

  return `${date}T12:00:00.000Z`;
}

// 오늘을 끝으로 하는 최근 N일(오늘 포함) 범위. 케어 탭 그래프(7·28일)와 진료 탭의 길(28일)이 쓴다.
export function recentDateRange(days: number): { start_date: string; end_date: string } {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - (days - 1));

  return { start_date: formatDateParam(start), end_date: formatDateParam(end) };
}

export async function getProfile(): Promise<ProfileResponse | null> {
  const response = await apiFetch(`${HEALTH_API_URL}/me/profile`);

  if (response.status === 404) {
    return null;
  }

  return ensure(parseProfileResponse(await readOk(response, '프로필 조회 실패')));
}

export async function putProfile(input: ProfileRequest): Promise<ProfileResponse> {
  const response = await apiFetch(`${HEALTH_API_URL}/me/profile`, {
    method: 'PUT',
    headers: JSON_HEADERS,
    body: JSON.stringify(input),
  });

  return ensure(parseProfileResponse(await readOk(response, '프로필 저장 실패')));
}

export async function getGoal(): Promise<GoalResponse | null> {
  const response = await apiFetch(`${HEALTH_API_URL}/me/goal`);

  if (response.status === 404) {
    return null;
  }

  return ensure(parseGoalResponse(await readOk(response, '목표 조회 실패')));
}

export async function putGoal(input: GoalRequest): Promise<GoalResponse> {
  const response = await apiFetch(`${HEALTH_API_URL}/me/goal`, {
    method: 'PUT',
    headers: JSON_HEADERS,
    body: JSON.stringify(input),
  });

  return ensure(parseGoalResponse(await readOk(response, '목표 저장 실패')));
}

export async function getSummary(date: string): Promise<DaySummary> {
  const response = await apiFetch(`${HEALTH_API_URL}/me/summary?date=${encodeURIComponent(date)}`);

  return ensure(parseDaySummary(await readOk(response, '오늘 요약 조회 실패')));
}

// 서버는 식약처 DB를 먼저 조회하고(유사도 검색 포함), 없으면 AI가 1회 추정해 DB에 적재한다
// (DATA_MODEL.md 13·19장). 조회 경로에 LLM은 없다 — 같은 음식은 항상 같은 값이 돌아온다.
// - 매칭 성공 시 응답 food_label은 매칭된 DB 행의 이름이라 요청 라벨과 다를 수 있다
//   (예: "오리구이" 요청 → "오리고기구이" 응답). 화면이 매칭 결과를 사용자에게 보여준다.
// - `source === 'llm'`이면 실측이 아닌 **AI 추정값**이다 → 화면이 배지로 알리고 수정을 열어 준다.
// - 404 = 추정까지 실패(음식이 아니거나 값이 비정상) → 수동 입력. 503 = 추정 백엔드 일시 장애 → 재시도.
export async function estimateNutrition(foodLabel: string): Promise<NutritionEstimate> {
  const response = await apiFetch(`${HEALTH_API_URL}/nutrition/estimate`, {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify({ food_label: foodLabel }),
  });

  const data = await readOk(response, '영양 정보 추정 실패', {
    404: NutritionNotFoundError,
    503: NutritionUnavailableError,
  });

  return ensure(parseNutritionEstimate(data));
}

export async function createMeal(input: CreateMealRequest): Promise<MealLog> {
  const response = await apiFetch(`${HEALTH_API_URL}/meals`, {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify(input),
  });

  return ensure(parseMealLog(await readOk(response, '식단 저장 실패')));
}

// 전체 교체(PUT) — 요청 구조는 createMeal과 동일하다 (DATA_MODEL.md 4장, 2026-07-11 확정).
// logged_at을 생략하면 서버가 기존 기록 시각을 유지한다 (전체 교체의 유일한 예외).
// total_kcal은 서버가 items 합계로 재계산한다. 남의 끼니·삭제된 끼니는 404 (존재 은닉).
export async function updateMeal(mealId: number, input: CreateMealRequest): Promise<MealLog> {
  const response = await apiFetch(`${HEALTH_API_URL}/meals/${mealId}`, {
    method: 'PUT',
    headers: JSON_HEADERS,
    body: JSON.stringify(input),
  });

  return ensure(parseMealLog(await readOk(response, '식단 수정 실패')));
}

export async function getMeals(date: string): Promise<MealLog[]> {
  const response = await apiFetch(`${HEALTH_API_URL}/meals?date=${encodeURIComponent(date)}`);

  return ensureList(await readOk(response, '식단 조회 실패'), parseMealLog);
}

export async function deleteMeal(id: number): Promise<void> {
  const response = await apiFetch(`${HEALTH_API_URL}/meals/${id}`, {
    method: 'DELETE',
  });

  await ensureOk(response, '식단 삭제 실패');
}

// 범위 위반(역순, 92일 초과)은 서버가 400 + 한국어 detail을 준다 (DATA_MODEL.md 15장).
export async function getTrends(startDate: string, endDate: string): Promise<TrendsResponse> {
  const response = await apiFetch(
    `${HEALTH_API_URL}/me/trends?start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}`
  );

  return ensure(parseTrendsResponse(await readOk(response, '리포트 조회 실패')));
}

const TRENDS_MAX_DAYS = 92;

// 92일보다 긴 범위의 일별 기록. 무료 리포트의 '지난 진료부터 남긴 날'이 쓴다 — 리포트는 서버가
// 최근 14일로 자르지만 남긴 날 수는 기록 자체라 막지 않는다(기록은 볼모가 아니다, 32-1).
export async function getTrendDays(startDate: string, endDate: string): Promise<TrendDay[]> {
  const windows: { start: string; end: string }[] = [];

  for (let start = startDate; start <= endDate; start = shiftDate(start, TRENDS_MAX_DAYS)) {
    const end = shiftDate(start, TRENDS_MAX_DAYS - 1);

    windows.push({ start, end: end < endDate ? end : endDate });
  }

  const results = await Promise.all(windows.map(({ start, end }) => getTrends(start, end)));

  return results.flatMap((result) => result.days);
}

// 'YYYY-MM-DD' 날짜 산술. UTC 로 계산해 기기 타임존·서머타임에 흔들리지 않는다.
export function shiftDate(date: string, days: number): string {
  return new Date(Date.UTC(...dateParts(date)) + days * 86_400_000).toISOString().slice(0, 10);
}

export function daysBetween(start: string, end: string): number {
  return Math.round((Date.UTC(...dateParts(end)) - Date.UTC(...dateParts(start))) / 86_400_000);
}

function dateParts(date: string): [number, number, number] {
  return [Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10))];
}

// 기록 확정 직전 경고 판정 (DATA_MODEL.md 16장). Bearer + sensitive_health 동의 필수(401/403).
// 경고는 부가 기능이라 화면이 실패(401/403/네트워크)를 조용히 스킵한다 — 여기서는 규약대로 던지기만 한다.
// 라벨은 1~10개. 서버가 중복을 제거하고, 해당 없으면 빈 배열을 준다.
export async function checkFoodWarnings(foodLabels: string[]): Promise<FoodWarningsResult> {
  const response = await apiFetch(`${HEALTH_API_URL}/nutrition/warnings`, {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify({ food_labels: foodLabels }),
  });

  const data = await readOk(response, '경고 판정 실패');

  if (!isRecord(data) || !Array.isArray(data.warnings)) {
    throw new Error('서버 응답 형식이 올바르지 않습니다.');
  }

  return {
    warnings: ensureList(data.warnings, parseFoodWarning),
    // notice 는 2026-07-22 추가된 필드다. 옛 서버가 안 주면 null 로 흘린다(화면이 막히지 않는다).
    notice: typeof data.notice === 'string' && data.notice !== '' ? data.notice : null,
    // unmeasured 는 2026-07-25 추가. 옛 서버가 안 주면 빈 배열이라 화면이 그대로 동작한다.
    unmeasured: Array.isArray(data.unmeasured)
      ? data.unmeasured.filter((label): label is string => typeof label === 'string')
      : [],
    citations: parseCitations(data.citations),
  };
}

export async function createWeight(input: CreateWeightRequest): Promise<WeightLog> {
  const response = await apiFetch(`${HEALTH_API_URL}/weights`, {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify(input),
  });

  return ensure(parseWeightLog(await readOk(response, '체중 저장 실패')));
}

export async function updateWeight(id: number, weightKg: number): Promise<WeightLog> {
  const response = await apiFetch(`${HEALTH_API_URL}/weights/${id}`, {
    method: 'PUT',
    headers: JSON_HEADERS,
    body: JSON.stringify({ weight_kg: weightKg }),
  });

  return ensure(parseWeightLog(await readOk(response, '체중 수정 실패')));
}

export async function deleteWeight(id: number): Promise<void> {
  const response = await apiFetch(`${HEALTH_API_URL}/weights/${id}`, { method: 'DELETE' });

  await ensureOk(response, '체중 삭제 실패');
}

export async function getWeights(): Promise<WeightLog[]> {
  const response = await apiFetch(`${HEALTH_API_URL}/weights`);

  return ensureList(await readOk(response, '체중 기록 조회 실패'), parseWeightLog);
}

// 회원 탈퇴 (DATA_MODEL.md 18장). soft delete가 아니라 물리 삭제 — 끼니·체중·펫·소유 그룹이
// 전부 파기되고 모든 토큰이 즉시 무효가 된다. 성공 시 호출부가 clearAuthSession()을 책임진다.
// 실패 시에는 세션을 유지한다 (여기서는 던지기만 한다).
export async function deleteAccount(): Promise<void> {
  const response = await apiFetch(`${HEALTH_API_URL}/me`, {
    method: 'DELETE',
  });

  await ensureOk(response, '회원 탈퇴 실패');
}

// ── 내부 헬퍼 (export 안 함) ────────────────────────────────────────────────

// nullable Numeric: null/undefined는 null로, 숫자류는 number로. 그 외는 검증 실패(undefined 반환).
function toNullableNumber(value: unknown): number | null | undefined {
  if (value === null || value === undefined) {
    return null;
  }

  return toNumber(value) ?? undefined;
}

function parseReportRange(value: unknown): ReportRange | null {
  if (!isRecord(value)) {
    return null;
  }

  const plan = oneOf(REPORT_PLANS, value.plan);
  const max_days = toNumber(value.max_days);

  if (plan === null || max_days === null || typeof value.default_start_date !== 'string') {
    return null;
  }

  return {
    plan,
    max_days,
    last_visit_on: typeof value.last_visit_on === 'string' ? value.last_visit_on : null,
    clamped: value.clamped === true,
    default_start_date: value.default_start_date,
  };
}

function parseReportInterval(value: unknown): ReportInterval | null {
  if (!isRecord(value) || !Array.isArray(value.nutrients)) {
    return null;
  }

  const total_days = toNumber(value.total_days);
  const recorded_days = toNumber(value.recorded_days);
  const kcal_daily_avg = toNullableNumber(value.kcal_daily_avg);

  if (
    typeof value.start_date !== 'string' ||
    typeof value.end_date !== 'string' ||
    total_days === null ||
    recorded_days === null ||
    kcal_daily_avg === undefined
  ) {
    return null;
  }

  const nutrients: ReportIntervalNutrient[] = [];

  for (const item of value.nutrients) {
    const daily_avg = isRecord(item) ? toNullableNumber(item.daily_avg) : undefined;

    if (
      !isRecord(item) ||
      typeof item.nutrient !== 'string' ||
      typeof item.label !== 'string' ||
      typeof item.unit !== 'string' ||
      daily_avg === undefined
    ) {
      return null;
    }

    nutrients.push({
      nutrient: item.nutrient,
      label: item.label,
      unit: item.unit,
      daily_avg,
      measured_days: toNumber(item.measured_days) ?? 0,
    });
  }

  return {
    start_date: value.start_date,
    end_date: value.end_date,
    total_days,
    recorded_days,
    kcal_daily_avg,
    nutrients,
  };
}

// 하나라도 어긋나면 통째로 null — 반쪽짜리 권고를 그리느니 카드를 숨기는 편이 낫다.
function parseActivityGuide(value: unknown): ActivityGuide | null {
  if (!isRecord(value)) {
    return null;
  }

  const numbers = [
    value.moderate_min_minutes,
    value.moderate_max_minutes,
    value.vigorous_min_minutes,
    value.vigorous_max_minutes,
    value.strength_days,
  ];

  if (
    numbers.some((entry) => typeof entry !== 'number') ||
    typeof value.is_senior !== 'boolean' ||
    typeof value.source !== 'string' ||
    typeof value.notice !== 'string' ||
    !Array.isArray(value.tips)
  ) {
    return null;
  }

  return {
    moderate_min_minutes: value.moderate_min_minutes as number,
    moderate_max_minutes: value.moderate_max_minutes as number,
    vigorous_min_minutes: value.vigorous_min_minutes as number,
    vigorous_max_minutes: value.vigorous_max_minutes as number,
    strength_days: value.strength_days as number,
    balance_days: toNullableNumber(value.balance_days) ?? null,
    is_senior: value.is_senior,
    tips: value.tips.filter((tip): tip is string => typeof tip === 'string'),
    source: value.source,
    notice: value.notice,
  };
}

function parseProfileResponse(value: unknown): ProfileResponse | null {
  if (!isRecord(value)) {
    return null;
  }

  const sex = oneOf(SEXES, value.sex);
  const activity_level = oneOf(ACTIVITY_LEVELS, value.activity_level);
  const height_cm = toNumber(value.height_cm);
  const weight_kg = toNumber(value.weight_kg);

  if (
    typeof value.id !== 'number' ||
    typeof value.user_id !== 'number' ||
    sex === null ||
    typeof value.birth_year !== 'number' ||
    height_cm === null ||
    weight_kg === null ||
    activity_level === null
  ) {
    return null;
  }

  return {
    id: value.id,
    user_id: value.user_id,
    sex,
    birth_year: value.birth_year,
    height_cm,
    weight_kg,
    activity_level,
    // 파생 지표는 구버전 서버엔 없다 — 누락·형식 불일치면 null 로 눕히고 화면이 카드를 숨긴다.
    bmi: toNullableNumber(value.bmi) ?? null,
    bmi_category: oneOf(BMI_CATEGORIES, value.bmi_category),
    bmi_category_label: typeof value.bmi_category_label === 'string' ? value.bmi_category_label : null,
    bmi_notice: typeof value.bmi_notice === 'string' ? value.bmi_notice : null,
    activity_guide: parseActivityGuide(value.activity_guide),
  };
}

function parseGoalResponse(value: unknown): GoalResponse | null {
  if (!isRecord(value)) {
    return null;
  }

  const goal_type = oneOf(GOAL_TYPES, value.goal_type);
  const target_weight_kg = toNullableNumber(value.target_weight_kg);

  if (
    typeof value.id !== 'number' ||
    typeof value.user_id !== 'number' ||
    goal_type === null ||
    typeof value.target_kcal !== 'number' ||
    target_weight_kg === undefined ||
    typeof value.started_at !== 'string' ||
    (value.ended_at !== null && typeof value.ended_at !== 'string')
  ) {
    return null;
  }

  return {
    id: value.id,
    user_id: value.user_id,
    goal_type,
    target_kcal: value.target_kcal,
    target_weight_kg,
    started_at: value.started_at,
    ended_at: value.ended_at ?? null,
  };
}

function isMealBreakdown(value: unknown): value is MealBreakdown {
  return (
    isRecord(value) &&
    typeof value.breakfast === 'number' &&
    typeof value.lunch === 'number' &&
    typeof value.dinner === 'number' &&
    typeof value.snack === 'number'
  );
}

function parseDaySummary(value: unknown): DaySummary | null {
  if (!isRecord(value)) {
    return null;
  }

  if (
    typeof value.date !== 'string' ||
    (value.target_kcal !== null && typeof value.target_kcal !== 'number') ||
    typeof value.consumed_kcal !== 'number' ||
    (value.remaining_kcal !== null && typeof value.remaining_kcal !== 'number') ||
    !isMealBreakdown(value.meals)
  ) {
    return null;
  }

  return {
    date: value.date,
    target_kcal: value.target_kcal,
    consumed_kcal: value.consumed_kcal,
    remaining_kcal: value.remaining_kcal,
    meals: value.meals,
    nutrients: parseDayNutrients(value.nutrients),
  };
}

// 질환 축은 부가 정보다 — 형식이 어긋나면 요약 전체를 실패시키지 않고 카드만 접는다.
function parseDayNutrients(value: unknown): DayNutrients | null {
  if (!isRecord(value) || !Array.isArray(value.axes) || typeof value.notice !== 'string') {
    return null;
  }

  const axes = value.axes
    .map(parseDayNutrientAxis)
    .filter((axis): axis is DayNutrientAxis => axis !== null);

  if (axes.length === 0) {
    return null;
  }

  return {
    axes,
    total_items: typeof value.total_items === 'number' ? value.total_items : 0,
    notice: value.notice,
    citations: parseCitations(value.citations),
  };
}

function parseDayNutrientAxis(value: unknown): DayNutrientAxis | null {
  if (!isRecord(value)) {
    return null;
  }

  const nutrient = value.nutrient;

  if (
    (nutrient !== 'sodium' && nutrient !== 'potassium' && nutrient !== 'phosphorus') ||
    typeof value.label !== 'string' ||
    typeof value.consumed_mg !== 'number'
  ) {
    return null;
  }

  return {
    nutrient,
    label: value.label,
    consumed_mg: value.consumed_mg,
    limit_mg: typeof value.limit_mg === 'number' ? value.limit_mg : null,
    reference_mg: typeof value.reference_mg === 'number' ? value.reference_mg : null,
    basis: typeof value.basis === 'string' ? value.basis : null,
    measured_items: typeof value.measured_items === 'number' ? value.measured_items : 0,
  };
}

function parseNutritionEstimate(value: unknown): NutritionEstimate | null {
  if (!isRecord(value)) {
    return null;
  }

  const carbs_g = toNullableNumber(value.carbs_g);
  const protein_g = toNullableNumber(value.protein_g);
  const fat_g = toNullableNumber(value.fat_g);
  const serving_size_g = toNullableNumber(value.serving_size_g);
  // 실측 3종은 누락(구버전 서버)이면 null 로 떨어진다 — toNullableNumber 가 그렇게 다룬다.
  const sodium_mg = toNullableNumber(value.sodium_mg);
  const potassium_mg = toNullableNumber(value.potassium_mg);
  const phosphorus_mg = toNullableNumber(value.phosphorus_mg);

  if (
    typeof value.food_label !== 'string' ||
    typeof value.kcal_per_serving !== 'number' ||
    typeof value.serving_desc !== 'string' ||
    carbs_g === undefined ||
    protein_g === undefined ||
    fat_g === undefined ||
    serving_size_g === undefined ||
    sodium_mg === undefined ||
    potassium_mg === undefined ||
    phosphorus_mg === undefined ||
    typeof value.source !== 'string'
  ) {
    return null;
  }

  return {
    food_label: value.food_label,
    kcal_per_serving: value.kcal_per_serving,
    serving_desc: value.serving_desc,
    carbs_g,
    protein_g,
    fat_g,
    serving_size_g,
    sodium_mg,
    potassium_mg,
    phosphorus_mg,
    source: value.source,
  };
}

function parseMealItem(value: unknown): MealItem | null {
  if (!isRecord(value)) {
    return null;
  }

  const serving_ratio = toNumber(value.serving_ratio);
  const source = oneOf(MEAL_ITEM_SOURCES, value.source);
  const confidence = toNullableNumber(value.confidence);

  if (
    typeof value.id !== 'number' ||
    typeof value.food_label !== 'string' ||
    serving_ratio === null ||
    typeof value.kcal !== 'number' ||
    source === null ||
    confidence === undefined
  ) {
    return null;
  }

  return {
    id: value.id,
    food_label: value.food_label,
    serving_ratio,
    kcal: value.kcal,
    source,
    confidence,
    // 스냅샷은 **없어도 파싱을 실패시키지 않는다** — 옛 서버(2026-08-03 이전)는 이 필드를
    // 주지 않고, 실측이 없는 음식은 서버가 null 을 준다. 둘 다 "수치를 모른다"로 수렴하고
    // 화면은 칩을 그리지 않는다. 여기서 0으로 채우면 "0mg 을 먹었다"가 되어 거짓이 된다.
    sodium_mg: typeof value.sodium_mg === 'number' ? value.sodium_mg : null,
    potassium_mg: typeof value.potassium_mg === 'number' ? value.potassium_mg : null,
    phosphorus_mg: typeof value.phosphorus_mg === 'number' ? value.phosphorus_mg : null,
    sugar_g: typeof value.sugar_g === 'number' ? value.sugar_g : null,
  };
}

function parseMealLog(value: unknown): MealLog | null {
  if (!isRecord(value)) {
    return null;
  }

  const meal_type = oneOf(MEAL_TYPES, value.meal_type);

  if (
    typeof value.id !== 'number' ||
    meal_type === null ||
    typeof value.logged_at !== 'string' ||
    typeof value.total_kcal !== 'number' ||
    (value.photo_s3_key !== null && typeof value.photo_s3_key !== 'string') ||
    !Array.isArray(value.items)
  ) {
    return null;
  }

  const items = value.items.map(parseMealItem);

  if (items.includes(null)) {
    return null;
  }

  return {
    id: value.id,
    meal_type,
    logged_at: value.logged_at,
    total_kcal: value.total_kcal,
    photo_s3_key: value.photo_s3_key ?? null,
    items: items as MealItem[],
  };
}

function parseTrendDay(value: unknown): TrendDay | null {
  if (!isRecord(value)) {
    return null;
  }

  const consumed_kcal = toNumber(value.consumed_kcal);

  if (
    typeof value.date !== 'string' ||
    consumed_kcal === null ||
    typeof value.meal_count !== 'number'
  ) {
    return null;
  }

  return {
    date: value.date,
    consumed_kcal,
    meal_count: value.meal_count,
  };
}

function parseTrendsResponse(value: unknown): TrendsResponse | null {
  if (!isRecord(value)) {
    return null;
  }

  const target_kcal = toNullableNumber(value.target_kcal);

  if (
    typeof value.start_date !== 'string' ||
    typeof value.end_date !== 'string' ||
    target_kcal === undefined ||
    !Array.isArray(value.days)
  ) {
    return null;
  }

  const days = value.days.map(parseTrendDay);

  if (days.includes(null)) {
    return null;
  }

  return {
    start_date: value.start_date,
    end_date: value.end_date,
    target_kcal,
    days: days as TrendDay[],
    // 형식이 어긋나면 카드만 접는다 — 리포트 전체를 막지 않는다(옛 서버 호환도 겸한다).
    nutrients: parseNutrientTrends(value.nutrients),
  };
}

function parseNutrientTrends(value: unknown): NutrientTrends | null {
  if (!isRecord(value) || !Array.isArray(value.axes) || typeof value.notice !== 'string') {
    return null;
  }

  const axes = value.axes.map(parseNutrientTrendAxis);

  return axes.includes(null)
    ? null
    : {
        axes: axes as NutrientTrendAxis[],
        notice: value.notice,
        citations: parseCitations(value.citations),
      };
}

function parseNutrientTrendAxis(value: unknown): NutrientTrendAxis | null {
  if (!isRecord(value) || !Array.isArray(value.days)) {
    return null;
  }

  const nutrient = value.nutrient;

  if (
    (nutrient !== 'sodium' && nutrient !== 'potassium' && nutrient !== 'phosphorus') ||
    typeof value.label !== 'string' ||
    typeof value.recorded_days !== 'number'
  ) {
    return null;
  }

  const days = value.days.map((item): NutrientTrendDay | null =>
    isRecord(item) && typeof item.date === 'string' && typeof item.consumed_mg === 'number'
      ? {
          date: item.date,
          consumed_mg: item.consumed_mg,
          measured_items: typeof item.measured_items === 'number' ? item.measured_items : 0,
          total_items: typeof item.total_items === 'number' ? item.total_items : 0,
        }
      : null
  );

  if (days.includes(null)) {
    return null;
  }

  return {
    nutrient,
    label: value.label,
    days: days as NutrientTrendDay[],
    average_mg: typeof value.average_mg === 'number' ? value.average_mg : null,
    recorded_days: value.recorded_days,
    limit_mg: typeof value.limit_mg === 'number' ? value.limit_mg : null,
    days_over_limit: typeof value.days_over_limit === 'number' ? value.days_over_limit : null,
    reference_mg: typeof value.reference_mg === 'number' ? value.reference_mg : null,
    basis: typeof value.basis === 'string' ? value.basis : null,
  };
}

function parseFoodWarning(value: unknown): FoodWarning | null {
  if (!isRecord(value)) {
    return null;
  }

  const source = oneOf(FOOD_WARNING_SOURCES, value.source);

  if (
    source === null ||
    typeof value.code !== 'string' ||
    typeof value.label !== 'string' ||
    typeof value.matched_keyword !== 'string' ||
    typeof value.matched_label !== 'string'
  ) {
    return null;
  }

  return {
    source,
    code: value.code,
    label: value.label,
    matched_keyword: value.matched_keyword,
    matched_label: value.matched_label,
    nutrient: oneOf(FOOD_WARNING_NUTRIENTS, value.nutrient),
    nutrient_unit: value.nutrient_unit === 'g' || value.nutrient_unit === 'mg' ? value.nutrient_unit : null,
    // 구버전 서버엔 없다 — 관대하게 null 로 두고 앱은 수치 없이 문구만 그린다.
    nutrient_mg: toNullableNumber(value.nutrient_mg) ?? null,
    tier: oneOf(NUTRIENT_TIERS, value.tier),
  };
}

function parseWeightLog(value: unknown): WeightLog | null {
  if (!isRecord(value)) {
    return null;
  }

  const weight_kg = toNumber(value.weight_kg);

  if (
    typeof value.id !== 'number' ||
    weight_kg === null ||
    typeof value.measured_at !== 'string'
  ) {
    return null;
  }

  return {
    id: value.id,
    weight_kg,
    measured_at: value.measured_at,
  };
}
