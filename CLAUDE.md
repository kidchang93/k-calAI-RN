# k-calAI-RN - Knowledge Base

> 이 문서는 Claude가 프로젝트 작업 시 실수를 방지하기 위한 엄격한 기준을 제공합니다.

## 프로젝트 개요

**k-calAI-RN**은 만성질환 식이돌봄 서비스 **케어테이블(CARE TABLE)**의 Expo/React Native 앱입니다. (서비스명 이력: kcalAI → 밀케어 2026-08-14 → **케어테이블 2026-08-18**. `slug`·`scheme`·번들 ID는 딥링크·스토어 식별자라 바꾸지 않습니다.) 사진 한 장으로 음식을 추정하고 예상 칼로리를 확인하는 흐름을 제공합니다.

독립적인 칼로리 계산 앱이 아니라 상위 헬스케어 앱의 기능이라는 위치를 유지합니다. 제품 맥락은 `docs/PROJECT_PLANNING.md`를 참조하세요.

### 핵심 기술 스택

| 항목 | 기술 |
|------|------|
| 프레임워크 | Expo ~54.0.30 |
| 라우팅 | expo-router ~6.0.21 (파일 기반) |
| 런타임 | React 19.1.0, React Native 0.81.5 |
| 언어 | TypeScript ~5.9.2 (`strict: true`) |
| 네비게이션 | @react-navigation (bottom-tabs, native) |
| 이미지 입력 | expo-image-picker ~17.0.11 |
| 인앱 구독 | expo-iap ^5.8.2 (2026-10-06 iOS, 2026-10-14 Android(Google Play Billing — openiap-google 3.6.2). 네이티브 모듈 — **새 빌드가 있어야 동작**. Expo Go·웹·옛 빌드에는 없다) |
| 아이콘 | @expo/vector-icons (MaterialIcons), expo-symbols |
| 린트 | eslint 9 + eslint-config-expo (flat config) |
| 테스트 | **없음** (프레임워크 미도입) |
| 실험 기능 | `newArchEnabled`, `typedRoutes`, `reactCompiler` |

---

## 빌드 및 실행 명령어

> **운영 배포·스토어 빌드는 `/kcal-release` 스킬로만 한다**(2026-10-05 — `~/.claude/skills/kcal-release`). 웹·서버 배포, iOS 빌드→TestFlight, Android 빌드의 사전 점검(깨끗한 트리·tsc/lint·운영과 같은 3.10 pytest·업데이트 이력)과 확인 스크립트가 거기 있다. App Store Connect 앱 ID `6819191246`(`eas.json` `submit.production.ios.ascAppId`) — API 키 값은 저장소에 두지 않는다.

```bash
npm install

npm start              # Expo 개발 서버
npm run ios            # iOS 시뮬레이터
npm run android        # Android 에뮬레이터
npm run web            # 웹

npm run lint           # expo lint  (확인 완료: 통과)
npx tsc --noEmit       # 타입 체크  (확인 완료: 통과)
```

| 목적 | 명령어 | 상태 |
|------|--------|------|
| 타입 체크 | `npx tsc --noEmit` | 통과 확인 |
| 린트 | `npm run lint` | 통과 확인 |
| 테스트 | 없음 | <!-- TODO: 확인 필요 - 테스트 프레임워크 미도입 --> |
| 포맷 | 없음 | Prettier 설정 없음 |

> Expo 템플릿의 `npm run reset-project`(`scripts/reset-project.js`, `app/`을 `app-example/`로 옮기는 파괴적 스크립트)는 **2026-09-14에 삭제했습니다** — 쓰지 않는 스캐폴드용 스크립트였습니다.

---

## 환경변수

`EXPO_PUBLIC_` 접두사가 붙은 값만 클라이언트 번들에 주입됩니다. **비밀값을 넣지 마세요.**

**API base는 `services/api-base.ts`가 자동 결정합니다** — Expo 개발 서버 호스트(`Constants.expoConfig.hostUri`)에서 Mac의 LAN IP를 꺼내 `http://<LAN_IP>:8000`으로 붙습니다(실기기 포함). 시뮬레이터/에뮬레이터는 `127.0.0.1`/`10.0.2.2` 폴백. 따라서 아래 오리진 오버라이드는 **선택**(원격·터널 서버 강제용)이며 보통 설정하지 않습니다. 실기기(iPhone) 테스트는 **`docs/DEVICE_TESTING.md`** 참조.

| 변수 | 용도 | 위치 |
|------|-------------|------|
| `EXPO_PUBLIC_API_ORIGIN` | API 오리진 강제(예: `https://api.kcalai.link`). **모든 서비스가 이 하나를 따른다** — 서비스별 `EXPO_PUBLIC_*_API_URL`은 2026-09-14에 없앴다. `eas.json`의 빌드 프로파일이 운영 오리진을 넣는다 | `services/api-base.ts` |
| `EXPO_PUBLIC_PUBLIC_WEB_ORIGIN` | 네이티브에서 만드는 그룹 초대 링크의 오리진(웹은 접속 도메인을 따른다) | `services/group-invite.ts` |
| `EXPO_PUBLIC_BUSINESS_*` | 약관·처리방침·고객 지원 화면의 사업자 정보(`NAME`·`OWNER`·`REG_NO`·`ADDRESS`·`EMAIL`·`PHONE`(2026-10-05, 전자상거래법 제10조), 선택 `MAIL_ORDER_NO`). 호스팅 서비스 제공자(AWS)는 코드 고정값이다. **약관에 공개되는 값**이라 비밀이 아니다. 하나라도 비면 `[[...]]`와 '초안' 경고가 보인다. ⚠️ EAS 클라우드 빌드는 gitignore 된 `.env`를 올리지 않는다 — `eas env:set production`으로 같은 이름을 등록한다(2026-10-05 등록 완료 — `eas env:list production`) (2026-09-29). **2026-10-13 사업자 교체: 호시이 스토어 → 미드나잇모찌(대표 이창규, 880-54-00995, 일반과세 — 통신판매업 신고번호 있음)** — `.env`·`eas env` 둘 다 바꿨고 약관·처리방침 1.4 와 함께 나간다 | `constants/legal.ts` |
| `EXPO_PUBLIC_DEV_AUTH_SESSION` | (오버라이드 아님) 로컬 개발 세션 JSON — **`../dev.sh`가 넣는다**. `__DEV__`에서만 읽고 저장된 세션보다 우선한다. 아래 '비밀값 금지'의 **유일한 예외**: 로컬 DB·로컬 pepper에서만 유효하고, 프로덕션 export는 빌드 시점에 값이 있어도 번들에 남지 않는다(2026-09-13 `expo export`로 확인) | `services/auth-session.ts` |

기본 오리진(base)은 `services/api-base.ts`가 결정합니다(위 설명). 새 서비스는 `apiUrl('/api/…')` 패턴을 따르세요 — 호스트 분기·개별 환경변수를 서비스 파일에 두지 않습니다.

기본값 폴백이 있어 `.env` 없이도 로컬에서 동작합니다. 오버라이드가 필요하면 `.env.example`을 `.env`로 복사해 값을 바꾸세요(`.env`는 gitignore).

---

## 서버 의존성

이 앱은 `kcalAI-model` (FastAPI) 서버를 기능 서버로 사용합니다.

