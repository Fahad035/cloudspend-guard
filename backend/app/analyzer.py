
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = BASE_DIR / "data" / "cloud_usage.csv"


def load_data():
    if not DATA_FILE.exists():
        raise FileNotFoundError(
            "Cloud usage dataset not found. "
            "Run scripts/generate_data.py first."
        )

    df = pd.read_csv(DATA_FILE)
    df["date"] = pd.to_datetime(df["date"])
    return df


def analyze_costs():
    df = load_data()

    # Total spend
    total_spend = round(float(df["cost_usd"].sum()), 2)

    # Daily cost trend
    daily_cost = (
        df.groupby("date")["cost_usd"]
        .sum()
        .reset_index()
        .sort_values("date")
    )

    daily_trend = [
        {
            "date": row["date"].strftime("%Y-%m-%d"),
            "cost": round(float(row["cost_usd"]), 2)
        }
        for _, row in daily_cost.iterrows()
    ]

    # Service-wise spending
    service_cost = (
        df.groupby("service")["cost_usd"]
        .sum()
        .sort_values(ascending=False)
    )

    service_breakdown = [
        {
            "service": service,
            "cost": round(float(cost), 2)
        }
        for service, cost in service_cost.items()
    ]

    # Daily service costs
    service_daily = (
        df.groupby(["date", "service"])["cost_usd"]
        .sum()
        .reset_index()
    )

    anomalies = []

    # Compare latest day against previous 7 days
    latest_date = df["date"].max()
    previous_days = latest_date - pd.Timedelta(days=7)

    current_data = service_daily[service_daily["date"] == latest_date]
    baseline_data = service_daily[
        (service_daily["date"] < latest_date) &
        (service_daily["date"] >= previous_days)
    ]

    for _, current in current_data.iterrows():
        service = current["service"]
        current_cost = float(current["cost_usd"])

        historical = baseline_data[
            baseline_data["service"] == service
        ]

        if historical.empty:
            continue

        baseline = float(historical["cost_usd"].mean())

        if baseline <= 0:
            continue

        change_percent = ((current_cost - baseline) / baseline) * 100
        difference = current_cost - baseline

        # Require both percentage and absolute increase
        if change_percent >= 40 and difference >= 10:
            anomalies.append({
                "service": service,
                "current_cost": round(current_cost, 2),
                "baseline_cost": round(baseline, 2),
                "increase_percent": round(change_percent, 2),
                "extra_cost": round(difference, 2),
                "severity": "HIGH" if change_percent >= 100 else "MEDIUM"
            })

    # Detect low-utilization EC2 resources
    waste_findings = []

    ec2_data = df[df["service"] == "EC2"]

    resource_usage = (
        ec2_data.groupby("resource_id")
        .agg(
            average_cpu=("cpu_avg", "mean"),
            total_cost=("cost_usd", "sum")
        )
        .reset_index()
    )

    for _, resource in resource_usage.iterrows():
        if resource["average_cpu"] < 10:
            waste_findings.append({
                "resource_id": resource["resource_id"],
                "average_cpu": round(float(resource["average_cpu"]), 2),
                "total_cost": round(float(resource["total_cost"]), 2),
                "recommendation": "Investigate rightsizing or stopping this resource."
            })

    return {
        "total_spend": total_spend,
        "service_breakdown": service_breakdown,
        "daily_trend": daily_trend,
        "anomalies": anomalies,
        "waste_findings": waste_findings
    }
