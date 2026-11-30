
import csv
import random
from datetime import date, timedelta
from pathlib import Path

random.seed(42)

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
OUTPUT_FILE = DATA_DIR / "cloud_usage.csv"

DATA_DIR.mkdir(exist_ok=True)

services = [
    {"service": "EC2", "resource_id": "ec2-001", "base_cost": 24.0, "cpu": 8.0},
    {"service": "EC2", "resource_id": "ec2-002", "base_cost": 78.0, "cpu": 72.0},
    {"service": "EC2", "resource_id": "ec2-003", "base_cost": 32.0, "cpu": 5.5},
    {"service": "S3", "resource_id": "s3-001", "base_cost": 12.0, "cpu": 0},
    {"service": "RDS", "resource_id": "rds-001", "base_cost": 45.0, "cpu": 18.0},
    {"service": "Lambda", "resource_id": "lambda-001", "base_cost": 8.0, "cpu": 0},
]

today = date.today()
start_date = today - timedelta(days=29)

rows = []

for day_number in range(30):
    current_date = start_date + timedelta(days=day_number)

    for item in services:
        cost = item["base_cost"] * random.uniform(0.90, 1.10)
        cpu = item["cpu"] * random.uniform(0.85, 1.15)

        # Deliberately introduce a cost anomaly
        if day_number == 29 and item["service"] == "EC2":
            cost *= 3.5

        # Deliberately introduce a Lambda cost spike
        if day_number >= 25 and item["service"] == "Lambda":
            cost *= 2.5

        rows.append({
            "date": current_date.isoformat(),
            "service": item["service"],
            "resource_id": item["resource_id"],
            "region": "us-east-1",
            "cost_usd": round(cost, 2),
            "cpu_avg": round(cpu, 2),
            "usage_hours": 24
        })

fieldnames = [
    "date",
    "service",
    "resource_id",
    "region",
    "cost_usd",
    "cpu_avg",
    "usage_hours"
]

with open(OUTPUT_FILE, "w", newline="", encoding="utf-8") as file:
    writer = csv.DictWriter(file, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows)

print(f"Dataset generated: {OUTPUT_FILE}")
print(f"Total records: {len(rows)}")
