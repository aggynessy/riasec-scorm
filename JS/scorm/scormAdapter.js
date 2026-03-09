import { findScorm12Api } from "./scormAPI.js";

export function createScormAdapter() {
  const API = findScorm12Api(window);
  const enabled = Boolean(API);

  function safeCall(fnName, ...args) {
    if (!enabled) return { ok: false, value: null };
    try {
      const fn = API[fnName];
      if (typeof fn !== "function") return { ok: false, value: null };
      const value = fn.apply(API, args);
      return { ok: true, value };
    } catch {
      return { ok: false, value: null };
    }
  }

  return {
    enabled,

    initialize() {
      // SCORM 1.2 uses LMSInitialize("")
      return safeCall("LMSInitialize", "");
    },

    terminate() {
      return safeCall("LMSFinish", "");
    },

    commit() {
      return safeCall("LMSCommit", "");
    },

    getValue(key) {
      return safeCall("LMSGetValue", key);
    },

    setValue(key, value) {
      return safeCall("LMSSetValue", key, String(value));
    },

    // Resume storage
    getSuspendData() {
      const res = this.getValue("cmi.suspend_data");
      return res.ok ? (res.value || "") : "";
    },

    setSuspendData(jsonString) {
      // Keep it small. We’ll stay lean (RIASEC state is small).
      return this.setValue("cmi.suspend_data", jsonString);
    },

    setLessonLocation(screenId) {
      return this.setValue("cmi.core.lesson_location", screenId);
    },

    setCompletion(status) {
      // "completed" / "incomplete"
      return this.setValue("cmi.core.lesson_status", status);
    },

    setScore(raw0to100) {
      return this.setValue("cmi.core.score.raw", raw0to100);
    }
  };
}