| 목적 | 메서드 | 앱이 호출하는 경로 | 서버 실제 경로 | 상태 |
|------|--------|--------------------|----------------|------|
| 카카오 로그인 시작 | `GET` | `/api/auth/kakao/start?platform=native\|web` | 동일 | 일치 (2026-07-14, 서버 `api/auth_api.py` 대조). 앱은 `expo-web-browser`의 `openAuthSessionAsync`로 이 URL만 연다 — **네이티브 카카오 SDK를 쓰지 않는다** |
| 카카오 로그인 (기존 회원) | `POST` | `/api/auth/kakao/login` | 동일 | 일치. 바디 `{ link_code }`. **404 = 미가입** → `KakaoNotRegisteredError`(앱이 가입 단계로 보낸다), **400 = 연동 코드 만료·소비** → `KakaoLinkExpiredError` |
| 카카오 회원가입 (신규) | `POST` | `/api/auth/kakao/signup` | 동일 | 일치. 바디 `{ link_code, agreed_terms, agreed_privacy, plan_code }` — 동의 2종 필수(false면 400·누락 시 422), `plan_code` 생략 시 lite |
| **Apple 로그인 (iOS)** | `POST` | `/api/auth/apple/login`, `/api/auth/apple/signup` | 동일 | 2026-10-05 추가(심사 4.8 — 카카오만 있으면 거부). 앱은 `expo-apple-authentication` 네이티브 시트로 `identity_token`·`authorization_code`를 받아 **순수 fetch**로 보낸다. login `{identity_token}` → 200 / **404 = 미가입** → `AppleNotRegisteredError`(동의 단계로) / 400 = 토큰 만료·무효 / 503 = Apple 공개키 조회 실패. signup `{identity_token, authorization_code, nickname, agreed_terms, agreed_privacy, terms_version, privacy_version}` — 400 중 **문구가 `Apple 로그인 정보가 만료되었습니다. 다시 시도해주세요.`일 때만** `AppleLoginExpiredError`(시트를 다시 띄워 1회 재시도) — 서버와 문자 단위로 같아야 한다. **이메일은 요청하지 않는다**(FULL_NAME 만). 서버는 `authorization_code`로 받은 Apple 토큰을 암호화해 두었다가 **탈퇴 때 철회**한다(심사 5.1.1(v)). 웹·안드로이드엔 버튼이 없다 |
| **이메일 가입·로그인·비밀번호 재설정** | `POST` | `/api/auth/email/signup/code`, `/email/signup/verify`, `/email/signup/nickname`, `/email/signup`, `/email/login`, `/email/password-reset/code`, `/email/password-reset` | 동일 | 2026-10-06 추가(카카오·Apple 옆 세 번째 수단 — **플랫폼 제한 없음**). 서버 `api/auth_api.py`·`schemas/auth_schema.py` 대조. 화면은 `components/email-auth.tsx`, 클라이언트는 `auth-api.ts`의 무인증 **순수 fetch**(`postAuth`). 코드 요청 `{email}` → 200 `{message}` — **가입 여부와 무관하게 같은 문구**(서버가 가입 여부를 숨긴다) / **429** 재요청 1분·하루 10회 / **503** 메일 발송 불가. verify `{email, code}`는 확인만 한다(소비 안 함 — 같은 코드를 signup에 다시 보낸다). signup `{email, code, password, nickname, agreed_terms, agreed_privacy, terms_version, privacy_version}` → `AuthTokenResponse`(`plan_code` 안 보냄 → lite). login `{email, password}` → 400은 없는 이메일·틀린 비번·잠김이 **모두 같은 문구**. password-reset `{email, code, new_password}` → `{message}`, 서버가 그 계정의 **모든 세션을 끊는다**. 실패는 전부 한국어 `detail`이라 상태코드별 예외 클래스가 없다. 규칙(화면도 미리 검사): 비밀번호 영문+숫자 8~64자·닉네임 1~20자·코드 6자리 숫자·유효 10분. **코드는 응답에 실리지 않는다**(`dev_code` 없음 — 메일로만 간다) |
| 요금제 목록 | `GET` | `/api/plans` | 동일 | 일치 (`subscription-api.ts`. **무인증** — 가입 화면이 로그인 전에 호출. 실패 시 번들 폴백 `FALLBACK_PLANS`) |
| 내 요금제·사진 인식 사용량 | `GET·PUT` | `/api/me/subscription` | 동일 | 일치 (`subscription-api.ts`, Bearer. **2026-07-16: PUT은 무료(lite) 전환 전용** — 유료 플랜을 보내면 **400**("결제를 통해 업그레이드해주세요"). 업그레이드는 결제 흐름뿐이다. GET 응답에 자동결제 4필드(`status`·`current_period_end`·`next_billing_at`·`cancel_at_period_end`)가 **추가**됐다(기존 3필드 불변). `plan`은 **실효 플랜**이라 기간이 만료된 유료 구독은 lite로 내려온다). **2026-10-06(서버 32장): GET 에 `provider`(`toss`\|`appstore`\|null)·`store_product_id`·`is_trial`·`app_account_token` 추가**(기존 필드 불변) — 없으면(옛 서버) null/false 로 읽고, `provider`만 서버 백필 규칙대로 `next_billing_at`이 있으면 `toss`로 본다. IAP 구독은 `next_billing_at`이 **늘 null**(우리가 청구하지 않는다)이고 체험 종료일·다음 갱신일·끝나는 날이 모두 `current_period_end`다. 플러스 판정은 `plan.code === 'plus'` ⚠️ **서버 구현 확인 전**(같은 날 로컬 `openapi.json`의 응답에 4필드 없음). **2026-10-14(서버 33장): `provider`에 `play`(Google Play 구독)가 올 수 있다**(필드 추가 없음 — `review`(심사용 부여)도 온다). `app_account_token`은 Android 구매의 `obfuscatedAccountId`로도 쓴다 |
| **App Store 구독 확인** | `POST` | `/api/billing/appstore/verify` | 동일 (계약 기준) | 2026-10-06 서버 `docs/DATA_MODEL.md` **32-3** 기준(`billing-api.ts` `verifyAppStorePurchase`, Bearer). 바디 `{ transaction_id }` — **조회 키뿐**이고 서버가 App Store Server API 로 직접 확인한다(운영→샌드박스 순). 200 이면 서버가 구독을 붙였다(본문은 쓰지 않고 화면이 구독을 다시 읽는다) / **400** 플러스 상품 아님·번들 불일치·거래 없음 / **409** 다른 계정에서 산 구독(그 구독의 **최신 구매**가 다른 회원 것 — 2026-11-10 서버 32-10: 이 회원이 가장 최근에 산 구독이면 다른 회원에게 붙어 있었어도 서버가 옮겨 주고 200 이다. 문구는 "…마지막으로 구독한 계정으로 로그인해주세요") — **문구 그대로** 보인다 / **503** Apple 조회 실패·키 미설정 → `StoreUnavailableError`(2026-10-14 이름 변경 — 옛 `AppStoreUnavailableError`. 결제는 Apple 에 남아 있으니 '구매 복원'을 안내). ⚠️ **서버 구현 확인 전**(같은 날 로컬 `openapi.json`에 경로 없음). 앱은 **이 호출이 200 을 받은 뒤에만 `finishTransaction`**한다(아래 '플러스' 절) |
| **Google Play 구독 확인** | `POST` | `/api/billing/play/verify` | 동일 (계약 기준) | 2026-10-14 서버 `docs/DATA_MODEL.md` **33-3** 기준(`billing-api.ts` `verifyPlayPurchase`, Bearer). 바디 `{ product_id, purchase_token }` — **조회 키뿐**이고 서버가 `purchases.subscriptionsv2.get`(서비스 계정)으로 직접 확인한 뒤 **acknowledge 까지 서버가 한다**(3일 안에 안 하면 Google 이 자동 환불). 토큰은 1~512자 `[A-Za-z0-9._:-]`(그 밖은 422). 200 = 서버가 구독을 붙였다(본문은 쓰지 않는다) / **400** 플러스 상품 아님·구매 없음·**결제 대기(PENDING)** / **409** 다른 회원의 구매(`obfuscatedExternalAccountId` 불일치·토큰이 이미 다른 회원 — 2026-11-10 서버 32-10: 옛 토큰이 다른 회원 것이어도 이 회원이 산 구매면 옮겨 주고 200) — **문구 그대로** / **503** Google 조회 실패·키 미설정 → `StoreUnavailableError`(결제는 Google Play 에 남아 있으니 '구매 복원'을 안내). ⚠️ **서버 배포 전**(2026-10-14 — 서버 작업 트리(미커밋)의 `api/billing_api.py` `verify_play_purchase`·`schemas/billing_schema.py` `PlayVerifyRequest`와 경로·필드·상태코드를 소스로 대조했다. 로컬 서버가 꺼져 있어 `openapi.json` 실측은 못 했다). 앱은 **200 뒤에만 `finishTransaction`(Android 에선 acknowledge)**하고 그 실패는 삼킨다 |
| **자동결제(빌링)** | `POST` | `/api/billing/checkout`, `/api/billing/confirm`, `/api/billing/cancel` | 동일 | 일치 (2026-07-16, 서버 `api/billing_api.py`·`docs/DATA_MODEL.md` 24장 대조. `billing-api.ts`, 전부 Bearer). checkout `{plan_code}` → `{customer_key, client_key, plan_code, amount, order_name}` (400=무료·없는 플랜, 503=결제 키 미설정). confirm `{auth_key, customer_key, plan_code}` → `MySubscriptionResponse` (**502**=결제사 청구 실패 → `BillingChargeError`, **503** → `BillingUnavailableError`). cancel(바디 없음) → `MySubscriptionResponse` (400=유료 구독 아님). **요청에 금액이 없다** — 청구액은 서버가 `plans.price_krw`로 정한다. 앱에 내려오는 키는 `client_key`(공개값)뿐이고 **checkout 응답으로만** 받는다 |
| 결제 내역·영수증 | `GET` | `/api/payments`, `/api/payments/{id}` | 동일 | 일치 (`payment-api.ts`, Bearer. 앱 계약: 목록 `{ payments: [PaymentItem] }` 최신순, 단건 `PaymentItem`·본인 것만·**404**=`PaymentNotFoundError`). 자동결제 연동(24장) 이후 confirm·갱신 배치가 이 원장에 행을 쌓는다 — 실패 청구도 `status='failed'` + `fail_reason`(사용자용 한국어)로 남는다 |
| 로그아웃(서버 세션 폐기) | `POST` | `/api/auth/logout` | 동일 | 일치 (`auth-api.ts`, 2026-07-11 openapi.json 실측. Bearer 첨부, 실패해도 앱은 로컬 세션 삭제) |
| 음식 이미지 분류 | `POST` | `/api/predict` | 동일 | 일치 (Gemini 비전, 한국어 라벨). **2026-07-16: 응답이 `predictions`(한 음식의 후보 나열) → `foods`(사진 속 **서로 다른 음식들**, 각 `label`·`score`·`portion_g`, 최대 10)로 바뀜 — 서버 22장.** 쿼터는 **사진당 1건**(음식 개수 무관). 앱(`calorie-api.ts`)은 배포 전환기 대비로 `foods` 없으면 `predictions`를 foods로 받아들인다. 끼니 구성 화면은 **`foods[]`를 각각 항목으로 나눈다**(`compose.tsx`, 2026-07-22 활성화 — 대표 1개만 담으면 한식 한 상이면 나머지를 손으로 넣어야 해 기록이 느려진다). 항목은 `/api/nutrition/estimate`(쿼터 0)로 kcal을 채우고, **업로드한 사진은 로컬 URI로 미리보기만**(서버 저장 안 함). 사진은 고른 뒤 **분석 버튼**을 눌러야 predict를 호출한다(자동 요청 안 함 — 쿼터 오용 방지). **2026-10-05: 분석 버튼 자리에 '사진 AI 분석 동의'** — App Store 5.1.2(i)(제3자 AI로 개인정보를 보내기 전 명시적 동의)라 처음 보낼 때 보내는 곳(Google Gemini)·보내는 것을 밝히고 동의를 받는다(`constants/consent.ts`의 `AI_PHOTO_CONSENT_*`, 기기 저장 `services/ai-photo-consent.ts`). 거절하면 사진을 내려놓고 이름 입력으로 이어 간다. 거두기는 동의 관리. 서버는 Gemini로 보내기 전 EXIF(촬영 위치)를 지운다. 직접 입력 항목은 **이름만 쓰면 estimate로 칼로리를 자동 조회**한다(kcal 비어 있을 때만, 쿼터 0). 응답의 **`vision_used`·`vision_limit`**(오늘 사용량, 사진당)로 남은 건수를 표시. (레거시 `/api/gpt-predict`는 2026-07-12 제거) |
| 프로필·목표·끼니·체중 | — | `/api/me/**`, `/api/meals*`, `/api/weights`, `/api/nutrition/estimate` | 동일 | **2026-08-03: `GET /api/meals`의 `items[]`에 `sodium_mg`·`potassium_mg`·`phosphorus_mg`·`sugar_g` 추가**(전부 nullable, 기존 필드 불변). 값은 **먹은 양 기준 스냅샷**이라 화면에서 `serving_ratio`를 **다시 곱하면 안 된다** — 기록 화면(`compose.tsx`)이 estimate의 1인분 값에 곱하는 것과 반대다. 등급(`tier`)은 오지 않는다(수치는 사실이라 굳히고 등급은 해석이라 조회 시점에 재판정 — 서버 `docs/CARE_LOOP.md` §0-3). 옛 서버 호환으로 필드가 없으면 `null`로 읽는다. 과거 기록 화면(`app/meals/index.tsx`)이 이 값으로 항목별 칩을 그리고, 같은 화면 상단에 `GET /api/me/summary?date=`로 그날의 질환 축 누적을 그린다.<br><br> **2026-07-23: `GET /api/me/summary` 응답에 `nutrients` 추가**(질환 축 하루 누적, 서버 `docs/DATA_MODEL.md` 28장). 기존 필드는 불변이고 해당 질환이 없으면 **null** — 홈은 그때 칼로리만 그린다. **나트륨에만 `limit_mg`가 있다**(게이지). 칼륨·인은 지침이 혈청 수치 기반 개인화라 상한이 없어(KDOQI 2020) `reference_mg`(투석 참고치)를 문장으로만 병기한다 — **참고치를 게이지로 그리면 안 된다.** `measured_items < total_items`면 실측을 못 찾은 음식이 있다는 뜻이라 화면이 그 사실을 밝힌다. 화면은 `components/day-nutrients-card.tsx`(식단 탭 '소금 항아리' — 2026-10-05 전엔 홈 칼로리 링 바로 아래). **2026-10-20: `nutrients.citations`(`CitationLink[]` — `title`·`publisher`·`url`) 추가**(서버 DATA_MODEL 34장) — 축 `basis`·`notice`와 칼륨·인 '하루 상한 없음'의 근거 문헌 링크. 카드가 notice 아래에 `CitationLinks`로 그린다. 없으면(옛 서버) 빈 배열.<br><br> **2026-07-21: `GET·PUT /api/me/profile` 응답에 `bmi`·`bmi_category`·`bmi_category_label`·`bmi_notice`·`activity_guide` 추가**(전부 nullable, 서버가 응답 시 계산 — 저장 안 함). `components/body-metrics.tsx`가 그린다 — **2026-09-16부터 화면에 없다**(판정이라 뺐다, KCAL-36·37. 그 전엔 진료 탭, 2026-07-25~08-19 사이에는 내 정보 탭). **앱에서 BMI를 다시 계산하지 않는다** — 서버가 단일 진실(서버 `docs/ACTIVITY_GUIDANCE.md` 3-1). 일치 (`health-api.ts`. `PUT /api/meals/{meal_id}` 전체 교체 수정 포함 — 2026-07-11 user 15 실측, `logged_at` 생략 시 기존 시각 유지). **2026-07-16: 과거 날짜 끼니 기록 지원.** 끼니 구성 화면(`app/meals/compose.tsx`)이 `POST /api/meals`에 `logged_at`을 실어 과거 날짜에 기록한다 — 서버 끼니 하루 경계가 **UTC 자정**이라, 캘린더 셀 D에서 다시 보이도록 `logged_at`을 `D`의 **UTC 정오**로 앵커한다(`dayAnchorLoggedAt`). append(기존 끼니에 항목 추가)는 `logged_at` 생략 + `PUT`으로 기존+신규 항목 전체를 보낸다 |
| 칼로리·영양 추정 | `POST` | `/api/nutrition/estimate` | 동일 | 일치 (2026-07-13, `DATA_MODEL.md` **19장**). **2026-07-21: 응답에 `sodium_mg`·`potassium_mg`·`phosphorus_mg` 추가**(nullable, 1인분 실측) — 끼니 구성 화면이 항목마다 수치 칩을 그린다(선택한 양을 곱해 표시). 등급은 여기 없다 — 경고 API가 준다. 서버가 식약처 DB에 없는 음식은 **AI로 1회 추정해 DB에 적재·동결**한다 → 같은 음식은 항상 같은 값. `source === 'llm'`이면 실측이 아닌 **AI 추정값**이라 기록 화면이 항목 아래에 "칼로리는 AI 추정값" 표시를 붙인다(2026-09-13, AI기본법 제31조② — 그 전에는 이 문서에만 배지가 있고 **코드가 `source`를 읽지 않았다**). 사용자가 칼로리를 직접 고치면 사용자 값이라 표시를 뗀다(`compose.tsx`의 `aiEstimatedKcal`). **404** = 추정까지 실패(수동 입력) → `NutritionNotFoundError`, **503** = 추정 백엔드 일시 장애(재시도 가능) → `NutritionUnavailableError` |
| 회원 탈퇴 | `DELETE` | `/api/me` | 동일 | 일치 (`health-api.ts` `deleteAccount`, 2026-07-11 openapi.json 확인 — 물리 삭제·전 토큰 무효라 로컬 호출 실측은 하지 않는다) |
| 주/월 추이 집계 · **캘린더** | `GET` | `/api/me/trends?start_date&end_date` | 동일 | 일치 (`health-api.ts`, 2026-07-11 openapi.json·user 15 실측. Bearer 필수, 최대 92일, 초과·역순 400). 케어 탭의 **도장판**(2026-07-13 캘린더 뷰 → 2026-10-05 `components/stamp-calendar.tsx`, 칸에는 '남겼는가'만)이 같은 API를 '해당 달 1일~말일' 범위로 재사용한다 — 서버 신규 API 없음. 날짜를 누르면 `GET /api/meals?date=`로 그날 끼니를 읽는다. **2026-10-20: `nutrients.citations` 추가**(summary 와 같은 규칙, 34장) — 질환 영양 추이(`components/nutrient-trends.tsx`)와 식단 탭 어제 카드('기준 2,000 mg' 줄 아래)가 그린다 |
| 동의·건강 프로필·질병·알러지 | — | `/api/me/consents*`, `/api/me/{health-profile\|conditions\|allergies}` | 동일 | 일치 (`onboarding-api.ts`). **2026-12-26: 처리방침 `1.8`(체중 기록 화면 내 정정·삭제 — 2027-01-02 시행, 약관은 `1.5` 그대로)** · 2026-12-13: 처리방침 `1.7`(접속 IP·30일 — 12-20 시행) · 2026-10-23: 처리방침 `1.6` — 플러스 결제 기록 보관(서버 DATA_MODEL 35장). 처리방침 시행일이 약관과 갈라져 `constants/legal.ts` 에 `PRIVACY_EFFECTIVE_DATE` 를 따로 둔다. 서버는 이미 깔린 빌드의 1.5 가입도 받는다. **2026-10-05: 민감정보 동의 `v1.2`** — 진료 메모에 '진료 때 물어볼 것'(`care_visits.questions`)이 더해져 수집 항목이 넓어졌다 → 서버가 `v1.1` 동의도 **재동의 전까지 무효(403)**로 본다. 기존 사용자는 동의 관리의 '다시 동의하기'로 돌아온다(`SENSITIVE_HEALTH_CHANGE_SUMMARY`가 바뀐 점을 한 줄로 알린다). **2026-09-29: 약관·처리방침 `1.2`**(유료 조항 제거 — 범위가 좁아진 개정이라 재동의 없음, 약관 버전은 가입 때만 검증). **2026-09-13(KCAL-22): 민감정보 동의 `v1.1`, 약관·처리방침 `1.1`** — 서버 `consent_service`의 세 버전 상수와 문자 단위로 같아야 한다(다르면 400). `GET /api/me/consents` 각 항목에 **`is_current`** 추가(기존 필드 불변, 없으면 옛 서버로 보고 true). 서버는 철회하지 않았어도 **버전이 낡은 민감정보 동의를 무효로 보고 403**을 준다 — 동의 관리(`app/me/consents.tsx`)가 이 상태를 '동의함'이 아니라 **"동의 내용이 바뀌었어요" + 다시 동의하기**(`postConsent('sensitive_health', CONSENT_VERSION)`)로 그린다. 철회는 낡은 동의에도 동작한다. 동의 고지 문구(항목·목적·보유 기간·거부 시 불이익)는 `constants/consent.ts` 한 곳에 있고 온보딩·동의 관리가 `components/consent-notice.tsx`로 같이 그린다 — **문구를 고치면 `CONSENT_VERSION`과 서버 상수를 함께 올린다.** **2026-07-23: `health-profile`에 `ckd_stage` 추가**(`nondialysis\|hemodialysis\|peritoneal\|null`). 나트륨 하루 상한이 병기에서 갈린다(비투석 2,000 / 투석 3,000). ⚠️ 이 PUT은 **전체 교체**라 병기만 바꿀 때도 혈액형·Rh를 함께 보내야 한다 — `app/me/conditions.tsx`가 프로필 조회에 **성공했을 때만** 병기 편집을 여는 이유다 |
| 선택지 참조 | `GET` | `/api/meta/options` | 동일 | 일치 (`meta-api.ts`). **2026-07-23: `ckd_stages` 추가**(신장병 병기 3종). 지침에서 온 고정값이라 번들 폴백 `FALLBACK_CKD_STAGE_OPTIONS`를 두되, **라벨은 서버 값을 우선**한다 — 의학 용어를 앱이 임의로 쓰지 않는다 |
| 그룹 | — | `/api/groups`, `/api/groups/join`, `/api/groups/{id}` | 동일 | 일치 (`group-api.ts`, 2026-07-10 로컬 실측). **2026-07-14: `GET /api/groups/{id}`의 `members[].phone_number_masked` → `members[].nickname`**(카카오 닉네임, 없으면 서버가 '이름 미설정'). **2026-07-22: 초대 링크 공유 — 서버 변경 없음.** 링크(`/invite?code=`)는 코드 전달 수단일 뿐이고 참여는 기존 `POST /api/groups/join` 하나를 쓴다. 착지 라우트 `app/invite.tsx`는 **인증 가드 밖**이며, 미로그인이면 코드를 보관했다가 로그인·온보딩 후 홈에서 이어받는다 (`services/group-invite.ts`, `docs/ARCHITECTURE.md` '그룹 초대 링크') |
| 그룹 라이프사이클 | `DELETE` | `/api/groups/{id}`, `/api/groups/{id}/members/me`, `/api/groups/{id}/members/{user_id}` | 동일 | 일치 (`group-api.ts`, 2026-07-11 openapi.json·403/404 비파괴 실측. 파괴적 라우트는 비멤버 404 은닉, detail 한국어 — DATA_MODEL.md 17장) |
| **운동 기록** | — | `GET /api/exercise-types`, `POST·GET /api/exercises`, `PUT·DELETE /api/exercises/{id}`, `GET /api/me/exercise-summary`, `GET·PUT /api/me/exercise-goal` | 동일 | 일치 (2026-07-21, `exercise-api.ts`, 전부 Bearer. 서버 `docs/DATA_MODEL.md` 25장·`docs/ACTIVITY_GUIDANCE.md` 3-2). **플랫폼 중립 API** — 앱·웹이 같은 레벨이고, 나중의 기기 연동은 `source`가 느는 입력 경로일 뿐이다. 화면은 `app/exercises/index.tsx`(주간 달성률·목표 편집·스트릭 + 추가 + 오늘 목록). **목표를 설정하지 않아도 동작한다** — 지침 권장량(150분)이 기본값이고 `goal_is_default`로 구분한다. kcal 은 **서버가 MET×체중×시간으로 산출**하므로 앱에서 계산하지 않는다(체중 미등록이면 null). 운동 종류 목록·표시명·고지 문구도 서버가 준다 |
| 그룹 운동 챌린지 (**숨김**) | — | `POST·GET /api/groups/{id}/challenges`, `GET·DELETE /api/groups/{id}/challenges/{cid}` | 동일 | **숨김 — 지우지 않는다** (2026-07-25 화면 숨김, 2026-09-13 그룹 만들기의 '챌린지' 종류도 숨김, KCAL-18). 만성질환 관리에 순위·경쟁을 얹으면 기록이 성적표가 되므로 지금은 진입점이 없다. `components/group-challenges.tsx`·`challenge-api.ts`·서버 API·`group_activity_share` 동의는 **그대로 두고**, 필요해지면 진입점만 되살린다(원칙: 안 쓰는 기능은 삭제가 아니라 숨김 — KCAL-14). ⚠️ 순위는 **제3자 노출**이라 `group_activity_share` 동의자만 서버가 담아 준다 — 되살릴 때 이 규약을 지킨다 (서버 `docs/DATA_MODEL.md` 26장) |
| **주간 조언** | `GET` | `/api/me/coaching` | 동일 | 일치 (2026-07-21, `coaching-api.ts`. Bearer + sensitive_health 동의 필수 — 미동의 **403**). **규칙 기반, LLM 없음** — 문구·판정은 전부 서버가 만들고 앱은 톤(good·tip·caution)에 맞춰 그리기만 한다. 화면은 `components/weekly-coaching.tsx` — **2026-09-16부터 화면에 없다**(우리가 대신 내리는 판정이라 뺐다, KCAL-36·37. 2026-10-05 케어 탭에도 넣지 않았다). 403이면 **카드만 빼고** 리포트의 나머지는 그대로 보인다 |
| **검사 수치** | — | `GET /api/me/lab-panels`, `POST·GET /api/me/labs`, `DELETE /api/me/labs/{id}` | 동일 | 일치 (2026-08-03, `lab-api.ts`, Bearer + **sensitive_health 동의 필수** → 미동의 403 `ConsentRequiredError`). 서버 `docs/CARE_LOOP.md` §4 — **케어 루프의 결과 축**이다(식단만 있으면 "얼마나 먹었다"까지만 말할 수 있다). **항목·단위·정상범위를 서버가 준다** — 앱이 의학 용어와 수치를 갖지 않는다(`ckd_stages`와 같은 규약). ⚠️ **우리가 측정하지 않는다** — 사용자가 결과지를 옮겨 적는다. 화면 문구가 '측정'으로 읽히면 Apple 이 거부한다(1.4.1). ⚠️ **판정하지 않는다** — 값에 색을 칠하거나 정상 여부를 표시하지 않는다. 같은 날 같은 항목은 서버가 덮어쓴다. 화면은 `app/labs/index.tsx`, 진입은 진료 탭. `GET /api/me/report`의 **`labs`**에도 실린다(기간 내 + 항목별 직전 1건 — 검사 주기가 리포트 기간보다 길어서다. 옛 서버는 이 필드가 없어 앱이 빈 배열로 흘린다). **2026-10-20: `panels[].citations`·`results[].citations` 추가**(34장 — 정상범위 문장의 근거 문헌. 혈압처럼 사용자가 옮겨 적기만 하는 항목은 빈 배열). 입력칸의 '출처:' 아래와, 페이지 아래 의료 고지 앞(모든 panel 을 url 로 합쳐 한 번)에 그린다 |
| **진료 일정** | — | `GET·PUT·DELETE /api/me/next-visit` | 동일 | 일치 (2026-08-19, `visit-api.ts`, Bearer. 서버 `docs/DATA_MODEL.md` 31장·`CARE_LOOP.md` §1). **케어 루프의 시작과 끝** — 진료일을 모르면 리포트를 언제 뽑을지도, 오늘 기록할 이유도 말할 수 없다. ⚠️ **`sensitive_health` 동의 불필요** — 다루는 값이 날짜 하나라 질병명도 수치도 없다(동의를 걸면 온보딩 직후 홈에 D-day 를 못 그린다). ⚠️ **등록 안 된 상태는 404 가 아니라 `scheduled_on: null`** — '없음'과 '실패'를 앱이 구분하려 애쓰지 않게 한다. ⚠️ **D-day 는 앱이 센다** — 서버는 UTC 라 자정 전후로 하루가 어긋난다(`daysUntil()`이 로컬 자정 기준으로 계산). 예정은 사용자당 하나라 PUT 이 덮어쓰고, DELETE 는 지울 것이 없어도 204(멱등). 400 = 과거 1년·미래 5년 밖(오타 방어). ⚠️ **예약이 아니다** — 병원과 아무것도 주고받지 않는 사용자 메모이고, 화면 문구가 '예약'으로 읽히면 의료법 제27조 제3항의 경계에 닿는다. **2026-08-19: `outcome`(진료에서 들은 것) 추가** — PUT 에서 생략하면 기존 메모 유지, 빈 문자열이면 삭제. **메모에 내용이 있을 때만 `sensitive_health` 동의 필요**(403)이고 날짜만 보내면 불필요하다(위 '동의 불필요'는 날짜 기준). 미동의 시 GET 은 `outcome` 을 **null 로 가린다** — 저장값은 남고 다시 동의하면 보인다. 화면은 진료 탭 `app/(tabs)/visit.tsx`(`DdayCard`·`AfterVisitCard`·`VisitEditor`, 2026-10-05)·식단 탭 `VisitStrip`. **2026-10-05: `questions`(진료 때 물어볼 것) 추가** — **줄바꿈으로 나눈 목록 문자열**이고 outcome 과 같은 규칙(생략=유지, 빈 문자열=지움, 값이 있으면 `sensitive_health` 동의 필요·미동의 GET 은 null). **PUT 의 `scheduled_on`이 선택이 됐다** — 생략하면 날짜를 건드리지 않고, 예정이 없으면 날짜 없는 예정 행을 만든다(질문부터 담는 사람). 앱은 `setNextVisit(scheduledOn \| null, { outcome?, questions? })`·`addVisitQuestion()`·`splitQuestions()`(`visit-api.ts`). 질환 도감의 '진료 때 물어볼 것에 담기'와 진료 가방의 '물어볼 것'이 쓴다. ⚠️ DELETE 는 행을 지우므로 메모·질문도 함께 사라진다(확인 문구가 그렇게 말한다) |
| **진료 리포트 (무료·플러스)** | `GET` | `/api/me/report[?start_date&end_date]`, `/api/me/report/compare` | 동일 (계약 기준) | 2026-10-06 서버 `docs/DATA_MODEL.md` **32-1·32-5** 기준으로 앱 반영(`health-api.ts` `getMedicalReport`·`getReportCompare`, 화면 `app/report/index.tsx`). ⚠️ **서버 구현 확인 전이다** — 같은 날 로컬 `openapi.json`은 아직 `start_date`·`end_date` 필수, `/compare` 없음(서버는 다른 작업 단위가 구현 중). **기간은 서버가 이용권으로 정한다**: 파라미터를 생략하면 무료 = 최근 14일(가입일이 레거시 기준 이전이면 30일), 플러스 = 지난 진료일부터 오늘(최대 365일). 상한보다 긴 요청은 400 이 아니라 잘라서 준다(`clamped`). 응답 **`range`**(`plan`·`max_days`·`last_visit_on`·`clamped`·`default_start_date`)가 추가됐고 기존 필드는 불변 — 없으면(옛 서버) `null`로 읽고 화면이 예전 요약만 그린다. 앱은 14·30일을 하드코딩하지 않고 `max_days`를 쓴다. 진료 탭은 기간을 넘기지 않는다(플러스 기본 기간을 덮는다). `/compare`는 **플러스 전용 — 무료는 402**(`resource='report_compare'`), `previous=null`이면 비교 표를 숨긴다. ⚠️ **판정하지 않는다** — 비교 표·주별 막대에 색·화살표·'좋아졌다'를 붙이지 않는다. **상한 점선은 나트륨에만**, 칼륨·인은 막대만(참고치를 선으로 긋지 않는다). 무료의 '플러스 알아보기'(→ `/plus`)는 **결제가 되는 앱에서만**(`isIapSupported()` — iOS·Android, 2026-10-14) 그린다(웹에는 구매 경로가 없다 — 2026-10-06~13 에는 iOS 만). 무료 '지난 진료부터 남긴 날'은 `GET /api/me/trends`를 92일씩 나눠 읽는다(`getTrendDays`). **2026-10-20: 응답 최상위 `citations` 추가**(34장 — 이 리포트에 실린 질환 축 기준선·검사 정상범위의 근거. `nutrients.citations`도 함께 온다) — 문서 끝 '출처' 묶음이 식약처 DB·(목표 칼로리가 있으면) Mifflin-St Jeor 와 url 로 합쳐 **주소까지**(`showUrl`, 인쇄물) 그린다. 하드코딩 문장 '하루 상한 없음 · 혈액검사 수치에 따라 개인별로 정함'과 플러스 비교 표·주별 막대의 근거(KDOQI 2020)도 이 묶음이 덮는다. 같은 날부터 앱이 리포트 `nutrients`를 trends 와 같은 파서(`parseNutrientTrends`)로 읽는다(서버가 같은 값을 싣는다 — `medical_report_service.build_report`) |
| **질환별 식이 가이드** | `GET` | `/api/guides`, `/api/guides/{condition}` | 동일 | 일치 (2026-08-03, `guide-api.ts`, Bearer. 서버 `docs/CARE_LOOP.md` §5). **콘텐츠는 전부 서버가 만든다** — 앱은 문장을 갖지 않는다(지침 개정 시 심사 없이 고치고, 판정 규칙과 같은 저장소에서 함께 고쳐야 설명과 경고가 어긋나지 않는다). **`sensitive_health` 동의 불필요** — 학회 지침을 옮긴 공개 정보이고 사용자 질병값을 읽지 않는다(온보딩 직후 진입이 막히면 안 된다). 근거 문서가 없는 질환(임신·암)은 **404** → `GuideNotFoundError`. 목록의 `is_mine`은 내 등록 질환 여부이고 서버가 **내 질환을 앞으로 정렬**해 준다. ⚠️ **축 코드는 경고의 `nutrient`와 같은 값**이라 경고 배너의 '왜?'가 `/guides/{code}?axis={nutrient}`로 곧장 잇는다 — 서버 테스트가 이 대응을 건다. 화면은 `app/guides/[condition].tsx`(축 접이식)·`components/condition-guide-card.tsx`(케어 탭 '내 질환 도감' — 2026-10-05 홈에서 옮김). **2026-10-20: `axes[].citations` 추가**(34장 — 그 축 `sources` 문장에 나온 문헌의 링크). '근거' 문장 목록(쪽수 포함)은 그대로 두고 그 아래에 붙인다 |
| **근거와 출처** | `GET` | `/api/citations` | 동일 (계약 기준) | 2026-10-20 서버 `docs/DATA_MODEL.md` **34장** 기준(`citations.ts` `fetchCitations`, Bearer — 동의 불필요, 공개 정보). `{ citations: CitationLink[] }` — 서버가 쓰는 문헌 전체(8종). 화면 `app/sources.tsx`(내 정보 '근거와 출처' — App Store 1.4.1 반려 대응). 모든 응답의 `citations`는 `parseCitations`가 읽고 **`https://`로 시작하는 것만** 남긴다(그대로 브라우저로 연다). 앱이 직접 쓰는 근거(Mifflin-St Jeor·식약처 DB)는 서버가 모르므로 `constants/citations.ts`에 둔다. 일치 — 2026-10-20 운영 배포(서버 `2691b02`) 뒤 운영 `/api/citations` 무토큰 401 확인, 로컬 서버에서 개발 계정으로 가이드·summary·lab-panels·경고 응답의 `citations`와 웹 화면(링크 클릭 시 원문 URL)을 실측했다 |
| 식단 추천 | `GET` | `/api/recommendations?meal_type&date` | 동일 | 일치 (`recommendation-api.ts`, 2026-07-10 로컬 실측. Bearer + sensitive_health 동의 필수 — 미동의 403). **2026-07-21: 신장병 등급 노출.** `items[]`에 `potassium_tier`·`phosphorus_tier`(`low|mid|high|null`), 응답에 `tier_notice`(등급 해석 고지, `string|null`)가 **추가**됐다 — 서버 `docs/CKD_NUTRITION.md` 3-4. 칼륨·인 제한 대상에게만 채워지고 그 외엔 null이라 배지를 숨긴다. 추천 카드는 등급별 색 칩으로 그린다(`낮음`/`보통`/`높음`). **2026-07-23: 홈에서 카드로 승격**(`components/next-meal-card.tsx` — 다음 끼니 2개 미리보기). 예전엔 그룹 진입과 나란한 회색 행이라 가장 쓸모 있는 화면이 가장 안 보였다. 홈 카드는 **실패해도 남는다**(403·네트워크 오류 시 설명만) — 진입 자체가 막히면 안 된다. **2026-10-05: 식단 탭 '지금' 칸의 '뭐 먹지? 추천 보기' 링크로 줄였다**(카드가 쌓이면 '할 일 하나' 구성이 무너진다. `next-meal-card.tsx`는 남김). 기록 경고 배너에서도 이 화면으로 잇는다(`compose.tsx`). **2026-10-05: 카드마다 '이걸로 먹었어요'** → `/meals/compose`에 `food_label`을 넘겨 그 음식을 담은 채로 연다. **서버가 대표 메뉴를 먼저 고른다**(이름에 '_'·'('가 없는 행 우선 — 새 DB 필드 없이 이름 모양으로 정한 정책값, 서버 DATA_MODEL 12·13장). **2026-10-20: 응답 최상위 `citations` 추가**(34장 — 등급·식이 도움말의 근거 지침) — 고지문 바로 위에 그린다 |
| 기록 시 알러지·질병 경고 판정 | `POST` | `/api/nutrition/warnings` | 동일 | 일치 (`health-api.ts`, 2026-07-11 openapi.json·user 15 실측. Bearer + sensitive_health 동의 필수 — 미동의 403. 라벨 1~10개, 해당 없으면 빈 배열). **2026-07-21: `nutrient_mg`·`tier` 추가** — 경고 문구에 근거 수치를 병기하고("1인분 681mg · 높음") 칩 색도 이 등급을 쓴다. 실측만으로 발동한 경고는 `matched_keyword`가 빈 문자열이다 (서버 `docs/CKD_NUTRITION.md` 3-5). **2026-07-22: 고혈압 나트륨 등급 + `notice` 추가.** `checkFoodWarnings`가 `FoodWarning[]`이 아니라 **`{ warnings, notice }`**를 반환한다(계약 변경). `notice`는 등급 근거가 정책값이라는 고지문이고 서버가 문구를 정한다 — 앱이 등급만 그리고 이 문구를 빼면 안 된다. 나트륨 `tier`는 **고혈압·당뇨에만** 내려온다(CKD는 병기별로 상한이 갈려 등급을 매기지 않는다). **2026-07-25: 당류 축(`nutrient: 'sugar'`) + `nutrient_unit` 추가.** 당류만 **단위가 g**이고 **`tier`가 항상 null**이다 — 서버가 이름 축(가당음료·간식)으로만 판정하기 때문이다(지침 대상이 총당류가 아니라 첨가당이라 수치로 발동하면 생과일·흰우유가 걸린다, 서버 `CHRONIC_NUTRITION_SOURCES.md` §2-2). 그래서 문구도 '높은 편'이 아니라 **"첨가당이 들어간 식품이에요"**다. `nutrient_unit`이 없으면(옛 서버) mg로 읽는다. 1인분으로 볼 수 없는 당류는 `nutrient_mg`가 null로 와서 수치 없이 경고만 나간다. **2026-10-20: 응답 최상위 `citations` 추가**(34장 — 질환 경고가 기대는 지침, 질환 경고가 없으면 빈 배열). `checkFoodWarnings`가 `{ warnings, notice, unmeasured, citations }`를 반환하고, 경고 배너의 의료 고지 아래에 그린다. |

