(function () {
  const API_URL = "http://localhost:3000/api/agent/sales";
  const BRAND_COLOR = "#0066ff";

  const style = document.createElement("style");
  style.textContent = `
    #zap-chat-btn {
      position: fixed; bottom: 24px; right: 24px; z-index: 9999;
      width: 60px; height: 60px; border-radius: 50%;
      background: ${BRAND_COLOR}; border: none; cursor: pointer;
      box-shadow: 0 4px 20px rgba(0,102,255,0.35);
      display: flex; align-items: center; justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    #zap-chat-btn:hover { transform: scale(1.08); box-shadow: 0 6px 28px rgba(0,102,255,0.45); }
    #zap-chat-btn svg { width: 28px; height: 28px; fill: white; }

    #zap-chat-badge {
      position: absolute; top: -2px; right: -2px;
      width: 16px; height: 16px; border-radius: 50%;
      background: #16a34a; border: 2px solid white;
      animation: zap-pulse 2s infinite;
    }
    @keyframes zap-pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.3); }
    }

    #zap-chat-window {
      position: fixed; bottom: 96px; right: 24px; z-index: 9999;
      width: 380px; max-height: 520px; border-radius: 20px;
      background: #fff; border: 1px solid #e2e8f0;
      box-shadow: 0 8px 40px rgba(0,0,0,0.12);
      display: none; flex-direction: column; overflow: hidden;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    #zap-chat-window.open { display: flex; }

    #zap-chat-header {
      background: linear-gradient(135deg, #0f172a, #1e293b);
      padding: 16px 20px; display: flex; align-items: center; gap: 12px;
    }
    #zap-chat-header-icon {
      width: 36px; height: 36px; border-radius: 10px;
      background: ${BRAND_COLOR}; display: flex; align-items: center; justify-content: center;
    }
    #zap-chat-header-icon svg { width: 20px; height: 20px; fill: white; }
    #zap-chat-header-text h3 { margin: 0; font-size: 14px; font-weight: 700; color: white; }
    #zap-chat-header-text p { margin: 2px 0 0; font-size: 11px; color: rgba(255,255,255,0.5); }
    #zap-chat-close {
      margin-left: auto; background: none; border: none; cursor: pointer;
      color: rgba(255,255,255,0.5); font-size: 20px; line-height: 1;
      padding: 4px; transition: color 0.2s;
    }
    #zap-chat-close:hover { color: white; }

    #zap-chat-messages {
      flex: 1; overflow-y: auto; padding: 16px; min-height: 280px; max-height: 340px;
      display: flex; flex-direction: column; gap: 12px;
    }
    .zap-msg {
      max-width: 85%; padding: 10px 14px; border-radius: 16px;
      font-size: 13px; line-height: 1.5; word-wrap: break-word;
    }
    .zap-msg-user {
      align-self: flex-end; background: ${BRAND_COLOR}; color: white;
      border-bottom-right-radius: 4px;
    }
    .zap-msg-bot {
      align-self: flex-start; background: #f0f2f5; color: #1e293b;
      border-bottom-left-radius: 4px;
    }
    .zap-msg-typing {
      align-self: flex-start; background: #f0f2f5; color: #64748b;
      border-bottom-left-radius: 4px; font-style: italic;
    }

    #zap-chat-input-area {
      border-top: 1px solid #e2e8f0; padding: 12px 16px;
      display: flex; gap: 8px; background: #fafbfc;
    }
    #zap-chat-input {
      flex: 1; border: 1px solid #e2e8f0; border-radius: 12px;
      padding: 10px 14px; font-size: 13px; outline: none;
      font-family: inherit; background: white; color: #1e293b;
      transition: border-color 0.2s;
    }
    #zap-chat-input:focus { border-color: ${BRAND_COLOR}; }
    #zap-chat-input::placeholder { color: #94a3b8; }
    #zap-chat-send {
      width: 40px; height: 40px; border-radius: 12px;
      background: ${BRAND_COLOR}; border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: opacity 0.2s;
    }
    #zap-chat-send:disabled { opacity: 0.5; cursor: default; }
    #zap-chat-send svg { width: 18px; height: 18px; fill: white; }

    @media (max-width: 480px) {
      #zap-chat-window {
        width: calc(100vw - 24px); right: 12px; bottom: 88px;
        max-height: 70vh; border-radius: 16px;
      }
    }
  `;
  document.head.appendChild(style);

  const zapSvg = `<svg viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`;
  const sendSvg = `<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`;

  const btn = document.createElement("button");
  btn.id = "zap-chat-btn";
  btn.innerHTML = zapSvg + `<span id="zap-chat-badge"></span>`;
  btn.setAttribute("aria-label", "Chat with ZAP");
  document.body.appendChild(btn);

  const win = document.createElement("div");
  win.id = "zap-chat-window";
  win.innerHTML = `
    <div id="zap-chat-header">
      <div id="zap-chat-header-icon">${zapSvg}</div>
      <div id="zap-chat-header-text">
        <h3>ZAP Sales Assistant</h3>
        <p>Ask about saving on card fees</p>
      </div>
      <button id="zap-chat-close">&times;</button>
    </div>
    <div id="zap-chat-messages"></div>
    <div id="zap-chat-input-area">
      <input id="zap-chat-input" type="text" placeholder="Ask about ZAP..." />
      <button id="zap-chat-send" disabled>${sendSvg}</button>
    </div>
  `;
  document.body.appendChild(win);

  const msgBox = win.querySelector("#zap-chat-messages");
  const input = win.querySelector("#zap-chat-input");
  const sendBtn = win.querySelector("#zap-chat-send");
  const closeBtn = win.querySelector("#zap-chat-close");
  const badge = btn.querySelector("#zap-chat-badge");

  let isOpen = false;
  let history = [];
  let isLoading = false;

  function addMsg(role, text) {
    const el = document.createElement("div");
    el.className = "zap-msg " + (role === "user" ? "zap-msg-user" : "zap-msg-bot");
    el.textContent = text;
    msgBox.appendChild(el);
    msgBox.scrollTop = msgBox.scrollHeight;
    return el;
  }

  function showTyping() {
    const el = document.createElement("div");
    el.className = "zap-msg zap-msg-typing";
    el.id = "zap-typing";
    el.textContent = "Thinking...";
    msgBox.appendChild(el);
    msgBox.scrollTop = msgBox.scrollHeight;
  }

  function removeTyping() {
    const el = document.getElementById("zap-typing");
    if (el) el.remove();
  }

  async function send() {
    const text = input.value.trim();
    if (!text || isLoading) return;

    input.value = "";
    sendBtn.disabled = true;
    isLoading = true;

    addMsg("user", text);
    history.push({ role: "user", content: text });
    showTyping();

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const data = await res.json();
      removeTyping();

      const reply = data.message || data.error || "Sorry, something went wrong.";
      addMsg("assistant", reply);
      history.push({ role: "assistant", content: reply });
    } catch {
      removeTyping();
      addMsg("assistant", "Connection issue. Please try again.");
    }

    isLoading = false;
    sendBtn.disabled = !input.value.trim();
    input.focus();
  }

  btn.addEventListener("click", function () {
    isOpen = !isOpen;
    win.classList.toggle("open", isOpen);
    if (badge) badge.style.display = "none";
    if (isOpen && history.length === 0) {
      addMsg("assistant", "Hey! 👋 I'm ZAP — I can show you exactly how much your business is overpaying in card fees right now. What kind of business do you run, and roughly how much do you process in cards per month?");
      history.push({ role: "assistant", content: "Hey! 👋 I'm ZAP — I can show you exactly how much your business is overpaying in card fees right now. What kind of business do you run, and roughly how much do you process in cards per month?" });
      input.focus();
    }
  });

  closeBtn.addEventListener("click", function () {
    isOpen = false;
    win.classList.remove("open");
  });

  input.addEventListener("input", function () {
    sendBtn.disabled = !input.value.trim() || isLoading;
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") send();
  });

  sendBtn.addEventListener("click", send);
})();
