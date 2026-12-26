# ARCHITECTURE

## 디렉토리 구조

```
k-calAI-RN/
├── app/                        # expo-router 파일 기반 라우트 (이 안의 파일 = 화면)
│   ├── _layout.tsx             # 루트 Stack(헤더 전부 끔 — 화면마다 BackButton) + ThemeProvider + 인증 가드
│   ├── auth.tsx                # 카카오·Apple(iOS)·이메일 로그인 + 신규 회원 동의 (initialRouteName, 딥링크 kcalairn://auth 목적지). 첫 화면 맨 위가 이메일 로그인 폼(components/email-auth.tsx), 그 아래 '또는' + 카카오·Apple
│   ├── (tabs)/
│   │   ├── _layout.tsx         # 하단 탭 (식단 / 케어 / 진료) + 온보딩 게이트. index·record·account 는 href:null 로 숨김 (2026-10-05)
│   │   ├── home.tsx            # 식단 탭 - 오늘의 퀘스트(끼니 4칸 → 사진·기록) + 소금 항아리
│   │   ├── trends.tsx          # 케어 탭 - 도장판(달력)·그래프 / 질환 영양 추이 / 내 질환 도감 / 몸 기록 (라우트 이름은 옛 그대로)
│   │   ├── visit.tsx           # 진료 탭 - D-day·다녀온 날 / 진료까지의 길 / 진료 가방(리포트·검사 결과·들은 것)
│   │   ├── index.tsx           # `/` → `/home` 리다이렉트 (웹 첫 화면이 식단 탭이 되게)
│   │   ├── record.tsx          # (숨김) 옛 기록 탭 런처. 식단 탭 끼니 칸이 대신한다 — 지우지 않고 `/record`로 남김
│   │   ├── account.tsx         # (탭바에서 숨김) 내 정보 — 세 탭 머리의 동그라미로 진입. 프로필·목표·그룹·알러지·동의·로그아웃
│   ├── onboarding/             # 온보딩 스택 (consent → body → …)
│   ├── groups/                 # 그룹 스택 (내 정보 '보호자·가족과 함께 보기'에서 진입)
│   │   ├── _layout.tsx         # 인증 가드 (온보딩 레이아웃과 같은 패턴)
│   │   ├── index.tsx           # 내 그룹 목록
│   │   ├── create.tsx          # 그룹 생성
│   │   ├── join.tsx            # 초대코드로 참여 (`?code=`로 프리필)
│   │   └── [id].tsx            # 그룹 상세 (멤버·초대 링크 공유·나가기·삭제·멤버 제거)
│   ├── invite.tsx              # 초대 링크 착지점 (`/invite?code=`) — **인증 가드 밖**. 미가입자가 열어도 코드가 유실되지 않게 한다
│   ├── me/                     # 내 정보 하위 스택 (내 정보 탭에서 진입)
│   │   ├── _layout.tsx         # 인증 가드
│   │   ├── profile.tsx         # 프로필 수정 (GET/PUT /api/me/profile)
│   │   ├── goal.tsx            # 목표 수정 (GET/PUT /api/me/goal, 식단 탭 목표 줄에서도 진입)
│   │   ├── weights.tsx         # 체중 기록·수정·삭제 (POST/GET /api/weights, PUT/DELETE /api/weights/{id})
│   │   ├── conditions.tsx      # 질병 정보 수정 (GET/PUT /api/me/conditions, 칩 + 메타 폴백)
│   │   └── allergies.tsx       # 알러지 정보 수정 (GET/PUT /api/me/allergies, severity 보존)
│   ├── plan.tsx                # 이용권 (P-04, 2026-10-06 — 내 정보 '이용권'에서 진입). 플러스면 지금 이용권·구독 해지·변경(구독을 판 스토어 — App Store·Google Play)·구매 복원·'끝나면', 무료면 플러스 알아보기 카드. 옛 토스 요금제는 LegacyTossPlan(토스 구독자에게만)
│   ├── sources.tsx             # 근거와 출처 (2026-10-20 App Store 1.4.1 — 내 정보에서 진입, 화면 자신이 인증 가드). 서버 문헌(GET /api/citations) + 앱 소유 계산식·데이터(constants/citations.ts)
│   ├── plus.tsx                # 플러스 알아보기 (P-02, 2026-10-06 — 인증 가드 안). 혜택·연간/월간·(체험 상품일 때만 무료로 시작 — 10-13부터 체험 없음)·구독 고지(플랫폼별)·구매 복원. **iOS·Android(2026-10-14)에서 구매 버튼**, 웹 '휴대폰 앱(iPhone·Android)에서'. 이미 플러스면 /plan
│   ├── billing/                # 토스 결제창 착지점 스택 (사용자가 직접 들어오는 곳이 아니다)
│   │   ├── _layout.tsx         # 인증 가드 (payments 레이아웃과 같은 패턴)
│   │   ├── success.tsx         # successUrl 착지 → POST /api/billing/confirm (마운트 1회, ref 가드)
│   │   └── fail.tsx            # failUrl 착지 → 실패·취소 안내 (서버 호출 없음)
│   ├── payments/               # 결제 내역·영수증 스택 (내 정보에서 진입)
│   │   ├── _layout.tsx         # 인증 가드 (groups 레이아웃과 같은 패턴)
│   │   ├── index.tsx           # 결제 내역 목록 (GET /api/payments, 빈 상태·상태 배지)
│   │   └── [id].tsx            # 영수증 상세 (GET /api/payments/{id}, 404 안내)
│   ├── meals/                  # 끼니 기록 목록·구성 (식단 탭 끼니 칸·케어 도장판에서 진입)
│   │   ├── _layout.tsx         # 인증 가드
│   │   ├── index.tsx           # 날짜별 기록 목록 + 삭제 + 인라인 수정 + '기록 추가'·'끼니에 항목 추가' 진입점
│   │   └── compose.tsx         # 끼니 구성 — 한 끼니에 다중 항목(사진 foods[]/DB검색/직접입력), 신규·append(meal_id) 저장
│   └── recommendations/        # 식단 추천 스택 (식단 탭 '지금' 칸의 '뭐 먹지?'에서 진입)
│       ├── _layout.tsx         # 인증 가드
│       └── index.tsx           # 끼니 선택 + 오늘 추천 목록
├── services/                   # 외부 통신 + 앱 전역 상태
│   ├── auth-api.ts             # 카카오·Apple·이메일 로그인 API 클라이언트 (카카오: expo-web-browser로 서버 start URL 오픈 → 딥링크 파싱. Apple: 네이티브 시트 토큰을 서버로. 이메일: 코드 요청·확인·가입·로그인·비밀번호 재설정. 발급 전 순수 fetch, logout만 apiFetch로 Bearer 첨부)
│   ├── auth-session.ts         # 세션 싱글톤 + 영속화(SecureStore) + useAuthSession 훅 + parseAuthTokenResponse(auth-api 공유) + getWebStorage(웹 localStorage, group-invite·yesterday-summary 공유)
│   ├── calorie-api.ts          # 추론/칼로리 API 클라이언트
│   ├── photo-picker.ts         # pickPhoto('camera'|'library') — 권한 요청·거부 안내·촬영/앨범 옵션(앨범만 exif). 취소·거부는 null
│   ├── health-api.ts           # 프로필·목표·끼니·체중 (DATA_MODEL.md 3~5장) + 진료 리포트·구간 비교(32-5) + getTrendDays(92일 넘는 범위를 나눠 읽기)·shiftDate·daysBetween
│   ├── onboarding-api.ts       # 동의·건강 프로필·질병·알러지 (7장)
│   ├── meta-api.ts             # 선택지 참조 (10장) — 질병·알러지 + 신장병 병기(ckd_stages)
│   ├── group-api.ts            # 그룹 (9장)
│   ├── food-label.ts           # 식약처 라벨 → 화면 표시명. **조회 키는 안 바꾼다**. 언더스코어가 카테고리인지 재료인지 일반 판정이 불가해, 접두사가 뒤에 다시 나올 때만 뗀다
│   ├── group-invite.ts         # 그룹 초대 링크 생성·공유 문구 + 로그인 전 초대코드 보관(consume 1회). 서버 API 없음
│   ├── share.ts                # 텍스트 공유 플랫폼 shim — 웹은 Web Share API → 클립보드 폴백 (dialog.ts와 같은 이유)
│   ├── visit-api.ts            # 진료 일정 (31장) + daysUntil() 로컬 자정 기준 D-day 계산
│   ├── citations.ts            # 근거 문헌 원문 링크 (34장) — CitationLink 타입 · parseCitations(https 만 남김, 없으면 []) · withCitations · mergeCitations(url 중복 제거) · fetchCitations(GET /api/citations) · openCitation(expo-web-browser → 실패 시 Linking)
│   ├── recommendation-api.ts   # 식단 추천 (11·13장)
│   ├── subscription-api.ts     # 요금제·구독 (GET /api/plans 무인증, GET·PUT /api/me/subscription) + FALLBACK_PLANS + parseMySubscription(billing-api 재사용)
│   ├── billing-api.ts          # 자동결제 (POST /api/billing/{checkout,confirm,cancel}) + BillingChargeError(502)·BillingUnavailableError(503) · App Store 구독 확인 verifyAppStorePurchase (POST /api/billing/appstore/verify, 32장) · Google Play 구독 확인 verifyPlayPurchase (POST /api/billing/play/verify, 33장) + StoreUnavailableError(503, 둘 다)
│   ├── iap.ts                  # 플러스 인앱 구독 (expo-iap, **iOS·Android**). isIapSupported(iOS·Android + 네이티브 모듈) · isThisStore(provider) · fetchPlusProducts(현지화 가격·체험 자격·Android 기본 요금제 offerToken) · purchasePlus(구매 → 스토어별 verify → 200 뒤 finish) · restorePlus · openSubscriptionManagement(provider 로 App Store·Play 구독 화면) · RESTORE_NONE_MESSAGE · PurchaseCancelledError(오류 아님)
│   ├── toss-sdk.ts             # 토스 결제창 SDK 어댑터 — **웹 전용**. script 1회 동적 로드(프라미스 캐시), window 접근을 여기 가둔다
│   ├── payment-api.ts          # 결제 내역·영수증 (GET /api/payments, GET /api/payments/{id}) + PaymentNotFoundError(404)
│   ├── format.ts               # 날짜·시각 표시 문자열(순수 함수). 'YYYY-MM-DD'는 Date로 파싱하지 않고, ISO 시각은 기기 로컬로 그린다
│   ├── http.ts                 # 공통 fetch 래퍼(apiFetch) + PlanLimitError(402) + 응답 헬퍼 한 벌: readOk/ensureOk(실패 시 detail로 던지고 상태코드별 오류 클래스 매핑) · ensure/ensureList · isRecord · toNumber · oneOf · JSON_HEADERS
│   └── api-base.ts             # API 오리진 결정(EXPO_PUBLIC_API_ORIGIN 우선, 없으면 Expo hostUri→LAN IP 자동). apiUrl(path) — 서비스별 URL 오버라이드 없음
├── components/                 # 재사용 UI
│   ├── session-loading.tsx     # 세션 복원 대기 화면 (인증 가드 깜빡임 방지)
│   ├── signup-consents.tsx     # 가입 필수 동의 2종(모두 동의 + 이용약관·처리방침, '보기'는 체크 영역 밖). 카카오·Apple 가입 단계와 이메일 가입이 함께 쓴다
│   ├── email-auth.tsx          # 이메일 로그인·가입·비밀번호 재설정 (모드 login|signup|reset 을 안에서 전환). auth-api 를 직접 부르고 성공 시 setAuthSession
│   ├── auth-guard-stack.tsx    # 탭 밖 스택 _layout.tsx 공통 인증 가드 (loading → SessionLoading, 미인증 → <Redirect href="/auth" />)
│   ├── screen.tsx              # 화면 틀 SafeAreaView → ScrollView → 가운데 컨테이너(최대 720). keyboard·gap·contentStyle 변형만
│   ├── loading-state.tsx       # 본문 불러오는 중 카드 (스피너 + 문구)
│   ├── primary-button.tsx      # 폼 제출 민트 버튼 (loading 스피너·disabled)
│   ├── goal-form.tsx, profile-form.tsx, allergy-form.tsx, condition-form.tsx  # 온보딩(app/onboarding/)·내 정보 수정(app/me/)이 같이 쓰는 폼. 불러오기·API 저장·이동은 라우트에 두고 폼은 값·onChange·onSave만 받는다. 배타 '없음' 토글(toggleExclusive·NONE_VALUE)은 condition-form이 export
│   ├── citation-links.tsx      # '출처' 라벨 + 문헌마다 누르면 원문이 열리는 줄(Pressable link · open-in-new). 빈 배열이면 null, showUrl 은 인쇄 리포트용 (2026-10-20 App Store 1.4.1)
│   ├── error-banner.tsx        # 오류 배너 + 다시 시도 (actionLabel로 문구 교체 — 402는 '확인', 결제가 되는 앱(iOS·Android)의 사진 인식 한도만 '플러스 알아보기')
│   ├── back-button.tsx         # 탭 밖 스택 화면(그룹·요금제)의 뒤로가기
│   ├── tab-header.tsx          # 세 탭 공통 머리 — 제목(둥근 글꼴) + 내 정보 동그라미 (2026-10-05)
│   ├── detail-header.tsx       # 상세 화면 머리 — '← 식단'처럼 돌아갈 탭 이름 + 제목 (tone 으로 탭 색)
│   ├── chunky-button.tsx       # 탭 색의 두툼한 버튼 (solid = 그 화면의 할 일, outline = 보조)
│   ├── stamp-calendar.tsx      # 케어 탭 도장판 — 남긴 날에 도장. kcal·목표 색을 칸에 찍지 않는다 (옛 kcal-calendar)
│   ├── visit-path.tsx          # 진료 탭 '진료까지의 길' — 지난 4주(주별 남긴 날) → 남은 길 → 도착(진료일)
│   ├── report-free.tsx         # 무료 리포트 '지난 진료부터 보기'(P-01) — 남긴 날 수·범위 그림·기록 안심·플러스 알아보기(결제가 되는 앱에서만 — 호출부가 onPressPlus 를 null 로)
│   ├── report-plus.tsx         # 플러스 리포트(P-03) — 지난 구간과 나란히(숫자만) · 검사 수치와 식단(주별 일평균 막대, 상한 점선은 나트륨만)
│   ├── chip-group.tsx, onboarding-progress.tsx
│   ├── meal-type-card.tsx, progress-ring.tsx, next-meal-card.tsx  # (2026-10-05부터 쓰는 곳 없음 — 옛 홈 링·끼니 카드·추천 카드. 지우지 않고 남김)
│   ├── haptic-tab.tsx          # 탭 햅틱
│   └── ui/
│       └── icon-symbol.tsx / icon-symbol.ios.tsx  # 플랫폼 분기
├── hooks/                       # 현재 비어 있음 (라이트 전용 확정으로 use-color-scheme 제거, 2026-09-14)
└── assets/images/
```