**모든 경로가 일치합니다.** 서버의 `ck-local` 브랜치를 `master`에 머지한 뒤(`a03ebdf`) 앱 기본값과 맞아떨어졌습니다. 그 전까지는 분류가 `/predict`였고 칼로리 계산은 미구현이었습니다.

### 402 — 요금제 한도 초과 (전 라우트 공통)

서버(`main.py`의 전역 핸들러)가 어느 라우트에서든 같은 본문을 줍니다:
`{ detail, code: 'plan_limit_exceeded', resource, plan, limit }` (`resource` = `vision_daily` | `owned_groups` | `group_members` | `pets`).

`services/http.ts`의 **`apiFetch`가 402를 `PlanLimitError`로 변환해 던집니다.** 개별 API 클라이언트는 402를 다루지 않습니다 — 화면이 `catch`에서 `error instanceof PlanLimitError`로만 분기해 `components/error-banner.tsx`의 `ErrorBanner`를 `actionLabel="확인"` + 닫기로 그립니다(**2026-09-29: 무료 출시라 '요금제 업그레이드' → `/plan` 이동을 뺐다** — 판매 경로 없이 결제를 권하면 심사 3.1.1에 걸린다. 문구는 서버 402 `detail`이 정하고 요금제를 말하지 않는다). **2026-10-06: 사진 인식 한도(`resource === 'vision_daily'`)만 `actionLabel="플러스 알아보기"` → `/plus`** (`app/meals/compose.tsx`) — 플러스가 생겨 9-29 에 뺀 이유(판매 경로 없음)가 사라졌다. **2026-10-14부터 iOS·Android(`isIapSupported()`)**, 웹은 여전히 '확인'이고(구매 경로 없음), 이미 플러스(`plan === 'plus'`)면 '확인'이다(2026-09-14, 전용 `PlanLimitBanner` 컴포넌트 삭제 — 재시도 버튼이 업그레이드 버튼으로 바뀔 뿐 배너 자체는 같은 부품이라서다). 402가 나올 수 있는 호출: `POST /api/predict`, `POST /api/groups`, `POST /api/groups/join`, `GET /api/me/report/compare`(2026-10-06, 플러스 전용 — 리포트 화면은 배너 없이 비교 표만 뺀다). (`pets` 자원은 서버 계약에 남아 있지만 **앱에 호출 경로가 없습니다** — 2026-08-18 반려동물 제거.)

