// 이용약관·개인정보 처리방침 **정본**. 화면(app/legal/*)이 이 상수를 렌더링한다.
//
// ⚠️ 이 문서는 **법률 자문을 거치지 않았다.** 사업자 정보는 아래 BUSINESS(env)로 채우고, 비어 있으면
//    [[...]] 자리표시자와 초안 경고가 그대로 보인다.
//
// **각 조항은 코드의 실제 동작에 근거한다.** 근거를 주석으로 달아 뒀으니, 그 코드가 바뀌면 이
// 문서도 같은 작업 단위에서 고칠 것 — 어긋나면 사용자에게 거짓 고지를 하게 된다. 앱이 실제로
// 겪은 사고다("내 정보에서 철회할 수 있어요"라고 해놓고 경로가 없었다).
//
// 마크다운·HTML 을 쓰지 않는다. 문단 배열이라 RN Text 로 그대로 그린다(파서 의존성 없음).

export type LegalSection = {
  title: string;
  paragraphs: string[];
};

export type LegalDocument = {
  title: string;
  // user_consents.version 에 기록되는 값과 맞춘다 (서버 consent_service.TERMS_VERSION·PRIVACY_VERSION).
  // 문구를 고치면 **양쪽을 함께** 올린다 — 누가 어느 버전에 동의했는지가 증빙이다.
  version: string;
  effectiveDate: string;
  // 문서 맨 위에 띄우는 경고. 초안 상태에서만 값이 있다.
  draftNotice: string | null;
  sections: LegalSection[];
};

// 사업자 정보는 앱 `.env` 의 `EXPO_PUBLIC_BUSINESS_*` 에서 읽는다(2026-09-29). 약관에 공개되는 값이라
// 비밀이 아니고, 빌드 시점에 번들에 인라인된다 — 값을 바꾸면 웹·네이티브를 다시 빌드해야 한다.
// ⚠️ Expo 는 `process.env.EXPO_PUBLIC_X` 를 글자 그대로 쓴 곳만 치환한다. 구조 분해·동적 키로 읽지 않는다.
// ⚠️ EAS 클라우드 빌드는 gitignore 된 `.env` 를 올리지 않는다 — `eas env:set production` 으로 같은 이름을 등록한다.
const BUSINESS = {
  name: process.env.EXPO_PUBLIC_BUSINESS_NAME,
  owner: process.env.EXPO_PUBLIC_BUSINESS_OWNER,
  registrationNumber: process.env.EXPO_PUBLIC_BUSINESS_REG_NO,
  address: process.env.EXPO_PUBLIC_BUSINESS_ADDRESS,
  email: process.env.EXPO_PUBLIC_BUSINESS_EMAIL,
  // 전자상거래법 제10조①3호(사이버몰 운영자 표시 — 전화번호·전자우편주소). 2026-10-05 추가.
  phone: process.env.EXPO_PUBLIC_BUSINESS_PHONE,
};
// 통신판매업 신고번호. 미드나잇모찌(일반과세자)는 신고 대상이라 값이 있다(2026-10-13). 간이과세자 등 면제
// 사업자일 수 있어 선택값으로 둔다 — 없으면 그 줄을 싣지 않는다(빈 자리표시자를 보여주지 않는다).
const MAIL_ORDER_NUMBER = process.env.EXPO_PUBLIC_BUSINESS_MAIL_ORDER_NO;

// 시행일은 문서 버전에 딸린 값이라 env 가 아니라 여기 둔다. 버전을 올리면 함께 고친다.
// 1.2 는 2026-10-05 시행(앱스토어 첫 제출판).
// 1.3(이메일 가입)은 2026-10-06 시행 — 사용자가 즉시 배포를 지시했다. 제3조·처리방침 15항의 '7일 전 공지'는
// 지키지 못했고, 업데이트 이력(changelog.ts)의 같은 날 항목으로 개정을 알렸다. 불리한 변경이 아니고(기존 회원의
// 수집 범위·권리 불변, 이메일 가입자에게만 해당).
// 1.4(플러스 유료 조항 + 사업자 변경 → 미드나잇모찌)는 2026-10-13 시행. 공지 기간 없이 시행한다(2026-10-06 사용자
// 결정 — 출시 전이라 회원은 운영자·관계자뿐). 출시 뒤 개정부터 공지 기간을 지킨다.
// 1.5(Android 플러스 — Google Play 정기 결제)는 2026-10-14 시행. 1.4 와 같은 판단(출시 전, 공지 기간 없음)이고,
// 배포가 늦어지면 **배포일로 고친다**(시행일이 배포보다 앞서면 아무도 보지 못한 문서가 시행된 것이 된다).
const EFFECTIVE_DATE = '2026년 10월 14일';
// 처리방침 1.6(플러스 결제 기록의 보관 — 서버 DATA_MODEL.md 35장)은 약관과 따로 시행한다. 출시 뒤 첫 개정이라 15항의
// '시행 7일 전 공지'를 지킨다 — 공지가 늦어지면 시행일도 함께 민다(공지 없이 시행일만 오면 아무도 모르는 문서가 시행된다).
// 서버의 결제 기록 저장(store_transactions)은 이 날짜에 배포한다 — 앞서 배포하면 1.5 의 "결제 정보를 보관하지 않습니다"와 어긋난다.
// 처리방침 1.7(접속 IP — 2026-12-13 보안 점검)도 15항의 '시행 7일 전 공지'를 지킨다: 12-13 업데이트 이력에 알리고 12-20 시행.
// 서버 uvicorn 접속 로그가 1.6 때부터 IP 를 남기고 있었다(방침의 '수집하지 않습니다'와 어긋남 — 대표 결정: 방침을 고친다).
// 운영 journald 는 30일 뒤 지우게 했다(deploy/provision.sh) — 보유 기간 문장과 같아야 한다.
// 처리방침 1.8(체중 기록의 화면 내 정정·삭제)도 같다: 12-26 업데이트 이력에 알리고 2027-01-02 시행.
const PRIVACY_EFFECTIVE_DATE = '2027년 1월 2일';

const filled = (value: string | undefined, placeholder: string) =>
  value?.trim() || `[[${placeholder}]]`;

const BUSINESS_NAME = filled(BUSINESS.name, '사업자명');
export const BUSINESS_EMAIL = filled(BUSINESS.email, '고객문의 이메일');

// 약관 '사업자 정보'와 고객 지원 화면(app/support.tsx — App Store 지원 URL)이 같은 줄을 쓴다.
export const BUSINESS_INFO_LINES = [
  `상호: ${BUSINESS_NAME}`,
  `대표자: ${filled(BUSINESS.owner, '대표자명')}`,
  `사업자등록번호: ${filled(BUSINESS.registrationNumber, '사업자등록번호')}`,
  ...(MAIL_ORDER_NUMBER?.trim() ? [`통신판매업 신고번호: ${MAIL_ORDER_NUMBER.trim()}`] : []),
  `주소: ${filled(BUSINESS.address, '사업장 주소')}`,
  `전화: ${filled(BUSINESS.phone, '전화번호')}`,
  `문의: ${BUSINESS_EMAIL}`,
  // 전자상거래법 시행령 — 호스팅서비스 제공자의 상호. 운영 서버가 AWS Lightsail 이라 고정값이다(옮기면 고친다).
  '호스팅 서비스 제공자: Amazon Web Services, Inc.',
];

// 사업자 정보가 하나라도 비었거나 시행일이 정해지지 않았으면 초안이다 — 빈 칸을 둔 채 정식 시행하지 않는다.
const DRAFT_NOTICE =
  Object.values(BUSINESS).every((value) => value?.trim()) && !EFFECTIVE_DATE.startsWith('[[')
    ? null
    : '이 문서는 초안입니다. 사업자 정보 등 확정되지 않은 항목이 남아 있으며, 정식 시행 전 변경될 수 있습니다.';

