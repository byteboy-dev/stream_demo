import sys
import json
import argparse
import random
from curl_cffi import requests

# 预设常用的浏览器 User-Agent 列表
USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36"
]

def main():
    parser = argparse.ArgumentParser(description='Proxy requests using curl-cffi')
    parser.add_argument('url', help='Target URL')
    parser.add_argument('--headers', help='JSON string of headers', default='{}')
    args = parser.parse_args()

    try:
        # Base headers that mimic a real browser
        # Use headers that exactly match a clean browser request
        headers = {
            "Accept": "application/json, text/plain, */*",
            "Accept-Language": "en-US,en;q=0.9",
            "Referer": "https://www.camsoda.com/",
            "User-Agent": random.choice(USER_AGENTS),
            "Sec-Fetch-Dest": "empty",
            "Sec-Fetch-Mode": "cors",
            "Sec-Fetch-Site": "same-origin",
        }

        # Use chrome110+ impersonation which is more stable for bypassing CF
        # We also manually set the verification level
        response = requests.get(
            args.url,
            impersonate="chrome110",
            headers=headers,
            timeout=20,
            allow_redirects=True
        )


        # Output standardized JSON
        result = {
            "status": response.status_code,
            "data": None,
            "error": None,
            "final_url": response.url
        }

        if response.status_code == 403:
            result["error"] = "Cloudflare Blocked (403)"
        elif response.status_code == 404:
            result["error"] = "Page Not Found (404)"
        elif response.status_code >= 500:
            result["error"] = f"Upstream Server Error ({response.status_code})"

        try:
            # 尝试解析 JSON，如果失败则返回文本
            result["data"] = response.json()
        except Exception:
            result["data"] = response.text

        print(json.dumps(result))

    except Exception as e:
        print(json.dumps({
            "status": 500,
            "data": None,
            "error": f"Internal Script Error: {str(e)}"
        }))

if __name__ == "__main__":
    main()