### 토스페이먼츠 자동결제 (2026-07-16) — **2026-09-29부터 닫힘**

> **닫혀 있다.** 유료화는 인앱 결제(아래 '플러스' 절, 2026-10-06)로 하므로 `isBillingSupported()`가 웹에서도 false다 — 옛 요금제 화면(`LegacyTossPlan`)은 토스 구독자에게만 보이고 그 안의 결제 버튼은 '앱 내 구독은 준비 중이에요'로 막혀 있다. `/plan`은 2026-10-06부터 플러스 이용권 화면이다. 화면·클라이언트·서버 API는 지우지 않고 숨겼다(KCAL-14 원칙). 아래는 되살릴 때를 위한 기록이다.

```
요금제 화면 [구독하기]  (웹에서만 그린다)
  └─ POST /api/billing/checkout {plan_code} → {client_key, customer_key, amount, order_name}
  └─ 토스 SDK(script 동적 로드) payment.requestBillingAuth({ method:'CARD', successUrl, failUrl })
       성공 → /billing/success?plan=<code>&authKey=…&customerKey=…   (토스가 & 로 덧붙인다)
       실패 → /billing/fail?code=…&message=…                        (USER_CANCEL = 취소, 오류 아님)
  └─ /billing/success 가 POST /api/billing/confirm → 카드 등록 + 최초 청구 → 구독 활성화
요금제 화면 [자동결제 해지] → POST /api/billing/cancel  (기간까지는 유료 유지)
```

