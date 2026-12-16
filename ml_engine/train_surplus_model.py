"""Train LightGBM quantile food surplus forecasters (p10, p50, p90) for WASL (وصل)."""
from __future__ import annotations

from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from lightgbm import LGBMRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

ML_DIR = Path(__file__).resolve().parent
CSV_PATH = ML_DIR / "oran_surplus_history.csv"
MODEL_PATH = ML_DIR / "surplus_model.joblib"

FEATURE_COLS = [
    "day_of_week",
    "meal_slot",
    "is_thursday_exodus",
    "is_exam_week",
    "days_since_bourse",
    "rain_mm",
    "temp_c",
    "menu_palatability",
    "progres_reservations",
    "gate_checkins_30m",
]


def train_quantile_bundle(df: pd.DataFrame) -> dict:
    """Pure training pipeline returning quantile models and deterministic validation metrics."""
    x = df[FEATURE_COLS]
    y = df["surplus_portions"]

    x_train, x_val, y_train, y_val = train_test_split(x, y, test_size=0.2, random_state=42)

    models: dict[str, LGBMRegressor] = {}
    for label, alpha in (("p10", 0.10), ("p50", 0.50), ("p90", 0.90)):
        reg = LGBMRegressor(
            objective="quantile",
            alpha=alpha,
            n_estimators=85,
            max_depth=5,
            learning_rate=0.07,
            random_state=42,
            verbose=-1,
        )
        reg.fit(x_train, y_train)
        models[label] = reg

    p50_preds = models["p50"].predict(x_val)
    mae = float(mean_absolute_error(y_val, p50_preds))
    importances = {
        col: float(val)
        for col, val in zip(FEATURE_COLS, models["p50"].feature_importances_)
    }

    return {
        "models": models,
        "feature_names": FEATURE_COLS,
        "feature_importances": importances,
        "val_mae": round(mae, 3),
        "baseline_stats": {col: float(df[col].median()) for col in FEATURE_COLS},
    }


def main() -> None:
    if not CSV_PATH.exists():
        raise FileNotFoundError(f"Missing {CSV_PATH}. Run generate_oran_data.py first.")
    df = pd.read_csv(CSV_PATH)
    bundle = train_quantile_bundle(df)
    joblib.dump(bundle, MODEL_PATH)
    print(f"Trained LightGBM quantile bundle (p10/p50/p90) | Validation p50 MAE: {bundle['val_mae']} portions")
    print(f"Saved model -> {MODEL_PATH}")


if __name__ == "__main__":
    main()
