"""음력 월 길이 표를 생성한다 (음력 -> 양력 변환용).

- 원천: lunar_python(6tail)
- 결과: src/lib/saju/data/lunar-table.json
  { "startYear": 1900, "endYear": 2100,
    "years": { "1900": { "leap": 8, "days": [29,30,...12개], "leapDays": 29 }, ... } }
  "leap"는 윤달의 월 번호(없으면 0), "leapDays"는 윤달 길이(없으면 0)
- 기준점: 양력 1900-01-31 = 음력 1900-01-01
"""
import json
from pathlib import Path
from lunar_python import Lunar

OUT = Path(__file__).resolve().parent.parent / "src/lib/saju/data/lunar-table.json"

def first_of(y, m):
    """음력 y년 m월(음수면 윤달) 1일의 양력 날짜."""
    return Lunar.fromYmd(y, m, 1).getSolar()

def days_in(y, m):
    if m == 12:
        nxt = first_of(y + 1, 1)
    else:
        nxt = first_of(y, m + 1)
    return nxt.subtract(first_of(y, m))

def main():
    start, end = 1900, 2100
    years = {}
    for y in range(start, end + 1):
        leap = 0
        for m in range(1, 13):
            try:
                Lunar.fromYmd(y, -m, 1)
                leap = m
                break
            except Exception:
                continue
        month_days = []
        for m in range(1, 13):
            if leap and m == leap:
                nxt = first_of(y, -m)          # 같은 번호의 윤달이 다음 달
            elif m == 12:
                nxt = first_of(y + 1, 1)
            else:
                nxt = first_of(y, m + 1)
            month_days.append(nxt.subtract(first_of(y, m)))
        leap_days = 0
        if leap:
            if leap == 12:
                nxt = first_of(y + 1, 1)
            else:
                nxt = first_of(y, leap + 1)
            leap_days = nxt.subtract(first_of(y, -leap))
        years[str(y)] = {"leap": leap, "days": month_days, "leapDays": leap_days}

    payload = {
        "startYear": start,
        "endYear": end,
        "note": "음력 월 길이(29/30). leap는 윤달 월 번호(없으면 0), leapDays는 윤달 길이. 양력 1900-01-31 = 음력 1900-01-01.",
        "years": years,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("wrote", OUT, OUT.stat().st_size, "bytes", len(years), "years")
    print("sample 1995", years["1995"])
    print("sample 2023", years["2023"])
    print("sample 2025", years["2025"])

if __name__ == "__main__":
    main()