- **토스 SDK를 npm으로 설치하지 마세요.** 브라우저 전용(`window`·`document` 의존)이라 번들에 들어가면 네이티브가 DOM 없는 런타임에서 평가합니다. `services/toss-sdk.ts`가 **웹에서만** `https://js.tosspayments.com/v2/standard`를 script 태그로 1회 로드합니다(프라미스 캐시).
- **네이티브에는 결제 버튼을 그리지 않습니다.** `isBillingSupported()`(= `Platform.OS === 'web'`)가 false면 "결제는 웹에서 진행해주세요" 안내만 그립니다.
  > ⚠️ **2026-07-26: 이 안내 문구는 스토어 출시 시 그대로 두면 안 됩니다.** App Store Review Guidelines 3.1.3은 "앱 안에서 IAP 아닌 결제수단을 **권유**하는 것"을 금지하고(미국 스토어만 예외), 3.1.3(b)는 **앱에도 IAP가 있을 때만** 웹 구독의 앱 내 사용을 허용합니다. 즉 "웹에서만 판다"는 성립하지 않습니다. 대응 설계는 서버 `docs/DATA_MODEL.md` **30장**, 심사 요건은 `docs/LEGAL_COMPLIANCE.md` §6입니다. ⏰ Android는 **2026-08-31**까지 Play Billing 8 필수이고, `expo-in-app-purchases`는 Billing v4라 쓸 수 없습니다(`expo-iap` 1순위).
