"""24절기 중 12절(節) 시각 표를 생성한다.

- 원천: lunar_python(6tail)의 寿星天文历 기반 계산. 라이브러리 출력은 중국 표준시(UTC+8)이므로
  한국 표준시(UTC+9)로 +1시간 보정한다.
- 결과: src/lib/saju/data/solar-terms.json
  { "timezone": "Asia/Seoul", "startYear": 1899, "endYear": 2101,
    "terms": { "1899": [[month, day, hour, minute] x 12], ... } }
  배열 순서는 달력 연도 내 발생 순서다: 소한·입춘·경칩·청명·입하·망종·소서·입추·백로·한로·입동·대설
"""
import json
from pathlib import Path
from lunar_python import Solar

OUT = Path(__file__).resolve().parent.parent / "src/lib/saju/data/solar-terms.json"

# (lunar_python 키, 한국어 이름, 월지 인덱스: 子=0 ... 亥=11)
TERMS = [
    ("小寒", "소한", 1),   # 丑月 시작
    ("立春", "입춘", 2),   # 寅月 시작
    ("惊蛰", "경칩", 3),   # 卯
    ("清明", "청명", 4),   # 辰
    ("立夏", "입하", 5),   # 巳
    ("芒种", "망종", 6),   # 午
    ("小暑", "소서", 7),   # 未
    ("立秋", "입추", 8),   # 申
    ("白露", "백로", 9),   # 酉
    ("寒露", "한로", 10),  # 戌
    ("立冬", "입동", 11),  # 亥
    ("大雪", "대설", 0),   # 子
]

def shifted(y, m, d, h, mi, s):
    """UTC+8 -> UTC+9 (+1시간) 후 분 단위 반올림(한국천문연구원 표기와 같은 방식)."""
    from datetime import datetime, timedelta
    dt = datetime(y, m, d, h, mi, s) + timedelta(hours=1)
    if dt.second >= 30:
        dt += timedelta(minutes=1)
    return dt.replace(second=0)

def main():
    start, end = 1899, 2101
    table = {}
    for year in range(start, end + 1):
        lunar = Solar.fromYmd(year, 7, 1).getLunar()
        jq = lunar.getJieQiTable()
        rows = []
        for key, name, branch in TERMS:
            # 테이블 키는 '小寒', '立春' ... ; 일부 연도는 대문자 상수 키도 함께 제공된다.
            val = jq.get(key)
            if val is None:
                raise SystemExit(f"missing {key} for {year}")
            dt = shifted(val.getYear(), val.getMonth(), val.getDay(), val.getHour(), val.getMinute(), val.getSecond())
            rows.append([dt.month, dt.day, dt.hour, dt.minute])
        # 발생 순서 확인 (연도 내)
        for i in range(1, len(rows)):
            if tuple(rows[i]) <= tuple(rows[i - 1]):
                raise SystemExit(f"order broken {year}: {rows}")
        table[str(year)] = rows

    payload = {
        "timezone": "Asia/Seoul",
        "note": "12절(節) 입절 시각(한국표준시, 분 단위). 소한·입춘·경칩·청명·입하·망종·소서·입추·백로·한로·입동·대설 순.",
        "branchOrder": ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"],
        "termBranch": [row[2] for row in TERMS],
        "startYear": start,
        "endYear": end,
        "terms": table,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("wrote", OUT, OUT.stat().st_size, "bytes", len(table), "years")

if __name__ == "__main__":
    main()
