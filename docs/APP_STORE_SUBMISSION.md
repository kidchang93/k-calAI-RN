# App Store 심사 제출 자료

> 2026-10-05 작성. App Store Connect(ASC) 앱 '케어테이블'(ascAppId 6819191246)에 그대로 붙여 넣는 값과,
> 거부 사유별 대응 상태를 한 곳에 둔다. 근거 조항 해설은 서버 `docs/LEGAL_COMPLIANCE.md` §6.
> 빌드·업로드 절차는 `/kcal-release ios` 스킬.
>
> ✅ **2026-10-22 승인·출시** — 버전 1.0(빌드 11) `READY_FOR_SALE`(승인 후 자동 출시), 플러스 월간·연간 `APPROVED`.
> https://apps.apple.com/kr/app/id6819191246 . 다음 심사는 `app.json` `version` 을 올려야 낼 수 있다.
>
> 2026-10-23 스토어의 '언어'가 **영어**로 나오던 것(바이너리에 현지화 폴더가 없어 개발 언어 `en` 을 썼다)을 고쳤다 — `app.json` `locales.ko`(→ `ko.lproj/InfoPlist.strings`)와 `ios.infoPlist.CFBundleDevelopmentRegion: "ko"`. ASC 메타데이터로는 못 바꾸고 **다음 빌드부터** 한국어로 나온다. 지우지 말 것 — 앱 안 시스템 UI(사진 선택기 '취소' 등)의 언어도 이걸 따른다.
>
> 2026-10-23 ASC 제품 페이지에 새로 생긴 **헤더 및 검색 결과**(크리에이티브 자산 — 선택 사항)용 이미지를 만들어 자산 보관함에 올렸다 — `marketing/appstore-creative/make.py`(header 21:9 3840×1646 · search 3:2 3840×2560, 구성은 Play 그래픽 이미지와 같다) — **같은 날 09:22 두 장 단독 심사 제출(최대 48시간)**. 출시된 버전에는 **승인된 자산만** 고를 수 있어 순서가 '자산 보관함 › 심사에 추가(단독 제출, 최신 버전 기준 심사) → 승인 → 버전 페이지 헤더·검색 결과에서 선택·저장'이다. 미리보기는 고른 뒤에만 된다. 같은 화면의 **iPhone Duo** 스크린샷(1398×2034 / 2007×2853, 다른 크기에서 자동 축소 안 됨)은 출시된 버전엔 올릴 수 없어 다음 버전에서 한다.
>
> 2026-10-22 웹 본 주소를 `https://caretable.kr` 로 옮겼다 — 아래 `api.kcalai.link/...` URL 은 경로 그대로 caretable.kr 로 302 되어 그대로 열린다. 다음 버전을 낼 때 지원·처리방침 URL 을 caretable.kr 로 바꾼다(지원 URL 은 버전 단위). → 2026-11-10 1.0.1 에 반영.
>
> 2026-11-10 **1.0.1 제출 준비(ASC API) — 제출은 아직 안 했다.** 버전 1.0.1 생성(`PREPARE_FOR_SUBMISSION`, 승인 후 자동 출시) → 빌드 12(앱 `89567e2` — 처리방침 1.6·스토어 언어 한국어) 연결 → 지원 URL·설명 끝 링크 2개·처리방침 URL(편집 가능한 새 appInfo)을 caretable.kr 로 → '이 버전의 새로운 기능'(업데이트 이력 11-01·10-23 문장) → 심사 메모를 §2 로 교체. 스크린샷 6장과 심사 정보(연락처·데모 계정)는 1.0 에서 그대로 넘어왔다. **제출 전에 남은 것**: ① **데모 계정 데이터가 낡았다** — 끼니가 10-03~10-06 뿐이라 최근 14일이 0건(무료 리포트·오늘 화면이 빈다), 다음 진료 예정일 10-18 도 지났다 → 날짜를 당긴다(운영 DB 수정이라 사용자 승인) ② ~~샌드박스 구매 확인~~ ✅ 2026-11-10 11:05 사용자가 TestFlight(샌드박스)에서 구매(월간 → 연간) — Apple 알림으로 구독이 반영되고 스토어 원장(35장)에 그 Apple ID 의 거래 14건이 기록됐다(4,900·39,000 KRW, 결제·만료 시각 정상). 단 **데모 계정(회원 13)으로 로그인한 채** 사서 verify 는 409("다른 계정에서 구독한 이용권이에요")였다 — 그 Apple ID 의 구독이 10-13 에 회원 7 에 붙어 있어 구독은 회원 7 에 반영됐다(서버 32-3 설계대로, 데모 계정은 무료 그대로). **데모 계정으로 구매 시험을 하지 않는다**(심사관이 구매 화면을 봐야 해 무료여야 한다). verify 200 경로는 그 Apple ID 를 처음 쓴 계정(회원 7)으로 로그인해 '구매 복원'을 누르면 확인된다. 구매 코드는 심사를 통과한 빌드 11 과 같다(`git diff f00d81d 89567e2` 에 구매 파일 없음) ③ 헤더·검색 결과 이미지(10-23 단독 심사) 승인 여부 확인 후 선택. iPhone Duo 스크린샷은 넣지 않았다(선택 항목). ④ **다음 빌드(13)부터 '구독 해지·변경'이 앱 안 구독 관리 시트로 열린다**(2026-11-10 사용자 요청 — TestFlight 구독은 이것으로만 해지된다) → 1.0.1 은 그 빌드로 내는 것이 기본안이다. 아직 제출 전이라 버전 1.0.1 에 붙인 빌드를 12 → 13 으로 바꿀 수 있다(같은 `version`, EAS 가 빌드 번호를 올린다). 심사 메모의 'what changed' 에 한 줄 더한다.
>
> 2026-12-04 ④ 완료 — 빌드 13(앱 `435f90f`, EAS `dd0da113`, 업데이트 이력 12-04 '플러스 구독을 앱 안에서 바꿀 수 있어요') TestFlight `VALID` → ASC API 로 1.0.1 의 빌드를 12 → 13 으로 교체, '이 버전의 새로운 기능' 맨 앞에 같은 문장, 심사 메모에 구독 관리 줄(§2). 여전히 `PREPARE_FOR_SUBMISSION` — **남은 것은 ① 데모 계정 날짜 갱신과 ③ 헤더·검색 결과 이미지 선택, 그리고 제출**이다.
>
> ✅ **2026-12-04 16:03 KST 1.0.1(빌드 13) 심사 제출 — `WAITING_FOR_REVIEW`**(ASC API: reviewSubmission 생성 → appStoreVersion 아이템 → `submitted:true`, 승인 후 자동 출시). 제출 전 ① 데모 계정(회원 13) 기록 날짜를 **59일 당겼다**(끼니 12-01~12-04·체중 11-14~12-03·검사 10-25~11-29·다음 진료 12-16 — 되돌리려면 같은 테이블에서 59일을 뺀다). 동의·목표·가입일은 그대로. 그리고 **데모 계정 로그인이 실패했다** — 운영 비밀번호가 ASC·`keys/appstore-demo.env` 값과 달랐다(10-06 이후 누가 바꿨는지는 모른다. 이메일은 세 곳이 같았다). 서버 `_hash_password` 로 ASC 값에 되돌리고 운영 API 로 로그인·무료 리포트(14일, 검사 5)·다음 진료·오늘 끼니 2·무료 이용권을 확인했다. **제출 전에는 날짜뿐 아니라 실제 로그인까지 확인한다.** ③ 헤더·검색 결과 이미지는 Chrome 의 ASC 세션이 풀려 있어 고르지 못했다(선택 항목 — 출시된 버전에서도 승인된 자산은 고를 수 있다).
>
> ✅ **2026-12-23 1.0.2(빌드 14, 앱 `5a31815` — 체중 기록 수정·처리방침 1.7) 심사 제출 — `WAITING_FOR_REVIEW`**(ASC API, 승인 후 자동 출시). 1.0.1 은 12-05 출시됐다. 제출 전 데모 계정(회원 13) 기록 날짜를 **19일 더 옮겼다**(끼니 12-20~12-23·체중 12-03~12-22·검사 11-13~12-18·다음 진료 2027-01-04). 로그인은 사용자가 직접 확인했다.
>
> ✅ **2026-12-26 20:12 KST 1.0.3(빌드 15, 앱 `a623d51` — 체중 기록 삭제·처리방침 1.8) 심사 제출 — `WAITING_FOR_REVIEW`**(ASC API, 승인 후 자동 출시). 1.0.2 는 12-24 출시됐다. 데모 계정(회원 13) 날짜를 **3일 더 옮겼다**(끼니 12-23~12-26·체중 12-06~12-25·검사 11-16~12-21·다음 진료 2027-01-07).