- **`client_key`를 `EXPO_PUBLIC_*`에 넣지 마세요.** 서버 checkout 응답으로만 받습니다. 시크릿 키·빌링키는 서버 밖으로 나오지 않습니다.
- **`changePlan`(PUT)을 업그레이드에 쓰지 마세요.** 유료 플랜은 400입니다. 유료 구독자의 '그만두기'는 **`cancelBilling()`**입니다 — PUT lite는 즉시 적용되며 **남은 유료 기간을 포기시킵니다.**
- **`confirm`은 마운트 1회만** 부릅니다 (`app/billing/success.tsx`의 ref 가드). `authKey`는 1회용입니다. 단 **ref 가드는 마운트 안에서만 삽니다** — 이 화면의 URL은 토스가 브라우저를 통째로 되돌려 만든 실제 URL이라 새로고침·뒤로가기로 새 마운트가 생기면 가드가 초기화되고 소비된 `authKey`로 confirm이 다시 나가 502가 됩니다. 그래서 **confirm 실패를 확정하기 전에 `fetchMySubscription()`으로 서버 상태를 되묻습니다**(2026-07-16). 요청한 유료 플랜이 실효 플랜으로 내려오면 청구는 이미 성공한 것이라 성공 화면을 그립니다 — 이게 없으면 결제에 성공한 사람에게 '다시 시도'를 권해 **이중 결제**로 몹니다. 진짜 카드 거절은 구독이 lite로 남아 있어 이 되물음을 통과하지 못하므로 오류 화면이 그대로 동작합니다.
- **해지 확인에 `Alert.alert`를 직접 쓰지 마세요.** react-native-web의 `Alert.alert`는 **no-op**(`static alert() {}`)이라 결제 주 무대인 웹에서 확인 없이 넘어갑니다. `services/dialog.ts`의 `confirmDialog`를 씁니다 — 웹은 `window.confirm`, 네이티브는 `Alert.alert`로 내려가 두 플랫폼에서 같게 동작합니다 (2026-09-14: 화면 안 2단계 확인 박스에서 이 공용 함수로 교체).

### 플러스 — App Store·Google Play 인앱 구독 (2026-10-06 iOS · 2026-10-14 Android, 서버 `docs/DATA_MODEL.md` 32·33장)

유료는 **플러스 하나**(월간·연간, **무료 체험 없음** — 2026-10-13 결정: 앱은 무료로 쓰고 플러스는 구독을 더한 것). **iOS(App Store)·Android(Google Play 결제 — 한국 '개발자 제공 결제'는 쓰지 않는다)에서 판다** — 웹은 "플러스는 휴대폰 앱(iPhone·Android)에서 구독할 수 있어요"(구매 링크 없음, 산 이용권은 같은 계정이면 웹·다른 기기에서도 열린다 — 3.1.3(b)). 상품 ID 는 두 스토어가 같다(`com.kcalai.kcalairn.plus.monthly`·`.yearly`, Play 는 기본 요금제 `monthly`·`yearly`). 클라이언트는 `services/iap.ts`(expo-iap), 화면은 `/plus`(P-02)·`/plan`(P-04).

```
/plus [플러스 구독하기]
  └─ GET /api/me/subscription → app_account_token (회원 고정 UUID)
  └─ iOS      StoreKit requestPurchase({ apple:{ sku, appAccountToken } }) → transactionId
     Android  Play requestPurchase({ google:{ skus:[sku], subscriptionOffers:[{ sku, offerToken }], obfuscatedAccountId } }) → purchaseToken
              (취소 = PurchaseCancelledError, 오류 아님 · purchaseState 'pending' = 대기 결제 → '구매 복원'으로 잇는다)
  └─ iOS      POST /api/billing/appstore/verify { transaction_id }
     Android  POST /api/billing/play/verify { product_id, purchase_token }   (서버가 acknowledge)
       → 200 → finishTransaction(실패는 삼킨다) → /report (dismissTo)
       → 503·네트워크 → "결제는 Apple에(Google Play에) 남아 있어요 — '구매 복원'"
/plus·/plan [구매 복원] → restorePurchases → getAvailablePurchases → 플러스 구매마다 verify → finish  (409·400 문구 그대로)
/plan [구독 해지·변경] → 구독을 판 스토어(provider)의 구독 화면 — 앱이 직접 해지하지 않는다
       appstore → iOS 앱: StoreKit 구독 관리 시트(showManageSubscriptionsIOS — 2026-11-10, TestFlight 구독은 이것으로만
                  해지된다) · 시트 실패·웹: https://apps.apple.com/account/subscriptions
       play     → https://play.google.com/store/account/subscriptions?sku=<상품ID>&package=com.kcalai.kcalairn
       다른 휴대폰 스토어에서 산 구독(Android 에서 iPhone 구독, 그 반대) → 링크 없이 '어디서 바꾸는지' 안내 줄만
       (2026-10-15 — Android 에서 App Store 링크를 열면 해지할 수 없다. 웹은 두 링크가 다 열려 그대로 둔다)
```

