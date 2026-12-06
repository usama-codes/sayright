"""Align expected vs. heard phoneme sequences and score them."""

from __future__ import annotations

from dataclasses import asdict, dataclass

from .feedback import tip_for
from .phonemes import similarity

INS_COST = 0.7  # an extra sound hurts less than a missing one
DEL_COST = 1.0
INSERT_PENALTY = 0.3  # score weight of an inserted sound


@dataclass
class Step:
    expected: str | None
    heard: str | None
    status: str  # "correct" | "close" | "wrong" | "missing" | "extra"
    score: float
    tip: str | None = None


def align(expected: list[str], heard: list[str]) -> list[Step]:
    n, m = len(expected), len(heard)
    # dp[i][j] = min cost aligning expected[:i] with heard[:j]
    dp = [[0.0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        dp[i][0] = i * DEL_COST
    for j in range(1, m + 1):
        dp[0][j] = j * INS_COST
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            sub = 1.0 - similarity(expected[i - 1], heard[j - 1])
            dp[i][j] = min(
                dp[i - 1][j - 1] + sub,
                dp[i - 1][j] + DEL_COST,
                dp[i][j - 1] + INS_COST,
            )

    steps: list[Step] = []
    i, j = n, m
    while i > 0 or j > 0:
        if i > 0 and j > 0:
            sim = similarity(expected[i - 1], heard[j - 1])
            if abs(dp[i][j] - (dp[i - 1][j - 1] + 1.0 - sim)) < 1e-9:
                steps.append(_sub_step(expected[i - 1], heard[j - 1], sim))
                i, j = i - 1, j - 1
                continue
        if i > 0 and abs(dp[i][j] - (dp[i - 1][j] + DEL_COST)) < 1e-9:
            e = expected[i - 1]
            steps.append(Step(e, None, "missing", 0.0, tip_for(e, None)))
            i -= 1
            continue
        h = heard[j - 1]
        steps.append(Step(None, h, "extra", 0.0, None))
        j -= 1
    steps.reverse()
    return steps


def _sub_step(e: str, h: str, sim: float) -> Step:
    if sim >= 0.9:
        return Step(e, h, "correct", sim)
    if sim >= 0.55:
        return Step(e, h, "close", sim, tip_for(e, h))
    return Step(e, h, "wrong", sim, tip_for(e, h))


def overall_score(steps: list[Step]) -> int:
    n_expected = sum(1 for s in steps if s.expected is not None)
    if n_expected == 0:
        return 0
    n_extra = sum(1 for s in steps if s.status == "extra")
    got = sum(s.score for s in steps if s.expected is not None)
    return round(100 * got / (n_expected + INSERT_PENALTY * n_extra))


def as_dicts(steps: list[Step]) -> list[dict]:
    return [asdict(s) for s in steps]