## 0. 거부 사유별 상태

| 조항 | 내용 | 상태 |
|---|---|---|
| 4.8 | 소셜 로그인만 있으면 대안 로그인 필수 | ✅ Sign in with Apple 구현 · 운영 키 등록(2026-10-05). 빌드 6 TestFlight 실기기 확인(2026-10-06) — 버튼의 'Apple'만 로마자(상표라 정상) |
| 5.1.2(i) | 제3자 AI로 개인정보를 보내기 **전** 명시적 동의 (2025-11 개정) | ✅ 사진 분석 전 동의 · 거절 시 직접 입력 · 동의 관리에서 거두기 · 서버가 EXIF 제거. 빌드 6 TestFlight 실기기 확인(2026-10-06) |
| 2.1 / 2.3 | 자리표시자·미완성 화면 | ✅ 사업자 정보(`EXPO_PUBLIC_BUSINESS_*`)를 앱 `.env`·`eas env` production 에 등록, 시행일 2026-10-05. 빌드 6 번들에 `[[` 0건(2026-10-05) |
| 2.1(a) | 로그인이 필요한 앱은 **내용이 든** 데모 계정(아이디·비밀번호) | ✅ 2026-10-06 베타 심사 반려(빌드 6 — 베타 쪽 메모가 비어 있었다) → **이메일 가입으로 데모 계정을 만들었다**(운영 회원 13 '케어테이블 심사', 고객문의 이메일). 신장병 비투석+고혈압·민감정보 동의·최근 4일 끼니 12개(사진 인식 1)·체중 3·검사 수치 9·다음 진료일과 물어볼 것. 아이디·비밀번호는 저장소 밖 `keys/appstore-demo.env`(600). TestFlight 베타 심사 정보와 버전 1.0 앱 심사 정보 **두 곳 모두** ASC API 로 '로그인 필요'+계정+메모 입력 |
| 5.1.1(v) | 앱 안에서 계정 삭제 | ✅ 내 정보 › 회원 탈퇴 (Apple 토큰 폐기 포함) |
| 5.1.1(ix) | 규제 분야(의료)는 법인이 제출 | ⚠️ 개인 개발자 계정이다. 의료 서비스를 제공하지 않는 식단 기록 도구라는 점을 심사 메모에 밝힌다. 거부되면 §6 |
| 1.4.1 | 의료 앱 — 근거 공개·의사 상담 상기 | ⚠️ **2026-10-20 반려(버전 1.0·빌드 10)** — "건강·의료 계산, 참고 정보, 웰니스 리포트에 출처가 없다. 출처를 링크로 앱 안에 넣고 쉽게 찾을 수 있게 하라." 출처 **문장**(학회 지침 이름·쪽수)은 있었지만 누를 수 있는 링크가 아니었다. ✅ 2026-10-20 코드 대응(서버 34장 함께): 의료 수치가 나오는 자리마다 '출처'(`components/citation-links.tsx` — 누르면 원문)를 붙였다 — 소금 항아리·어제 카드·질환 영양 추이·질환 도감 축 카드·검사 입력칸과 페이지 끝·추천·기록 경고·목표 칼로리 계산(Mifflin-St Jeor)·식약처 DB 고지(식단·케어·지난 기록·기록 화면)·진료 리포트 문서 끝(주소까지 인쇄). 서버 근거의 링크는 응답 `citations`, 앱 근거는 `constants/citations.ts`. 전부 모아 보는 화면은 **내 정보 › 근거와 출처**(`app/sources.tsx`). 의료 고지(`MedicalDisclaimer`)는 그대로다. ✅ **2026-10-20 15:32 KST 재제출**(앱 `f00d81d`·서버 `2691b02` 운영 배포 → 빌드 11 + 플러스 월간·연간, 같은 제출 `4424d471`, WAITING_FOR_REVIEW). 심사 메모 맨 앞을 'Resubmission — Guideline 1.4.1 (build 11)'(화면별 출처 위치)로 바꾸고 2.5.2 는 한 줄로 줄였다. **API 재제출 절차**: 버전의 build 관계를 새 빌드로 PATCH → 버전이 PREPARE_FOR_SUBMISSION 이 돼도 제출 PATCH `submitted:true` 는 409("Version is not ready") → **반려된 reviewSubmissionItem 을 `resolved:true` 로 PATCH 한 뒤** `submitted:true` 가 200. 해결 센터 회신은 API 불가(웹) |
| 2.5.2 | 심사 후 동작을 바꿀 수 있는 코드(원격 리소스 + 동적 메서드 호출) | ⚠️ 2026-10-13 반려, **Extended Review 경고**(같은 문제로 다시 내면 심사가 길어진다). 반려된 바이너리는 빌드 6/7이다(둘 다 expo-iap 이전 — expo-iap·openiap 3.6.1 소스에도 dlopen/dlsym/performSelector 없음). **원인 추정: `expo-updates`**. 2026-08-03부터 들어 있고, `app.json` `updates.url` 때문에 실행할 때마다 u.expo.dev에 새 JS가 있는지 확인한다. 그런데 `eas update`로 올린 적은 한 번도 없다. `NSSelectorFromString`·`performSelector`·`method_exchangeImplementations`는 expo-modules-core·react-native-screens·expo-font 내부 코드라 모든 Expo 앱에 있다. ✅ 2026-10-13 코드 대응: `expo-updates` 제거(expo-iap 는 참조하지 않음) + `app.json` `updates`·`runtimeVersion`·`eas.json` `channel` 삭제. ✅ **2026-10-13 21:28 재제출**(빌드 10 + 플러스 구독 2개, WAITING_FOR_REVIEW). 회신 문구 "We removed the OTA update library (expo-updates). The app no longer downloads or executes any remote code; all functionality is contained in the reviewed binary."는 API 로 해결 센터에 쓸 수 없어 **심사 메모 맨 앞**('Resubmission — Guideline 2.5.2')에 넣었다 |
| 3.1.1 | 앱 기능 유료화는 IAP | ✅ 지금 제출본(빌드 6)은 결제 없음(무료 출시). ⏳ **플러스 출시 때**: 앱 코드는 2026-10-06 준비됨 — 판매는 App Store 인앱 구독(`expo-iap`, `com.kcalai.kcalairn.plus.monthly`·`.yearly`)뿐이고 **iOS 에서만** 구매 버튼, 웹은 'iPhone 앱에서', Android '준비 중'(다른 결제 수단 안내 없음). 3.1.2 고지(가격·갱신 주기·해지 방법·약관·처리방침·구매 복원)는 `/plus` 구매 버튼 아래. 새 네이티브 빌드·ASC 구독 상품·서버 verify(32장)가 함께 나가야 하고, 그때 아래 2장 메모의 'Payments'와 3장 '구매 내역'을 함께 고친다 |

