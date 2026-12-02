"""검증용 기준값(fixture) 생성.

기준값은 세 가지 독립 경로로 만든다.

1) 년주·월주: lunar_python(6tail, 寿星天文历 기반)의 Exact API.
   이 라이브러리는 입력 시각을 중국 표준시(UTC+8)로 해석하므로, 한국 시각(KST)에서
   1시간을 빼서 같은 절대 시점을 넘긴다. (절기 시각 자체는 절대 시점이므로 이렇게
   맞추면 년주·월주가 정확해진다.)
2) 일주: lunar_python 의 날짜 기반 getDayInGanZhi() — 시각과 무관한 값이다.
   23시대(야자시설)는 다음 날 날짜로 조회한다.
3) 시주: 전통 오서둔(五鼠遁) 표를 스크립트에 직접 적어 계산한다.
   (일간 → 자시 천간: 甲己甲, 乙庚丙, 丙辛戊, 丁壬庚, 戊癸壬)
"""
import json
import random
from datetime import datetime, timedelta
from pathlib import Path

from lunar_python import Solar

OUT = Path(__file__).resolve().parent.parent / "scripts/fixtures/saju-cases.json"

GAN = "甲乙丙丁戊己庚辛壬癸"
ZHI = "子丑寅卯辰巳午未申酉戌亥"

# 오서둔(五鼠遁): 일간 → 자시(子時)의 천간 인덱스
HOUR_STEM_TABLE = {
    "甲": 0, "己": 0,
    "乙": 2, "庚": 2,
    "丙": 4, "辛": 4,
    "丁": 6, "壬": 6,
    "戊": 8, "癸": 8,
}

FIXED = [
    (1996, 10, 11, 12, 0, "기준일: 병자년 무술월 신사일 갑오시"),
    (2000, 1, 1, 9, 30, "세기 경계"),
    (1984, 2, 4, 12, 0, "입춘 전날(입춘 1984-02-05 00:18)"),
    (1984, 2, 5, 12, 0, "입춘 이후"),
    (2024, 2, 4, 16, 0, "2024 입춘(17:27) 이전"),
    (2024, 2, 4, 18, 0, "2024 입춘 이후"),
    (2025, 2, 3, 22, 0, "2025 입춘(23:10) 이전"),
    (2025, 2, 4, 0, 30, "2025 입춘 이후 (KST 00:30)"),
    (2026, 1, 5, 17, 0, "2026 소한(17:23) 이전 — 자월"),
    (2026, 1, 5, 18, 0, "2026 소한 이후 — 축월"),
    (1990, 6, 15, 8, 0, "여름 일반"),
    (2005, 12, 31, 23, 59, "연말 자시 (야자시설)"),
    (1960, 3, 1, 4, 0, "1960년대"),
    (1975, 8, 20, 14, 0, "1970년대"),
    (2010, 11, 7, 12, 0, "입동 당일"),
    (2020, 12, 21, 18, 0, "동지 무렵"),
    (1901, 1, 20, 6, 0, "표 시작 근처"),
    (2099, 12, 30, 20, 0, "표 끝 근처"),
]

random.seed(20261202)
for _ in range(44):
    y = random.randint(1905, 2095)
    m = random.randint(1, 12)
    d = random.randint(1, 28)
    h = random.randint(0, 23)
    mi = random.choice([0, 15, 30, 45])
    FIXED.append((y, m, d, h, mi, "무작위"))


def hour_pillar(day_ganzhi: str, hour: int) -> str:
    branch = 0 if hour == 23 else ((hour + 1) // 2) % 12
    start = HOUR_STEM_TABLE[day_ganzhi[0]]
    return GAN[(start + branch) % 10] + ZHI[branch]


def expected_for(y, m, d, h, mi, day_boundary):
    # 1) 년주·월주: KST -> CST(-1h) 절대 시점을 넘긴다
    kst = datetime(y, m, d, h, mi)
    cst = kst - timedelta(hours=1)
    lunar_instant = Solar.fromYmdHms(
        cst.year, cst.month, cst.day, cst.hour, cst.minute, 0
    ).getLunar()

    # 2) 일주: 날짜 기반
    day_date = datetime(y, m, d)
    if day_boundary == "jasi" and h >= 23:
        day_date += timedelta(days=1)
    day_lunar = Solar.fromYmd(day_date.year, day_date.month, day_date.day).getLunar()
    day_ganzhi = day_lunar.getDayInGanZhi()

    return {
        "year": lunar_instant.getYearInGanZhiExact(),
        "month": lunar_instant.getMonthInGanZhiExact(),
        "day": day_ganzhi,
        "hour": hour_pillar(day_ganzhi, h),
    }


def main():
    cases = []
    for i, (y, m, d, h, mi, note) in enumerate(FIXED):
        if y < 1901 or y > 2099:
            continue
        boundary = "jasi" if h == 23 else "midnight"
        cases.append(
            {
                "id": f"case-{i:03d}",
                "note": note,
                "calendar": "solar",
                "year": y,
                "month": m,
                "day": d,
                "hour": h,
                "minute": mi,
                "gender": "female" if i % 2 == 0 else "male",
                "dayBoundary": boundary,
                "expected": expected_for(y, m, d, h, mi, boundary),
            }
        )

    payload = {
        "source": "lunar_python 1.4.9 (년주·월주: Exact API를 UTC+8 기준 시점으로 호출, 일주: 날짜 기반, 시주: 오서둔 표)",
        "generatedBy": "scripts/generate_fixtures.py",
        "note": "23시대 케이스는 야자시설(dayBoundary=jasi) 기준값.",
        "cases": cases,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print("wrote", OUT, len(cases), "cases")


if __name__ == "__main__":
    main()
