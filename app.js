"use strict";

window.addEventListener("DOMContentLoaded", () => {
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
  const noticeEl = $("notice");
  const chatForm = $("chat-form");
  const reportSubmitBtn = $("report-submit");
  const reportCancelBtn = $("report-cancel");

  const demoSamples = {
    bn: [
      "সালাম! টাঙ্গাইলের কোথায় থেকে বলছেন? (ডেমো মেসেজ)",
      "আজকের আবহাওয়া বেশ সুন্দর, কী করছেন?",
      "এটা একটি নিরাপদ লোকাল ডেমো চ্যাট—বাস্তবে কারও সঙ্গে কানেক্ট হচ্ছে না।"
    ],
    en: [
      "Hi! Safe local demo chat from Tangail (sample message).",
      "No real strangers are connected here—everything runs locally."
    ]
  };

  let joined = false;
  let matched = false;
  let replyTimer = null;
  let sampleIndex = 0;

  function showNotice(text) {
    if (!noticeEl) return;
    noticeEl.textContent = text;
    noticeEl.hidden = false;
  }

  function setChatEnabled(enabled) {
    matched = enabled;
    if (input) input.disabled = !enabled;
    if (sendBtn) sendBtn.disabled = !enabled;
    if (nextBtn) nextBtn.disabled = !joined;
    if (reportBtn) reportBtn.disabled = !enabled;
    if (connectionState) {
      connectionState.textContent = enabled
        ? "Demo Connected (Local Only)"
        : "Disconnected";
    }
    if (enabled && input) input.focus();
  }

  function addMessage(text, type) {
    if (!messages) return;
    const bubble = document.createElement("div");
    bubble.className = `bubble ${type}`;
    bubble.textContent = text;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  }

  function systemMessage(text) {
    if (!messages) return;
    const node = document.createElement("div");
    node.className = "system-message";
    node.textContent = text;
    messages.appendChild(node);
    messages.scrollTop = messages.scrollHeight;
  }

  function scheduleDemoReply() {
    clearTimeout(replyTimer);
    replyTimer = setTimeout(() => {
      if (!matched) return;
      const lang = language && language.value === "en" ? "en" : "bn";
      const pool = demoSamples[lang];
      const reply = pool[sampleIndex % pool.length];
      sampleIndex += 1;
      addMessage(reply, "stranger");
    }, 900);
  }

  function startDemoSession() {
    joined = true;
    if (intro) intro.hidden = true;
    if (chatView) chatView.hidden = false;
    if (messages) messages.innerHTML = "";

    const langLabel = language && language.value === "en" ? "English" : "বাংলা";
    systemMessage(`Strangerly Tangail নিরাপদ ডেমো চালু হয়েছে (${langLabel})।`);
    setChatEnabled(true);
    scheduleDemoReply();
  }

  if (startBtn) {
    startBtn.addEventListener("click", () => {
      if (startError) startError.textContent = "";
      if (adultConfirm && !adultConfirm.checked) {
        if (startError) {
          startError.textContent = "ডেমো দেখতে বক্সে টিক দিন।";
        }
        return;
      }
      startDemoSession();
    });
  }

  if (chatForm) {
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!matched || !input) return;
      const text = input.value.trim();
      if (!text) return;
      addMessage(text, "self");
      input.value = "";
      scheduleDemoReply();
    });
  } else if (sendBtn && input) {
    sendBtn.addEventListener("click", () => {
      if (!matched) return;
      const text = input.value.trim();
      if (!text) return;
      addMessage(text, "self");
      input.value = "";
      scheduleDemoReply();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      clearTimeout(replyTimer);
      setChatEnabled(false);
      systemMessage("নতুন ডেমো সেশন খোঁজা হচ্ছে...");
      setTimeout(() => {
        if (!joined) return;
        if (messages) messages.innerHTML = "";
        systemMessage("নতুন লোকাল ডেমো সেশন যুক্ত হয়েছে।");
        setChatEnabled(true);
        scheduleDemoReply();
      }, 600);
    });
  }

  if (reportBtn) {
    reportBtn.addEventListener("click", () => {
      if (reportDialog && typeof reportDialog.showModal === "function") {
        reportDialog.showModal();
      } else {
        showNotice("ডেমো রিপোর্ট সংরক্ষিত হয়েছে।");
      }
    });
  }

  if (reportCancelBtn && reportDialog) {
    reportCancelBtn.addEventListener("click", () => reportDialog.close());
  }

  if (reportSubmitBtn && reportDialog) {
    reportSubmitBtn.addEventListener("click", () => {
      reportDialog.close();
      showNotice("ডেমো রিপোর্ট পাঠানো হয়েছে।");
    });
  }

  setChatEnabled(false);
});
  