## 1. URL

| ASC 칸 | 값 |
|---|---|
| 개인정보 처리방침 URL | `https://caretable.kr/legal/privacy` (1.0.1 부터 — 출시된 1.0 은 `api.kcalai.link/legal/privacy`, 302 로 같은 페이지) |
| 지원 URL | `https://caretable.kr/support` (로그인 없이 열린다 — `app/support.tsx`. 1.0.1 부터, 1.0 은 `api.kcalai.link/support`) |
| 마케팅 URL | 비워 둔다 |

## 2. 심사 메모 (App Review Information)

- **로그인 필요(Sign-in required)를 켜고** 데모 계정(이메일 가입 계정)의 아이디·비밀번호를 넣는다. ⚠️ **TestFlight › 테스트 정보 › 베타 앱 심사 정보**와 **버전 › 앱 심사 정보**는 서로 다른 칸이다 — 2026-10-06 반려는 베타 쪽 메모가 비어 있어서였다. 두 곳에 같은 값을 넣는다.
- 데모 계정에는 심사관이 기능을 다 볼 수 있게 내용을 채워 둔다: 민감정보 동의 + 질환(만성신장병), 최근 며칠 끼니(사진 분석 1건 포함), 검사 수치 2개 이상, 다음 진료일·물어볼 것, 진료 리포트가 비지 않을 만큼. 심사관이 탈퇴를 시험하면 계정이 사라지므로 **제출 전에 로그인되는지 다시 확인**한다. **데이터 날짜도 본다** — 무료 리포트는 최근 14일만 담아, 끼니가 그보다 오래되면 리포트와 오늘 화면이 빈다(2026-11-10 확인: 끼니 10-03~10-06·다음 진료 10-18 → 1.0.1 제출 전에 갱신).
- Notes 칸에 아래를 붙인다.