## 의존성 방향

```
app/  ──→  components/  ──→  hooks/  ──→  constants/
  │             │
  └─────────────┴──→  services/
```

| 레이어 | 책임 | 의존해도 되는 것 | 의존하면 안 되는 것 |
|--------|------|------------------|---------------------|
| `app/` | 화면, 라우팅, 로컬 UI 상태 | 전부 | — |
| `components/` | 표시 전용 UI | `hooks/`, `constants/`. **예외로 `services/`의 타입·순수 함수·세션 훅**(`health-api` 타입, `food-label`, `format`, `auth-guard-stack`→`useAuthSession`)과 자기 데이터를 스스로 읽는 카드(`group-challenges`, `next-meal-card`, `weekly-coaching`, `condition-guide-card`), 그리고 `email-auth`(이메일 인증 API·`setAuthSession` — 단계가 많아 `app/auth.tsx`에 콜백 여섯 개를 늘어놓지 않으려고 직접 부른다), `citation-links`(`openCitation` — 링크를 여는 동작이 어느 화면에서나 같아 화면마다 콜백을 넘기지 않는다) | `app/`. 그 외 `services/` 호출은 props로 주입 |
| `services/` | HTTP, 응답 검증, 세션 | 없음 (RN `Platform`만) | `app/`, `components/` |
| `hooks/` | (현재 비어 있음 — 라이트 전용 확정으로 `use-color-scheme` 제거, 2026-09-14) | `constants/` | `app/`, `services/` |
| `constants/` | 정적 데이터·토큰 (`changelog.ts` 업데이트 이력) | 없음 | 전부 |

경로 별칭: `@/*` → 프로젝트 루트 (`tsconfig.json`). 상대 경로 `../../`를 쓰지 않고 `@/services/calorie-api` 형태로 import 합니다.

## 라우팅

expo-router의 파일 기반 라우팅입니다. `app/` 하위 파일이 곧 경로입니다.

