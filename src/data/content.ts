// All copy and mock data for the prototype lives here.
// Prices, sizes, durations and dates are placeholders, not real studio data.
import generated from './generated.json';

const BASE = import.meta.env.BASE_URL;
export const img = (p: string) => `${BASE}img/${p}`;

export const INSTAGRAM = {
  handle: '@k1sstooth',
  url: 'https://www.instagram.com/k1sstooth/',
};

export type Flash = {
  id: string;
  no: string;
  title: string;
  ko: string;
  story: string;
  size: string;
  price: number;
  hours: string;
  status: 'available' | 'reserved';
  tags: string[];
  ratio: number; // width / height of the ink cut-out
};

const inkSizes = generated.inkSizes as Record<string, { w: number; h: number }>;
export const placeholders = generated.placeholders as Record<string, string>;
const r = (id: string) => inkSizes[id].w / inkSizes[id].h;

export const FLASH: Flash[] = [
  {
    id: 'f04',
    no: '01',
    title: 'Borrowed Wings',
    ko: '빌린 날개',
    story:
      '날고 싶은 사람과, 그를 들어 올리는 작은 것들. 자유는 언제나 조금은 빌린 것이라서, 더 가볍고 더 고맙다.',
    size: '8 × 8 cm',
    price: 180000,
    hours: '약 2시간',
    status: 'available',
    tags: ['Freedom', 'Surreal'],
    ratio: r('f04'),
  },
  {
    id: 'f01',
    no: '02',
    title: 'Fear Is Not Real',
    ko: '두려움은 실재하지 않는다',
    story:
      '거미는 크게, 글씨는 작게. 두려움은 늘 실제보다 큰 몸집으로 다가온다. 그래서 이름을 붙여 몸에 새겨두면, 조금 작아진다.',
    size: '7 × 5 cm',
    price: 150000,
    hours: '약 1.5시간',
    status: 'available',
    tags: ['Ironic', 'Lettering'],
    ratio: r('f01'),
  },
  {
    id: 'f05',
    no: '03',
    title: 'Someone Holds the Ladder',
    ko: '사다리를 잡아주는 사람',
    story:
      '별을 따는 사람 뒤에는 언제나 사다리를 잡아주는 사람이 있다. 둘 중 누가 더 별에 가까운지는, 보는 사람이 정한다.',
    size: '5 × 9 cm',
    price: 160000,
    hours: '약 2시간',
    status: 'available',
    tags: ['Love', 'Humanistic'],
    ratio: r('f05'),
  },
  {
    id: 'f03',
    no: '04',
    title: 'Inside the Boa',
    ko: '보아뱀 속의 자전거',
    story:
      '어른들은 모자라고 했다. 사실은 자전거를 통째로 삼킨 보아뱀. 아직 달리고 싶은 마음을 삼켜버린 적이 있다면.',
    size: '9 × 4 cm',
    price: 140000,
    hours: '약 1.5시간',
    status: 'reserved',
    tags: ['Naïve', 'Surreal'],
    ratio: r('f03'),
  },
  {
    id: 'f02',
    no: '05',
    title: 'Take It Slow',
    ko: '천천히',
    story:
      '나무에 기대어 쉬는 사람. 혹은 사람에게 기대어 선 나무. 서두르지 않아도 된다는 말은, 언제 들어도 처음 듣는 말 같다.',
    size: '6 × 6 cm',
    price: 130000,
    hours: '약 1.5시간',
    status: 'available',
    tags: ['Solitude', 'Lettering'],
    ratio: r('f02'),
  },
];

export type Work = {
  id: string;
  no: string;
  title: string;
  ko: string;
  placement: string;
  duration: string;
  note: string;
  caption: string;
  color?: boolean;
};

