"""Dependency-free extensions for Stage 2 classical ML lessons.

These are small educational reference implementations, not production serving code.
"""
from __future__ import annotations

import itertools
import math
import random
from dataclasses import dataclass
from statistics import median
from typing import Callable, Sequence


def fit_numeric_preprocessor(values: Sequence[float | None], categories: Sequence[str]) -> dict:
    observed = [float(value) for value in values if value is not None]
    if not observed or len(categories) != len(values):
        raise ValueError("aligned non-empty training values and categories are required")
    med = median(observed)
    imputed = [med if value is None else float(value) for value in values]
    mean = sum(imputed) / len(imputed)
    variance = sum((value - mean) ** 2 for value in imputed) / len(imputed)
    vocabulary = sorted(set(categories))
    return {"median": med, "mean": mean, "scale": math.sqrt(variance) or 1.0, "categories": vocabulary}


def transform_numeric_preprocessor(values: Sequence[float | None], categories: Sequence[str], fitted: dict) -> list[dict]:
    if len(values) != len(categories):
        raise ValueError("numeric values and categories must be aligned")
    vocabulary = fitted["categories"]
    result = []
    for value, category in zip(values, categories):
        numeric = fitted["median"] if value is None else float(value)
        encoded = {name: int(category == name) for name in vocabulary}
        result.append({"numeric": (numeric - fitted["mean"]) / fitted["scale"], "one_hot": encoded})
    return result


def count_prior_window_events(event_days: Sequence[int], cutoff_day: int, window_days: int) -> int:
    if window_days <= 0:
        raise ValueError("window_days must be positive")
    return sum(1 for day in event_days if cutoff_day - window_days <= day < cutoff_day)


def ridge_slope(sum_x_squared: float, sum_xy: float, alpha: float) -> float:
    if sum_x_squared < 0 or alpha < 0 or sum_x_squared + alpha == 0:
        raise ValueError("sum_x_squared and alpha must define a positive denominator")
    return sum_xy / (sum_x_squared + alpha)


def polynomial_features(values: Sequence[float], degree: int) -> list[list[float]]:
    if degree < 1 or not values or any(not math.isfinite(float(v)) for v in values):
        raise ValueError("finite values and a positive degree are required")
    return [[float(value) ** power for power in range(1, degree + 1)] for value in values]


def categorical_naive_bayes(priors: dict[str, float], likelihoods: dict[str, Sequence[float]]) -> dict[str, float]:
    if not priors or set(priors) != set(likelihoods):
        raise ValueError("priors and likelihood classes must match")
    scores = {}
    for label, prior in priors.items():
        probs = likelihoods[label]
        if prior <= 0 or prior > 1 or not probs or any(p < 0 or p > 1 for p in probs):
            raise ValueError("priors and likelihoods must be valid probabilities")
        scores[label] = prior * math.prod(probs)
    total = sum(scores.values())
    if total <= 0:
        raise ValueError("evidence probability is zero")
    return {label: score / total for label, score in scores.items()}


def _normal_pdf(value: float, mean: float, variance: float) -> float:
    if variance <= 0:
        raise ValueError("variances must be positive")
    return math.exp(-0.5 * (value - mean) ** 2 / variance) / math.sqrt(2 * math.pi * variance)


def gaussian_mixture_responsibilities(value: float, means: Sequence[float], variances: Sequence[float], priors: Sequence[float]) -> list[float]:
    if not means or len(means) != len(variances) or len(means) != len(priors):
        raise ValueError("mixture parameters must be non-empty and aligned")
    if any(p < 0 for p in priors) or sum(priors) <= 0:
        raise ValueError("mixture priors must be non-negative with positive sum")
    weights = [p * _normal_pdf(value, mean, var) for mean, var, p in zip(means, variances, priors)]
    total = sum(weights)
    if total <= 0 or not math.isfinite(total):
        raise ValueError("mixture likelihood is not finite and positive")
    return [weight / total for weight in weights]


def gaussian_mixture_em(values: Sequence[float], means: Sequence[float], variances: Sequence[float], priors: Sequence[float], iterations: int = 10) -> dict:
    if not values or iterations < 1 or len(means) < 1:
        raise ValueError("values, components and positive iterations are required")
    mus, vars_, weights = list(means), list(variances), list(priors)
    history = []
    for _ in range(iterations):
        responsibilities = [gaussian_mixture_responsibilities(x, mus, vars_, weights) for x in values]
        nk = [sum(row[k] for row in responsibilities) for k in range(len(mus))]
        new_mus, new_vars, new_weights = [], [], []
        for k, mass in enumerate(nk):
            if mass <= 1e-12:
                new_mus.append(mus[k]); new_vars.append(vars_[k]); new_weights.append(weights[k])
                continue
            mean = sum(row[k] * x for row, x in zip(responsibilities, values)) / mass
            variance = sum(row[k] * (x - mean) ** 2 for row, x in zip(responsibilities, values)) / mass
            new_mus.append(mean); new_vars.append(max(variance, 1e-9)); new_weights.append(mass / len(values))
        mus, vars_, weights = new_mus, new_vars, new_weights
        history.append({"means": list(mus), "variances": list(vars_), "priors": list(weights)})
    return {"means": mus, "variances": vars_, "priors": weights, "history": history}