| 파일 | 경로 | 비고 |
|------|------|------|
| `app/auth.tsx` | `/auth` | `unstable_settings.initialRouteName = 'auth'` |
| `app/support.tsx` | `/support` | 고객 지원(2026-10-05) — **인증 가드 없음**. App Store 지원 URL(`https://api.kcalai.link/support`)이라 로그인 없이 열린다. 문의 이메일·FAQ·사업자 정보(`BUSINESS_INFO_LINES`) |
| `app/(tabs)/home.tsx` | `/home` | **식단 탭.** 로그인·온보딩 직후 진입(`auth.tsx`·`onboarding/goal.tsx`가 `/home`으로 보낸다) |
| `app/(tabs)/index.tsx` | `/` | `/home`으로 리다이렉트만 한다. 그룹 `(tabs)`는 URL에 나타나지 않음 |
| `app/(tabs)/record.tsx` | `/record` | (숨김) 옛 기록 탭 런처 |
| `app/(tabs)/visit.tsx` | `/visit` | **진료 탭.** 다음 진료일 `GET·PUT·DELETE /api/me/next-visit` · 지난 28일 `GET /api/me/trends` → 진료까지의 길 · 진료 가방(`/report`·`/labs`·들은 것) |
| `app/(tabs)/trends.tsx` | `/trends` | **케어 탭**(2026-10-05, 옛 진료 → 돌아보기). 도장판(달 단위 `GET /api/me/trends`)·그래프(최근 7·28일) 토글, 질환 영양 추이, 내 질환 도감(`GET /api/guides`), 몸 기록(체중 `GET /api/weights` 기간 필터). 체성분·주간 조언은 2026-09-16부터 없다 |
| `app/(tabs)/account.tsx` | `/account` | (탭바에서 숨김) 내 정보. 세 탭 머리의 동그라미로 진입. 프로필·목표·그룹·알러지·동의 관리 |
| `app/onboarding/*.tsx` | `/onboarding/…` | 인증 가드 레이아웃 |
| `app/groups/index.tsx` | `/groups` | 내 그룹 목록 |
| `app/groups/create.tsx` | `/groups/create` | 그룹 생성 |
| `app/groups/join.tsx` | `/groups/join?code=XXXXXXXX` | 초대코드로 참여. `code`가 있으면 프리필(초대 링크 경유) — **자동 참여는 하지 않는다** |
| `app/invite.tsx` | `/invite?code=XXXXXXXX` | 초대 링크 착지점. **인증 가드 밖의 단일 라우트**인 것이 존재 이유다 — 초대받는 사람은 대개 미가입자라, 가드가 걸린 `/groups/join`으로 바로 보내면 로그인으로 튕기며 코드가 유실된다. 로그인 상태면 `/groups/join?code=`로 replace, 아니면 코드를 보관(`group-invite.ts`)하고 로그인 유도 |
| `app/groups/[id].tsx` | `/groups/:id` | 그룹 상세. `router.push({ pathname: '/groups/[id]', params })` |
| `app/recommendations/index.tsx` | `/recommendations` | 식단 추천 (식단 탭 '지금' 칸에서 진입, 인증 가드 레이아웃) |
| `app/me/profile.tsx` | `/me/profile` | 프로필 수정 (내 정보 탭에서 진입) |
| `app/me/goal.tsx` | `/me/goal` | 목표 수정 (내 정보·식단 탭 목표 줄에서 진입) |
| `app/me/weights.tsx` | `/me/weights` | 체중 기록 입력 + 최근 목록(줄마다 '수정' → 값 수정·삭제) |
| `app/me/conditions.tsx` | `/me/conditions` | 질병 정보 수정 (내 정보 탭에서 진입) |
| `app/me/allergies.tsx` | `/me/allergies` | 알러지 정보 수정 (내 정보 탭에서 진입, 기존 severity 보존) |
| `app/meals/index.tsx` | `/meals?date=YYYY-MM-DD` | 날짜별 끼니 기록 목록 + 삭제 + 인라인 수정 (식단 탭 채운 칸·케어 도장판에서 진입, 날짜 파라미터 유지) |
| `app/meals/compose.tsx` | `/meals/compose?date=&meal_type=&meal_id=&photoUri=…` | 끼니 구성(다중 항목). `meal_id` 있으면 append 모드(PUT 전체 교체), 없으면 신규(POST + `logged_at` 앵커). 식단 탭 끼니 칸(`meal_type` 지정)·도장판·기록 목록에서 진입 |
| `app/plan.tsx` | `/plan` | 이용권 (2026-10-06, 내 정보 '이용권'·플러스 알아보기에서 진입). 레이아웃 없는 단일 라우트라 화면 자신이 `<Stack.Screen options={{ headerShown: false }} />` + `<Redirect>` 가드를 건다. 포커스마다 `GET /api/me/subscription` 재조회(App Store 에서 해지하고 돌아오면 바뀐다). 플러스 → 지금 이용권 카드(`passRows` — 체험·다음 결제·끝나는 날 모두 `current_period_end`, `appstore`·`play` 같게) + '구독 해지·변경'(`provider`가 `appstore`면 App Store, `play`면 Google Play 정기 결제 화면 — 기기가 아니라 산 스토어로 고른다) + '구매 복원'(결제가 되는 앱) + '플러스가 끝나면'. 무료 → '플러스 알아보기' → `/plus`. `provider === 'toss'`(0명) → 옛 화면 `LegacyTossPlan`(유료 카드 → `startCheckout` + 토스 결제창, 해지 → `cancelBilling()`) |
| `app/plus.tsx` | `/plus` | 플러스 알아보기 (2026-10-06, 진입: 리포트 '플러스 알아보기'·이용권·사진 인식 402 배너 — 리포트·배너는 결제가 되는 앱(`isIapSupported()` — iOS·Android, 2026-10-14)에서만 그리고, 이용권 카드로 웹에서 들어오면 안내만). 같은 단일 라우트 가드. 이미 플러스면 `<Redirect href="/plan" />`. 구매 성공 → `router.dismissTo('/report')`(리포트에서 왔으면 그 화면으로, 아니면 교체) |
| `app/billing/success.tsx` | `/billing/success?plan=&authKey=&customerKey=` | 토스 successUrl 착지점. `confirmBilling`을 **마운트 1회**만 호출(ref 가드 — `authKey`는 1회용). `BackButton` 없음, 이동은 전부 `router.replace` (뒤가 토스 결제창이라 되돌아오면 소비된 authKey로 재confirm) |
| `app/billing/fail.tsx` | `/billing/fail?code=&message=` | 토스 failUrl 착지점. 서버를 부르지 않는다(카드 등록 자체가 없었다). `USER_CANCEL`·`PAY_PROCESS_CANCELED`는 오류가 아니라 취소로 그린다 |
| `app/payments/index.tsx` | `/payments` | 결제 내역 목록 (내 정보에서 진입, `GET /api/payments`). 포커스마다 재조회, 항목 탭 → `/payments/[id]`. 빈 목록은 빈 상태 카드 |
| `app/payments/[id].tsx` | `/payments/:id` | 영수증 상세 (`GET /api/payments/{id}`). `router.push({ pathname: '/payments/[id]', params })`. 404는 `PaymentNotFoundError` → '영수증을 찾을 수 없어요' 안내 |
| `app/report/index.tsx` | `/report` | 진료 리포트 (진료 가방·D-day '오늘'에서 진입, 인증 가드 레이아웃). **기간은 서버가 이용권으로 정한다** — 파라미터 없이 열면 서버 기본(무료 = 최근 `max_days`일, 플러스 = 지난 진료일부터 오늘). 응답 `range.plan`으로 무료(P-01)·플러스(P-03) 칸이 갈리고, `range`가 없으면(옛 서버) 예전처럼 요약만 그린다. `?start_date&end_date` 딥링크는 계속 받는다(상한을 넘으면 서버가 잘라 `clamped`) |
| `app/sources.tsx` | `/sources` | 근거와 출처 (2026-10-20, App Store 1.4.1 반려 대응 — 내 정보에서 진입). 섹션 1 '학회 지침·공공 자료'는 `GET /api/citations`(Bearer — 실패하면 ErrorBanner + 다시 시도), 섹션 2 '계산식·데이터'는 `constants/citations.ts`(Mifflin-St Jeor·식약처 DB). Bearer 가 필요한 단일 루트 라우트라 `app/plan.tsx`처럼 화면 자신이 `<Redirect>` 가드를 건다. 수치 옆의 '출처'(`components/citation-links.tsx`)와 같은 링크를 한곳에 모은다 |
| `app/updates.tsx` | `/updates` | 업데이트 이력(사용자 공지). `constants/changelog.ts`의 정적 배열을 렌더한다 — 서버·API 없음. 내 정보에서 진입 |

`groups/`·`recommendations/`·`me/`·`meals/`·`payments/`·`billing/` 스택은 루트 레이아웃에 등록하지 않고 (expo-router 자동 등록) 각 `_layout.tsx`가
온보딩 레이아웃과 같은 방식으로 자기 헤더를 숨기고 인증 가드를 겁니다. 화면 상단의 뒤로가기는
네이티브 헤더 대신 `components/back-button.tsx`를 씁니다 (탭 밖 스택 공통).

> `.expo/types/router.d.ts`(typedRoutes 생성물)는 `expo start` 시 재생성됩니다. 새 라우트를 추가하고
> 개발 서버를 띄우지 않은 채 `npx tsc`를 돌리려면 이 파일에 라우트가 반영되어 있어야 합니다.

`app.json`의 `experiments.typedRoutes: true`로 `router.replace('/auth')` 같은 호출이 타입 체크됩니다.

## 인증 가드

각 라우트가 `<Redirect>`로 **선언형** 가드를 겁니다. 루트 레이아웃은 네비게이션에 관여하지 않습니다.

`useAuthSession()`은 3-상태 판별 유니온(`AuthSessionState`)을 반환합니다.

```
{ status: 'loading' }                          복원 중 (아직 판단 불가)
{ status: 'authenticated', session }           세션 있음
{ status: 'unauthenticated' }                  세션 없음

app/(tabs)/_layout.tsx   loading → <SessionLoading/>,  unauthenticated → <Redirect href="/auth" />
app/auth.tsx             loading → <SessionLoading/>,  authenticated   → <Redirect href="/(tabs)" />
```

**복원 중(`loading`)에는 리다이렉트하지 않습니다.** 앱 시작 시 `restoreAuthSession()`이 SecureStore에서 세션을 읽는 동안 `status`가 `loading`이고, 이때 `null`(미인증)로 간주해 로그인으로 튕기면 이미 로그인된 사용자가 깜빡입니다. 두 가드 모두 `loading`이면 `components/session-loading.tsx`를 그리고 판단을 미룹니다.

루트 레이아웃(`app/_layout.tsx`)은 `useEffect`에서 `restoreAuthSession()`만 호출합니다. **네비게이션은 하지 않습니다** — 복원이 끝나 `hydrated`가 켜지면 스토어 리스너가 각 가드를 리렌더하고, 가드가 `<Redirect>`로 스스로 이동합니다.

로그인 성공 시 `setAuthSession()`이 세션 스토어 리스너를 깨우고, `auth.tsx`가 리렌더되면서 `<Redirect>`가 탭으로 넘깁니다. 명령형 `router.replace()`는 쓰지 않습니다.

**루트 레이아웃(`app/_layout.tsx`)에서 `useEffect` + `router.replace()`로 가드를 걸면 안 됩니다.** 그 effect는 네비게이터가 마운트되기 전에 실행될 수 있고, expo-router의 `assertIsReady()`가 다음 예외를 던집니다.

```
Attempted to navigate before mounting the Root Layout component.
Ensure the Root Layout component is rendering a Slot, or other navigator on the first render.
```

`<Redirect>`는 `useFocusEffect` 안에서 동작하므로 화면이 실제로 마운트·포커스된 뒤에만 이동하며, 내부적으로 `try/catch`까지 걸려 있어 이 예외가 구조적으로 발생하지 않습니다.

## 세션 상태

`services/auth-session.ts`는 **모듈 전역 변수 + 리스너 Set** 기반의 경량 스토어입니다. Context나 상태 라이브러리를 쓰지 않습니다.

```
currentSession: AuthTokenResponse | null   (모듈 스코프)
hydrated: boolean                          (복원 완료 여부)
listeners: Set<() => void>

setAuthSession(s)     → currentSession = s → notify() → 저장(네이티브 SecureStore / 웹 localStorage)
clearAuthSession()    → currentSession = null → notify() → 저장소 삭제
restoreAuthSession()  → (__DEV__ 개발 세션 ?? 저장소 읽기) → currentSession 복원 → hydrated = true → notify()
useAuthSession()      → useSyncExternalStore(subscribe, getSnapshot) → AuthSessionState 반환 (스냅샷은 notify 시점에 캐시)
```

