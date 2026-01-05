from curl_cffi import requests
import sys
import json

url = sys.argv[1]
try:
    # 模拟最新的 Chrome 浏览器
    r = requests.get(
        url, 
        impersonate="chrome120",
        headers={
            "Referer": "https://www.camsoda.com/",
            "Origin": "https://www.camsoda.com"
        }
    )
    # 检查是否包含具体的 token 数据或者 JSON 数据
    print(json.dumps({
        "status": r.status_code, 
        "headers": dict(r.headers),
        "preview": r.text[:500]
    }, indent=2))
except Exception as e:
    print(json.dumps({"error": str(e)}))