- **서버 200 뒤에만 `finishTransaction`한다.** 먼저 끝내면 서버 확인이 실패했을 때 스토어가 그 거래를 다시 주지 않아 돈을 낸 사람이 플러스를 못 받는다. 끝내지 않은 거래는 '구매 복원'이 다시 집는다. 반대로 서버 200 뒤의 finish 실패는 삼킨다(구독은 이미 붙었다 — Android 는 서버가 verify 안에서 acknowledge 까지 했다).
- **가격을 하드코딩하지 않는다.** 스토어가 준 `displayPrice`(현지화 문자열)를 그대로 쓴다 — 심사관의 스토어프런트가 다를 수 있다. 연간 할인율·'월 ~꼴'도 스토어가 준 숫자로만 계산하고, 못 하면 줄을 뺀다. Android 의 `displayPrice`·`price`는 expo-iap 가 기본(반복) 가격 단계에서 채운다.
- **Android 는 기본 요금제의 `offerToken`으로만 산다** — `subscriptionOffers` 중 `id === basePlanIdAndroid`(오퍼 없는 기본 요금제)를 고르고, 없으면 토큰 있는 첫 오퍼. 오퍼(체험·할인) 토큰으로 사면 화면이 보인 가격과 다르게 결제된다. 토큰 없는 상품은 목록에서 뺀다.
- **'7일 무료'는 자격이 있을 때만 말한다.** 상품의 intro offer 가 free-trial 이고 `isEligibleForIntroOfferIOS`가 true 일 때만 버튼·고지가 체험 문구다(체험은 계정당 1회). 자격을 못 물으면 체험이 없다고 본다. **2026-10-13부터 ASC 상품에 체험이 없어 이 문구는 나오지 않는다**(체험을 다시 넣으면 살아난다). Android 는 체험이 없어(33-1) 늘 false 다.
- **구독 고지는 구매 버튼과 한 묶음이다**(App Store 3.1.2·Play 구독 정책) — 가격·갱신 주기·해지 방법·이용약관·처리방침·구매 복원. 결제 수단·해지 경로는 **그 기기 스토어 것만** 말한다: iOS "Apple ID로 결제 · 갱신 24시간 전까지 iPhone 설정 › Apple ID › 구독", Android "Google Play로 결제 · 다음 결제일 전까지 Play 스토어 › 결제 및 정기 결제".
- **구매 경로는 `isIapSupported()`(iOS·Android + 네이티브 모듈 있음)일 때만 그린다.** expo-iap 는 import 는 지연 해석이라 안전하지만 호출은 터진다 — 모듈 없이 새 JS 를 도는 Expo Go·옛 개발 빌드에서는 '업데이트하면 구독할 수 있어요'를 그린다. 실제 구매는 새 네이티브 빌드 + 실기기 샌드박스 계정(iOS)·라이선스 테스터(Android)에서만 확인된다.
- **`app_account_token`이 없으면(옛 서버) 구매를 시작하지 않는다** — 토큰 없이 산 구독은 서버가 이 회원의 것인지 확인할 수 없다(409). Android 는 같은 값을 `obfuscatedAccountId`로 넘긴다.
- **이용권 화면의 표시는 provider 로 가른다** — `appstore`·`play` 둘 다 같은 줄(다음 결제·끝나는 날·자동 갱신 꺼짐, 전부 `current_period_end`)과 '구독 해지·변경'을 그린다. 가격은 **이 기기 스토어에서 산 구독일 때만**(`isThisStore`) 붙인다.
- 앱 전역 `purchaseUpdatedListener`는 두지 않았다 — 자동 갱신은 서버가 스토어 알림(Apple 32-4·Google RTDN 33-4)으로 맞춘다. Android 의 `requestPurchase`는 Play 결제 시트가 끝날 때까지 기다렸다가 구매 목록으로 resolve 한다(openiap-google `onPurchasesUpdated` → 대기 중인 요청 콜백 — 2026-10-14 원본 소스 확인)라 리스너 없이도 구매를 받는다. 앱 밖 구매(프로모션 코드 등)를 받아야 하면 그때 붙인다.
- 옛 토스 요금제 화면은 지우지 않고 `app/plan.tsx`의 `LegacyTossPlan`으로 옮겼다 — `provider === 'toss'`이면서 **아직 긁힐 수 있는**(유료가 살아 있거나 청구 예정이 남은) 회원에게만 그린다('자동결제 해지'가 거기에만 있어서다). 끝난 토스 구독자는 무료 회원이라 플러스 알아보기로 간다.

### 카카오 로그인 (2026-07-14, 휴대폰 OTP 전면 대체)

인증 수단은 **카카오 로그인**·**Apple 로그인(iOS 전용, 2026-10-05)**·**이메일(2026-10-06, 플랫폼 제한 없음)** 셋입니다(위 표). 아래 흐름은 카카오의 것이고, 이메일은 브라우저·딥링크 없이 앱 화면 안에서 끝납니다(`docs/ARCHITECTURE.md` '인증 — 이메일'). `POST /api/auth/{signup,login}/request-code`·`/verify`와 `dev_code` 개념은 서버·앱 양쪽에서 **제거**됐습니다.

```
앱  WebBrowser.openAuthSessionAsync(`${AUTH_API_URL}/kakao/start?platform=native`, 'kcalairn://auth')
서버 → 카카오 302 → 사용자 동의 → 카카오 → 서버 콜백 → 딥링크 복귀
     성공  kcalairn://auth?code=<1회용 연동코드>&is_new=true|false
     실패  kcalairn://auth?error=cancelled|invalid_state|expired|kakao_unavailable
앱  is_new=false → POST /api/auth/kakao/login  { link_code }
    is_new=true  → 동의 2종 → POST /api/auth/kakao/signup { link_code, agreed_terms, agreed_privacy }   (plan_code 생략 → lite, 2026-09-29 요금제 선택 제거)
```

- **연동 코드는 1회용·TTL 10분**입니다. 동의 화면에 오래 머물면 만료되고, 그때는 카카오 로그인부터 다시 해야 합니다 (`KakaoLinkExpiredError` → 화면이 처음 단계로 되돌립니다).
- `error=cancelled`는 오류가 아니라 정상 흐름입니다 — `KakaoCancelledError`로 구분해 **에러 배너를 띄우지 않습니다.**
- **네이티브 카카오 SDK(`@react-native-seoul/kakao-login` 등)를 설치하지 마세요.** 카카오는 Redirect URI에 커스텀 스킴을 등록할 수 없고 `client_secret`이 필요해 토큰 교환은 서버가 합니다. 앱에 카카오 키를 넣지 않습니다.
- 딥링크 목적지 `kcalairn://auth`는 서버의 `APP_DEEPLINK_SCHEME`와 `app.json`의 `scheme`이 **문자 단위로 일치**해야 합니다. Expo Go는 스킴이 `exp://`라 카카오 로그인이 동작하지 않습니다 (dev client/스탠드얼론 빌드 필요).
- 웹 빌드는 `platform=web`으로 열면 **전체 페이지 이동**으로 카카오에 갔다가 서버가 같은 오리진의 `/auth?…`로 되돌리고, `app/auth.tsx`가 `consumeKakaoWebRedirect()`로 쿼리를 읽어 로그인·가입을 잇습니다(팝업은 expo-web-browser 의 state 대조가 성립하지 않아 2026-07-14에 버렸다 — `startKakaoLogin` 주석). **이 탭에서 시작한 로그인의 결과만 받습니다**(2026-12-13 보안 점검): `startKakaoLogin`이 sessionStorage 에 시작 시각(`kakao-web-login-started`)을 남기고, 표시가 없거나 10분(서버 state TTL)이 지났으면 코드를 버립니다. 이미 로그인한 상태에서도 소비하지 않습니다. 그러지 않으면 공격자가 자기 연동 코드로 만든 `/auth?code=…` 링크 하나로 피해자를 **공격자 계정에** 로그인시켜, 피해자가 적는 건강 기록을 가져갈 수 있었습니다.

---

## 알려진 문제 (작업 전 반드시 인지)

| # | 내용 | 근거 |
|---|------|------|
| 1 | ~~세션이 메모리에만 저장~~ **해결.** 네이티브는 `expo-secure-store`, **웹은 `localStorage`**로 영속화(`restoreAuthSession`으로 복원). 웹도 새로고침하면 로그인이 유지된다 — 토스 결제창에서 복귀한 `/billing/success`가 Bearer로 confirm을 부를 수 있는 근거다. | `services/auth-session.ts` |
| 2 | ~~서버에 토큰 검증 코드가 없습니다~~ **해소.** 서버가 `api/dependencies.py`의 `get_current_user`로 Bearer 세션을 검증합니다. `apiFetch`가 세션이 있을 때 헤더를 붙이는 동작은 그대로입니다. | `services/http.ts` |
| 9 | **Expo Go에서는 카카오 로그인이 동작하지 않습니다.** Expo Go의 스킴은 `exp://`인데 서버는 `kcalairn://auth`로만 되돌립니다. **dev client 또는 스탠드얼론 빌드**로 확인하세요 (`docs/LOCAL_BUILD.md`). 게다가 **로컬 서버에 붙이면 카카오 앱의 허용 IP 제한**에도 걸립니다(서버 알려진 문제 12) — 실기기에서 로그인까지 보려면 개발용 카카오 앱을 따로 두거나 운영 서버를 바라보게 해야 합니다. 대부분의 확인은 **웹 + `scripts/dev_login.py` 우회**로 끝납니다 (`docs/DEVICE_TESTING.md`). **2026-09-13부터 `../dev.sh`가 이 우회를 자동으로 해** 앱이 `local-dev:demo`로 로그인된 채 뜹니다(`EXPO_PUBLIC_DEV_AUTH_SESSION`, 끄기 `DEV_LOGIN=0`). | `services/auth-api.ts` |
| 10 | **웹 로그인은 FastAPI가 웹 빌드를 서빙하는 프로덕션 구성에서만 성립합니다.** `expo start --web`(:8081) + 서버(:8000)는 오리진이 갈려 콜백 팝업이 막힙니다. | `services/auth-api.ts` |
| 3 | 칼로리 프롬프트가 **앱에 하드코딩**되어 있습니다. 서버 템플릿화가 예정 항목입니다. | `services/calorie-api.ts:71` |
| 4 | ~~`readErrorMessage` 중복 정의~~ **해결.** `services/http.ts` 공통 함수로 통일(배열 `detail` 처리 포함). | `services/http.ts` |
| 5 | ~~서버 `/api/s3/*`가 `detail`에 boto3 내부 예외 노출~~ **해소.** S3 미사용 확정으로 서버에서 라우트가 제거되었습니다(`file_upload_api.py` 삭제, 2026-07-12 서버 소스 확인). 앱은 원래 호출하지 않았고, `photo_s3_key`는 `/api/meals` 응답 스키마 필드로만 남아 있습니다. | `kcalAI-model/api/` |
| 6 | ~~`themed-text.tsx`·`themed-view.tsx`·`constants/theme.ts` 다크모드 체계가 있으나 실화면은 하드코딩~~ **해소** (2026-07-12): 라이트 전용 확정으로 테마 인프라 제거. 실화면 하드코딩 팔레트가 표준. **2026-09-14: 루트 `use-color-scheme`도 제거** — `app/_layout.tsx`가 `NAV_THEME`(라이트 고정)만 쓰고, `app.json`의 `userInterfaceStyle`도 `light`로 고정했습니다. `hooks/`는 현재 비어 있습니다. **2026-08-14: 팔레트 전면 교체 — 블루 → 민트(`#60beb8`)·웜 뉴트럴·코랄.** 토큰 파일은 여전히 없고 hex를 화면에 직접 씁니다 — 값은 `docs/DESIGN.md` '디자인 토큰'이 유일한 기준입니다. ⚠️ **면과 글자에 같은 색을 쓰지 않습니다**: 민트 면 위 흰 글자는 대비 2.2:1이라 버튼 라벨·아이콘은 잉크(`#22211f`), 흰 배경 위 강조 텍스트는 딥 톤(`#2a7d76`)입니다. | — |
| 7 | ~~Expo 템플릿 잔재(`modal.tsx`·`hello-wave.tsx`·`parallax-scroll-view.tsx`·`collapsible.tsx`·`external-link.tsx`)~~ **삭제됨** (2026-07-12). `explore.tsx`(개발자 진단 화면)도 **삭제됨** (2026-07-13) — 서버 endpoint URL을 화면에 노출하고 있었습니다. 내 정보의 '개발자 정보' 진입점, 로그인 화면·기록 화면의 '연결 서버' 카드도 함께 제거했습니다. | — |
| 8 | ~~`auth-session.ts` 미커밋~~ **해소.** 커밋됨(세션 영속화·Bearer 첨부 포함). | — |

