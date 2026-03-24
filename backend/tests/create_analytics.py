from typing import Optional
import requests
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

BASE_URL = "http://localhost:8000/api/analytics"
SERVER_ID = 2
OUTPUT_DIR = Path("analytics_output")


def fetch_json(url: str, params: Optional[dict] = None):
    response = requests.get(url, params=params)
    response.raise_for_status()
    return response.json()


def safe_fetch(label: str, url: str, params: Optional[dict] = None):
    try:
        data = fetch_json(url, params=params)
        print(f"{label}: OK")
        return data
    except requests.RequestException as e:
        print(f"{label}: FAILED -> {e}")
        return []


def save_line_chart(df, title, x_col, y_col, filename):
    if df.empty:
        print(f"No data for {title}")
        return

    df = df.copy()
    df[x_col] = pd.to_datetime(df[x_col])
    df = df.sort_values(x_col)

    plt.figure(figsize=(11,5))
    plt.plot(df[x_col],df[y_col],marker="o")
    plt.title(title)
    plt.xlabel("Date")
    plt.ylabel("Count")
    plt.xticks(rotation=45)
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / filename)
    plt.close()


def save_role_breakdown_chart(df, filename):
    if df.empty:
        return

    chart_df = df.copy()

    chart_df["role_event"] = (
        chart_df["visitor_role"].astype(str)
        + " | "
        + chart_df["event_type"].astype(str)
    )

    pivot_df = chart_df.pivot_table(
        index="server_name",
        columns="role_event",
        values="event_count",
        aggfunc="sum",
        fill_value=0
    )

    pivot_df.plot(kind="bar",figsize=(12,6))

    plt.title("Role and Event Type Breakdown")
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / filename)
    plt.close()


def main():

    OUTPUT_DIR.mkdir(exist_ok=True)

    summary = safe_fetch(
        "summary",
        f"{BASE_URL}/summary",
        {"server_id":SERVER_ID}
    )

    role_breakdown = safe_fetch(
        "role breakdown",
        f"{BASE_URL}/role-breakdown",
        {"server_id":SERVER_ID}
    )

    agency_views_series = safe_fetch(
        "agency views",
        f"{BASE_URL}/time-series",
        {
            "server_id":SERVER_ID,
            "event_type":"SERVER_VIEW",
            "visitor_role":"agency_user"
        }
    )

    reviewer_views_series = safe_fetch(
        "reviewer views",
        f"{BASE_URL}/time-series",
        {
            "server_id":SERVER_ID,
            "event_type":"SERVER_VIEW",
            "visitor_role":"security_reviewer"
        }
    )

    agency_github_series = safe_fetch(
        "agency github",
        f"{BASE_URL}/time-series",
        {
            "server_id":SERVER_ID,
            "event_type":"GITHUB_CLICK",
            "visitor_role":"agency_user"
        }
    )

    reviewer_github_series = safe_fetch(
        "reviewer github",
        f"{BASE_URL}/time-series",
        {
            "server_id":SERVER_ID,
            "event_type":"GITHUB_CLICK",
            "visitor_role":"security_reviewer"
        }
    )

    summary_df = pd.DataFrame([summary]) if summary else pd.DataFrame()
    role_df = pd.DataFrame(role_breakdown)

    agency_views_df = pd.DataFrame(agency_views_series)
    reviewer_views_df = pd.DataFrame(reviewer_views_series)

    agency_github_df = pd.DataFrame(agency_github_series)
    reviewer_github_df = pd.DataFrame(reviewer_github_series)

    print("\nSUMMARY")
    print(summary_df)

    print("\nROLE BREAKDOWN")
    print(role_df)

    print("\nAGENCY VIEWS")
    print(agency_views_df)

    print("\nREVIEWER VIEWS")
    print(reviewer_views_df)

    print("\nAGENCY GITHUB")
    print(agency_github_df)

    print("\nREVIEWER GITHUB")
    print(reviewer_github_df)

    save_line_chart(
        agency_views_df,
        "Agency Views",
        "event_date",
        "event_count",
        "agency_views.png"
    )

    save_line_chart(
        reviewer_views_df,
        "Reviewer Views",
        "event_date",
        "event_count",
        "reviewer_views.png"
    )

    save_line_chart(
        agency_github_df,
        "Agency Github Clicks",
        "event_date",
        "event_count",
        "agency_github.png"
    )

    save_line_chart(
        reviewer_github_df,
        "Reviewer Github Clicks",
        "event_date",
        "event_count",
        "reviewer_github.png"
    )

    save_role_breakdown_chart(
        role_df,
        "role_breakdown.png"
    )

    print("\nDone")


if __name__ == "__main__":
    main()