**영속화: 네이티브는 `expo-secure-store`, 웹은 `localStorage`** (`auth-session.ts`가 `Platform.OS`로 분기 — `expo-secure-store`가 web을 지원하지 않기 때문입니다). `setAuthSession`/`clearAuthSession`이 저장·삭제하고, 앱 시작 시 `restoreAuthSession()`이 복원합니다. 복원 시 `parseAuthTokenResponse`(로그인 응답과 같은 검증)로 파싱값을 런타임 검증합니다.
**로컬 개발 세션:** `__DEV__`이고 `EXPO_PUBLIC_DEV_AUTH_SESSION`(`../dev.sh`가 넣는다)이 있으면 저장된 세션보다 먼저 복원합니다(`readDevSession`). 로컬은 카카오 허용 IP 제한으로 로그인할 수 없어서입니다. 저장소에 쓰지 않으므로 기동할 때마다 이 값이 이깁니다. 서버가 401을 주면 평소처럼 `clearAuthSession`으로 로그인 화면이 됩니다 (`docs/DEVICE_TESTING.md` A).
**웹도 새로고침하면 로그인이 유지됩니다.** 이것이 토스 결제창(브라우저를 통째로 되돌린다)에서 복귀한 `/billing/success`가 Bearer로 `confirm`을 부를 수 있는 이유입니다 — 메모리 전용이었다면 결제 확인이 401로 끊깁니다.
**토큰 첨부:** `access_token`은 `services/http.ts`의 `apiFetch`가 세션이 있을 때 `Authorization: Bearer`로 붙입니다. 인증 API(`auth-api.ts`)는 순수 `fetch`를 써 헤더를 붙이지 않습니다.

## 데이터 흐름

### 인증 — 카카오 로그인 (`app/auth.tsx`, 2026-07-14)

로그인/회원가입 탭이 없습니다. **카카오가 신규(`is_new`)를 알려주므로** 앱이 미리 물어볼 이유가 없습니다.

```
[카카오로 시작하기]
  └─ startKakaoLogin()
       └─ WebBrowser.openAuthSessionAsync(
            `{AUTH_API_URL}/kakao/start?platform=native|web`, 'kcalairn://auth')
            → 서버 302 → 카카오 동의 → 카카오 → 서버 콜백 → 딥링크 복귀
       └─ Linking.parse(result.url)
            ← code=<1회용 연동코드>&is_new=true|false        (성공)
            ← error=cancelled|invalid_state|expired|kakao_unavailable   (실패)
              cancelled → KakaoCancelledError (에러 배너 없이 조용히 원상복귀)
              그 외      → 한국어 메시지 Error

  ├─ is_new=false ─ loginWithKakao(link_code)
  │                   └─ POST {AUTH_API_URL}/kakao/login  { link_code }
  │                        ← { access_token, token_type, expires_at, user }
  │                        404 → KakaoNotRegisteredError → 가입 단계로 이어 붙임
  │                        400 → KakaoLinkExpiredError    → 처음부터 다시
  │
  └─ is_new=true ── (같은 화면에서 동의 2종 + 요금제 카드 3종)
                      └─ signupWithKakao(link_code, { agreed_terms, agreed_privacy, plan_code })
                           └─ POST {AUTH_API_URL}/kakao/signup
                                400 → KakaoLinkExpiredError (TTL 10분 초과·1회용 소비)
                                      → 화면이 'kakao' 단계로 되돌리고 재시도를 안내

  └─ setAuthSession(result)   → SecureStore 저장 + 스토어 notify
       └─ auth.tsx 리렌더 → <Redirect href="/(tabs)" /> (router.replace 아님)
```

연동 코드는 **1회용·TTL 10분**입니다 (서버 `auth_service.LINK_CODE_TTL_MINUTES`). 요금제 목록은 가입 단계에 진입할 때만 `GET /api/plans`(무인증)로 읽고, 실패하면 번들 폴백(`FALLBACK_PLANS`)으로 그립니다 — 네트워크 오류로 가입이 막히면 안 됩니다.

**웹:** `platform=web`으로 열면 **전체 페이지 이동**으로 카카오에 갔다가 서버가 같은 오리진의 `/auth?…`로 되돌리고, `app/auth.tsx`가 `consumeKakaoWebRedirect()`로 쿼리를 읽어 로그인·가입을 잇습니다(팝업은 expo-web-browser 의 state 대조가 성립하지 않아 2026-07-14에 버렸다 — `startKakaoLogin` 주석). **이 탭에서 시작한 로그인의 결과만 받습니다**(2026-12-13 보안 점검): `startKakaoLogin`이 sessionStorage 에 시작 시각(`kakao-web-login-started`)을 남기고, 표시가 없거나 10분(서버 state TTL)이 지났으면 코드를 버립니다. 이미 로그인한 상태에서도 소비하지 않습니다. 그러지 않으면 공격자가 자기 연동 코드로 만든 `/auth?code=…` 링크 하나로 피해자를 **공격자 계정에** 로그인시켜, 피해자가 적는 건강 기록을 가져갈 수 있었습니다. 네이티브는 `openAuthSessionAsync`가 딥링크를 곧장 받아 이 경로를 타지 않습니다(`consumeKakaoWebRedirect()`가 null).

### 인증 — Apple 로그인 (iOS 전용, 2026-10-05)

카카오만 있으면 App Store 심사 4.8에서 거부되어 붙였습니다. 브라우저를 거치지 않고 **네이티브 시트(`expo-apple-authentication`)가 준 토큰을 서버가 검증**합니다. 웹·안드로이드에는 버튼이 없습니다(`isAppleLoginAvailable()` — 웹은 패키지가 가짜 모듈로 떨어져 false).

```
[Apple로 계속하기]  (공식 버튼 — disabled 가 없어 누름 처리에서 막는다)
  └─ startAppleLogin() → signInAsync({ requestedScopes: [FULL_NAME] })   이메일은 요청하지 않는다
       ← { identity_token, authorization_code, nickname }   이름은 Apple 이 최초 인증 때만 준다
       ERR_REQUEST_CANCELED → AppleCancelledError (배너 없이 원상복귀)
  └─ loginWithApple(identity_token) → POST {AUTH_API_URL}/apple/login
       404 → AppleNotRegisteredError → credential 을 들고 카카오와 같은 동의 단계로
  └─ signupWithApple(credential, 동의) → POST {AUTH_API_URL}/apple/signup
       400 + 만료 문구 → AppleLoginExpiredError → Apple 시트를 한 번 더 띄워 새 토큰으로 한 번만 재시도
                                               (이름은 첫 값 유지, 실패하면 처음 단계로)
```

`authorization_code`는 서버가 Apple과 교환해 refresh token으로 보관하고(암호화), **탈퇴 때 Apple에 철회를 요청**합니다(심사 5.1.1(v)). 만료 판정은 400 본문의 문구로 가르므로(`APPLE_EXPIRED_DETAIL`) 서버 문구와 문자 단위로 같아야 합니다.

### 인증 — 이메일 (`components/email-auth.tsx`, 2026-10-06)

카카오·Apple 옆 세 번째 수단이고 **플랫폼 제한이 없습니다**. 브라우저·딥링크 없이 화면 안에서 끝납니다. 카카오와 달리 **로그인/가입을 사용자가 고릅니다** — 서버가 가입 여부를 숨기므로(코드 요청은 가입 여부와 무관하게 같은 문구, 로그인 실패도 한 문구) 앱이 알아낼 길이 없습니다. 기본은 로그인이고 가입·재설정은 아래 링크입니다.

```
첫 화면 맨 위  (app/auth.tsx 'kakao' 단계 → <EmailAuth onModeChange />, 가입·재설정 중에는 카카오·Apple 버튼을 숨긴다)
  login   이메일·비밀번호 → loginWithEmail → POST /api/auth/email/login → setAuthSession
  signup  ① 이메일 → requestEmailSignupCode → POST /email/signup/code   (60초 동안 다시 받기 비활성)
          ② 코드 6자리 → verifyEmailSignupCode → POST /email/signup/verify   (확인만, 소비 안 함)
             ↳ 확인돼야 ③④가 열린다. 이메일 칸을 바꾸면 코드·확인 상태를 버리고 ①부터
          ③ 닉네임(1~20) + [중복확인] → checkEmailNickname → POST /email/signup/nickname (코드 필요, 결과는 칸 아래)
             비밀번호(영문+숫자 8~64)·확인  ④ SignupConsents   (중복확인을 통과한 닉네임이어야 가입 버튼이 켜진다)
          ⑤ signupWithEmail → POST /email/signup (약관 버전은 auth-api 가 legal.ts 에서 읽는다) → setAuthSession
  reset   이메일 → requestPasswordResetCode → POST /email/password-reset/code
          코드·새 비밀번호·확인 → resetPassword → POST /email/password-reset
          → 서버가 그 계정의 세션을 모두 끊는다 → 성공 문구와 함께 login 모드로(이메일은 채운 채)

  setAuthSession(result) → auth.tsx 리렌더 → <Redirect href="/home" />   (카카오·Apple 과 같다)
```

- 실패는 전부 서버의 한국어 `detail`을 그대로 보입니다(429 재요청 제한·503 메일 발송 불가 포함). 상태코드별 예외 클래스를 두지 않습니다.
- 비밀번호는 컴포넌트 상태에만 있고 저장·로그하지 않습니다. 모드를 바꾸면 비웁니다.
- iOS 자동완성·비밀번호 저장을 위해 이메일 칸은 `textContentType="username"`, 비밀번호는 `password`/`newPassword`, 코드는 `oneTimeCode`입니다.

### 탭 정보 구조 (2026-10-05 화면 재구성)

탭은 **할 일이 있는 곳 셋**만 둔다 — 식단 관리 · 케어 · 진료(병원 연계). 예전 홈은 카드 9장이 같은
무게로 쌓이고 맨 위가 '남은 kcal' 큰 링이라 잔액을 보여 주는 핀테크 앱처럼 읽혔고, 정작 할 일(사진)은
다른 탭에 있었다. 탭마다 게임 장치 하나·색 하나다(디자인 원본: 캔버스 '케어테이블 화면 재구성').