export const TERMS: LegalDocument = {
  title: '서비스 이용약관',
  // 1.1 (2026-09-13, KCAL-22): 제2조·제14조(현 제10조) — 생성형 인공지능 이용 사전고지(AI기본법 제31조①).
  // 1.2 (2026-09-29): 토스페이먼츠 유료 조항(옛 제6~10조) 제거 — 무료 출시, 유료화는 인앱 결제로 한다
  //   (서버 docs/LEGAL_COMPLIANCE.md §6-4). 조항 번호가 당겨졌다.
  // 1.2 초안 수정(2026-10-05): 가입 수단에 Apple 계정(iOS)을 더했다(제2조·제4조·탈퇴·책임 제한). 시행 전
  //   초안이라 버전은 그대로다 — 처리방침과 같은 판단.
  // 1.3 (2026-10-06): 이메일 회원가입(제2조·제4조·제8조·제12조). 서버 consent_service.TERMS_VERSION 과 함께 올렸다.
  // 1.4 (2026-10-13): 플러스 — App Store 인앱 구독(제2조·제5조·제6조·제7조·제12조), 사업자 변경. 조항 번호는 그대로다
  //   (유료 조항을 제6조 안에 모았다 — 번호를 밀면 제11조·제12조의 참조가 어긋난다).
  // 1.5 (2026-10-14): 플러스 — Android 앱의 Google Play 정기 결제(제2조·제6조·제7조·제12조). 서버는 가입 때 1.4·1.5 를
  //   모두 받는다(App Store 심사 중인 iOS 빌드가 1.4 를 보낸다 — 서버 DATA_MODEL.md 33-6).
  version: '1.5',
  effectiveDate: EFFECTIVE_DATE,
  draftNotice: DRAFT_NOTICE,
  sections: [
    {
      title: '제1조 (목적)',
      paragraphs: [
        `이 약관은 ${BUSINESS_NAME}(이하 "회사")이 제공하는 케어테이블(CARE TABLE) 서비스(이하 "서비스")의 이용조건과 절차, 회사와 회원의 권리·의무 및 책임사항을 정하는 것을 목적으로 합니다.`,
      ],
    },
    {
      title: '제2조 (정의)',
      paragraphs: [
        // 근거: AI기본법 제31조①·시행령 제23조①(약관 기재로 사전고지) — 서버 docs/LEGAL_COMPLIANCE.md §7-1.
        // "생성형"을 빼고 "인공지능"만 써도 고지로 인정되는지 확인하지 못해(§7-5) 명시한다.
        '"서비스"란 회원이 촬영·선택한 음식 사진을 생성형 인공지능으로 인식하고, 식품의약품안전처 등 공공 데이터베이스를 조회해 예상 칼로리·영양 정보를 제공하며, 식단·체중 기록과 식단 추천을 제공하는 일체의 서비스를 말합니다.',
        '"회원"이란 이 약관에 동의하고 카카오 계정, Apple 계정 또는 이메일 주소로 가입해 서비스를 이용하는 자를 말합니다.',
        '"사진 인식"이란 회원이 올린 사진 1장에서 음식을 인식하는 기능을 말하며, 1일 이용 횟수가 정해져 있습니다.',
        // 근거: 서버 docs/DATA_MODEL.md 32장 — plans.plus, App Store 자동 갱신 구독 2종(월간·연간) · 33장 — 같은 상품 ID 의
        //   Google Play 구독 2종(기본 요금제 monthly·yearly)
        '"플러스"란 App Store 또는 Google Play의 인앱 구독으로 구매하는 유료 이용권을 말하며, 제6조에 정한 기능을 추가로 제공합니다.',
      ],
    },
    {
      title: '제3조 (약관의 효력 및 변경)',
      paragraphs: [
        '이 약관은 서비스 화면에 게시함으로써 효력이 발생합니다.',
        '회사는 관련 법령을 위반하지 않는 범위에서 이 약관을 변경할 수 있습니다. 약관을 변경하는 경우 적용일자와 변경사유를 명시해 적용일자 7일 전부터 공지합니다. 다만 회원에게 불리한 변경의 경우에는 적용일자 30일 전부터 공지합니다.',
        '회원이 변경된 약관에 동의하지 않는 경우 회원 탈퇴를 할 수 있습니다.',
      ],
    },
    {
      title: '제4조 (회원가입)',
      paragraphs: [
        // 근거: services/kakao_client.py (scope=profile_nickname), auth_service.py
        //   + 2026-10-05 Apple 로그인(iOS, App Store 심사 4.8): services/apple_client.py — 앱이 이메일 범위를 요청하지 않는다(FULL_NAME 만).
        '회원가입은 카카오 계정 또는 Apple 계정(iOS 앱)을 통한 로그인, 또는 이메일 주소와 비밀번호로 할 수 있습니다. 회사는 카카오로부터 회원번호와 닉네임만을, Apple로부터 Apple 사용자 식별자와 회원이 제공에 동의한 이름만을 전달받으며, 이메일·연락처·성별·연령대는 전달받지 않습니다.',
        // 근거: 2026-10-06 이메일 가입 — services/auth_service.request_email_code·email_signup (6자리 코드, 10분)
        '이메일 주소로 가입하는 경우 회사는 그 주소로 인증 코드를 보내 회원이 그 이메일을 쓰는 사람인지 확인하며, 회원은 닉네임과 비밀번호를 직접 정합니다. 비밀번호를 잊은 경우 같은 방법으로 이메일을 확인한 뒤 다시 정할 수 있습니다.',
        // 근거: services/auth_service.py:196-197 — 동의 2종 미동의 시 가입 차단
        '회원가입 시 이 약관과 개인정보 처리방침에 대한 동의가 필요합니다.',
        // 근거: services/health_service.py:98 MIN_SIGNUP_AGE=14 — 프로필 저장 시 연 나이로 거부
        '이 서비스는 만 14세 이상만 이용할 수 있습니다. 회사는 만 14세 미만 아동의 개인정보를 처리하지 않으며, 프로필 등록 시 태어난 해를 기준으로 확인해 만 14세 미만인 경우 가입을 완료할 수 없습니다. 회사는 태어난 해만 수집하므로 이 확인은 연 나이(올해 − 태어난 해) 기준입니다.',
      ],
    },
    {
      title: '제5조 (서비스의 제공)',
      paragraphs: [
        '회사는 다음의 서비스를 제공합니다: 음식 사진 인식, 칼로리·영양 정보 추정, 식단·체중 기록 및 통계, 식단 추천, 질환별 식이 가이드, 검사 수치 기록, 진료용 리포트, 그룹 기능. 이 중 일부 기능의 확장은 플러스 회원에게만 제공됩니다(제6조).',
        '서비스는 연중무휴 24시간 제공함을 원칙으로 합니다. 다만 시스템 점검·교체, 통신 장애, 외부 서비스(인공지능 인식 서비스 등)의 장애가 있는 경우 일시 중단될 수 있습니다.',
      ],
    },
    {
      title: '제6조 (이용 요금과 플러스)',
      paragraphs: [
        // 근거: 신규 가입은 lite(무료) — auth_service 가 plan_code 생략 시 lite 부여, 앱 가입 화면에 요금제 선택 없음.
        //   무료 리포트 = medical_report_service.FREE_REPORT_DAYS(14).
        '서비스의 기본 기능(식단·체중 기록, 기록할 때의 음식 경고, 영양 합계, 진료 준비, 최근 2주 진료 리포트 등)은 무료로 제공됩니다.',
        // 근거: plans.lite/plus.daily_vision_quota = 5/30, timeutil.today_kst() — 쿼터는 KST 자정 리셋
        '사진 인식은 1일 5회(플러스 회원은 30회)까지 이용할 수 있으며, 횟수는 매일 0시(한국 표준시)에 초기화됩니다. 사진 1장당 1회가 차감되며, 한 장에서 여러 음식이 인식되어도 1회로 계산합니다. 횟수를 모두 사용한 날에도 음식 이름을 직접 입력해 기록할 수 있습니다.',
        // 근거: medical_report_service.PLUS_REPORT_DAYS(365)·_default_start(지난 진료일부터)·build_compare(플러스 전용, 무료 402).
        '플러스 회원은 진료 리포트의 기간을 지난 진료일부터 최대 1년까지 정할 수 있고, 지난 진료 구간과 이번 구간을 나란히 볼 수 있으며, 그 밖에 구매 화면에 안내한 기능을 이용할 수 있습니다.',
        // 근거: app services/iap.ts — iOS(App Store)·Android(Google Play)에서 판다(isIapSupported), 가격은 스토어가 준
        //   displayPrice. 웹은 '휴대폰 앱에서'(구매 링크 없음). 산 이용권은 서버가 계정에 붙여(plan=plus) 웹·다른 기기에서도
        //   열린다(App Store 3.1.3(b)).
        '플러스는 iPhone 앱에서는 App Store 인앱 구독으로, Android 앱에서는 Google Play 정기 결제로 구매할 수 있으며, 구독 기간은 월간과 연간 중에서 고릅니다. 가격은 구매 화면에 각 스토어가 표시하는 금액이며, 구매를 확인하면 App Store에서는 회원의 Apple ID로, Google Play에서는 회원의 Google 계정으로 결제됩니다. 웹에서는 구매할 수 없으며, 구매한 플러스는 같은 계정으로 로그인하면 웹과 다른 기기에서도 이용할 수 있습니다.',
        // 근거: App Store 자동 갱신 구독 규칙(App Store Review Guidelines 3.1.2)·Google Play 구독 정책 — 앱은 해지하지 않는다
        //   (/plan 의 '구독 해지·변경'은 provider 에 따라 apps.apple.com/account/subscriptions 또는
        //   play.google.com/store/account/subscriptions 를 연다). 해지 후 기간 끝까지 유지 = 서버 cancel_at_period_end·
        //   current_period_end(32-2·33-3 — Google autoRenewEnabled=false 도 canceled, 기간까지는 플러스).
        '플러스는 해지하지 않으면 구독 기간(1개월 또는 1년)이 끝날 때마다 같은 기간으로 자동 갱신되며 그 금액이 결제됩니다. App Store에서 구매한 경우 자동 갱신은 현재 기간이 끝나기 24시간 전까지 iPhone 설정 › Apple ID › 구독에서 끌 수 있고, Google Play에서 구매한 경우 다음 결제일 전까지 Play 스토어 › 결제 및 정기 결제에서 해지할 수 있습니다. 해지해도 이미 결제한 기간이 끝날 때까지 플러스를 이용할 수 있습니다. 회사는 서비스 안에서 회원의 구독을 해지하거나 결제를 청구하지 않습니다.',
        // 근거: 인앱 결제의 대금 수령·환불은 Apple 이 한다 — 서버는 결제 원장(payments)에 쓰지 않고 환불(revocationDate)을 알림
        //   재조회로 반영한다(32-3·32-4). ⚠️ 전자상거래법 청약철회(제17조)와 인앱 구독의 관계는 전문가 검토 전이다
        //   (서버 docs/LEGAL_COMPLIANCE.md §2 — 월정액이 가분적 디지털콘텐츠인가). 그래서 회사가 할 수 없는 환불을 약속하지 않고,
        //   법령상 협조 의무만 적는다.
        //   Google Play 도 같다 — 대금 수령·환불은 Google 이 하고, 서버는 환불·만료를 알림(RTDN) 재조회로 반영한다(33-3·33-4).
        '플러스의 결제와 환불은 구매한 스토어가 처리합니다. App Store에서 구매한 경우 Apple(reportaproblem.apple.com)에, Google Play에서 구매한 경우 Google(Google Play 주문 내역, play.google.com/store/account/orderhistory)에 환불을 요청할 수 있으며, 환불 여부는 각 회사의 정책에 따릅니다. 관련 법령에 따라 회사가 청약철회나 환불에 협조해야 하는 경우 회사는 이에 협조합니다.',
        // 근거: get_effective_plan — 만료·환불되면 실효 플랜이 lite. 기록은 지우지 않는다(/plan '플러스가 끝나면' 문구와 같은 내용).
        '플러스가 끝나거나 환불되면 무료 이용으로 돌아갑니다. 기록은 지워지지 않으며, 진료 리포트는 최근 2주로, 사진 인식은 1일 5회로 돌아갑니다.',
      ],
    },
    {
      title: '제7조 (회원 탈퇴)',
      paragraphs: [
        // 근거: services/account_service.delete_account
        '회원은 언제든지 서비스 내 내 정보 화면에서 회원 탈퇴를 할 수 있습니다.',
        '탈퇴 시 회원의 개인정보와 서비스 이용 기록(식단·체중 기록, 반려동물 정보, 소유한 그룹 등)은 즉시 파기되며 복구할 수 없습니다. 파기의 범위와 예외는 개인정보 처리방침에 따릅니다.',
        // 근거: account_service.py — 파기 커밋 후 카카오 unlink, Apple 가입자는 Apple 토큰 폐기(revoke) 요청
        '탈퇴 시 회사는 카카오 계정과의 연결을 해제하고, Apple 계정으로 가입한 경우 Apple에 로그인 연결 해제를 요청합니다.',
        // 근거: 스토어(Apple·Google)가 갱신·청구하는 구독은 회원 데이터를 지워도 멈추지 않는다. 탈퇴 확인 문구(app/(tabs)/account.tsx)와 같은 내용.
        '플러스를 구독 중인 회원이 탈퇴해도 App Store·Google Play 구독은 자동으로 해지되지 않습니다. 다음 결제를 원하지 않으면 탈퇴 전에 iPhone 설정 › Apple ID › 구독 또는 Play 스토어 › 결제 및 정기 결제에서 해지해야 합니다.',
      ],
    },
    {
      title: '제8조 (회원의 의무)',
      paragraphs: [
        '회원은 다음 행위를 해서는 안 됩니다: 타인의 계정을 도용하는 행위, 서비스의 정상적인 운영을 방해하는 행위, 자동화된 수단으로 서비스에 접근하거나 이용 한도를 우회하는 행위, 서비스를 통해 얻은 정보를 회사의 사전 동의 없이 영리 목적으로 이용하는 행위.',
        '회원이 입력하는 신체·건강 정보는 정확해야 하며, 부정확한 정보로 인한 결과에 대해 회사는 책임지지 않습니다.',
        '이메일로 가입한 회원은 비밀번호를 스스로 관리해야 하며 타인에게 알려서는 안 됩니다. 비밀번호가 알려졌다고 생각되면 즉시 비밀번호를 다시 정해야 합니다.',
      ],
    },
    {
      title: '제9조 (의료 관련 면책) — 중요',
      paragraphs: [
        '서비스는 의료기기가 아니며 의료행위를 제공하지 않습니다. 서비스가 제공하는 칼로리·영양 정보, 목표 섭취량, 식단 추천, 질병·알러지 관련 경고는 모두 참고용 정보이며, 의학적 진단·처방·치료를 대신하지 않습니다.',
        '질병을 치료 중이거나 임신 중이거나 특정 식이요법이 필요한 경우, 서비스의 정보에 의존하지 마시고 반드시 의료 전문가와 상의하십시오.',
        '알러지 경고 기능은 회원이 입력한 정보와 인공지능이 인식한 음식명을 대조하는 보조 기능입니다. 음식 인식이 부정확할 수 있고 원재료·조리 과정의 교차오염을 알 수 없으므로, 이 기능을 알러지 안전의 근거로 삼아서는 안 됩니다. 알러지가 있는 경우 반드시 실제 음식의 원재료를 직접 확인하십시오.',
        '회원의 건강 상태에 관한 최종 판단과 책임은 회원 본인에게 있습니다.',
      ],
    },
    {
      title: '제10조 (생성형 인공지능의 이용과 한계)',
      paragraphs: [
        // 근거: AI기본법 제31조①(사전고지), 서버 docs/LEGAL_COMPLIANCE.md §7-2(무엇이 AI이고 무엇이 아닌가).
        // ① 인식 = 서버 services/gemini_vision_service.identify_food — 음식명과 1인분 추정 무게(portion_g)를
        //   돌려주고, 앱이 "대략 Ng 정도로 보여요"로 보여준다(components/quantity-editor.tsx). 그래서 "대략적인 양"을 쓴다.
        // ② 추정 = services/gemini_nutrition_service.estimate_by_label — kcal·탄수화물·단백질·지방만 추정한다
        //   (나트륨·칼륨·인은 추정하지 않는다). DB 조회가 전부 실패했을 때만 부르고 source='llm' 으로 저장해 동결.
        // 그 밖의 기능에는 LLM 호출 경로가 없다 — gemini_client.generate_json 호출부는 위 두 곳뿐(2026-09-13 grep).
        // 경고·합계·조언·추천(recommendation_service source="rule")·가이드(nutrition_guide 정적 콘텐츠)·
        // 목표 칼로리(Mifflin-St Jeor).
        '회사는 생성형 인공지능(Google LLC의 Gemini)을 이용해 ① 회원이 올린 사진 속 음식과 대략적인 양을 인식하고, ② 식품의약품안전처 등 공공 데이터베이스에 없는 음식의 칼로리와 탄수화물·단백질·지방을 1회 추정합니다. 이 두 가지 외의 기능(기록 경고, 하루·기간 영양 합계, 주간 조언, 식단 추천, 질환별 식이 가이드, 목표 칼로리 계산)은 인공지능이 아니라 정해진 규칙·공개 지침·계산식으로 제공합니다.',
        // 근거: services/gemini_vision_service.py, DATA_MODEL 19장
        '음식 인식은 인공지능이 수행하며 실제와 다를 수 있습니다. 회원은 인식 결과를 직접 수정할 수 있습니다.',
        // 근거: DATA_MODEL 13·19장 — 식약처 DB 조회 원칙, 미등록 라벨만 LLM 1회 추정 후 동결
        '칼로리·영양 정보는 식품의약품안전처 등이 공개한 데이터베이스 조회를 원칙으로 합니다. 데이터베이스에 없는 음식은 인공지능이 1회 추정한 값을 사용하며, 이 경우 실제 값과 차이가 클 수 있습니다.',
        '제공되는 칼로리는 일반적인 1인분 기준의 추정치로, 실제 조리 방법·재료·양에 따라 달라집니다.',
        // 근거: AI기본법 제31조②·시행령 제23조②(결과물 표시). 화면 문구와 문자 그대로 맞춘다.
        //   기록 화면 — app/meals/compose.tsx AiProvenance: "AI가 사진에서 인식"·"칼로리는 AI 추정값 · 식약처 DB에 없는 음식"
        //   지난 기록 — app/meals/index.tsx: source === 'ai' 항목에 "AI 인식"
        //   합계 화면 — constants/ai-notice.ts INTAKE_ESTIMATE_NOTICE(식단·지난 기록·케어 탭)
        //   리포트   — app/report/index.tsx 하단 고지(인쇄·PDF로 앱 밖에 나가는 결과물)
        // ⚠️ 지난 기록·리포트는 항목별로 칼로리가 AI 추정이었는지 모른다(meal_items 에 영양 출처 스냅샷이 없다 —
        //   서버 LEGAL_COMPLIANCE §7-3). 그래서 "항목마다"는 기록 화면에만 쓰고, 합계·리포트는 "포함되어 있다는 사실"로 쓴다.
        '회사는 인공지능이 인식하거나 추정한 결과를 서비스 화면에 표시합니다. 기록하는 화면에서는 항목마다 "AI가 사진에서 인식", "칼로리는 AI 추정값"으로, 지난 기록에서는 사진으로 인식한 항목에 "AI 인식"으로 표시합니다. 섭취량 합계를 보여주는 화면과 인쇄·PDF로 저장하는 리포트에는 인공지능이 인식하거나 추정한 값이 포함되어 있다는 사실을 적습니다.',
      ],
    },
    {
      title: '제11조 (서비스 이용의 제한)',
      paragraphs: [
        '회사는 회원이 제8조의 의무를 위반한 경우 사전 통지 후 서비스 이용을 제한하거나 계약을 해지할 수 있습니다. 다만 긴급한 경우에는 사후에 통지할 수 있습니다.',
        '회사는 서비스의 안정적 운영을 위해 이용 한도를 정할 수 있습니다.',
      ],
    },
    {
      title: '제12조 (책임의 제한)',
      paragraphs: [
        '회사는 천재지변, 통신 장애, 외부 서비스(인공지능 인식 서비스, 카카오 로그인, Apple 로그인, App Store·Google Play 결제, 인증 메일 발송 등)의 장애 등 회사의 합리적인 통제를 벗어난 사유로 서비스를 제공할 수 없는 경우 책임을 지지 않습니다.',
        '회사는 회원이 서비스의 정보에 의존해 내린 결정과 그 결과에 대해 책임지지 않습니다(제9조·제10조 참조).',
        '회사는 회원 간 또는 회원과 제3자 간에 서비스를 매개로 발생한 분쟁에 관여하지 않습니다.',
        // ⚠️ 손해배상 범위는 전문가 검토 전이다 — 사업자 책임을 부당하게 배제·제한하는 조항은 무효가 될 수 있다
        //   (약관규제법 제7조). 화면에 메모를 싣지 않고 서버 docs/LEGAL_COMPLIANCE.md §5-3 에서 추적한다.
      ],
    },
    {
      title: '제13조 (분쟁 해결)',
      paragraphs: [
        '이 약관은 대한민국 법령에 따라 해석됩니다.',
        '서비스 이용과 관련해 분쟁이 발생한 경우 회사와 회원은 성실히 협의해 해결합니다.',
        '협의가 이루어지지 않는 경우 관할 법원은 민사소송법에 따릅니다.',
      ],
    },
    {
      title: '사업자 정보',
      paragraphs: BUSINESS_INFO_LINES,
    },
    {
      title: '부칙',
      paragraphs: [
        `이 약관은 ${EFFECTIVE_DATE}부터 시행합니다.`,
        '1.1 개정: 생성형 인공지능 이용 고지(현 제2조·제10조).',
        '1.2 개정: 유료 서비스의 결제·자동갱신·요금제 변경·해지·환불 조항 삭제(서비스 무료 제공), 조항 번호 정리.',
        '1.3 개정: 이메일 주소로 가입하는 방법 추가(제2조·제4조·제8조·제12조).',
        '1.4 개정: 플러스(App Store 인앱 구독)의 기능·결제·자동 갱신·해지·환불 조항 추가(제2조·제5조·제6조·제7조·제12조), 사업자 변경(미드나잇모찌).',
        '1.5 개정: Android 앱에서 Google Play 정기 결제로 플러스를 구매하는 방법과 그 결제·자동 갱신·해지·환불 추가(제2조·제6조·제7조·제12조).',
      ],
    },
  ],
};

