"""Quick test to exercise the /research/stream endpoint and show what comes back."""
import urllib.request
import json
import sys

url = "http://localhost:8000/research/stream"
payload = json.dumps({
    "query": "transformer architectures",
    "max_papers": 3,
    "categories": ["cs.LG"]
}).encode("utf-8")

req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})

try:
    resp = urllib.request.urlopen(req, timeout=120)
    raw = b""
    while True:
        chunk = resp.read(4096)
        if not chunk:
            break
        raw += chunk
        decoded = chunk.decode("utf-8", errors="replace")
        for line in decoded.split("\n"):
            line = line.strip()
            if line.startswith("data: "):
                data = line[6:]
                try:
                    evt = json.loads(data)
                    print(f"[{evt.get('type','?')}] {json.dumps(evt)[:200]}")
                except json.JSONDecodeError:
                    print(f"[RAW] {data[:200]}")
            elif line:
                print(f"[LINE] {line[:200]}")
    print("\n--- DONE ---")
    print(f"Total bytes received: {len(raw)}")
except Exception as e:
    print(f"ERROR: {e}", file=sys.stderr)
    import traceback
    traceback.print_exc()