```
식단 (home.tsx, 주황) — 오늘의 퀘스트                       매일 · 끼니마다
  ├─ TabHeader  '10월 5일 (월) · 420 / 2,200 kcal'  ← kcal 은 큰 링이 아니라 이 한 줄
  ├─ VisitStrip 다음 진료까지 N일 → /visit          (등록 안 했거나 지났으면 그리지 않음)
  ├─ YesterdayCard                                  (CARE_LOOP §6 — 하루 1회, 닫을 수 있음)
  ├─ 오늘의 퀘스트  아침·점심·저녁 3칸 중 몇 칸         (간식은 퀘스트에 넣지 않는다)
  │    끼니 4칸(자리 고정) — 채운 칸: 도장 + 음식 + 나트륨 / '지금' 칸: 사진 찍기·앨범·직접 입력·뭐 먹지?
  │    / 빈 칸: 남기기 → /meals/compose?meal_type=
  ├─ AI_USE_NOTICE                                  (사진이 이 탭에서 바로 시작되므로 사전고지가 여기)
  └─ DayNutrientsCard  소금 항아리(상한 있는 축만) + 칼륨·인 숫자

케어 (trends.tsx, 청록) — 내 몸 도감                         일주일에 한두 번
  ├─ 돌아보기  [도장판 | 그래프]  StampCalendar + DayDetail / KcalBarChart + 요약
  ├─ NutrientTrends    (두 모드 모두 — 보고 있는 기간)
  ├─ ConditionGuideCard  '내 질환 도감' 가로 카드 → /guides/[condition]
  └─ 몸 기록  WeightSection

진료 (visit.tsx, 파랑) — 진료까지의 길                       진료와 진료 사이(약 3개월)
  ├─ DdayCard          미등록: '언제 가세요? [적기]' / D-N / 오늘: [리포트]
  │  AfterVisitCard    지났으면: 한 바퀴 완주 → ① 검사 결과 옮겨 적기 ② 들은 말·다음 진료일 적기
  ├─ VisitPath         지난 4주(주별 남긴 날) → 남은 길 → 도착(진료일)
  └─ 진료 가방         진료 리포트(/report, 기간은 서버가 이용권으로 정한다) · 검사 결과(/labs) · 진료에서 들은 것
```

**게임 장치의 규칙** — 게임처럼 만들면서 기존 원칙을 깨지 않는 선:
- **도장은 잘 먹어서가 아니라 남겨서** 받는다. 칸에 kcal·목표 색을 찍지 않는다(챌린지를 숨긴 이유와 같다, KCAL-18).
- **순위·경쟁·연속 끊김 표시 없음.** 빈 칸은 점선일 뿐 코랄이 아니고, '지금 채워도 돼요'라고 쓴다.
- **채워지는 그릇은 상한이 있는 축만**(나트륨). 칼륨·인은 숫자와 근거 문장만 둔다(KDOQI 2020).
- **진료는 예약이 아니라 준비.** 아이콘은 가방, 버튼은 '적기'(의료법 제27조 제3항 — 서버 CARE_LOOP §3).
- 이번 주 조언·BMI·권장 운동량은 **넣지 않는다**(2026-09-16, KCAL-36·37 판정 제거 결정 유지).

⚠️ **지난 진료일은 서버에 없다.** `next-visit`은 하나만 저장하고 PUT 이 덮어쓴다(DATA_MODEL 31장). 그래서
길의 출발점은 '지난 진료'가 아니라 **지난 4주**다 — 없는 날짜를 지어내지 않는다.
(2026-10-06 서버 32-6부터 지난 진료가 남고 리포트 응답 `range.last_visit_on`으로 온다. 리포트는 이 날짜를
쓰지만 길은 아직 지난 4주에서 출발한다.)

⚠️ **라우트 이름은 그대로입니다**(`home`·`trends`). URL 이 바뀌면 저장해 둔 링크가 깨집니다. 숨긴 화면
(`record`·`account`)은 탭바에서만 빠졌고 경로는 살아 있습니다(원칙: KCAL-14 — 지우지 않고 숨긴다).

기록 확정 화면의 경고 배너에는 **'다음 끼니에 맞는 메뉴 보기'** 액션이 붙습니다. 경고를 막다른 길로
두지 않기 위한 것이고, 기록을 막지 않으므로 이미 먹은 것을 지우라는 뜻이 아닙니다(그래서 '다음 끼니').

### 상세 화면 (2026-10-05 상세 화면 기획)

탭에서 한 번 더 들어가는 화면도 **할 일 하나**다. 머리는 `DetailHeader`(돌아갈 탭 이름·탭 색),
그 화면의 할 일 버튼은 `Screen`의 `footer`(아래 고정)에 `ChunkyButton` 하나. 탭 색은
`constants/tab-tone.ts`의 `TAB_TONES`가 정본이다. 디자인 원본: 캔버스 '상세 화면' 페이지.

| 들어오는 곳 | 화면 | tone | 할 일 (footer) | 끝나면 |
|---|---|---|---|---|
| 식단 끼니 칸 · 그날의 식탁 빈 칸 · 추천 '이걸로 먹었어요' | `meals/compose` 기록 추가 | meal | 저장하고 {끼니} 도장 받기 | 화면 안 도장 → 뒤로 |
| 식단 채운 칸 · 케어 도장판(`from=care`) | `meals/index` 그날의 식탁 | meal / care | (없음 — 빈 끼니 칸이 동작) | — |
| 식단 '뭐 먹지?' · 기록 경고 '다음 끼니' | `recommendations` 뭐 먹지? | meal | 카드마다 '이걸로 먹었어요' → compose `food_label` | 기록 추가 |
| 케어 도감 카드 · 기록 경고 '왜?'(`?axis=`) | `guides/[condition]` 질환 도감 | care | 진료 때 물어볼 것에 담기 | 진료 가방 |
| 케어 몸 기록 | `me/weights` 체중 기록 | care | 오늘 몸무게 적기 | — |
| 진료 가방 리포트 · 진료 당일 | `report` 진료 리포트 | visit | 진료실에서 크게 보기 / 인쇄·PDF | — |

**진료 리포트 무료·플러스** (2026-10-06, 서버 DATA_MODEL 32-1·32-5 · 화면 기획서 P-01·P-03). 막는 것은 리포트
기간뿐이고 요약·검사 수치·무엇을 먹었나·크게 보기·인쇄·`MedicalDisclaimer`는 둘 다 같다.

```
GET /api/me/report            (파라미터 생략 = 서버 기본 기간)  → range { plan, max_days, last_visit_on, clamped, default_start_date }
  plan=free  ReportFreeCard  지난 진료일 ~ 오늘을 getTrendDays 로 읽어 'N일 중 M일 남김' + 주별 범위 그림(보이는 주만 파랑)
             지난 진료일이 없으면 숫자·그림 대신 '진료일 적기' → /visit.  '플러스 알아보기' → /plus 는 결제가 되는 앱(iOS·Android)에서만
  plan=plus  기간 바꾸기  지난 진료부터 · 3개월 · 6개월 · 1년(365) → 같은 API 를 start/end 로 다시
             GET /api/me/report/compare → ReportCompareCard  previous=null 이면 숨김, 402 면 표만 뺀다
             ReportLabOverlay  리포트의 nutrients.axes[].days 로 주별 일평균 막대 + labs 검사일 주 표시
  range=null (옛 서버)  두 칸 없이 예전 요약만
```

- **판정하지 않는다** — 비교 표·막대에 색·화살표·'좋아졌다'가 없다. 막대는 한 색이고 상한을 넘은 주도 같은 색이다.
- **상한 점선은 나트륨에만**(`limit_mg`). 칼륨·인은 막대만 — 참고치를 선으로 그으면 없는 기준을 만든다. 점선은
  짧은 막대를 늘어놓아 그린다(한쪽 dashed 테두리는 Android 에서 실선이 된다).
- 주별 일평균은 **실측이 있던 날만** 나눈다(`measured_items > 0`) — 빈 날을 0으로 넣으면 적게 먹은 것으로 읽힌다.
- 기간 숫자(무료 14일)는 앱에 없다 — `range.max_days`를 쓴다. 진료 탭은 리포트에 기간을 넘기지 않는다(플러스 기본 기간을 덮는다).
| 진료 가방 검사 결과 · 다녀온 날 ① | `labs` 검사 결과 | visit | 적은 결과 저장(여러 항목 한 번에) | — |

- **추천 → 기록**: `recommendations`가 `/meals/compose`에 `{ date, meal_type, food_label }`을 넘기면 compose가
  마운트 때 한 번 검색 추가와 같은 경로(estimate, 쿼터 0)로 그 음식을 담는다. 자동 저장은 하지 않는다.
- **물어볼 것**: `GET·PUT /api/me/next-visit`의 `questions`(줄바꿈 목록). 도감은 `addVisitQuestion()`으로
  한 줄을 덧붙이고, 진료 탭 가방의 '물어볼 것'이 목록을 고치고 지운다. 진료일이 없어도 담을 수 있다.
- 같은 화면이 두 탭에서 열리면(그날의 식탁) 들어온 탭의 tone 을 쓴다 — 뒤로가기가 돌아갈 곳을 말해야 한다.

### 그룹 초대 링크 (2026-07-22) — **서버 API 추가 없음**

```
그룹 상세 [링크 공유]                                    app/groups/[id].tsx
  └─ buildInviteMessage(name, code)                      services/group-invite.ts
  └─ shareText(message)                                  services/share.ts
       네이티브 → Share.share
       웹      → navigator.share → (미지원·거부 시) clipboard.writeText → 'copied' 안내

받는 사람이 링크를 연다   https://api.kcalai.link/invite?code=A7K2MPQ9
  └─ app/invite.tsx  (인증 가드 밖)
       로그인됨   → router.replace('/groups/join?code=…')  → 코드 프리필, 사람이 [참여하기]
       미로그인   → rememberPendingInvite(code) → /auth
                    로그인(카카오·Apple·이메일) (+ 신규면 온보딩) → /(tabs)
                    app/(tabs)/home.tsx 가 consumePendingInvite() → /groups/join?code=…
```

- **`/invite`가 인증 가드 밖에 있는 것이 이 설계의 핵심**입니다. 초대를 받는 사람은 대개 미가입자라, 가드가 걸린 `/groups/join`으로 바로 보내면 `<Redirect href="/auth" />`가 코드를 버립니다.
- **자동 참여는 하지 않습니다.** 잘못 눌러 들어간 그룹을 되돌리는 UI가 없어, 마지막 확인은 사람이 합니다.
- 보관한 코드는 `consumePendingInvite()`가 **읽으면서 지웁니다** — 홈에 올 때마다 참여 화면이 끼어들면 안 됩니다.
- 링크 오리진은 웹에서 `window.location.origin`(접속한 도메인을 따라감), 네이티브는 운영 도메인 상수입니다(`EXPO_PUBLIC_PUBLIC_WEB_ORIGIN`으로 덮어쓸 수 있음). 웹앱과 API가 같은 오리진이라 링크를 연 사람은 앱 설치 없이 참여합니다.
- 네이티브 앱 설치자가 링크를 눌러도 **브라우저로 열립니다** — 유니버설 링크(`apple-app-site-association` + `associatedDomains`)는 아직 없습니다.