```
Version 1.0.3 — what changed since 1.0.2
- Weight log: users can now delete a weight entry (케어 tab > 체중 > 관리 > 수정 > 삭제, with a confirmation dialog). Editing was added in 1.0.2.
- Privacy Policy 1.8, effective January 2, 2027 (in the app: 내 정보 > 동의 관리 > 개인정보 처리방침, and at https://caretable.kr/legal/privacy): it now says weight entries can be corrected and deleted in the app. The data we collect and why we use it are unchanged.
No changes to sign-in or the purchase flow.

Sources
Every screen that shows health or medical information cites its sources as links — tap "출처" (Sources) to open the original document. My Info (profile circle at the top) > 근거와 출처 (Sources) lists every guideline and data source the app uses.

Sign-in
Please use the demo account in the Sign-in fields: enter that email and password in the login form at the top of the first screen and tap "로그인" (Log in). The account already has a condition (chronic kidney disease), consent to health information processing, several days of meals, lab results and a next visit, so every feature can be reviewed.
The app also offers Kakao Login, Sign in with Apple and email sign-up (a 6-digit code is emailed to confirm the address). New accounts confirm they are 14 or older, agree to the Terms and Privacy Policy, then complete a short onboarding.

What the app does
CareTable is a food diary for people who manage a chronic disease through diet (kidney disease, diabetes, hypertension, dyslipidemia). Users log meals by photo or by typing, see sodium/potassium/phosphorus totals calculated from the Korean MFDS food composition database, and prepare a summary report to show their doctor at their next visit.
It does not diagnose, treat, or give medical advice, and it does not measure anything — lab values are typed in by the user from their own lab results. It does not connect to, share data with, or book appointments at any hospital. Screens that show health numbers remind users to consult their care team. Nutrition guidance cites published guidelines with links to the original documents (see Sources above).

Third-party AI
Food photo recognition uses Google Gemini. Before the first photo is sent, the app asks for explicit permission and names the provider and the data sent (the food photo; our server strips EXIF metadata such as location before forwarding it). Users who decline can still log meals by typing. Permission can be withdrawn in My Info > Consents. No account identifiers or health data are sent to Google.

Account deletion
My Info > Delete account. Personal data is deleted immediately and Sign in with Apple tokens are revoked. Plus payment records are detached from the account, kept separately for 5 years as required by Korean e-commerce law, then destroyed.

Payments
CareTable Plus is an auto-renewable subscription (monthly / yearly). In this iOS app it is sold only via In-App Purchase. Purchase screen: 내 정보 (My Info) > 이용권 > 플러스 알아보기 — the demo account is on the free plan so the purchase screen can be reviewed. Restore Purchases is on the same screen. Purchases are verified on our server with the App Store Server API. The web version does not sell Plus and does not link to any other payment method.

Operator
Registered business in Korea: 미드나잇모찌 (Midnight Mochi), owner 이창규 (Business Registration No. 880-54-00995).
```

