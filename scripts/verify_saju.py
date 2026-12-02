"""사주 엔진 독립 교차검증.

이 스크립트는 TypeScript 엔진과 코드를 공유하지 않고, 같은 데이터 표
(solar-terms.json, lunar-table.json)만 읽어 파이썬으로 다시 구현한다.
그 결과를 두 가지와 대조한다.

  A. lunar_python (6tail, 寿星天文历 기반) — 외부 독립 구현
  B. scripts/out/ts-results.json — TypeScript 엔진(npm run verify)의 출력

검사 항목
  1) 절기 표 무결성: 1899~2101년 12절 전체를 lunar_python 재계산값과 대조
  2) 사주 네 기둥: 무작위 3,000건 + 경계 케이스를 lunar_python 과 대조
  3) 일진: 1900~2100년 전 날짜(73,000여 일)를 lunar_python 과 대조
  4) 음력→양력: 1900~2100년 모든 음력 월의 1일·중간·마지막 날 대조
  5) TypeScript 출력 대조: fixture 62건을 파이썬 재구현 결과와 비교
  6) 대운 방향 규칙 표본 검사

실행: python3 scripts/verify_saju.py   (lunar_python 필요: pip install lunar_python)
종료 코드 0 = 전체 통과
"""
import json
import random
import sys
from datetime import datetime, timedelta
from pathlib import Path

try:
    from lunar_python import Lunar, Solar
except ImportError:  # pragma: no cover
    print("lunar_python 이 필요합니다: pip install lunar_python")
    sys.exit(2)

ROOT = Path(__file__).resolve().parent.parent
TERMS = json.loads((ROOT / "src/lib/saju/data/solar-terms.json").read_text(encoding="utf-8"))
LUNAR = json.loads((ROOT / "src/lib/saju/data/lunar-table.json").read_text(encoding="utf-8"))
FIXTURES = json.loads((ROOT / "scripts/fixtures/saju-cases.json").read_text(encoding="utf-8"))
TS_RESULTS = json.loads((ROOT / "scripts/out/ts-results.json").read_text(encoding="utf-8"))

GAN = "甲乙丙丁戊己庚辛壬癸"
ZHI = "子丑寅卯辰巳午未申酉戌亥"
BRANCH_ORDER = TERMS["branchOrder"]  # 子丑寅... 亥
TERM_NAMES = ["소한", "입춘", "경칩", "청명", "입하", "망종", "소서", "입추", "백로", "한로", "입동", "대설"]
TERM_BRANCH = TERMS["termBranch"]
STEM_ELEM = ["목", "목", "화", "화", "토", "토", "금", "금", "수", "수"]
STEM_YANG = [True, False] * 5
BRANCH_ELEM = ["수", "토", "목", "목", "토", "화", "화", "토", "금", "금", "토", "수"]

# 오서둔(五鼠遁): 일간 → 자시 천간
HOUR_STEM_TABLE = {"甲": 0, "己": 0, "乙": 2, "庚": 2, "丙": 4, "辛": 4, "丁": 6, "壬": 6, "戊": 8, "癸": 8}

failures = []
checks = 0


def fail(section, detail):
    failures.append((section, detail))


def ok():
    global checks
    checks += 1


# ------------------------------------------------------------------ 기본 계산
def jdn(y, m, d):
    a = (14 - m) // 12
    yy = y + 4800 - a
    mm = m + 12 * a - 3
    return d + (153 * mm + 2) // 5 + 365 * yy + yy // 4 - yy // 100 + yy // 400 - 32045


def day_index(y, m, d):
    return (jdn(y, m, d) + 49) % 60


def term_rows(y):
    return TERMS["terms"][str(y)]


def term_ms(y, i):
    mo, d, h, mi = term_rows(y)[i]
    return datetime(y, mo, d, h, mi)


def term_before(dt):
    for y in range(dt.year, dt.year - 4, -1):
        if str(y) not in TERMS["terms"]:
            continue
        best = None
        for i in range(12):
            if term_ms(y, i) <= dt:
                best = (i, term_ms(y, i))
            else:
                break
        if best:
            return best
    raise ValueError(f"no term before {dt}")


def term_after(dt):
    for y in range(dt.year, dt.year + 4):
        if str(y) not in TERMS["terms"]:
            continue
        for i in range(12):
            t = term_ms(y, i)
            if t > dt:
                return i, t
    raise ValueError(f"no term after {dt}")