### 자동결제 (2026-07-16, 토스페이먼츠 빌링) — **웹 전용**

```
app/plan.tsx  [구독하기]   (isBillingSupported() = Platform.OS === 'web' 일 때만 그린다)
  └─ startCheckout(planCode)          → POST /api/billing/checkout
       ← { client_key, customer_key, amount, order_name }   503 → BillingUnavailableError
  └─ requestBillingAuth({ clientKey, customerKey, successUrl, failUrl })   services/toss-sdk.ts
       └─ loadTossSdk()  웹에서만 <script src="…/v2/standard"> 1회 주입(프라미스 캐시) → window.TossPayments
       └─ TossPayments(clientKey).payment({ customerKey }).requestBillingAuth({ method:'CARD', … })
            ※ 브라우저가 통째로 이동하므로 이 호출은 정상 흐름에서 resolve하지 않는다
                 성공 → {origin}/billing/success?plan=<code>&authKey=…&customerKey=…
                 실패 → {origin}/billing/fail?code=…&message=…

app/billing/success.tsx   (billing/_layout.tsx 가드가 세션 복원 뒤에만 마운트시킨다)
  └─ useEffect + ref 가드 → confirmBilling({ authKey, customerKey, planCode })  # 마운트 1회
       └─ POST /api/billing/confirm → 카드 등록 + 최초 청구 → MySubscription
            502 → BillingChargeError      '결제하지 못했어요'  (구독 미활성화)
            503 → BillingUnavailableError '결제 서비스를 준비 중이에요'
            그 외 → '결제를 완료하지 못했어요'
       └─ 실패해도 confirm을 재호출하지 않는다 → router.replace('/plan')로 처음부터

app/billing/fail.tsx      code=USER_CANCEL|PAY_PROCESS_CANCELED → 오류가 아닌 '취소' 톤

app/plan.tsx  [자동결제 해지] → 화면 내 2단계 확인 → cancelBilling() → POST /api/billing/cancel
```

**세션은 웹에서 `localStorage`에 남는다**(`auth-session.ts`). 결제창이 브라우저를 통째로 되돌려 앱이 새로 시작돼도 `restoreAuthSession()`이 세션을 복원하므로 `confirm`에 Bearer가 붙는다 — `billing/_layout.tsx`가 복원 전(`loading`)에는 Stack을 그리지 않아 자식이 마운트되지 않게 막는 것이 이 흐름의 전제다.

**`Alert.alert`를 해지 확인에 쓰지 않는다.** react-native-web의 구현이 `static alert() {}`(no-op)이라 결제 주 무대인 웹에서 확인이 통째로 사라진다. 화면 안 2단계 확인(`confirmBox`)은 두 플랫폼에서 같게 동작한다.

> 2026-10-06: 위 토스 흐름은 `app/plan.tsx`의 `LegacyTossPlan`으로 옮겨 `provider === 'toss'`이면서 유료가 살아 있거나 청구 예정이 남은 회원에게만 그린다. 판매는 아래 플러스(인앱 구독)다.

### 플러스 — App Store·Google Play 인앱 구독 (2026-10-06 iOS · 2026-10-14 Android, 서버 DATA_MODEL.md 32·33장)

```
app/plus.tsx   (마운트 1회) fetchMySubscription() + [isIapSupported()] fetchPlusProducts()
                 └─ initConnection 1회(프라미스 캐시, 실패는 캐시하지 않음) → fetchProducts({ skus, type:'subs' })
                      iOS      → isEligibleForIntroOfferIOS(groupId)
                      Android  → subscriptionOffers 에서 기본 요금제(id === basePlanIdAndroid) offerTokenAndroid (없으면 상품 제외)
               [7일 무료로 시작하기]  (hasFreeTrial 이 아니면 '플러스 구독하기' — Android 는 늘 '플러스 구독하기')
                 └─ app_account_token 이 null(옛 서버) → 시작하지 않고 안내
                 └─ purchasePlus(product, app_account_token)                         services/iap.ts
                      └─ requestPurchase({ type:'subs', request:{
                           apple:{ sku, appAccountToken },
                           google:{ skus:[sku], subscriptionOffers:[{ sku, offerToken }], obfuscatedAccountId: app_account_token } } })
                           (expo-iap 가 플랫폼 쪽만 읽는다. Android 도 결제 시트가 끝날 때까지 기다렸다가 구매 목록으로 resolve)
                           취소 → PurchaseCancelledError (배너 없음) · 그 외 스토어 오류 → 한국어 한 문장
                           purchased 거래 없음(구입 요청 승인 대기·Play 대기 결제) → 'pending' 안내
                      └─ iOS      verifyAppStorePurchase(transactionId)            POST /api/billing/appstore/verify
                         Android  verifyPlayPurchase(productId, purchaseToken)     POST /api/billing/play/verify (서버가 acknowledge)
                           200 → finishTransaction (실패는 삼킨다 — 구독은 이미 붙었다) → 'verified'
                           503·네트워크 → "결제는 Apple에(Google Play에) 남아 있어요 — '구매 복원'"  ·  400·409 → 서버 문구 그대로
                 └─ 'verified' → router.dismissTo('/report')
               [구매 복원] (plus·plan 공통) → restorePlus()
                 └─ restorePurchases()(iOS AppStore.sync, Android 는 조회) → getAvailablePurchases({ onlyIncludeActiveItemsIOS })
                 └─ 플러스 상품 구매마다 verify → finish     (없으면 false → RESTORE_NONE_MESSAGE)
app/plan.tsx   [구독 해지·변경] → openSubscriptionManagement(provider, store_product_id)
                 appstore → iOS 앱: showManageSubscriptionsIOS()(StoreKit 구독 관리 시트) · 실패·웹: https://apps.apple.com/account/subscriptions
                 play     → https://play.google.com/store/account/subscriptions?sku=<상품ID>&package=com.kcalai.kcalairn
```

- **웹은 이 흐름을 타지 않는다** — `isIapSupported()`가 false 라 상품 조회도 하지 않는다. 앱인데 네이티브 모듈이 없는 곳(Expo Go·expo-iap 이전 개발 빌드)도 false 다(`requireOptionalNativeModule('ExpoIap')` — Android 모듈 이름도 `ExpoIap`). expo-iap 의 import 자체는 지연 해석이라 웹 정적 렌더(`expo export --platform web`)에서도 터지지 않는다(2026-10-06 확인, 2026-10-14 compose·report 가 iap 를 import 한 뒤 다시 확인).
- 가격은 스토어의 `displayPrice`, 할인율·'월 ~꼴'은 스토어 `price`로만 계산한다(하드코딩 없음). Android 는 expo-iap 가 기본(반복) 가격 단계로 채운다.
- 앱 전역 구매 리스너는 없다 — 자동 갱신은 서버가 스토어 알림(Apple 32-4·Google RTDN 33-4)으로 맞추고, 끝나지 않은 거래는 복원이 다시 집는다.
- **iOS 의 구독 관리는 앱 안 시트**다(2026-11-10). TestFlight 에서 산 구독은 기기의 실제 Apple ID 로 샌드박스에서 결제돼, App Store 구독 페이지(링크)·설정 › 구독·설정 › 샌드박스 계정 어디에도 나오지 않는다 — Apple DTS 가 답한 해지 방법은 앱이 `showManageSubscriptions` 를 띄우는 것뿐이다. 운영 구독도 같은 시트로 관리된다. 시트가 던지면 링크로 넘어가고, 시트가 돌려주는 '바뀐 구독' 목록은 쓰지 않는다(상태는 서버가 Apple 알림으로 맞춘다). Android 는 Play 정기 결제 화면에 라이선스 테스터 구독도 나와 링크 그대로다.
- 이용권 화면은 `provider`(`appstore`·`play`)로 표시와 해지 경로를 가른다. 가격은 이 기기 스토어에서 산 구독일 때만 붙인다(`isThisStore`).

### 식단 분석 · 끼니 구성 (2026-07-16, 다중 항목)

식단 탭의 끼니 칸이 **런처**다(2026-10-05 — 그 전엔 기록 탭 `app/(tabs)/index.tsx`, 지금은 숨긴
`record.tsx`). '사진 찍기'는 카메라를 바로 열고, '앨범·직접 입력'·빈 칸은 오늘 날짜·그 끼니로
**끼니 구성 화면**(`app/meals/compose.tsx`)에 진입한다. 실제 분석·구성·저장은 compose 한 곳에 있다 —
과거 날짜(캘린더)·기존 끼니에 항목 추가(기록 목록)와 같은 로직을 공유한다.