export const PRIVACY_POLICY: LegalDocument = {
  title: '개인정보 처리방침',
  // 1.1 (2026-09-13, KCAL-22): 민감정보 항목·목적·보유 기간, 국외 이전의 법적 근거·연락처, 수집·파기 범위.
  // 1.2 (2026-09-29): 결제 정보 수집·토스페이먼츠 위탁·결제 기록 보존 삭제(무료 출시), 탭 이름 '돌아보기', 사업자 정보 기재.
  // 1.2 초안 수정(2026-10-05): Apple 로그인(iOS) — 수집 항목·위탁·국외 이전·파기에 Apple 을 더했다.
  // 1.2 초안 수정(2026-10-05): 사진 AI 분석 전 화면 동의(App Store 5.1.2(i))와 사진 부가 정보(EXIF) 제거를 위탁·국외 이전에 밝혔다.
  // 1.2 초안 수정(2026-10-05): 민감정보 '진료 메모'에 진료 때 물어볼 것을 더했다 — 민감정보 동의 v1.2(재동의)와
  //   같은 개정이다. 시행일 미정 초안이라 버전은 그대로 두고, 시행 전 확정본에서 함께 정리한다.
  // 1.3 (2026-10-06): 이메일 가입 — 수집 항목(이메일·비밀번호 해시·닉네임·인증 코드), 메일 발송 위탁(네이버),
  //   보유 기간·파기 범위·안전성 조치. 서버 consent_service.PRIVACY_VERSION 과 함께 올렸다.
  // 1.4 (2026-10-13): 플러스 구독 정보(수집 항목·이용 목적·Apple 국외 이전·보유 기간), 사업자 변경(미드나잇모찌).
  // 1.5 (2026-10-14): Android 플러스 — Google Play 구매 토큰(수집 항목·Google 국외 이전·보유 기간). 약관과 함께 올렸다.
  // 1.6 (2026-10-23 작성): 플러스 결제 기록(서버 store_transactions — 수집 항목·이용 목적·국외 이전·보유 기간·파기 절차).
  //   약관은 그대로 1.5 다. 서버 consent_service.PRIVACY_VERSION 과 함께 올리고, 1.5 를 보내는 옛 앱 빌드는 서버가 받는다.
  // 1.7 (2026-12-13 작성, 12-20 시행): 자동 수집에 접속 IP·접속 일시, 목적에 부정 이용 방지·보안, 접속 기록 30일 보유.
  //   약관은 그대로 1.5 다. 서버 consent_service.PRIVACY_VERSION 과 함께 올리고, 1.6 을 보내는 옛 앱 빌드는 서버가 받는다.
  // 1.8 (2026-12-26 작성, 2027-01-02 시행): 10항 — 체중 기록을 화면에서 고치고 지울 수 있다. 수집 항목·목적은 그대로다.
  //   약관은 그대로 1.5 다. 1.7 을 보내는 옛 앱 빌드는 서버가 받는다.
  version: '1.8',
  effectiveDate: PRIVACY_EFFECTIVE_DATE,
  draftNotice: DRAFT_NOTICE,
  sections: [
    {
      title: '1. 총칙',
      paragraphs: [
        `${BUSINESS_NAME}(이하 "회사")은 정보주체의 개인정보를 중요하게 생각하며, 개인정보 보호법 등 관련 법령을 준수합니다.`,
        '이 방침은 회사가 제공하는 케어테이블(CARE TABLE) 서비스에 적용됩니다.',
      ],
    },
    {
      title: '2. 수집하는 개인정보 항목',
      paragraphs: [
        // 근거: services/kakao_client.py:40 — scope=profile_nickname
        '[회원가입 시 — 카카오 로그인] 카카오 회원번호, 닉네임. 회사는 카카오로부터 이 두 가지만 전달받으며, 이메일·전화번호·성별·연령대·생일·프로필 사진은 전달받지 않습니다. 카카오 프로필 제공에 동의하지 않으신 경우 닉네임은 수집되지 않습니다.',
        // 근거: 2026-10-05 Apple 로그인 — users.apple_sub·apple_refresh_token(암호화 저장). 이름은 Apple 이 첫 로그인에만 준다.
        '[회원가입 시 — Apple로 로그인(iOS 앱)] Apple 사용자 식별자, 이름(회원이 Apple에서 제공한 경우), 탈퇴 시 Apple 로그인 연결 해제에 쓰는 인증 토큰(암호화하여 보관). 회사는 이메일을 요청하지 않으며 전달받지 않습니다.',
        // 근거: 2026-10-06 이메일 가입 — users.email·password_hash(scrypt)·nickname·failed_login_count·login_locked_until,
        //   email_verification_codes(email·purpose·code_hash·attempt_count·created_at, 1일 뒤 파기). 리비전 0030.
        '[회원가입 시 — 이메일 가입] 이메일 주소, 비밀번호(원래 값으로 되돌릴 수 없는 방식으로 변환해 저장), 닉네임. 이메일 확인·비밀번호 재설정을 위해 보낸 인증 코드(변환해 저장)와 그 요청 기록(이메일 주소, 요청 시각, 입력 실패 횟수), 계정 보호를 위한 로그인 실패 횟수.',
        // 근거: schemas/health_schema.py:13-18 — 전부 필수
        '[서비스 이용을 위한 프로필 — 필수] 성별, 태어난 해, 키, 몸무게, 활동량. 목표 칼로리 산출에 사용됩니다.',
        '[선택 입력] 목표 유형, 목표 칼로리, 목표 체중.',
        // 근거(2026-09-13 테이블 대조): models/health_model.py — meal_logs·meal_items(serving_ratio·source·confidence,
        //   기록 당시 스냅샷 sodium_mg·potassium_mg·phosphorus_mg·sugar_g), weight_logs, exercise_logs(종류·시간·강도·kcal·memo),
        //   exercise_goals, care_visits.scheduled_on / recommendation_model.py — diet_recommendations /
        //   subscription_model.py — vision_usage_daily / pet_model.py / group_model.py — groups·group_challenges.
        // care_visits 의 clinic_label(병원명)·questions(질문 메모)는 **컬럼만 있고 API 가 받지 않는다**
        //   (schemas/visit_schema.NextVisitRequest = scheduled_on·outcome) — 수집하지 않으므로 적지 않는다. 여는 순간 이 줄을 고친다.
        //   outcome(진료 메모)은 내용이 있으면 민감정보 동의가 필요해(api/visit_api.put_next_visit) 아래 [민감정보]에 둔다.
        // 반려동물·그룹 챌린지는 앱에서 기능을 숨겼을 뿐 테이블과 기존 행이 남아 있어 그대로 적는다(앱 docs/DESIGN.md '반려동물은 앱에서 제거, 그룹 챌린지는 숨김' 행).
        // diet_recommendations.excluded 에는 추천에 반영한 질병·알러지 라벨이 {type, code, label}로 들어간다 — 민감정보의
        //   파생값이라 2026-09-13 부터 동의 철회 때 consent_service._destroy_sensitive_data 가 추천 캐시를 행째 지운다(KCAL-22).
        '[서비스 이용 과정에서 생성] 식단 기록(끼니 종류, 음식명, 먹은 양, 칼로리, 기록 시각, 사진 인식 여부와 인식 신뢰도, 기록 당시 음식의 나트륨·칼륨·인·당류 수치), 체중 기록(측정 일시, 체중), 운동 기록(운동 종류, 시간, 강도, 소모 칼로리, 메모)과 주간 운동 목표, 진료 예정일, 식단 추천 결과(추천 날짜·끼니, 추천 음식, 추천에서 제외한 음식과 제외 조건), 사진 인식 이용 횟수, 반려동물 정보(이름, 종류, 품종·태어난 해·몸무게·중성화 여부는 선택), 반려동물 급여 기록, 그룹 정보(그룹명, 목적), 그룹 챌린지(제목, 목표 운동 시간, 기간).',
        // 근거: api/predict_api.py:58 — image_bytes 메모리 처리 후 폐기. 저장 코드 없음, meal_logs.photo_s3_key 라이브 0행
        '[사진 인식 시 — 저장하지 않음] 회원이 촬영하거나 선택한 음식 사진. 사진은 음식을 인식하는 동안에만 처리되고 저장하지 않습니다. 회사의 서버, 데이터베이스, 별도 저장소 어디에도 남지 않으며 인식이 끝나면 즉시 폐기됩니다. 사진에서 인식한 음식명과 칼로리만 회원의 식단 기록으로 저장됩니다. 다만 인식 처리를 위해 사진이 인공지능 서비스로 전송되므로(5·6항 참조), 사진을 전송하고 싶지 않으시면 음식명을 직접 입력해 기록하실 수 있습니다.',
        // 근거: models/subscription_model.UserSubscription — provider·store_original_transaction_id·store_product_id·store_environment·
        //   is_trial·status·current_period_end·cancel_at_period_end (리비전 0031). 결제 수단은 Apple 이 처리해 받지 않는다(32-3).
        //   토스 결제 정보는 적지 않는다(1.2) — 운영 토스 키는 test_ 였고 실결제가 없었으며 웹 결제를 닫았다.
        //   + 2026-10-14 Google Play: store_purchase_token(리비전 0032), provider='play', store_environment Production|Test (33-2).
        //   + 1.6 결제 기록: store_transactions(리비전 0033) — transaction_id(Apple 거래 번호·Google 주문 번호)·product_id·environment·
        //   status(환불 여부)·purchased_at·period_end·amount·currency·refunded_at (35-1). 결제 수단은 여전히 받지 않는다.
        '[플러스 구독 시] App Store 거래 번호 또는 Google Play 구매 토큰, 구독 상품(월간·연간), 구독 상태와 만료일, 자동 갱신 여부, 무료 체험 여부, 거래 환경(정식·테스트). 그리고 결제할 때마다의 결제 기록(App Store 거래 번호 또는 Google Play 주문 번호, 결제 일시, 결제 금액과 통화, 그 결제로 이용하는 기간, 환불 여부와 환불 일시). 결제 수단·카드 번호 등 결제 정보는 Apple 또는 Google이 처리하며 회사는 전달받지 않습니다.',
        // 근거: 3항 참조
        '[민감정보 — 별도 동의 시에만] 혈액형, Rh 인자, 질병 정보(신장질환 병기 포함), 알러지 정보, 검사 수치, 진료 메모(진료에서 들은 내용, 진료 때 물어볼 것). 자세한 내용은 3항을 참조하십시오.',
        // 근거: main.py:107-116(메서드/경로/상태/시간)에 더해 uvicorn 접속 로그가 클라이언트 IP 를 남긴다(1.7 — 2026-12-13 확인).
        //   /api/auth/* 속도 제한은 IP 를 메모리에 1분만 둔다(api/dependencies.limit_auth_rate). 쿠키·UA 는 여전히 받지 않는다.
        '[자동 수집] 회사는 서비스 운영과 보안을 위해 접속 기록(접속 IP 주소, 접속 일시, 요청 경로, 응답 상태, 처리 시간)을 남깁니다. 쿠키와 브라우저 정보(User-Agent)는 수집하지 않습니다.',
      ],
    },
    {
      title: '3. 민감정보의 처리',
      paragraphs: [
        // 근거: models/consent_model.py — user_health_profiles(blood_type·rh·ckd_stage)·user_conditions·user_allergies(allergen·severity),
        //   models/health_model.py — lab_results(measured_on·panel·value·unit·note)·care_visits.outcome.
        //   단위는 회원이 고르지 않고 서버가 항목별로 정한다(schemas/lab_schema.LabResultRequest). 혈압 항목이 있다(services/lab_panels.py).
        //   동의 화면 고지(constants/consent.ts SENSITIVE_HEALTH_NOTICE_ROWS)와 같은 내용이어야 한다.
        '회사는 다음의 민감정보를 정보주체의 별도 동의를 받은 경우에만 수집·이용합니다: 혈액형, Rh 인자, 질병 정보(당뇨, 임신, 만성신장질환과 그 병기, 암, 고혈압 등), 알러지 정보(알레르겐 및 중증도), 검사 수치(회원이 검사 결과지 등을 보고 직접 입력한 검사 항목·수치·검사일·메모와 그 단위, 혈압 포함), 진료 메모(진료에서 들은 내용, 진료 때 물어볼 것).',
        // 근거: api/nutrition_api.read_record_warnings(경고), services/day_nutrition.py(질환 축 하루·기간 합계),
        //   api/coaching_api(주간 조언 — coaching_service 가 질병을 읽는다), services/recommendation_service(제외),
        //   api/lab_api(검사 수치 — _NOTICE "정상 여부를 판단하지 않습니다"), api/visit_api(진료 메모),
        //   services/medical_report_service.build_report(리포트에 질환·병기·검사 수치). 진료 메모는 리포트에 싣지 않는다.
        //   검사 수치 화면은 날짜별 목록이고 추이 그래프가 없어(app/labs/index.tsx) "추이"라고 쓰지 않는다.
        '이용 목적: 식단을 기록할 때 주의가 필요한 음식에 경고를 표시하고, 질환 기준으로 영양 합계와 주간 조언을 제공하며, 식단 추천에서 피해야 할 음식을 제외하고, 검사 수치와 진료 메모를 기록해 보여주고, 진료에 가져갈 리포트에 질환과 검사 수치를 싣는 목적으로만 사용합니다. 다른 목적으로 이용하거나 제3자에게 제공하지 않습니다. 회사는 검사 수치를 측정하거나 정상 여부를 판정하지 않습니다.',
        // 근거: 개인정보 보호법 제15조②3호(제23조①1호 준용). consent_service.revoke_consent → _destroy_sensitive_data(철회),
        //   account_service.delete_account(탈퇴).
        '보유·이용 기간: 동의를 철회하거나 회원 탈퇴할 때까지 보유·이용하며, 그때 즉시 파기합니다.',
        // 근거: crypto.py EncryptedString(AES-256-GCM) — consent_model.UserHealthProfile.blood_type·rh 만.
        //   평문: user_health_profiles.ckd_stage(String), user_conditions, user_allergies, lab_results.value(Numeric)·note(String),
        //   care_visits.outcome(Text). 진료 메모는 조회·계산에 쓰이지 않는데도 암호화하지 않았다 — "조회에 써야 해서"로 묶으면
        //   사실과 달라 문장을 나눴다.
        '보호조치: 혈액형과 Rh 인자는 암호화(AES-256-GCM)해 저장합니다. 질병(신장질환 병기 포함)·알러지·검사 수치는 경고·영양 합계·추천·리포트가 조회하고 계산하는 데 사용해야 하는 항목이라 암호화하지 않고 저장하며, 진료 메모도 암호화하지 않고 저장합니다. 이 정보들은 접근 통제로 보호합니다.',
        // 근거: app/me/consents.tsx, consent_service.revoke_consent → _destroy_sensitive_data — user_health_profiles·
        //   user_conditions·user_allergies·lab_results 행 삭제, care_visits 는 outcome 만 비우고 scheduled_on(날짜)은 남긴다.
        //   철회 후 이용 불가 = require_sensitive_consent 403 라우트(경고·추천·주간 조언·검사 수치) + 질병이 지워져 비는 영양 합계.
        //   2026-09-13 전 문구의 "식단 추천은 개인 맞춤 없이 제공"은 사실이 아니었다 — 추천은 동의 없이 403 이다.
        '동의 철회: 정보주체는 언제든지 서비스 내 [내 정보 → 동의 관리]에서 이 동의를 철회할 수 있습니다. 철회 시 위 민감정보(혈액형·Rh 인자, 질병과 병기, 알러지, 검사 수치, 진료 메모)와 이를 반영해 저장해 둔 식단 추천 결과는 즉시 파기됩니다. 진료 예정일은 민감정보가 아니므로 삭제하지 않습니다. 철회 후에는 기록할 때의 음식 경고, 질환 기준 영양 합계, 주간 조언, 식단 추천, 검사 수치 기록을 이용할 수 없고, 진료 리포트에 질환·검사 수치가 실리지 않습니다.',
        // 근거: 개인정보 보호법 제23조①(알린 범위에서만 처리). 서버 consent_service 가 버전이 낡은 민감정보 동의를 무효로 보고
        //   require_sensitive_consent 가 403 을 준다(KCAL-22 서버 계약), 앱은 app/me/consents.tsx 가 '동의 내용이 바뀌었어요'를 그린다.
        //   403 을 주지 않는 summary·trends·report·guides 도 동의가 ACTIVE 가 아니면 질병·병기·검사 수치를 읽지 않는다
        //   (2026-09-13 서버 day_nutrition·medical_report_service·guide_service, DATA_MODEL 7장 '읽기도 동의 상태를 따른다').
        '수집 항목이나 이용 목적이 바뀌면 다시 동의를 받으며, 다시 동의하기 전에는 이전 동의만으로 민감정보를 이용하지 않고 해당 기능 이용이 제한됩니다.',
        // 근거: 개인정보 보호법 제15조②4호(거부권과 불이익). constants/consent.ts SENSITIVE_HEALTH_REFUSAL 과 같은 내용.
        '민감정보 수집·이용에 동의하지 않을 수 있으며, 동의하지 않아도 사진 기록·칼로리 계산, 체중·운동 기록, 진료 일정 등 나머지 서비스는 이용할 수 있습니다. 다만 위 이용 목적의 기능(기록할 때의 음식 경고, 질환 기준 영양 합계, 주간 조언, 식단 추천, 검사 수치·진료 메모 기록, 진료 리포트의 질환·검사 수치 수록)은 이용할 수 없습니다.',
      ],
    },
    {
      title: '4. 개인정보의 이용 목적',
      paragraphs: [
        // 민감정보 동의 시 목적은 3항 이용 목적과 같다(근거 주석 3항).
        '회원 식별 및 로그인, 서비스 제공(사진 인식, 칼로리·영양 정보 제공, 식단·체중·운동 기록 및 통계, 진료 일정 기록, 진료용 리포트), 목표 섭취량 산출, 민감정보 동의 시 기록할 때의 음식 경고·질환 기준 영양 합계·주간 조언·식단 추천·검사 수치와 진료 메모 기록·진료 리포트에 질환과 검사 수치 수록, 사진 인식 이용 한도 관리, 플러스 이용권의 부여·유지·복원과 갱신·해지·환불 반영, 플러스 결제 기록의 보관(결제 관련 문의·분쟁 대응과 법령에 따른 기록 보존), 부정 이용 방지와 보안(무단 접근·과도한 요청 차단, 장애 대응), 문의 응대.',
        '회사는 위 목적 외의 용도로 개인정보를 이용하지 않으며, 목적이 변경되는 경우 별도의 동의를 받습니다.',
        '회사는 개인정보를 마케팅·광고에 이용하지 않습니다.',
      ],
    },
    {
      title: '5. 개인정보의 처리 위탁',
      paragraphs: [
        '회사는 서비스 제공을 위해 다음과 같이 개인정보 처리를 위탁하고 있습니다.',
        // 근거: services/gemini_vision_service.identify_food — 이미지 바이트 + 고정 프롬프트만 전송.
        //   services/gemini_nutrition_service.estimate_by_label — 음식명 1개를 넣은 고정 프롬프트만 전송.
        //   두 호출 모두 user_id·닉네임·질병·알러지·검사 수치를 싣지 않는다(gemini_client.generate_json 호출부 전수, 2026-09-13).
        '[Google LLC] 위탁 업무: 음식 사진의 인공지능 인식, 데이터베이스에 없는 음식의 영양 정보 추정. 제공 항목: 회원이 업로드한 음식 사진(촬영 위치·기기 정보 등 사진에 딸린 부가 정보는 지운 뒤 전송), 음식명. 회원을 식별할 수 있는 정보(회원번호, 닉네임 등)와 질병·검사 수치 등 민감정보는 함께 전송되지 않습니다.',
        // 근거: services/kakao_client.py
        '[주식회사 카카오] 위탁 업무: 카카오 로그인 인증 및 연결 해제. 제공 항목: 카카오 회원번호.',
        // 근거: services/apple_client.py — 가입 시 인증 코드 교환, 탈퇴 시 토큰 폐기
        '[Apple Inc.] 위탁 업무: Apple 로그인 인증 및 연결 해제. 제공 항목: Apple 로그인 인증 코드·토큰.',
        // 근거: services/mail_client.py — 운영 SMTP 가 네이버 메일(smtp.naver.com)이다. ⚠️ SMTP 를 옮기면 이 줄과
        //   국외 이전(6항)을 함께 고친다(해외 사업자면 국외 이전 고지가 생긴다).
        '[네이버 주식회사] 위탁 업무: 이메일 가입·비밀번호 재설정 인증 메일 발송. 제공 항목: 이메일 주소, 인증 코드.',
        '회사는 위탁계약 체결 시 개인정보가 안전하게 처리되도록 필요한 사항을 규정하고 관리·감독합니다.',
        // Google: 유료 서비스 이용에 「Data Processing Addendum for Products Where Google is a Data
        // Processor」(business.safety.google/processorterms)가 적용됨을 Gemini API 약관이 명시한다.
        // ⚠️ 카카오와의 위탁계약 형태(개발자 약관에 포함되는지)·수탁사 소재지는 확인 전이다 — 화면에 메모를 싣지 않고
        //   서버 docs/LEGAL_COMPLIANCE.md §5-4 에서 추적한다.
      ],
    },
    {
      title: '6. 개인정보의 국외 이전',
      paragraphs: [
        // 근거: gemini_client.py:61 — genai.Client(api_key=...), Vertex/리전 지정 없음.
        //   영양 추정(gemini_nutrition_service.estimate_by_label)도 같은 클라이언트로 음식명을 보낸다 — 1.0 에는 사진만 적혀 있었다.
        '회사는 음식 사진 인식과 데이터베이스에 없는 음식의 영양 정보 추정을 위해 Google LLC의 인공지능 서비스를 이용하며, 이 과정에서 사진과 음식명이 국외의 서버로 전송될 수 있습니다.',
        // 근거: 개인정보 보호법 제28조의8 제1항 제3호 — 정보주체와의 계약 체결·이행에 필요한 처리위탁·보관으로서
        //   같은 조 제2항 각 호를 처리방침에 공개한 경우(가목). 제2항 각 호 = 이 항의 이전 항목·국가·일시와 방법·
        //   이전받는 자와 연락처·이용 목적과 보유 기간·거부 방법과 효과.
        // ⚠️ 3호(처리위탁)는 Google 이 수탁자로 행동하는 유료(Paid Services) 이용일 때 성립한다 — 운영 Gemini 키의
        //   유료 여부는 미확인(KCAL-22, 서버 LEGAL_COMPLIANCE §7-5). 무료면 입력이 학습에 쓰여 위탁이 아니게 된다.
        '이전의 법적 근거: 개인정보 보호법 제28조의8 제1항 제3호(서비스 제공 계약의 이행을 위한 처리위탁으로서 이 처리방침에 공개).',
        // 근거: Google 「Gemini API Additional Terms of Service」(ai.google.dev/gemini-api/terms) —
        // 유료 서비스는 프롬프트·응답을 제품 개선에 사용하지 않으며, 금지된 사용 정책 위반 탐지 목적으로만
        // 제한된 기간 로깅한다. 저장 위치는 "any country in which Google or its agents maintain facilities".
        '이전받는 자: Google LLC. 이전 국가: Google 또는 그 대리인이 시설을 운영하는 국가(Google의 정책상 특정 국가로 한정되지 않으며, 데이터가 일시적으로 저장되거나 캐시될 수 있습니다). 이전 항목: 음식 사진, 음식명. 이전 일시 및 방법: 회원이 사진 분석을 요청하거나 데이터베이스에 없는 음식의 영양 정보를 조회하는 시점에 네트워크를 통해 전송. 이전받는 자의 이용 목적: 사진 속 음식 인식 및 영양 정보 추정. 보유·이용 기간: Google은 유료 서비스에서 전송된 사진과 응답을 인공지능 모델의 학습·제품 개선에 사용하지 않으며, 금지된 사용 정책 위반 여부를 확인하기 위한 목적으로만 제한된 기간 동안 기록한 뒤 파기합니다.',
        // 근거: policies.google.com/privacy — 한국어판(이메일)·영문판(문의 양식) 2026-09-13 조회. 우편 주소는 원문에 없어
        //   적지 않았다. 개인정보 보호법 제28조의8 제2항 제3호(이전받는 자의 성명과 연락처).
        '이전받는 자의 연락처: Google 개인정보 문의 양식(https://support.google.com/policies?p=privpol_privts), 이메일 googlekrsupport@google.com',
        // 근거: predict_api.py:58 — image_bytes 메모리 처리, 저장 코드 없음. meal_logs.photo_s3_key 라이브 0행
        '회사는 회원이 업로드한 사진을 저장하지 않습니다. 사진은 인식 처리를 위해 메모리에서만 사용된 뒤 즉시 폐기되며, 회사의 서버·데이터베이스·별도 저장소 어디에도 남지 않습니다. 회사가 보관하는 것은 사진에서 인식한 음식명과 칼로리뿐입니다.',
        // 근거: app/meals/compose.tsx 의 사진 AI 분석 동의(2026-10-05, App Store 5.1.2(i)) — '분석' 버튼을 누르기 전에는
        //   사진이 기기 밖으로 나가지 않는다. 동의는 기기에 남고 app/me/consents.tsx 에서 거둔다.
        '회사는 사진을 처음 전송하기 전에 화면에서 이 내용을 알리고 동의를 받으며, 회원은 내 정보 › 동의 관리에서 언제든 동의를 거둘 수 있습니다. 국외 이전을 원하지 않는 경우 사진 인식 기능을 이용하지 않고 음식명을 직접 입력하는 방식으로 서비스를 이용할 수 있습니다. 이 경우 사진은 전송되지 않습니다.',
        // 근거: 2026-10-05 Apple 로그인 — appleid.apple.com /auth/token(가입)·/auth/revoke(탈퇴). 같은 조 제1항 제3호·제2항 공개.
        // ⚠️ 법률 검토 전이다(이 문서 전체와 같다). Apple 이 수탁자인지 독립 처리자인지 확인하지 못했다.
        '회사는 Apple 계정으로 가입·탈퇴하는 회원의 로그인 연결을 확인하고 해제하기 위해 Apple Inc.에 다음과 같이 개인정보를 이전합니다. 이전받는 자: Apple Inc.(미국). 이전 항목: Apple 로그인 인증 코드·토큰. 이전 일시 및 방법: Apple 계정으로 가입할 때와 탈퇴할 때 네트워크를 통해 전송. 이전받는 자의 이용 목적: 로그인 연결 확인 및 해제. 보유·이용 기간: Apple의 개인정보 처리방침에 따릅니다. 이전받는 자의 연락처: https://www.apple.com/kr/legal/privacy/contact/ . 이전을 원하지 않는 경우 카카오 계정 또는 이메일 주소로 가입할 수 있습니다.',
        // 근거: app services/iap.ts — 구매 때 appAccountToken(서버 subscription_service.app_account_token: 회원번호에서 만든
        //   UUID 형태 값, 저장하지 않고 매번 계산)을 StoreKit 에 넘긴다. 서버 appstore_client 는 거래 번호로 App Store Server API 를
        //   조회하고, Apple 은 갱신·해지·환불을 /api/billing/appstore/notifications 로 알린다(32-3·32-4).
        //   1.6: 같은 거래 번호로 거래 이력(/inApps/v2/history)도 조회해 결제 기록을 남긴다(35-2) — 보내는 항목은 그대로다.
        '회사는 플러스 구매를 확인하고 구독 상태와 결제 기록을 반영하기 위해 Apple Inc.에 다음과 같이 개인정보를 이전합니다. 이전받는 자: Apple Inc.(미국). 이전 항목: 구매한 회원을 구별하기 위해 회사가 만든 식별값(회원번호 등 원래 정보를 알아볼 수 없는 형태), App Store 거래 번호. 이전 일시 및 방법: 플러스를 구매하거나 구매를 복원할 때, 그리고 회사가 구독 상태와 거래 내역을 조회할 때 네트워크를 통해 전송. 이전받는 자의 이용 목적: 구매 확인과 구독 상태·거래 내역 제공. 보유·이용 기간: Apple의 개인정보 처리방침에 따릅니다. 이전받는 자의 연락처: https://www.apple.com/kr/legal/privacy/contact/ . 플러스를 구매하지 않으면 이전되지 않습니다.',
        // 근거: app services/iap.ts — Android 구매 때 obfuscatedAccountId 로 위 appAccountToken 과 같은 값(회원번호에서 만든 UUID
        //   형태 값)을 Play 결제에 넘긴다. 서버는 구매 토큰으로 purchases.subscriptionsv2.get 을 조회해 확인(acknowledge)하고,
        //   Google 은 갱신·해지·환불을 실시간 개발자 알림(Pub/Sub → /api/billing/play/notifications)으로 알린다(33-3·33-4).
        //   연락처는 위 Gemini 항목과 같다.
        //   1.6: 구독 응답의 주문 번호로 orders.get 을 조회해 결제 기록을 남긴다(35-2) — 이전 항목에 주문 번호가 더해진다.
        '회사는 Android 앱에서의 플러스 구매를 확인하고 구독 상태와 결제 기록을 반영하기 위해 Google LLC에 다음과 같이 개인정보를 이전합니다. 이전받는 자: Google LLC(미국). 이전 항목: 구매한 회원을 구별하기 위해 회사가 만든 식별값(회원번호 등 원래 정보를 알아볼 수 없는 형태), Google Play 구매 토큰과 주문 번호. 이전 일시 및 방법: 플러스를 구매하거나 구매를 복원할 때, 그리고 회사가 구매를 확인하거나 구독 상태와 주문 내역을 조회할 때 네트워크를 통해 전송. 이전받는 자의 이용 목적: 구매 확인과 구독 상태·주문 내역 제공. 보유·이용 기간: Google의 개인정보 처리방침에 따릅니다. 이전받는 자의 연락처: Google 개인정보 문의 양식(https://support.google.com/policies?p=privpol_privts), 이메일 googlekrsupport@google.com . Android 앱에서 플러스를 구매하지 않으면 이전되지 않습니다.',
      ],
    },
    {
      title: '7. 개인정보의 제3자 제공',
      paragraphs: [
        '회사는 정보주체의 개인정보를 제3자에게 제공하지 않습니다. 다만 법령에 따라 요구되는 경우는 예외로 합니다.',
        // 근거: schemas/group_schema.py:37-39 — 그룹 멤버에게 nickname 노출
        '회원이 그룹 기능을 이용하는 경우, 같은 그룹에 속한 다른 회원에게 회원의 닉네임이 표시됩니다. 이는 그룹 기능의 성격상 필요한 것으로 제3자 제공에 해당하지 않으나, 원하지 않으시면 그룹에 참여하지 않으실 수 있습니다.',
      ],
    },
    {
      title: '8. 개인정보의 보유 및 이용 기간',
      paragraphs: [
        '회사는 원칙적으로 회원 탈퇴 시 개인정보를 지체 없이 파기합니다.',
        // 결제 기록 5년 보존 문장은 1.2 에서 뺐다가(유료 판매가 없었다) 1.6 에서 플러스 결제 기록으로 되돌렸다(아래 플러스 문단).
        //   (account_service.delete_account 는 여전히 payments 를 익명화하고 billing_keys 를 지운다).
        // 근거: auth_service.SESSION_RETENTION_DAYS=7, CODE_RETENTION_DAYS=1
        '로그인 세션 기록은 만료·폐기 후 7일이 지나면 파기합니다. 카카오 연동 코드와 이메일 인증 코드(요청 기록 포함)는 발급 후 1일이 지나면 파기합니다. Apple 로그인 인증 토큰은 탈퇴할 때 Apple에 폐기를 요청하고 함께 파기합니다.',
        '동의 이력(동의 항목, 버전, 동의·철회 일시)은 동의 사실의 증빙을 위해 보존하며, 회원 탈퇴 시 파기합니다.',
        // 근거: 운영 서버 journald MaxRetentionSec=30day (kcalAI-model deploy/provision.sh, 1.7)
        '접속 기록(접속 IP 주소 포함)은 기록된 날부터 30일이 지나면 자동으로 파기합니다.',
        // 근거: account_service.delete_account 가 user_subscriptions 를 지우고, store_transactions 는 user_id 를 끊고 deleted_at 을
        //   찍는다(소프트 딜리트 — 다른 테이블과 이어지지 않고 어떤 API 도 읽지 않는다). 결제일로부터 5년이 지난 삭제 행은 매일 도는
        //   정리 배치(scripts/purge_expired_auth.py → purge_expired_store_transactions)가 물리 삭제한다(서버 DATA_MODEL 35-4).
        //   근거 법령: 전자상거래법 시행령 제6조(대금결제·재화 공급 기록 5년), 개인정보 보호법 제21조①단서·③(법령상 보존·분리 보관).
        //   ⚠️ 같은 테이블 안에서 연결을 끊고 표시만 다는 것을 '분리 보관'으로 볼 수 있는지는 전문가 검토 전이다(서버 LEGAL_COMPLIANCE).
        '플러스 구독 정보(구독 상태·만료일 등)는 회원 탈퇴 시 파기합니다. 플러스 결제 기록(2항)은 전자상거래 등에서의 소비자보호에 관한 법률에 따른 대금결제 기록으로서, 회원 탈퇴 후에도 결제일로부터 5년이 지날 때까지 보존합니다. 탈퇴하면 결제 기록은 회원 정보와의 연결을 끊고 삭제 처리하여 서비스에서 더 이상 조회되지 않게 하고, 다른 개인정보와 분리하여 보관하다가 보존 기간이 지나면 파기합니다. 결제 수단·카드 번호 등 결제 정보는 Apple 또는 Google이 처리하며 회사는 보관하지 않습니다.',
        // 근거: 전자상거래법 시행령 제6조 — 표시·광고 6개월 / 계약·청약철회 5년 / 대금결제·공급 5년 / 소비자 불만·분쟁처리 3년
        '그 밖에 전자상거래 등에서의 소비자보호에 관한 법률에 따라, 계약 또는 청약철회 등에 관한 기록은 5년, 소비자의 불만 또는 분쟁처리에 관한 기록은 3년, 표시·광고에 관한 기록은 6개월간 보존합니다. 이 기록들은 해당 사유가 발생한 경우에만 생성되며, 보존 기간이 지나면 파기합니다.',
      ],
    },
    {
      title: '9. 개인정보의 파기 절차 및 방법',
      paragraphs: [
        // 1.6: 플러스 결제 기록만 예외다(8항 — 법령상 보존). 그 밖의 테이블은 여전히 물리 삭제다.
        '파기 절차: 회원이 탈퇴하면 개인정보와 서비스 이용 기록을 즉시 파기합니다. 다만 8항에 따라 법령상 보존해야 하는 플러스 결제 기록은 삭제 처리 후 분리 보관하다가 보존 기간이 지나면 파기하며, 그 밖의 정보에는 별도의 보관 기간을 두거나 삭제 표시만 남기지 않습니다.',
        // 근거: account_service.delete_account 전체(2026-09-13 대조) — auth_sessions·kakao_link_codes, user_subscriptions·
        //   vision_usage_daily, billing_keys, user_consents, user_health_profiles·user_conditions·user_allergies, meal_items·meal_logs,
        //   weight_logs, lab_results, care_visits, exercise_logs·exercise_goals, user_goals, user_profiles, diet_recommendations,
        //   pet_feeding_logs·group_pets·pets, 소유 그룹의 group_members·group_challenges·groups, 남의 그룹 멤버십, users.
        //   payments 는 파기하지 않고 user_id 를 끊는다(8항). store_transactions 는 끊고 삭제 표시를 찍는다(1.6, 8항).
        '파기 범위: 회원 정보(Apple 사용자 식별자·인증 토큰, 이메일 주소·비밀번호 포함), 로그인 세션과 카카오 연동 코드·이메일 인증 코드, 프로필(성별·태어난 해·키·몸무게·활동량), 목표, 식단 기록과 그 항목, 체중 기록, 운동 기록과 주간 운동 목표, 진료 예정일과 진료 메모, 검사 수치, 식단 추천 결과, 민감정보(혈액형·Rh·질병·신장질환 병기·알러지), 동의 이력, 반려동물과 급여 기록, 소유한 그룹, 구독 정보, 사진 인식 사용량.',
        // 근거: 같은 함수 5)·6) — 소유 그룹은 멤버·챌린지째 삭제, 남의 그룹에 만든 챌린지는 created_by 만 null.
        '소유한 그룹은 그룹의 멤버 목록과 챌린지를 포함해 그룹 자체가 삭제되며, 다른 회원이 만든 그룹에 참여한 기록은 참여 기록만 삭제되고 그룹은 유지됩니다. 다른 회원의 그룹에 회원이 만든 챌린지는 그 그룹에 남고, 회원과의 연결(작성자 정보)만 삭제됩니다.',
        '파기 방법: 데이터베이스에서 물리적으로 삭제합니다.',
        // 근거: account_service.py — 카카오 unlink, Apple revoke
        '탈퇴 시 회사는 카카오 계정과의 연결을 해제하고, Apple 계정으로 가입한 경우 Apple에 로그인 연결 해제를 요청합니다.',
      ],
    },
    {
      title: '10. 정보주체의 권리와 행사 방법',
      paragraphs: [
        '정보주체는 언제든지 다음의 권리를 행사할 수 있습니다: 개인정보 열람, 정정·삭제, 처리정지, 동의 철회.',
        // 근거: app/(tabs)/account.tsx — 프로필·목표·질병·알러지·결제 내역 진입.
        //   app/(tabs)/trends.tsx(진료 탭) — VisitCard(진료 예정일·메모), LabSection → app/labs(검사 수치 추가·삭제),
        //   WeightSection → app/me/weights, body-metrics → app/exercises, 캘린더 → app/meals. 홈 끼니 카드 → app/meals.
        //   1.0 은 식단·체중 기록이 [내 정보]에 있다고 적었지만 2026-08-19 부터 진료 탭에 있다.
        //   고칠 수 있는 것: 식단(app/meals/index.tsx updateMeal), 진료 예정일·메모(visit-api setNextVisit).
        //   검사 수치·운동은 앱이 추가·삭제만 한다(lab-api·exercise-api — 검사 수치는 같은 날 같은 항목이면 서버가 덮어쓴다).
        //   체중은 값 수정(2026-12-23)·개별 삭제(2026-12-26) 둘 다 된다(app/me/weights.tsx, 본문은 1.8).
        // 1.2: 탭 이름 '진료' → '돌아보기'(KCAL-44), 결제 내역 메뉴 숨김(KCAL-43).
        // 1.2 초안 수정(2026-10-05): 탭이 식단·케어·진료 셋으로 바뀌어 위치만 고쳤다 — 권리 내용은 같고
        //   시행 전 초안(EFFECTIVE_DATE 미정)이라 버전은 올리지 않는다. 진료 예정일·메모·검사 수치 →
        //   app/(tabs)/visit.tsx, 체중 → app/(tabs)/trends.tsx(케어), 식단 → home.tsx 끼니 칸·케어 도장판.
        '[열람·정정] 서비스 내 [내 정보] 화면에서 프로필, 목표, 질병·알러지 정보를 직접 확인하고 수정할 수 있습니다. [진료] 탭에서는 진료 예정일과 진료 메모, 검사 수치를, [케어] 탭에서는 체중·운동 기록을, [식단] 탭과 [케어] 탭의 도장판에서는 식단 기록을 확인할 수 있습니다. 식단·체중 기록과 진료 예정일·메모는 고칠 수 있고, 검사 수치와 운동 기록은 지운 뒤 다시 입력할 수 있습니다.',
        // 근거: app/me/consents.tsx (2026-07-16 추가)
        '[동의 철회] 민감정보 수집·이용 동의는 [내 정보 → 동의 관리]에서 철회할 수 있으며, 철회 시 해당 정보는 즉시 파기됩니다.',
        // 근거: 위 [열람·정정] 주석. 1.0 의 "개별 기록은 각 화면에서 삭제할 수 있고"는 체중 기록에 대해 사실이 아니었다.
        '[삭제] 식단·체중·운동·검사 수치 기록과 진료 일정은 각 화면에서 개별로 삭제할 수 있고, 전체 삭제는 [내 정보 → 회원 탈퇴]로 가능합니다.',
        `[문의] 그 밖의 권리 행사는 ${BUSINESS_EMAIL}로 요청하실 수 있으며, 회사는 지체 없이 조치합니다.`,
      ],
    },
    {
      title: '11. 개인정보의 안전성 확보 조치',
      paragraphs: [
        // 근거: crypto.py — AES-256-GCM
        '암호화: 민감정보 중 혈액형·Rh 인자는 암호화(AES-256-GCM)해 저장합니다.',
        // 근거: auth_service._hash_token — sha256, 원문 미저장
        '로그인 토큰: 서버에는 토큰의 해시값만 저장하며 원문을 보관하지 않습니다.',
        // 근거: auth_service._hash_password(scrypt)·_hash_email_code(HMAC)·LOGIN_MAX_FAILURES·EMAIL_CODE_MAX_ATTEMPTS
        '비밀번호·인증 코드: 비밀번호와 이메일 인증 코드는 원래 값으로 되돌릴 수 없는 방식으로 변환해 저장하며, 비밀번호 로그인과 인증 코드 입력은 일정 횟수 이상 틀리면 제한합니다.',
        '전송 구간 암호화: 서비스와 서버 간 통신은 HTTPS로 암호화합니다.',
        // 근거: 구조 로그는 메서드·경로·상태·시간만 남긴다(서버 main.py). 1.2 에서 "결제 자격증명" 문구를 뺐다 — 결제를 닫았다.
        '비밀정보의 로그 노출 방지: 인증 토큰과 인증 키가 로그에 기록되지 않도록 관리합니다.',
        '접근 통제: 개인정보에 접근할 수 있는 인원을 최소한으로 제한합니다.',
        // ⚠️ 안전성 확보조치 기준 고시(내부 관리계획·접근 기록 보관)는 기재보다 이행이 먼저다 — 서버 LEGAL_COMPLIANCE §5-4.
      ],
    },
    {
      title: '12. 자동 수집 장치의 운영',
      paragraphs: [
        // 근거: grep 전수 — set_cookie 0건, Cookie( 0건. 인증은 Bearer 헤더
        '회사는 쿠키를 사용하지 않습니다. 로그인 상태는 회원의 기기에 저장된 인증 토큰으로 유지되며, 이 토큰은 로그아웃 또는 탈퇴 시 삭제됩니다.',
        '회사는 광고 식별자나 행태정보를 수집하지 않으며, 이용자의 온라인 활동을 추적하지 않습니다.',
      ],
    },
    {
      title: '13. 개인정보 보호책임자',
      paragraphs: [
        '회사는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 정보주체의 문의·불만·피해구제를 처리하기 위해 다음과 같이 개인정보 보호책임자를 지정하고 있습니다.',
        // 1인 운영이라 대표자가 보호책임자를 겸한다(개인정보 보호법 시행령 제32조② — 사업주·대표자 지정 가능).
        `개인정보 보호책임자: ${filled(BUSINESS.owner, '대표자명')} / 직책: 대표 / 연락처: ${BUSINESS_EMAIL}`,
        '정보주체는 서비스를 이용하면서 발생한 모든 개인정보 보호 관련 문의를 위 연락처로 하실 수 있으며, 회사는 지체 없이 답변하겠습니다.',
      ],
    },
    {
      title: '14. 권익침해 구제 방법',
      paragraphs: [
        '정보주체는 개인정보 침해로 인한 구제를 받기 위해 아래 기관에 분쟁 해결이나 상담을 신청할 수 있습니다.',
        '개인정보 분쟁조정위원회: 1833-6972 (www.kopico.go.kr)',
        '개인정보 침해신고센터: 118 (privacy.kisa.or.kr)',
        '대검찰청 사이버수사과: 1301 (www.spo.go.kr)',
        '경찰청 사이버수사국: 182 (ecrm.police.go.kr)',
      ],
    },
    {
      title: '15. 처리방침의 변경',
      paragraphs: [
        '이 방침을 변경하는 경우 변경 사항을 시행 7일 전부터 서비스 내에 공지합니다. 다만 정보주체의 권리에 중대한 변경이 있는 경우에는 30일 전에 공지합니다.',
        `이 방침은 ${PRIVACY_EFFECTIVE_DATE}부터 적용됩니다.`,
        '개정 이력: 1.1 — 민감정보 항목(검사 수치·진료 메모)·이용 목적·보유 기간 명시, 국외 이전의 법적 근거·이전받는 자 연락처 명시, 수집 항목·파기 범위 갱신.',
        '개정 이력: 1.2 — 결제 정보 수집·결제 처리 위탁·결제 기록 보존 항목 삭제(서비스 무료 제공), Apple 로그인 추가, 진료 메모에 진료 때 물어볼 것 추가, 사진을 AI로 보내기 전 동의와 사진 부가 정보 제거 명시, 화면 이름 갱신.',
        '개정 이력: 1.3 — 이메일 가입 추가(수집 항목, 인증 메일 발송 위탁, 보유 기간, 파기 범위, 안전성 확보 조치).',
        '개정 이력: 1.4 — 플러스(App Store 인앱 구독) 추가(수집 항목, 이용 목적, Apple로의 국외 이전, 보유 기간), 개인정보처리자 변경(미드나잇모찌).',
        '개정 이력: 1.5 — Android 앱의 플러스(Google Play 정기 결제) 추가(수집 항목, Google로의 국외 이전, 보유 기간).',
        '개정 이력: 1.6 — 플러스 결제 기록(결제 일시·금액·이용 기간·환불 여부) 수집과 보존(회원 탈퇴 후에도 결제일로부터 5년, 삭제 처리 후 분리 보관하다가 파기) 추가, Apple·Google로 이전하는 항목과 목적에 거래·주문 내역 조회 추가.',
        '개정 이력: 1.7 — 자동 수집 항목에 접속 IP 주소·접속 일시 추가, 이용 목적에 부정 이용 방지와 보안 추가, 접속 기록 보유 기간(30일) 명시.',
        '개정 이력: 1.8 — 체중 기록을 서비스 화면에서 직접 고치고 삭제할 수 있게 되어 정정·삭제 방법 갱신.',
      ],
    },
  ],
};