export const WORKS: Work[] = [
  {
    id: 'w01',
    no: '01',
    title: 'Circle Dance',
    ko: '원무',
    placement: '오금 아래',
    duration: '3h',
    note: 'Healed',
    caption: '벽화 속 사람들처럼, 이유 없이 손을 잡고 도는 사람들. 춤은 가장 오래된 기도였다.',
  },
  {
    id: 'w02',
    no: '02',
    title: 'Weeping Willow',
    ko: '버드나무',
    placement: '등 중앙',
    duration: '2.5h',
    note: 'Fresh',
    caption: '울고 있지만 쓰러지지 않는 나무. 늘어진 가지 하나하나가 수천 개의 점으로 되어 있다.',
  },
  {
    id: 'w03',
    no: '03',
    title: 'Put Me in My Place',
    ko: '제자리',
    placement: '옆구리',
    duration: '2h',
    note: 'Fresh',
    caption: '핀에 꽂힌 새. 제자리를 찾고 싶은 마음과, 어디로든 날아가고 싶은 마음 사이.',
  },
  {
    id: 'w04',
    no: '04',
    title: 'How to Fall',
    ko: '넘어지는 법',
    placement: '팔 안쪽',
    duration: '1.5h',
    note: 'Healed',
    caption: '스케이트보드 위의 사람은 넘어지는 중일까, 나는 중일까. 잘 넘어지는 법을 배우는 중이다.',
  },
  {
    id: 'w05',
    no: '05',
    title: 'Spiral Bird',
    ko: '소용돌이 새',
    placement: '위팔 안쪽',
    duration: '1.5h',
    note: 'Healed · Color',
    caption: '가슴 속에 소용돌이를 품고도 나는 새. 붉은색은 장식이 아니라 심장의 자리다.',
    color: true,
  },
];

export const PARADOXES = [
  { a: '슬프지만', b: '행복하고', en: ['Sad', 'yet happy'] },
  { a: '인간이고 싶지만', b: '자유롭고 싶은', en: ['Human', 'yet free'] },
  { a: '사랑을 원하지만', b: '관계 속에서 고독한', en: ['Longing for love', 'yet alone'] },
  { a: '죽음을 생각하지만', b: '오늘을 사는', en: ['Thinking of death', 'yet alive'] },
];

export const MOVEMENTS = [
  {
    en: 'Primitivism',
    ko: '원시주의',
    mean: '문명의 세련됨보다 원초적이고 본능적인 힘을 높이 보는 흐름. 가공되지 않은 선과 형태에서 가장 솔직한 표현을 찾습니다.',
  },
  {
    en: 'Naïve Art',
    ko: '나이브 아트',
    mean: '정규 교육의 틀 밖에서 나온 순수하고 어린아이 같은 그림. 서툰 듯한 선과 평평한 화면이 오히려 진심을 전합니다.',
  },
  {
    en: 'Symbolism',
    ko: '상징주의',
    mean: '눈에 보이는 세계를 그대로 옮기지 않고, 감정과 관념을 상징과 이미지로 암시하는 흐름. 꿈과 내면이 주제가 됩니다.',
  },
  {
    en: 'Surrealism',
    ko: '초현실주의',
    mean: '무의식과 꿈의 논리를 따라 비현실적인 대상과 상황을 낯설게 결합하는 흐름. 어색한 조합 속에서 새로운 진실을 드러냅니다.',
  },
  {
    en: 'Folk Art',
    ko: '민속 미술',
    mean: '공동체의 삶과 믿음 속에서 전해 내려온 문양과 장식. 부적과 민화처럼 소망과 이야기를 단순한 그림에 담습니다.',
  },
  {
    en: 'Existential Art',
    ko: '실존 미술',
    mean: '불안, 고독, 죽음, 자유 같은 인간 존재의 조건을 정면으로 묻는 미술. 답을 주기보다 질문을 남깁니다.',
  },
];

export const LINEAGE = [
  { name: 'Primitivism', ko: '원시주의', link: '원초적이고 본능적인 조형' },
  { name: 'Naïve Art', ko: '나이브 아트', link: '순수하고 어린아이 같은 표현' },
  { name: 'Symbolism', ko: '상징주의', link: '감정과 관념의 상징화' },
  { name: 'Surrealism', ko: '초현실주의', link: '비현실적인 상황과 대상의 결합' },
  { name: 'Folk Art', ko: '민속 미술', link: '민속적 문양과 장식성' },
  { name: 'Spiritual Art', ko: '영적 미술', link: '종교, 영성, 존재에 관한 탐구' },
  { name: 'Bohemian', ko: '보헤미안', link: '자유로운 정신과 비정형적 미학' },
  { name: 'Existential Art', ko: '실존 미술', link: '인간의 존재와 삶에 관한 질문' },
];

