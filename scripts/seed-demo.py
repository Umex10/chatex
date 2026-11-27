"""Seed a local Chatex backend with demo users, shouts, follows, likes and comments.

Usage: python3 scripts/seed-demo.py [http://localhost:8080]
Local runs use a fixed password, hosted backends prompt for one.
"""
import getpass, json, sys, urllib.request

HOST = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8080"
BASE = HOST + "/api/v1"

# Local runs use a fixed demo password. For a hosted backend you type your own,
# so nobody can sign in to the demo accounts with a password from this repo.
if HOST.startswith("http://localhost"):
    DEMO_KEY = "demo-chatex-2026"
else:
    DEMO_KEY = getpass.getpass("Password for the demo accounts (min. 6 characters): ")
    if len(DEMO_KEY) < 6:
        sys.exit("Password is too short, nothing was created.")

USERS = [
    ("Mira Kovac", "mira", "Frontend dev from Graz. Coffee, CSS and long walks."),
    ("Jonas Weber", "jonas", "Backend person. Spring Boot most days."),
    ("Lena Hofer", "lena", "Student, photographer, occasional shouter."),
    ("Tarik Begic", "tarik", "Football on weekends, Kotlin during the week."),
]

SHOUTS = {
    "mira": ["Finally moved our design tokens into CSS variables. Dark mode took ten minutes instead of two days.",
             "Hot take: most landing pages would be better with half the sections."],
    "jonas": ["Refresh tokens in an HttpOnly cookie, access token in memory. Sleeping better already.",
              "Postgres in Docker Compose for local dev is the best five lines of YAML I own."],
    "lena": ["Golden hour over the Schlossberg today. No filter needed.",
             "Exam week. If I shout less, that's why."],
    "tarik": ["Who's watching the derby tonight?",
              "Rewrote my side project in Kotlin over the weekend. No regrets so far."],
}

def call(method, path, token=None, body=None):
    req = urllib.request.Request(BASE + path, method=method,
                                 data=json.dumps(body).encode() if body is not None else None)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", "Bearer " + token)
    with urllib.request.urlopen(req) as r:
        raw = r.read()
        return json.loads(raw) if raw else None

tokens, shout_ids = {}, {}
for i, (name, username, _bio) in enumerate(USERS):
    body = {"name": name, "username": username, "email": f"{username}@example.test",
            "phone": f"+43660000000{i}", "key": DEMO_KEY}
    try:
        tokens[username] = call("POST", "/auth/sign-up", body=body)["accessJwt"]
    except urllib.error.HTTPError:
        tokens[username] = call("POST", "/auth/sign-in", body={"username": username, "key": DEMO_KEY})["accessJwt"]

for u, texts in SHOUTS.items():
    for t in texts:
        res = call("POST", "/shout", tokens[u], {"text": t, "images": []})
        shout_ids.setdefault(u, []).append(res.get("id") if isinstance(res, dict) else None)

names = [u for _, u, _ in USERS]
for a in names:
    for b in names:
        if a != b:
            try: call("POST", f"/follow/{b}/follow", tokens[a])
            except urllib.error.HTTPError: pass

for u, ids in shout_ids.items():
    for sid in ids:
        if sid is None: continue
        for liker in names:
            if liker != u:
                try: call("POST", f"/shout/{sid}/like", tokens[liker])
                except urllib.error.HTTPError: pass

first = shout_ids["jonas"][0]
if first:
    call("POST", f"/shout/{first}/comment", tokens["mira"], {"text": "Same setup here. The cookie part took me a while to get right.", "images": []})
    call("POST", f"/shout/{first}/comment", tokens["tarik"], {"text": "Do you rotate the refresh token on every use?", "images": []})
    call("POST", f"/shout/{shout_ids['mira'][1]}/reShout", tokens["lena"])

print("Done: seeded", len(names), "users:", ", ".join(names))
