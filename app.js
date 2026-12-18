"use strict";

window.addEventListener("DOMContentLoaded", () => {
  const socket = io();
  const $ = (id) => document.getElementById(id);
  const intro = $("intro");
  const chatView = $("chat-view");
  const startBtn = $("start-btn");
  const startError = $("start-error");
  const adultConfirm = $("adult-confirm");
  const language = $("language");
  const messages = $("messages");
  const connectionState = $("connection-state");
  const input = $("message-input");
  const sendBtn = $("send-btn");
  const nextBtn = $("next-btn");
  const reportBtn = $("report-btn");
  const reportDialog = $("report-dialog");
  let joined = false;
  let matched = false;

  function setChatEnabled(enabled) {
    matched = enabled;
    input.disabled = !enabled;
    sendBtn.disabled = !enabled;
    nextBtn.disabled = !joined;
    reportBtn.disabled = !enabled;
    connectionState.textContent = enabled ? "Connected" : "Waiting for a stranger…";
    if (enabled) input.focus();
  }
  function addMessage(text, type) {
    const bubble = document.createElement("div");
    bubble.className = `bubble ${type}`;
    bubble.textContent = text; // textContent prevents HTML/script injection
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  }
  function systemMessage(text) {
    const node = document.createElement("div");
    node.className = "system-message";
    node.textContent = text;
    messages.appendChild(node);
    messages.scrollTop = messages.scrollHeight;
  }
  function showNotice(text) { $("notice").textContent = text || ""; }

  startBtn.addEventListener("click", () => {
    startError.textContent = "";
    if (!adultConfirm.checked) {
      startError.textContent = "চালিয়ে যেতে ১৮+ বয়স নিশ্চিত করতে হবে।";
      return;
    }
    startBtn.disabled = true;
    startBtn.textContent = "Connecting…";
    socket.emit("join", { language: language.value, adultConfirmed: true });
  });

  socket.on("connect", () => {});
  socket.on("ready", () => {
    joined = true;
    intro.classList.add("hidden");
    chatView.classList.remove("hidden");
    setChatEnabled(false);
    systemMessage("একজন অপরিচিত মানুষ খোঁজা হচ্ছে…");
  });
  socket.on("join-error", (data) => {
    startError.textContent = data.message || "কানেক্ট করা যায়নি।";
    startBtn.disabled = false;
    startBtn.innerHTML = 'Start chatting <span>→</span>';
  });
  socket.on("searching", () => {
    setChatEnabled(false);
    systemMessage("একজন অপরিচিত মানুষ খোঁজা হচ্ছে…");
  });
  socket.on("matched", () => {
    setChatEnabled(true);
    systemMessage("আপনি একজন Stranger-এর সঙ্গে connected হয়েছেন।");
  });
  socket.on("partner-left", (data) => {
    setChatEnabled(false);
    const message = data.reason === "next"
      ? "অন্য ব্যবহারকারী নতুন চ্যাটে চলে গেছেন। নতুন কাউকে খুঁজছি…"
      : "চ্যাট শেষ হয়েছে। নতুন কাউকে খুঁজছি…";
    systemMessage(message);
  });
  socket.on("message", (data) => addMessage(data.text, "incoming"));
  socket.on("message-sent", () => {});
  socket.on("notice", (data) => showNotice(data.message));
  socket.on("report-received", () => {
    showNotice("রিপোর্ট গ্রহণ করা হয়েছে। ধন্যবাদ।");
    systemMessage("রিপোর্ট জমা হয়েছে। নতুন কাউকে খুঁজছি…");
  });
  socket.on("disconnect", () => {
    setChatEnabled(false);
    showNotice("সার্ভারের সঙ্গে সংযোগ বিচ্ছিন্ন হয়েছে। পেজ রিফ্রেশ করুন।");
  });

  $("message-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || !matched || text.length > 1000) return;
    socket.emit("message", { text });
    addMessage(text, "outgoing");
    input.value = "";
  });
  nextBtn.addEventListener("click", () => {
    if (!joined) return;
    setChatEnabled(false);
    systemMessage("নতুন কাউকে খোঁজা হচ্ছে…");
    socket.emit("next");
  });
  reportBtn.addEventListener("click", () => reportDialog.showModal());
  $("report-form").addEventListener("submit", (event) => {
    if (event.submitter && event.submitter.value === "report") {
      const category = new FormData(event.currentTarget).get("category");
      socket.emit("report", { category });
    }
  });
  $("leave-btn").addEventListener("click", () => {
    socket.disconnect();
    window.location.reload();
  });
});