---

## 절대 하지 말아야 할 것

- **`EXPO_PUBLIC_*` 환경변수에 비밀값을 넣지 않는다.** 클라이언트 번들에 평문으로 포함됩니다. (예외는 `EXPO_PUBLIC_DEV_AUTH_SESSION` 하나 — `__DEV__` 가드로만 읽는다는 조건입니다. 가드 없이 읽는 코드를 만들지 마세요.)
- **서버 API 경로를 앱에서만 바꾸지 않는다.** `kcalAI-model`과 같은 작업 단위에서 함께 수정합니다.
- **`Platform.OS === 'android'` 분기를 빠뜨리지 않는다.** 에뮬레이터에서 `127.0.0.1`은 에뮬레이터 자신을 가리킵니다.
- **`app/` 디렉토리에 라우트가 아닌 파일을 두지 않는다.** expo-router가 모든 파일을 라우트로 해석합니다. 컴포넌트는 `components/`에 둡니다.
- **`fetch` 응답을 검증 없이 사용하지 않는다.** 기존 코드처럼 배열/타입을 확인한 뒤 씁니다 (`calorie-api.ts:54`).
- **`services/`에 React 컴포넌트나 JSX를 넣지 않는다.** (단, `auth-session.ts`의 `useAuthSession` 훅은 기존 예외입니다.)
- **네이티브 카카오 SDK를 도입하지 않는다.** 앱은 `expo-web-browser`로 서버 start URL만 엽니다 (위 '카카오 로그인' 절).
- **토스 SDK를 npm으로 설치하지 않는다.** 브라우저 전용이라 네이티브 번들을 오염시킵니다 — 웹에서만 script 태그로 동적 로드합니다 (위 '토스페이먼츠 자동결제' 절).
- **결제 금액을 앱에서 서버로 보내지 않는다.** `confirm` 요청 스키마에 금액 필드가 없습니다. 앱이 보낸 금액을 서버가 받으면 100원짜리 Premium이 팔립니다 (서버 DATA_MODEL.md 24장).
- **플러스 구매에서 서버 verify 200 전에 `finishTransaction`하지 않고, 결제가 안 되는 곳(`isIapSupported()`가 false — 웹·옛 빌드)에서 결제를 권하지 않는다.** 먼저 끝내면 서버 확인 실패 시 산 사람이 플러스를 못 받는다(Android 는 acknowledge 를 서버가 하므로 앱의 finish 실패는 삼킨다). 웹의 플러스 안내는 상태·'휴대폰 앱에서'까지만이고, **구매 화면에서 다른 결제 수단을 안내하지 않는다**(Android 구매 고지에 Apple·웹 결제를, iOS 구매 고지에 Google Play 를 쓰지 않는다 — Play 결제 정책·App Store 3.1.1. 이미 산 구독의 해지 안내 — 탈퇴 확인·약관 제7조 — 는 산 스토어가 기기와 다를 수 있어 둘 다 적는다). 가격은 스토어의 `displayPrice`만 쓴다(위 '플러스' 절).
- **`changePlan`(PUT `/api/me/subscription`)으로 업그레이드하지 않는다.** 유료 플랜은 400입니다. 유료 구독자에게는 `cancelBilling()`을 붙입니다.
- **카카오 REST 키·`client_secret`을 앱에 넣지 않는다.** `EXPO_PUBLIC_*`는 번들에 평문 노출됩니다 — 토큰 교환은 서버에서만 합니다.
- **`app.json`의 `newArchEnabled`, `reactCompiler`를 임의로 끄지 않는다.**
- **OTA 업데이트(`expo-updates`·`eas update`)를 다시 넣지 않는다.** 2026-10-13 App Store 2.5.2 반려(원격 리소스로 심사 후 동작 변경)를 받아 뺐다 — 한 번도 쓰지 않은 채 실행마다 u.expo.dev를 확인하고 있었다. 수정은 새 네이티브 빌드로만 낸다(`docs/APP_STORE_SUBMISSION.md` §0).
- **AI가 만든 결과물에서 AI 표시를 빼지 않고, AI가 만들지 않은 수치를 "AI 추정"이라 부르지 않는다.** 사진 인식 항목("AI가 사진에서 인식"·지난 기록 "AI 인식")과 `source='llm'` 칼로리("칼로리는 AI 추정값")에는 표시가 붙어야 하고(AI기본법 제31조②), 식약처 DB 값·공식 계산값에는 붙이면 안 된다 — 2026-09-13 전까지 앱이 거의 모든 수치를 "AI 추정값"이라 불렀다. 사전고지 문장은 `constants/ai-notice.ts` 한 곳에 둔다(식단 탭·기록 화면 — 2026-10-05 끼니 칸이 카메라를 바로 열면서 기록 탭에서 옮겼다). 근거 서버 `docs/LEGAL_COMPLIANCE.md` §7.
- **사진을 Gemini로 보내는 경로를 새로 만들 때 사진 AI 분석 동의(`readAiPhotoConsent`)를 건너뛰지 않는다.** App Store 5.1.2(i)는 보내기 **전에** 동의를 요구한다 — 처리방침에 적어 둔 것으로는 부족하다(서버 `docs/LEGAL_COMPLIANCE.md` §6-7). 지금 사진이 나가는 곳은 `app/meals/compose.tsx`의 분석 하나다.
- **질환 수치를 그리는 화면에서 `MedicalDisclaimer`를 빼지 않는다.** Apple 1.4.1은 의료 앱에 "의료 결정 전 의사와 상의하라고 **상기시킬 것**"을 요구하며, 약관에 조항을 두는 것으로는 그 요구를 충족하지 못합니다(`components/medical-disclaimer.tsx`, 서버 `docs/LEGAL_COMPLIANCE.md` §6-1). 현재 부착 위치: 기록 화면 경고(`app/meals/compose.tsx`) · 식단 탭·지난 기록의 소금 항아리(`components/day-nutrients-card.tsx`) · 질환 영양 추이(`components/nutrient-trends.tsx`) · 질환 도감(`app/guides/[condition].tsx`, `tone="strong"`) · 검사 결과(`app/labs/index.tsx`, `tone="strong"`) · 진료 리포트(`app/report/index.tsx`, `tone="strong"`) · 근거와 출처(`app/sources.tsx`). 반대로 **모든 화면에 깔지도 않습니다** — 배경이 되면 아무도 읽지 않습니다.
- **의료 수치·기준을 새 화면에 그리면 출처 링크(`components/citation-links.tsx`의 `CitationLinks`)도 함께 붙인다 — 2026-10-20 App Store 1.4.1 반려.** 근거 문장이 있어도 누를 수 있는 링크가 아니면 '출처가 없다'로 본다. 서버 근거는 응답의 `citations`(`parseCitations`로 읽는다), 앱이 직접 쓰는 근거(계산식·식약처 DB)는 `constants/citations.ts`. 출처가 없는 값(활동량 계수·목표 보정 등)에는 문헌을 지어 붙이지 않는다. 모든 출처는 내 정보 '근거와 출처'(`app/sources.tsx`)에서도 보인다.

---

## docs 인덱스

| 작업 | 먼저 읽을 문서 |
|------|----------------|
| 디렉토리 구조·데이터 흐름 파악 | `docs/ARCHITECTURE.md` |
| 새 화면/API 클라이언트 추가 | `docs/DESIGN.md` |
| 코드 작성 직전 | `docs/CODE_STYLE.md` |
| 리뷰·머지 전 | `docs/REVIEW.md` |
| 서브에이전트 실행 | `docs/SUBAGENTS.md` |
| **App Store 심사 제출** | **`docs/APP_STORE_SUBMISSION.md`** (2026-10-05 — 심사 메모·개인정보 라벨·연령 등급·URL. 남은 거부 사유와 대응) |
| **Google Play 출시** | **`docs/PLAY_STORE_SUBMISSION.md`** (2026-10-14 — 출시 순서·API로 넣을 값·앱 콘텐츠 선언·데이터 보안·비공개 테스트 12명/14일. 건강 앱 선언과 조직 계정 위험) |
| **누구를 위한 앱인가 · 방향 결정** | **`../kcalAI-model/docs/PRODUCT_STRATEGY.md`** (2026-07-22 결정: 식이요법이 필요한 만성질환군. 새 기능을 붙이기 전에 읽는다 — 사용 0건인 기능이 이미 여럿이다) |
| **화면을 새로 만들거나 탭을 손대기 전** | **`../kcalAI-model/docs/CARE_LOOP.md`** (2026-08-01 기획: 케어 루프 6단계와 지금 끊긴 자리. **탭을 늘리지 않고 '리포트' 탭을 '진료'로 재정의**(→ 2026-10-05 식단·케어·진료 3탭, §7-1)하며, 질환 가이드는 탭이 아니라 맥락 진입 라우트다 — §7) |
| 제품 기획·화면 기획·MVP 기준 | `docs/PROJECT_PLANNING.md` |

---

## 연관 저장소

`kcalAI-model` (FastAPI 추론·인증 서버) — 이 앱의 유일한 백엔드입니다.
API 계약 변경은 두 저장소를 **같은 작업 단위**에서 수정합니다.