```
식단 탭 끼니 칸 (런처)
  └─ '사진 찍기' pickPhoto('camera') → router.push('/meals/compose',
        { date: 오늘, meal_type, ...photoParams(asset) })      # services/photo-picker.ts
  └─ '앨범·직접 입력'·빈 칸 → router.push('/meals/compose', { date: 오늘, meal_type })

app/meals/compose.tsx   params: date, meal_type?, meal_id?(=append), photoUri?, food_label?, from?('care')
  ├─ (append) getMeals(date) → meal_id의 기존 항목 로드 (전체 교체 PUT에 그대로 다시 보냄)
  ├─ (photoUri 있으면) 마운트 시 1회 자동 분석
  │
  ├─ analyzePhoto(asset)                       # 사진당 쿼터 1건
  │    └─ uploadFoodPhoto → POST /api/predict
  │         ← { foods: [{ label, score, portion_g }], vision_used, vision_limit }
  │            (foods 없으면 predictions를 foods로 수용 — 전환기 대비)
  │    └─ 각 food → estimateNutrition(food.label)   # 쿼터 0, 병렬. 일부 실패해도 나머지 살림
  │         성공 → 초안(source:'ai', kcalText=matched kcal_per_serving)
  │         실패(404/503) → 초안(kcal 비움 → 직접 입력 유도)
  │
  ├─ (food_label 있으면) 마운트 시 1회 addFoodByName(food_label)  # 추천 '이걸로 먹었어요', 저장은 사람이
  ├─ addFoodByName(name)                       # 검색창과 같은 경로, 쿼터 0
  │    └─ estimateNutrition(name) → 초안(source:'manual')
  │         404 → 입력 이름으로 빈 kcal 초안 + 안내
  ├─ addManual()                               # 빈 초안(source:'manual') → 인라인 입력
  │
  ├─ 각 초안: 이름·1인분 kcal·섭취량(chips) 개별 수정 / 삭제. 항목 kcal = round(perServing × ratio)
  ├─ checkFoodWarnings(현재 초안 라벨들)         # 추가·삭제 시 백그라운드, 실패는 조용히 스킵
  │
  └─ saveMeal()
       신규:  createMeal({ meal_type, logged_at: `${date}T12:00:00Z`, items })  # UTC 정오 앵커
       append: updateMeal(meal_id, { meal_type: 기존, items: [기존…, 신규…] })  # logged_at 생략
       └─ 신규: 화면 안 도장('{끼니} 칸을 채웠어요') → '확인' → router.back()   # 남겨서 받는 도장
          append: 바로 router.back()
          # 이전 화면(식단 탭·도장판·기록 목록)이 useFocusEffect로 재조회
```

**`logged_at` UTC 앵커:** 서버는 끼니 하루를 **UTC 자정**으로 나눈다(`GET /api/meals?date=`도 UTC 날짜로 필터).
캘린더 셀 `D`에 추가한 끼니가 그 셀에서 다시 보이려면 `logged_at`의 UTC 날짜가 `D`여야 하므로,
`services/health-api.ts`의 `dayAnchorLoggedAt(date)`가 `D`의 **정오(UTC)**로 앵커한다(타임존 무관 고정).

> 레거시 `requestCalorieDetail`(`/api/gpt-predict`)은 2026-07-12에 제거됐습니다. 칼로리·영양은
> `/api/nutrition/estimate`(식약처 DB)를 씁니다. `/api/predict` 응답은 2026-07-16에 `predictions`→`foods`로 바뀌었습니다.

## 오류 처리 흐름

`services/*.ts`의 각 함수는 요청을 `apiFetch`(인증 필요) 또는 `fetch`(인증 API)로 보내고, 응답을 `services/http.ts`의 `readOk`/`ensureOk`로 처리합니다. 경로는 `api-base.ts`의 `apiUrl(path)`로 만듭니다.

```
apiFetch(input, init)
  └─ 세션 있으면 Authorization: Bearer 첨부
  └─ 401  → clearAuthSession()
  └─ 402  → toPlanLimitError(response) 로 PlanLimitError 를 던짐 (개별 서비스 함수는 다루지 않음)

readOk(response, fallback, statusErrors?)              # ensureOk + 본문 JSON (204 면 null)
  └─ ensureOk(response, fallback, statusErrors?)
       └─ !response.ok →
            readErrorMessage(response)
              └─ text() → 비었으면 ''
              └─ JSON.parse 시도
                   ├─ data.detail이 배열   → item.msg 를 '\n'으로 join   (Pydantic 422 대응)
                   ├─ data.detail 존재     → String(data.detail)
                   └─ parse 실패           → 원문 text
            └─ 메시지가 비었으면 `${fallback}: ${status}`
            └─ statusErrors[status] 가 있으면 그 오류 클래스로, 없으면 Error 로 던짐
```

화면은 `catch`에서 `error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'`로 받아 `errorMessage` 상태에 넣고 `ErrorBanner`로 표시합니다.

**402(요금제 한도)는 예외입니다.** 화면은 `catch`에서 `instanceof PlanLimitError`를 먼저 판별해 같은 `ErrorBanner`를 **`actionLabel="확인"` + 닫기**로 그립니다 — 한도 초과는 재시도로 풀리지 않기 때문입니다(2026-09-14, 전용 `PlanLimitBanner` 컴포넌트 삭제. 2026-09-29 판매 경로가 없어 '요금제 업그레이드' → `/plan`을 뺐다). **2026-10-06: 사진 인식 한도(`resource === 'vision_daily'`, 플러스 아님)만 `actionLabel="플러스 알아보기"` → `router.push('/plus')`**(`app/meals/compose.tsx`) — 2026-10-14부터 결제가 되는 앱(`isIapSupported()` — iOS·Android)에서, 웹은 구매 경로가 없어 여전히 '확인'이다.

`readErrorMessage`·`readOk`·`ensureOk`는 `services/http.ts`의 **공통 함수**입니다. 개별 서비스 함수를 재정의하지 않고 이를 import 합니다.

## 플랫폼 분기

| 분기 방식 | 위치 |
|-----------|------|
| 파일명 접미사 (`.ios.tsx`) | `components/ui/icon-symbol.ios.tsx` |
| `Platform.OS` 런타임 분기 | `services/*.ts`의 기본 URL, `calorie-api.ts`의 FormData 구성, `iap.ts`의 `isIapSupported()`(iOS·Android + 네이티브 모듈 — 플러스 구매 경로)·스토어별 verify·문구, `app/plus.tsx`의 플랫폼별 구독 고지와 웹('휴대폰 앱에서') 안내 |

## 외부 시스템

| 시스템 | 용도 | 접점 |
|--------|------|------|
| `kcalAI-model` (FastAPI) | 인증, 이미지 분류, 칼로리 설명 | `services/auth-api.ts`, `services/calorie-api.ts` |
| OS 카메라 / 사진 라이브러리 | 이미지 입력 | `expo-image-picker` (권한 문구는 `app.json`). 동영상을 찍지 않으므로 **마이크 권한은 끈다**(`microphonePermission: false` — Android `RECORD_AUDIO` 를 매니페스트에서 제거, iOS `NSMicrophoneUsageDescription` 미삽입. 2026-10-06, Play 데이터 보안 양식·심사 질문을 줄이려고) |

### 서버 계약

