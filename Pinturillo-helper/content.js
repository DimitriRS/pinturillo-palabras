(() => {
  const state = {
    words: [],
    suggestions: [],
    pattern: [],
    input: null
  };

  const WORDS_URL = "https://raw.githubusercontent.com/DimitriRS/pinturillo-palabras/refs/heads/main/words.txt";

  // ======================
  // Cargar palabras
  // ======================
  async function loadWords() {
    const res = await chrome.runtime.sendMessage({ type: "words:get" });
    if (res?.ok) {
      state.words = res.words;
    }
  }

  // ======================
  // Solver tipo C++
  // ======================
  function matchWord(word) {
    if (state.pattern.length && word.length !== state.pattern.length) return false;

    for (let i = 0; i < state.pattern.length; i++) {
      const p = state.pattern[i];
      if (p !== "_" && word[i] !== p) return false;
    }
    return true;
  }

  function solve() {
    return state.words.filter(matchWord).slice(0, 200);
  }

  // ======================
  // UI básica
  // ======================
  function createPanel() {
    const panel = document.createElement("div");

    Object.assign(panel.style, {
      position: "fixed",
      top: "80px",
      right: "0",
      width: "320px",
      height: "500px",
      background: "#111",
      color: "#fff",
      zIndex: 999999,
      padding: "10px",
      fontFamily: "Arial"
    });

    const title = document.createElement("div");
    title.innerText = "WordSleuth+ Pinturillo";
    title.style.fontWeight = "bold";

    const list = document.createElement("div");
    list.style.marginTop = "10px";

    panel.appendChild(title);
    panel.appendChild(list);
    document.body.appendChild(panel);

    state.panel = panel;
    state.list = list;
  }

  // ======================
  // Pinturillo input hook
  // ======================
  function hookInput() {
    const inputs = document.querySelectorAll("input, textarea");
    state.input = inputs[0];

    if (!state.input) return;

    state.input.addEventListener("input", () => {
      const val = state.input.value.toLowerCase().trim();

      // detectar patrón tipo C++
      state.pattern = val.split("");

      render();
    });
  }

  function render() {
    const results = solve();

    state.list.innerHTML = "";

    results.forEach(w => {
      const div = document.createElement("div");
      div.innerText = w;
      div.style.padding = "4px";
      div.style.cursor = "pointer";

      div.onclick = () => {
        if (state.input) {
          state.input.value = w;
          state.input.dispatchEvent(new Event("input", { bubbles: true }));
          state.input.focus();
        }
      };

      state.list.appendChild(div);
    });
  }

  async function init() {
    await loadWords();
    createPanel();

    setInterval(() => {
      if (!state.input) hookInput();
    }, 1000);
  }

  init();
})();