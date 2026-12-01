// The lingzhi's almanac (老黄历): touch the lingzhi on the rock and a page of today's almanac hangs down above it.
// The date is real: the lunar month and day (the browser's own Chinese calendar), the year and the day in stems and
// branches (干支), and the solar term (节气, from the sun's longitude). The 宜 / 忌 (good for / avoid) are mine:
// two of each, drawn from the lists below by the date, so they stay the same all day and change at midnight in New York.

const STEMS = '甲乙丙丁戊己庚辛壬癸', BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
// the 24 solar terms, from the spring equinox (sun at 0°), one every 15°
const TERMS = ['春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑', '白露',
  '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒', '立春', '雨水', '惊蛰'];

/** [中文, English] */
type Item = [string, string];   // (the page shows the English; the Chinese is kept here)
const YI: Item[] = [
  ['画画', 'painting'], ['写代码', 'writing code'], ['散步', 'a long walk'], ['喝茶', 'tea'], ['读诗', 'reading poems'],
  ['看月亮', 'moon-gazing'], ['发呆', 'staring into space'], ['早睡', 'an early night'], ['吃饺子', 'dumplings'],
  ['打给妈妈', 'calling Mom'], ['学新东西', 'learning something new'], ['整理桌面', 'tidying the desk'],
  ['拍照', 'taking photos'], ['写字', 'calligraphy'], ['上线', 'shipping'], ['做梦', 'daydreaming'],
  ['逛博物馆', 'a museum'], ['做原型', 'prototyping'], ['见老朋友', 'old friends'], ['过河', 'crossing the river'],
];
const JI: Item[] = [
  ['强制推送', 'force-pushing'], ['开长会', 'long meetings'], ['熬夜', 'staying up late'], ['改需求', 'changing the brief'],
  ['内耗', 'overthinking'], ['刷手机', 'doomscrolling'], ['删库', 'dropping the database'], ['比较', 'comparing'],
  ['赶地铁', 'running for the train'], ['拖延', 'putting it off'], ['说很简单', 'saying “it’s easy”'],
  ['回邮件', 'work email'], ['动土', 'breaking ground'], ['空腹咖啡', 'coffee on an empty stomach'],
  ['想太远', 'thinking too far ahead'], ['加需求', 'scope creep'],
];
const FRIDAY: Item = ['周五上线', 'shipping on a Friday'];

export interface Almanac {
  gy: number; gm: number; gd: number;   // today on the Western calendar (New York)
  gMonthZh: string;  // 十二月
  gMonthEn: string;  // DEC
  weekday: string;   // 星期二
  year: string;      // 丙午年
  month: string;     // 十月 (闰六月 in a leap month)
  day: string;       // 廿三
  dayGZ: string;     // 己酉日
  term: string;      // 小雪, or 今日大雪 on the day a term begins
  yi: Item[]; ji: Item[];
}

const dayName = (n: number): string => {
  const d = '一二三四五六七八九十';
  if (n <= 10) return '初' + d[n - 1];
  if (n < 20) return '十' + d[n - 11];
  if (n === 20) return '二十';
  if (n < 30) return '廿' + d[n - 21];
  return '三十';
};

/** the sun's ecliptic longitude in degrees at time t (ms), to a few hundredths of a degree */
const sunLon = (t: number): number => {
  const n = t / 86400000 + 2440587.5 - 2451545.0;
  const L = 280.460 + 0.9856474 * n, g = (357.528 + 0.9856003 * n) * Math.PI / 180;
  return (((L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) % 360) + 360) % 360;
};

/** a small seeded random (mulberry32) */
const rng = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
const pick = (list: Item[], k: number, r: () => number): Item[] => {
  const pool = list.slice(), out: Item[] = [];
  while (out.length < k && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return out;
};

/** today's page, for the calendar day in time zone `tz` */
export function almanac(tz: string, now = Date.now()): Almanac {
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' }).formatToParts(new Date(now));
  const get = (k: string): string => ymd.find((p) => p.type === k)?.value ?? '';
  const y = Number(get('year')), m = Number(get('month')), d = Number(get('day'));

  const lunar = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { timeZone: tz, year: 'numeric', month: 'long', day: 'numeric' }).formatToParts(new Date(now));
  const lp = (k: string): string => lunar.find((p) => p.type === k)?.value ?? '';

  // the day's stems and branches: a cycle of sixty, counted from 1 Oct 1949, a 甲子 day
  const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1949, 9, 1)) / 86400000);
  const gz = ((days % 60) + 60) % 60;

  // the solar term: the one the sun is in at the end of today (New York); "今日" if it began today
  const endOf = (dd: number): number => Date.UTC(y, m - 1, dd, 23, 59) + 5 * 3600000;   // ~midnight in New York
  const ti = Math.floor(sunLon(endOf(d)) / 15), began = ti !== Math.floor(sunLon(endOf(d - 1)) / 15);

  const r = rng(y * 10000 + m * 100 + d);
  const yi = pick(YI, 2, r);
  const ji = get('weekday') === 'Fri' ? [FRIDAY, ...pick(JI, 1, r)] : pick(JI, 2, r);

  const MZ = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
  const WD: Record<string, string> = { Sun: '日', Mon: '一', Tue: '二', Wed: '三', Thu: '四', Fri: '五', Sat: '六' };
  return {
    gy: y, gm: m, gd: d, gMonthZh: MZ[m - 1] + '月',
    gMonthEn: new Date(Date.UTC(y, m - 1, 15)).toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase(),
    weekday: '星期' + (WD[get('weekday')] ?? ''),
    year: (lp('yearName') || '') + '年', month: lp('month'), day: dayName(Number(lp('day'))),
    dayGZ: STEMS[gz % 10] + BRANCHES[gz % 12] + '日', term: (began ? '今日' : '') + TERMS[ti], yi, ji,
  };
}