| 앱 함수 | 경로 | 요청 | 응답 |
|---------|------|------|------|
| `uploadFoodPhoto` | `POST /api/predict` | `multipart/form-data`, `file` | `{ foods: [{ label, score, portion_g }], vision_used, vision_limit }` — 사진 속 **서로 다른 음식들**(후보 나열이 아님), 라벨은 **한국어**, 최대 10. `portion_g`·사용량 2종은 `number \| null`로 좁혀 받고, `foods` 없으면 `predictions`를 foods로 수용(전환기). 쿼터는 **사진당 1건**, 초과 시 **402**(`PlanLimitError`) |
| `startKakaoLogin` | `GET /api/auth/kakao/start?platform=native\|web` | — (브라우저가 연다) | 302 → 카카오 → 서버 콜백 → 딥링크 `kcalairn://auth?code=…&is_new=…` 또는 `?error=…`. 앱은 `expo-web-browser`만 쓴다 (네이티브 카카오 SDK 없음) |
| `loginWithKakao` | `POST /api/auth/kakao/login` | `{ link_code }` | `{ access_token, token_type, expires_at, user }`. **404 = 미가입**(`KakaoNotRegisteredError`), **400 = 연동 코드 만료·소비**(`KakaoLinkExpiredError`) |
| `signupWithKakao` | `POST /api/auth/kakao/signup` | `{ link_code, agreed_terms, agreed_privacy, plan_code \| null }` | 같은 `AuthTokenResponse`. 동의 누락 422, `false` 400. `plan_code` 생략 시 서버가 무료(lite) 부여. 연동 코드 TTL 10분 초과 시 400 |
| `requestEmailSignupCode` / `requestPasswordResetCode` | `POST /api/auth/email/signup/code`, `POST /api/auth/email/password-reset/code` | `{ email }` | `{ message }` — 가입 여부와 무관하게 같은 문구. 400 형식 오류 · **429** 재요청 1분·하루 10회 · **503** 메일 발송 불가 |
| `checkEmailNickname` | `POST /api/auth/email/signup/nickname` | `{ email, code, nickname }` | `{ message }`. 400 = 이미 쓰는 닉네임(코드 시도 횟수 1 소모)·코드 틀림·만료. 확인된 가입 코드가 있어야 묻는다(가입 여부 노출 방지) |
| `verifyEmailSignupCode` | `POST /api/auth/email/signup/verify` | `{ email, code }` | `{ message }`. 확인만 하고 소비하지 않는다. 400 = 코드 틀림·만료 |
| `signupWithEmail` | `POST /api/auth/email/signup` | `{ email, code, password, nickname, agreed_terms, agreed_privacy, terms_version, privacy_version }` | `AuthTokenResponse`. `plan_code` 안 보냄 → lite. 400 = 코드·비밀번호 규칙·닉네임·동의·약관 버전 |
| `loginWithEmail` | `POST /api/auth/email/login` | `{ email, password }` | `AuthTokenResponse`. 400 하나의 문구(없는 이메일·틀린 비번·잠김) |
| `resetPassword` | `POST /api/auth/email/password-reset` | `{ email, code, new_password }` | `{ message }`. 서버가 그 계정의 모든 세션을 끊는다 |
| `fetchPlans` | `GET /api/plans` | — | `{ plans: [{ code, label, price_krw, daily_vision_quota, max_group_members, max_pets, max_owned_groups }] }`. `max_pets`는 서버가 계속 주지만 **화면에 그리지 않는다**(2026-08-18). **무인증**(가입 화면이 로그인 전에 호출) — 실패 시 `FALLBACK_PLANS`(번들 폴백)로 그린다 |
| `fetchMySubscription` / `changePlan` | `GET·PUT /api/me/subscription` | PUT: `{ plan_code }` | `{ plan, vision_usage: { used, limit, remaining, resets_at }, started_at, status, current_period_end, next_billing_at, cancel_at_period_end, provider, store_product_id, is_trial, app_account_token }`. 뒤 4필드는 2026-10-06(32장) **추가** — 없으면 null/false, `provider`는 없을 때 `next_billing_at`이 있으면 `'toss'`(서버 백필 규칙과 같다). 뒤 4필드는 2026-07-16 **추가**(기존 3필드 불변)라 `parseMySubscription`이 누락 시 무료 회원 기본값(`'active'`/null/false)으로 흘린다 — 신규 필드 때문에 화면 전체가 막히면 안 된다. `plan`은 **실효 플랜**(만료된 유료 구독은 lite). **PUT은 무료 전환 전용** — 유료 플랜은 400이고, 무료 전환은 남은 유료 기간을 포기시키므로 화면은 대신 `cancelBilling`을 쓴다 |
| `startCheckout` | `POST /api/billing/checkout` | `{ plan_code }` | `{ customer_key, client_key, plan_code, amount, order_name }`. `client_key`는 공개값이고 **이 응답으로만** 받는다(번들에 두지 않는다). `amount`는 표시 전용 — 실제 청구액은 confirm에서 서버가 다시 정한다. **503** = 결제 키 미설정 → `BillingUnavailableError` |
| `confirmBilling` | `POST /api/billing/confirm` | `{ auth_key, customer_key, plan_code }` — **금액 필드 없음** | `MySubscriptionResponse`. `auth_key`는 **1회용**이라 호출부가 중복을 막는다. **502** = 결제사 청구 실패 → `BillingChargeError`(이때 구독은 활성화되지 않고, 실패는 `payments` 원장에 `failed`로 남는다), **503** → `BillingUnavailableError` |
| `verifyAppStorePurchase` | `POST /api/billing/appstore/verify` | `{ transaction_id }` | 200(본문 안 씀 — 화면이 구독을 다시 읽는다). **400** 플러스 상품 아님·번들 불일치·거래 없음 · **409** 다른 계정에서 산 구독(문구 그대로) · **503** → `StoreUnavailableError`. 32-3 계약 기준 — 2026-10-06 로컬 서버에 아직 없음 |
| `verifyPlayPurchase` | `POST /api/billing/play/verify` | `{ product_id, purchase_token }` | 200(본문 안 씀). 서버가 `subscriptionsv2.get`으로 확인하고 **acknowledge 까지 한다**. **400** 플러스 상품 아님·구매 없음·결제 대기(PENDING) · **409** 다른 회원의 구매(문구 그대로) · **503** → `StoreUnavailableError`. 33-3 계약 기준 — 2026-10-14 서버 작업 트리(미커밋) `api/billing_api.py`·`schemas/billing_schema.py` 소스 대조, 로컬 서버가 꺼져 `openapi.json` 미실측 |
| `cancelBilling` | `POST /api/billing/cancel` | — (바디 없음) | `MySubscriptionResponse`. 즉시 무료가 아니라 `current_period_end`까지 유료를 유지한다(`status='canceled'`, `cancel_at_period_end=true`). **400** = 해지할 유료 구독 없음 |
| `getPayments` / `getPayment` | `GET /api/payments`, `GET /api/payments/{id}` | — (Bearer) | `{ payments: [PaymentItem] }`(최신순) / `PaymentItem`. `PaymentItem = { id, order_id, plan_code, plan_label, amount, status, method\|null, approved_at\|null, fail_reason\|null, created_at }`. `status`·`amount`는 서버 참조값이라 유니온으로 굳히지 않고 `string`·유한수로 받는다. 단건 **404** = `PaymentNotFoundError`(재시도 대신 안내). 자동결제 연동(2026-07-16, 24장) 이후 `confirm`·갱신 배치가 이 원장을 채운다 — 실패한 청구도 `status='failed'` + `fail_reason`(사용자용 한국어)로 남는다. 결제 이력이 없는 회원은 여전히 빈 배열 |
| `updateMeal` | `PUT /api/meals/{meal_id}` | `createMeal`과 동일 구조 (전체 교체) | `MealLog`. `logged_at` 생략 시 기존 기록 시각 유지, `total_kcal`은 서버가 items 합계로 재계산. 남의 끼니·삭제된 끼니 404 (DATA_MODEL.md 4장) |
| `deleteAccount` | `DELETE /api/me` | — | `{ message }`. **물리 삭제** — 끼니·체중·펫·소유 그룹 전부 파기, 전 토큰 즉시 무효. 성공 시에만 호출부가 `clearAuthSession()` (DATA_MODEL.md 18장) |
| `createGroup` / `getGroups` / `joinGroup` | `POST·GET /api/groups`, `POST /api/groups/join` | `{ name, kind }` / — / `{ invite_code }` | `GroupSummary` (생성·목록·참여 동일 형태). 초대 링크로 들어온 참여도 이 API 하나를 쓴다 — 링크는 코드 전달 수단일 뿐이라 **서버 API가 늘지 않는다** |
| `getGroupDetail` | `GET /api/groups/{id}` | — | 상세 + `members[]`(**`nickname`** = 카카오 닉네임. 2026-07-14 이전의 `phone_number_masked`를 대체. 닉네임이 없으면 서버가 '이름 미설정'을 준다) + `pets[]`(서버 계약이라 파싱은 유지, 화면에는 그리지 않는다) |
| `leaveGroup` / `deleteGroup` / `removeMember` | `DELETE /api/groups/{id}/members/me`, `DELETE /api/groups/{id}`, `DELETE /api/groups/{id}/members/{user_id}` | — | `{ message }`. 소유자 탈퇴 400("그룹 삭제로 진행" 안내), 비소유 삭제·제거 403, 비멤버는 404 (존재 은닉) (DATA_MODEL.md 17장) |
| `getRecommendation` | `GET /api/recommendations?meal_type&date` | 쿼리 파라미터 | `{ meal_type, rec_date, items[], excluded[], cached, disclaimer }`. `excluded`는 판별 유니온(`allergen`/`condition`/`filtered`), `items`는 빈 배열 가능. 미동의 403 → `ConsentRequiredError`. `disclaimer`는 서버 문자열을 그대로 표시 |
| `getMedicalReport` | `GET /api/me/report[?start_date&end_date]` | 생략 = 서버 기본 기간 | 기존 리포트 + **`range`**(`{ plan: 'free'\|'plus', max_days, last_visit_on, clamped, default_start_date }`, 없으면 `null` — 옛 서버). 상한(무료 14일, 플러스 365일)보다 긴 요청은 400 이 아니라 `start_date`를 당겨 자르고 `clamped=true` (DATA_MODEL.md 32-5) |
| `getReportCompare` | `GET /api/me/report/compare` | — (Bearer) | `{ current: Interval, previous: Interval \| null }`, `Interval = { start_date, end_date, total_days, recorded_days, kcal_daily_avg, nutrients: [{ nutrient, label, unit, daily_avg, measured_days }] }`. 지난 진료 구간(직전 → 지난 진료 전날) ↔ 이번 구간(지난 진료 → 오늘). **플러스 전용 — 무료는 402**(`PlanLimitError`, `resource='report_compare'`). 판정 필드 없음 |
| `getTrendDays` | `GET /api/me/trends` × N | 92일씩 나눠 병렬 호출 | `TrendDay[]`(이어 붙인 일별). 무료 리포트의 '지난 진료부터 남긴 날'용 — 리포트 기간 밖이지만 기록 자체는 막지 않는다(32-1) |
| `getTrends` | `GET /api/me/trends?start_date&end_date` | 쿼리 파라미터 (YYYY-MM-DD) | `{ start_date, end_date, target_kcal: number\|null, days[] }`. `days`는 범위 내 전 날짜 오름차순(빈 날 0). 역순·92일 초과는 400 + 한국어 `detail`. 체중은 포함하지 않음 — 앱이 `getWeights()`를 기간 필터해 병행 표시 (DATA_MODEL.md 15장) |
| `estimateNutrition` (개정) | `POST /api/nutrition/estimate` | `{ food_label }` | 식약처 DB 유사도 검색(pg_trgm). 응답 `food_label`은 매칭된 DB 이름(요청과 다를 수 있음). 미매칭 404 → `NutritionNotFoundError` (수동 입력 유도) |
| `checkFoodWarnings` | `POST /api/nutrition/warnings` | `{ food_labels }` (1~10개) | `{ warnings: [{ source: 'condition'\|'allergy', code, label, matched_keyword, matched_label }] }` — 해당 없으면 빈 배열. Bearer + sensitive_health 동의 필수(403). 기록 탭이 라벨 확정 시 백그라운드로 호출해 확정 카드에 경고 배너를 그린다 — 실패는 조용히 스킵, 저장은 막지 않는다 (DATA_MODEL.md 16장) |

그룹 계약의 정본은 `kcalAI-model/docs/DATA_MODEL.md` 9장, 그룹 라이프사이클(탈퇴·삭제·제거·해제)은 17장,
회원 탈퇴는 18장입니다.

> **2026-08-18 — 반려동물은 앱에서 제거했습니다.** `app/pets/`·`components/pet-form.tsx`·
> `services/pet-api.ts`와 `attachPetToGroup`·`detachPetFromGroup`을 삭제했습니다. 서버 테이블·
> 라우트·`plans.max_pets`·`GroupDetail.pets[]`는 **그대로 있습니다** — 응답 파싱은 서버 계약이라
> 유지하고 화면만 그리지 않습니다. 되살리려면 이 커밋을 되돌립니다. 판단 근거는
> `docs/DESIGN.md`의 같은 날 행.
끼니·체중·온보딩(`health-api.ts`, `onboarding-api.ts`, `meta-api.ts`)은 3~5·7·10장을 따릅니다.
식단 추천(`recommendation-api.ts`)과 영양 조회 유사도·404 규약은 11·13장을 따릅니다.

`dev_code`(휴대폰 OTP 개발 편의 응답)는 2026-07-14 카카오 로그인 전환과 함께 서버·앱 양쪽에서 **사라졌습니다.**

두 엔드포인트 모두 실패 시 `{"detail": "<사용자용 한국어 메시지>"}`를 반환합니다. `readErrorMessage`가 `detail`을 뽑아 화면 배너에 그대로 표시합니다. 서버는 내부 예외를 `task-logs/error_log.txt`에만 남깁니다.