def robust_mad_scores(values: Sequence[float]) -> list[float]:
    if not values or any(not math.isfinite(float(v)) for v in values):
        raise ValueError("finite non-empty values are required")
    center = median(values)
    mad = median([abs(value - center) for value in values])
    if mad == 0:
        return [0.0 if value == center else math.copysign(float("inf"), value - center) for value in values]
    return [0.6745 * (value - center) / mad for value in values]


def permutation_importance_scores(features: dict[str, Sequence[float]], labels: Sequence[int], metric: Callable[[Sequence[int], Sequence[int]], float], seed: int = 7) -> dict[str, float]:
    if not features or any(len(values) != len(labels) for values in features.values()):
        raise ValueError("features and labels must be non-empty and aligned")
    baseline_predictions = [int(round(sum(features[name][i] for name in features) / len(features))) for i in range(len(labels))]
    baseline = metric(labels, baseline_predictions)
    rng = random.Random(seed)
    result = {}
    for name, values in features.items():
        shuffled = list(values); rng.shuffle(shuffled)
        predictions = []
        for i in range(len(labels)):
            total = sum(shuffled[i] if key == name else features[key][i] for key in features)
            predictions.append(int(round(total / len(features))))
        result[name] = baseline - metric(labels, predictions)
    return result


def grouped_partition(groups: Sequence[str], validation_fraction: float = 0.2) -> tuple[list[int], list[int]]:
    if not groups or not 0 < validation_fraction < 1:
        raise ValueError("groups and validation_fraction in (0,1) are required")
    unique = sorted(set(groups))
    if len(unique) < 2:
        raise ValueError("at least two distinct groups are required")
    count = min(len(unique) - 1, max(1, math.ceil(len(unique) * validation_fraction)))
    validation_groups = set(unique[-count:])
    train = [i for i, group in enumerate(groups) if group not in validation_groups]
    valid = [i for i, group in enumerate(groups) if group in validation_groups]
    assert_disjoint_groups(groups, train, valid)
    return train, valid


def assert_disjoint_groups(groups: Sequence[str], train_indices: Sequence[int], validation_indices: Sequence[int]) -> bool:
    train_groups = {groups[i] for i in train_indices}
    valid_groups = {groups[i] for i in validation_indices}
    if train_groups & valid_groups:
        raise ValueError("group leakage between train and validation")
    return True


def grid_search(candidates: dict[str, Sequence[object]]) -> list[dict]:
    if not candidates or any(not values for values in candidates.values()):
        raise ValueError("each hyperparameter needs at least one candidate")
    keys = list(candidates)
    return [dict(zip(keys, values)) for values in itertools.product(*(candidates[key] for key in keys))]


def random_search(candidates: dict[str, Sequence[object]], trials: int, seed: int = 7) -> list[dict]:
    combinations = grid_search(candidates)
    if trials < 1:
        raise ValueError("trials must be positive")
    rng = random.Random(seed)
    rng.shuffle(combinations)
    return combinations[:min(trials, len(combinations))]


@dataclass(frozen=True)
class ModelContract:
    required_features: tuple[str, ...]
    bounds: dict[str, tuple[float | None, float | None]]


def validate_prediction_request(payload: dict, contract: ModelContract) -> dict[str, float]:
    missing = [name for name in contract.required_features if name not in payload]
    if missing:
        raise ValueError("missing required features: " + ", ".join(missing))
    validated = {}
    for name in contract.required_features:
        try:
            value = float(payload[name])
        except (TypeError, ValueError) as exc:
            raise ValueError(f"{name} must be numeric") from exc
        if not math.isfinite(value):
            raise ValueError(f"{name} must be finite")
        lower, upper = contract.bounds.get(name, (None, None))
        if lower is not None and value < lower or upper is not None and value > upper:
            raise ValueError(f"{name} is outside allowed bounds")
        validated[name] = value
    return validated


def error_slices(y_true: Sequence[int], y_pred: Sequence[int], groups: Sequence[str]) -> dict[str, dict[str, float | int]]:
    if not y_true or len(y_true) != len(y_pred) or len(y_true) != len(groups):
        raise ValueError("labels, predictions and groups must be non-empty and aligned")
    report = {}
    for group in sorted(set(groups)):
        pairs = [(a, b) for a, b, g in zip(y_true, y_pred, groups) if g == group]
        positives = sum(a == 1 for a, _ in pairs)
        tp = sum(a == 1 and b == 1 for a, b in pairs)
        report[group] = {"support": len(pairs), "positive_support": positives, "recall": tp / positives if positives else 0.0}
    return report
