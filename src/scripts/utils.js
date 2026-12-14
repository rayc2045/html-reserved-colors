export function getQueryParams(
  url = typeof window !== "undefined" ? window.location.href : "",
  options = {},
) {
  if (!url) return {};

  const { arrayKeys = [], allowDuplicates = true } = options;

  try {
    const base =
      typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost";
    const parsedUrl = new URL(url, base);

    // 取得標準查詢參數
    const searchParams = new URLSearchParams(parsedUrl.search);

    // 檢查 Hash 中是否帶有查詢參數
    const hashQueryIndex = parsedUrl.hash.indexOf("?");
    if (hashQueryIndex !== -1) {
      const hashSearch = parsedUrl.hash.slice(hashQueryIndex + 1);
      const hashParams = new URLSearchParams(hashSearch);
      for (const [key, value] of hashParams.entries()) {
        searchParams.append(key, value);
      }
    }

    const params = {};
    for (const [key, value] of searchParams.entries()) {
      // 若該 key 在白名單中，則依空白拆分成陣列
      const parsedValue = arrayKeys.includes(key)
        ? value.split(" ").filter(Boolean)
        : value;

      // 處理同名多值參數轉陣列 ?id=1&id=2 → { id: ['1', '2'] }
      if (Object.hasOwn(params, key)) {
        const existing = Array.isArray(params[key])
          ? params[key]
          : [params[key]];
        const incoming = Array.isArray(parsedValue)
          ? parsedValue
          : [parsedValue];
        params[key] = [...existing, ...incoming];
      } else {
        params[key] = parsedValue;
      }
    }

    // 當不允許重複時，執行去重
    if (!allowDuplicates) {
      for (const key of Object.keys(params)) {
        if (Array.isArray(params[key])) {
          params[key] = [...new Set(params[key])];
        }
      }
    }

    return params;
  } catch (error) {
    console.error("Invalid URL:", url, error);
    return {};
  }
}

export async function getData(api) {
  const res = await fetch(api);
  return await res.json();
}

export function getRepeatedItem(arr) {
  const set = new Set();
  return arr.filter((item) =>
    set.has(JSON.stringify(item))
      ? true
      : (set.add(JSON.stringify(item)), false),
  );
}

export function getNextItem(arr, currentValue) {
  if (!arr.includes(currentValue))
    return console.log(`Can not find ${currentValue} in ${arr}`);
  if (currentValue === arr[arr.length - 1]) return arr[0];
  return arr[arr.indexOf(currentValue) + 1];
}

export function copyText(text) {
  navigator.clipboard.writeText(text);
}

let audioCtx = null;
const audioBuffers = new Map();

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

export async function preloadSound(key, url) {
  const ctx = getAudioContext();
  if (!ctx || audioBuffers.has(key)) return; // 避免重複載入

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    const arrayBuffer = await response.arrayBuffer();
    const decodedBuffer = await ctx.decodeAudioData(arrayBuffer);
    audioBuffers.set(key, decodedBuffer);
  } catch (error) {
    console.warn(`[SoundPlayer] 無法載入音效 "${key}":`, error);
  }
}

export function playSound(key, volume = 1.0) {
  const ctx = getAudioContext();
  const buffer = audioBuffers.get(key);

  if (!ctx || !buffer) return;

  // 瀏覽器自動播放政策限制：必須在使用者互動後喚醒
  if (ctx.state === "suspended") {
    ctx.resume();
  }

  // 建立音源節點
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  // 建立音量控制節點
  const gainNode = ctx.createGain();
  gainNode.gain.value = Math.max(0, Math.min(1, volume)); // 限制在 0~1 之間

  // 連接節點：音源 -> 音量控制 -> 喇叭輸出
  source.connect(gainNode);
  gainNode.connect(ctx.destination);

  source.start(0);
}