> 2026-10-13: 'Payments'를 플러스 기준으로, 'Operator'를 미드나잇모찌로 바꿨다(약관·처리방침 1.4, 빌드 10). ASC 버전 심사 메모와 TestFlight 베타 심사 메모 **두 곳 모두** 같은 값으로 맞춘다.
> 2026-11-10: 1.0.1 기준으로 고쳤다(ASC 1.0.1 심사 메모에 넣은 그대로, 3,505자 — 한도 4,000) — 맨 앞에 'what changed'와 'Sources'(10-20 1.4.1 대응의 요약)를 두고, 계정 삭제(결제 기록 5년 분리 보관 — 처리방침 1.6)와 Payments 문장을 사실에 맞췄다. 다음 버전을 낼 땐 맨 앞 'Version … what changed' 절만 갈아 쓴다. 1.0 심사 때의 'Resubmission — Guideline 1.4.1' 절은 뺐다.

## 3. 앱 개인정보 (App Privacy)

추적(Tracking): **아니요** — 광고·분석 SDK가 없다(`package.json`에 없음 — 넣으면 이 표를 고친다).

| 데이터 유형 | 수집 | 사용자와 연결 | 목적 | 무엇 |
|---|---|---|---|---|
| 연락처 정보 › 이름 | 예 | 예 | 앱 기능 | 카카오 닉네임 · Apple이 준 이름 |
| 건강 및 피트니스 › 건강 | 예 | 예 | 앱 기능 | 식단 기록·키·몸무게, 질병·병기·알러지·혈액형, 검사 수치, 진료 메모 |
| 연락처 정보 › 이메일 주소 | 예 | 예 | 앱 기능 | **이메일로 가입한 회원만**(2026-10-06) — 로그인 식별자·인증 코드 메일. 카카오·Apple 회원에게는 받지 않는다 |
| 식별자 › 사용자 ID | 예 | 예 | 앱 기능 | 회원번호 · 카카오 회원번호 · Apple 사용자 식별자 |
| 사용자 콘텐츠 › 사진 또는 비디오 | 예 | 아니요 | 앱 기능 | 음식 사진 — 저장하지 않지만 Google이 남용 탐지 목적으로 제한된 기간 기록할 수 있어 보수적으로 신고한다 |
| 사용자 콘텐츠 › 기타 사용자 콘텐츠 | 예 | 예 | 앱 기능 | 함께 보기 그룹 이름(사용자가 직접 짓는다) — 경계선이지만 저장하므로 신고(2026-10-13) |
| 민감 정보 | 예 | 예 | 앱 기능 | 질환 선택지 **'임신 중'** — Apple 정의의 민감 정보에 "임신 또는 출산 정보"가 들어 있다(처리방침도 임신을 민감정보로 적는다, 2026-10-13) |
| 건강 및 피트니스 › 피트니스 | 예 | 예 | 앱 기능 | 프로필의 **활동량**(평소 활동 정도). 운동 기록 화면은 숨겨져 있어 받지 않는다 — 경계선이지만 신고(2026-10-13) |
| 구매 › 구매 내역 | 예 | 예 | 앱 기능 | 플러스 구독 상품·만료일을 회원에 붙여 둔다(서버 32-2). 매니페스트 `NSPrivacyCollectedDataTypePurchaseHistory`(빌드 9부터) |
| 전화·위치·연락처·검색·진단·기기 ID·오디오·지불 | 아니요 | — | — | 받지 않는다. 사진의 위치(EXIF)는 서버가 지우고 저장하지 않는다. 분석·크래시·푸시 SDK 없음(`package.json` — 넣으면 이 표를 고친다) |