def pillars(y, m, d, h, mi, day_boundary="midnight"):
    dt = datetime(y, m, d, h, mi)
    # 년주
    lichun = term_ms(y, 1)
    ysrc = y if dt >= lichun else y - 1
    yidx = (ysrc - 4) % 60
    # 월주
    i, t = term_before(dt)
    month_order = (TERM_BRANCH[i] - 2) % 12
    ystem = yidx % 10
    mstem = ((ystem % 5) * 2 + 2 + month_order) % 10
    # 60갑자 인덱스로 변환
    midx = next(k for k in range(60) if k % 10 == mstem and k % 12 == TERM_BRANCH[i])
    # 일주
    dy, dm, dd = y, m, d
    if day_boundary == "jasi" and h >= 23:
        nd = datetime(y, m, d) + timedelta(days=1)
        dy, dm, dd = nd.year, nd.month, nd.day
    didx = day_index(dy, dm, dd)
    # 시주
    branch = 0 if h == 23 else ((h + 1) // 2) % 12
    hstem = ((didx % 10) % 5 * 2 + branch) % 10
    hidx = next(k for k in range(60) if k % 10 == hstem and k % 12 == branch)
    return {
        "year": GAN[yidx % 10] + ZHI[yidx % 12],
        "month": GAN[midx % 10] + ZHI[midx % 12],
        "day": GAN[didx % 10] + ZHI[didx % 12],
        "hour": GAN[hidx % 10] + ZHI[hidx % 12],
        "yearIndex": yidx,
        "monthIndex": midx,
        "dayIndex": didx,
        "termBranch": TERM_BRANCH[i],
    }


def reference(y, m, d, h, mi, day_boundary="midnight"):
    """lunar_python 기준값. 년·월주는 KST-1h(UTC+8) 시점으로 조회한다."""
    cst = datetime(y, m, d, h, mi) - timedelta(hours=1)
    inst = Solar.fromYmdHms(cst.year, cst.month, cst.day, cst.hour, cst.minute, 0).getLunar()
    dy, dm, dd = y, m, d
    if day_boundary == "jasi" and h >= 23:
        nd = datetime(y, m, d) + timedelta(days=1)
        dy, dm, dd = nd.year, nd.month, nd.day
    day = Solar.fromYmd(dy, dm, dd).getLunar().getDayInGanZhi()
    branch = 0 if h == 23 else ((h + 1) // 2) % 12
    hstem = (GAN.index(day[0]) % 5) * 2 + branch
    return {
        "year": inst.getYearInGanZhiExact(),
        "month": inst.getMonthInGanZhiExact(),
        "day": day,
        "hour": GAN[hstem % 10] + ZHI[branch],
    }


# ---------------------------------------------------- 1) 절기 표 무결성 검사
def check_terms():
    bad = 0
    total = 0
    for year in range(TERMS["startYear"], TERMS["endYear"] + 1):
        table = Solar.fromYmd(year, 7, 1).getLunar().getJieQiTable()
        for i, name in enumerate(TERM_NAMES):
            val = None
            for key, v in table.items():
                if key in (name, name):
                    val = v
                    break
            # 라이브러리 키는 중국어 간체/번체 이름이다
            zh = ["小寒", "立春", "惊蛰", "清明", "立夏", "芒种", "小暑", "立秋", "白露", "寒露", "立冬", "大雪"][i]
            val = table.get(zh)
            if val is None:
                continue
            expected = datetime(val.getYear(), val.getMonth(), val.getDay(), val.getHour(), val.getMinute(), val.getSecond()) + timedelta(hours=1)
            if expected.second >= 30:
                expected += timedelta(minutes=1)
            expected = expected.replace(second=0)
            mine = term_ms(year, i)
            total += 1
            if expected != mine:
                bad += 1
                if bad <= 5:
                    fail("절기표", f"{year} {name}: 표 {mine} vs 재계산 {expected}")
            else:
                ok()
    return total, bad


# ------------------------------------------------- 2) 사주 기둥 교차 검증
def check_pillars(n_random=3000, seed=20261202):
    random.seed(seed)
    cases = [
        (1996, 10, 11, 12, 0),
        (2000, 1, 1, 9, 30),
        (2024, 2, 4, 16, 0),
        (2024, 2, 4, 18, 0),
        (2025, 2, 3, 22, 0),
        (2025, 2, 3, 23, 30),
        (2026, 1, 5, 17, 0),
        (2026, 1, 5, 18, 0),
        (1984, 2, 4, 12, 0),
        (1901, 1, 1, 0, 30),
        (2099, 12, 31, 23, 45),
    ]
    for _ in range(n_random):
        y = random.randint(1901, 2099)
        cases.append((y, random.randint(1, 12), random.randint(1, 28), random.randint(0, 23), random.choice([0, 17, 30, 59])))
    bad = 0
    for (y, m, d, h, mi) in cases:
        boundary = "jasi" if h == 23 else "midnight"
        mine = pillars(y, m, d, h, mi, boundary)
        ref = reference(y, m, d, h, mi, boundary)
        total_ok = True
        for key in ("year", "month", "day", "hour"):
            if mine[key] != ref[key]:
                total_ok = False
                bad += 1
                if bad <= 8:
                    fail("사주기둥", f"{y}-{m:02d}-{d:02d} {h:02d}:{mi:02d} {key}: 파이썬 {mine[key]} vs lunar_python {ref[key]}")
                break
        if total_ok:
            ok()
    return len(cases), bad


# --------------------------------------------------------- 3) 일진 전수 검사
def check_day_pillars():
    bad = 0
    total = 0
    day = datetime(1900, 1, 1)
    end = datetime(2100, 12, 31)
    while day <= end:
        idx = day_index(day.year, day.month, day.day)
        mine = GAN[idx % 10] + ZHI[idx % 12]
        ref = Solar.fromYmd(day.year, day.month, day.day).getLunar().getDayInGanZhi()
        total += 1
        if mine != ref:
            bad += 1
            if bad <= 5:
                fail("일진", f"{day.date()} 파이썬 {mine} vs lunar_python {ref}")
        else:
            ok()
        day += timedelta(days=1)
    return total, bad


# ----------------------------------------------------- 4) 음력→양력 전수 검사
def check_lunar():
    years = LUNAR["years"]
    base = datetime(1900, 1, 31)

    def to_solar(y, m, d, leap):
        offset = 0
        for yy in range(LUNAR["startYear"], y):
            info = years[str(yy)]
            offset += sum(info["days"]) + info["leapDays"]
        info = years[str(y)]
        for mm in range(1, m):
            offset += info["days"][mm - 1]
            if info["leap"] == mm:
                offset += info["leapDays"]
        if leap:
            offset += info["days"][m - 1]
        offset += d - 1
        return base + timedelta(days=offset)

    bad = 0
    total = 0
    for y in range(1900, 2101):
        info = years[str(y)]
        for m in range(1, 13):
            variants = [False, True] if info["leap"] == m else [False]
            for leap in variants:
                length = info["leapDays"] if leap else info["days"][m - 1]
                for d in (1, length // 2 + 1, length):
                    got = to_solar(y, m, d, leap)
                    ref = Lunar.fromYmd(y, -m if leap else m, d).getSolar()
                    total += 1
                    if (got.year, got.month, got.day) != (ref.getYear(), ref.getMonth(), ref.getDay()):
                        bad += 1
                        if bad <= 5:
                            fail("음력변환", f"{y}-{m}-{d}{'윤' if leap else ''}")
                    else:
                        ok()
    return total, bad


# ------------------------------------------ 5) TypeScript 출력과 교차 비교
def check_ts_output():
    bad = 0
    total = 0
    for case in TS_RESULTS["cases"]:
        inp = case["input"]
        mine = pillars(inp["year"], inp["month"], inp["day"], inp["hour"], inp["minute"], inp["dayBoundary"])
        for key in ("year", "month", "day", "hour"):
            total += 1
            if mine[key] != case["hanja"][key]:
                bad += 1
                if bad <= 8:
                    fail("TS대조", f"{case['id']} {key}: 파이썬 {mine[key]} vs TS {case['hanja'][key]}")
            else:
                ok()
    return total, bad


# ------------------------------------------------------- 6) 대운 규칙 표본
def check_luck_direction():
    bad = 0
    total = 0
    for case in TS_RESULTS["cases"]:
        inp = case["input"]
        p = pillars(inp["year"], inp["month"], inp["day"], inp["hour"], inp["minute"], inp["dayBoundary"])
        yang = STEM_YANG[p["yearIndex"] % 10]
        male = inp["gender"] == "male"
        expected = "순행" if (yang and male) or (not yang and not male) else "역행"
        total += 1
        if expected != case["luckDirection"]:
            bad += 1
            fail("대운", f"{case['id']} 기대 {expected} vs TS {case['luckDirection']}")
        else:
            ok()
    return total, bad


def main():
    sections = [
        ("1) 절기 표 무결성(1899~2101, 12절 전수)", check_terms),
        ("2) 사주 네 기둥 vs lunar_python", check_pillars),
        ("3) 일진 전수(1900~2100)", check_day_pillars),
        ("4) 음력→양력 전수(1900~2100)", check_lunar),
        ("5) TypeScript 출력 대조", check_ts_output),
        ("6) 대운 방향 규칙", check_luck_direction),
    ]
    print("=" * 66)
    for title, fn in sections:
        before = len(failures)
        total, bad = fn()
        status = "OK" if len(failures) == before else f"FAIL {len(failures) - before}"
        print(f"{title:44s} {total:>7,}건  {status}")

    print("=" * 66)
    if failures:
        print(f"실패 {len(failures)}건")
        for section, detail in failures[:20]:
            print(f"  - [{section}] {detail}")
        return 1
    print(f"전체 통과 — 비교 {checks:,}건, 불일치 0건")
    return 0


if __name__ == "__main__":
    sys.exit(main())
