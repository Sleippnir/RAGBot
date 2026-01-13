import os
import sys
from typing import Tuple

import requests
from dotenv import load_dotenv


GOOGLE_API_ENV = "GOOGLE_API_KEY"
BRAVE_API_ENV = "BRAVE_API_KEY"


def _check_google_api_key(api_key: str) -> Tuple[bool, str]:
    if not api_key:
        return False, f"{GOOGLE_API_ENV} is missing"

    url = "https://generativelanguage.googleapis.com/v1beta/models"
    try:
        response = requests.get(url, params={"key": api_key}, timeout=10)
    except requests.RequestException as exc:
        return False, f"Google API request failed: {exc}"

    if response.status_code == 200:
        return True, "Google API key is valid"

    return False, f"Google API key invalid (HTTP {response.status_code})"


def _check_brave_api_key(api_key: str) -> Tuple[bool, str]:
    if not api_key:
        return False, f"{BRAVE_API_ENV} is missing"

    url = "https://api.search.brave.com/res/v1/web/search"
    headers = {
        "Accept": "application/json",
        "X-Subscription-Token": api_key,
    }
    params = {"q": "test", "count": 1}

    try:
        response = requests.get(url, headers=headers, params=params, timeout=10)
    except requests.RequestException as exc:
        return False, f"Brave API request failed: {exc}"

    if response.status_code == 200:
        return True, "Brave API key is valid"

    return False, f"Brave API key invalid (HTTP {response.status_code})"


def main() -> int:
    load_dotenv()

    google_key = os.getenv(GOOGLE_API_ENV)
    brave_key = os.getenv(BRAVE_API_ENV)

    google_ok, google_msg = _check_google_api_key(google_key)
    brave_ok, brave_msg = _check_brave_api_key(brave_key)

    print(google_msg)
    print(brave_msg)

    return 0 if google_ok and brave_ok else 1


if __name__ == "__main__":
    sys.exit(main())
