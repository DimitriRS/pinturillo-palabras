async function getSettings() {
  const o = await chrome.storage.local.get([
    "ghOwner",
    "ghRepo",
    "ghPath",
    "ghToken"
  ]);

  return {
    owner: o.ghOwner,
    repo: o.ghRepo,
    path: o.ghPath || "stats.json",
    token: o.ghToken
  };
}

function headers(token) {
  return {
    "Accept": "application/vnd.github+json",
    "Authorization": token ? `Bearer ${token}` : ""
  };
}

async function fetchWords() {
  const url = "https://raw.githubusercontent.com/DimitriRS/pinturillo-palabras/refs/heads/main/words.txt";
  const r = await fetch(url);
  const t = await r.text();
  return t.split("\n").map(w => w.trim().toLowerCase()).filter(Boolean);
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {

  if (msg.type === "words:get") {
    fetchWords().then(words => {
      sendResponse({ ok: true, words });
    });
    return true;
  }

});