**2026-10-13 ASC 게시 완료(위 9개, 추적 전부 아니요).** 게시 전 ASC 에는 35개 중 32개가 체크돼 있었다 — 손으로 다시 넣지 말고 이 표를 기준으로 맞춘다. 성별·출생연도는 칼로리 목표 계산용이라 '건강'에 포함한 것으로 본다.
✅ 앱 매니페스트(`app.json` `privacyManifests`)에도 위 9종이 모두 있다 — `NSPrivacyCollectedDataTypeFitness`·`…SensitiveInfo`·`…OtherUserContent` 는 2026-10-13 빌드 10(`85f1f8f`)부터 들어갔다(2026-11-10 확인 — 그 전까지 이 줄은 '아직 없다'로 남아 있었다).

## 4. 연령 등급

- '의료 또는 치료 정보'만 **드물게/경미**, 나머지는 모두 없음. 제한 없는 웹 접근: 아니요.
- ✅ **2026-12-04 17+ → 12+**(사용자 결정). 10-05 에 '의료 정보'가 잦음/강함으로 들어가 17+(`SEVENTEEN_PLUS`)였던 것을 윗줄대로 드물게/경미로 고쳤다 — API 로 1.0.1 앱 정보(심사 대기 중에도 받아 줬다)의 `ageRatingDeclaration` 을 PATCH, 결과 `appStoreAgeRating: TWELVE_PLUS`. '건강·웰니스 주제'는 예 그대로. 출시된 1.0 앱 정보는 17+ 로 남고 1.0.1 출시 때 바뀐다.
- 앱 안에서 만 14세 미만은 가입을 막는다(`app/onboarding/body.tsx`, 개인정보 보호법 제22조의2).