export const KEYWORDS = [
  'Primitive',
  'Organic',
  'Symbolic',
  'Naïve',
  'Spiritual',
  'Surreal',
  'Bohemian',
  'Existential',
  'Ironic',
  'Humanistic',
  'Analog',
  'Folk',
];

export const TRAITS = [
  { t: '원초적 조형성', en: 'Primal form', d: '스틱맨, 실루엣, 기호, 문양. 사실적인 묘사 대신 대상의 본질만 남깁니다.' },
  { t: '유기적인 선', en: 'Organic line', d: '기계처럼 완벽한 선보다, 손의 떨림과 불규칙함이 살아 있는 선을 택합니다.' },
  { t: '빈티지한 질감', en: 'Analog grain', d: '핸드포크 특유의 점과 거친 입자. 오래된 인쇄물이나 원시 벽화 같은 표면.' },
  { t: '상징적 구성', en: 'Symbolic scene', d: '인물, 동물, 자연물, 종교적 이미지를 하나의 시각 언어로 다시 엮습니다.' },
  { t: '절제된 색채', en: 'Restrained color', d: '검정을 중심으로, 원색은 꼭 필요한 자리에만. 색 자체가 하나의 상징이 됩니다.' },
];

export const PROCESS = [
  { no: 'I', t: '대화', en: 'Conversation', d: '어떤 그림인지보다, 어떤 이야기인지를 먼저 묻습니다. DM이나 예약 폼으로 시작해요.' },
  { no: 'II', t: '도안', en: 'Drawing', d: '크라프트지 위에 펜으로 그립니다. 플래시 도안은 그대로, 커스텀은 1–2회 수정을 거쳐요.' },
  { no: 'III', t: '한 점씩', en: 'Dot by dot', d: '기계 없이, 바늘 하나로 손으로 찍어 새깁니다. 조용하고, 느리고, 덜 아파요.' },
  { no: 'IV', t: '회복', en: 'Healing', d: '2–4주의 회복 기간. 애프터케어 가이드를 드리고, 한 달 뒤 사진으로 안부를 묻습니다.' },
];

export const FAQ = [
  {
    q: '핸드포크 타투가 뭔가요?',
    a: '타투 머신 없이 바늘 하나를 손으로 직접 찔러 잉크를 넣는 방식이에요. 점 하나하나가 모여 선이 되기 때문에, 기계로는 나오지 않는 불규칙하고 부드러운 질감이 생깁니다.',
  },
  {
    q: '많이 아픈가요?',
    a: '사람마다 다르지만 머신보다 진동과 소음이 없어 훨씬 편하다고들 해요. 대부분 “생각보다 괜찮다”고 말하고, 작업 중에 대화를 나누거나 음악을 듣기도 합니다.',
  },
  {
    q: '오래 유지되나요?',
    a: '제대로 회복하면 머신 타투와 마찬가지로 평생 남습니다. 선이 아주 가는 작업은 1–2년 뒤 리터치를 권해드려요. 첫 리터치는 무료입니다.',
  },
  {
    q: '플래시 도안을 수정할 수 있나요?',
    a: '플래시는 그려진 그대로 한 사람에게만 새기는 원오프(one-off) 도안이에요. 크기와 위치는 조정할 수 있고, 내용을 바꾸고 싶다면 커스텀으로 함께 새로 그려요.',
  },
  {
    q: '예약금과 취소 규정은요?',
    a: '예약 확정 시 예약금 3만원을 받고, 작업비에서 차감됩니다. 3일 전까지는 일정 변경이 자유롭고, 그 이후 취소 시 예약금은 환불되지 않아요.',
  },
  {
    q: '작업 후 관리는 어떻게 하나요?',
    a: '첫날은 랩을 유지하고, 이후 2주간 하루 2–3번 순한 비누로 씻은 뒤 얇게 보습해 주세요. 사우나·수영·직사광선은 2주간 피해주시면 됩니다. 자세한 가이드는 작업 당일 종이로 드려요.',
  },
];

export const PLACEMENTS = ['팔 안쪽', '팔뚝', '위팔', '손목', '쇄골', '등', '옆구리', '종아리', '발목', '아직 모르겠어요'];