## 5. 그 밖의 ASC 항목

- 카테고리: 기본 **건강 및 피트니스**(의료 아님 — 의료 카테고리는 더 엄격하게 본다).
- 수출 규정 암호화: 없음(`app.json`의 `usesNonExemptEncryption: false`).
- 제3자 콘텐츠: 예 — 식약처 식품영양성분 DB(공공데이터), 학회 지침 인용.
- **대한민국 규정 준수 정보**(ASC › 비즈니스 › 계약 › 규정 준수 › 대한민국 법률): 개인 계정은 이메일과 사업자등록번호. 전화·이메일 인증이 필요해 계정 소유자가 직접 한다.
- **가격 및 사용 가능 여부**(2026-10-13 API): 앱 가격 **무료**(KOR 기준), 판매 국가 **대한민국만**(신규 국가 자동 추가 끔). 비어 있으면 심사 제출이 `APP_PRICING_REQUIRED` 로 막힌다 — 판매 국가는 `POST /v2/appAvailabilities` 에 **175개 국가 전부**를 available true/false 로 넣어야 한다.
- **첫 구독 제출은 API 로 안 된다**(`FIRST_SUBSCRIPTION_MUST_BE_SUBMITTED_ON_VERSION`). 버전 화면에 '앱 내 구입 및 구독' 칸도 없다(2026-10 ASC). **구독 그룹 화면과 구독마다 '심사에 추가' → 기존 iOS 제출 초안**을 고르면 버전과 한 초안에 묶이고, 초안 창의 '심사를 위해 제출'로 낸다. 두 번째 구독부터는 구독 목록에서 따로 낼 수 있다.
- 스크린샷: 6.9" 1290×2796(또는 1320×2868) 최소 1장. 로그인 화면만으로 채우지 않는다 — 앱을 쓰는 화면(식단 홈·기록·진료 리포트)을 담는다.

## 6. 거부되면

- **5.1.1(ix)**(개인 개발자의 건강 앱): 법인 계정으로 옮기는 길은 Apple이 개인사업자를 법인으로 받지 않을 수 있어 막힐 수 있다. 먼저 회신으로 "의료 서비스 제공이 아니라 식단 기록 도구"임을 다시 설명한다.
- **2.1 데모 계정 요구**: Apple로 가입하면 된다고 회신한다. 그래도 계정을 요구하면 운영에 심사용 계정을 만들어야 하는데, 비밀번호 로그인이 없어 별도 설계가 필요하다(인증 우회 경로를 운영에 두는 일이라 신중히).
