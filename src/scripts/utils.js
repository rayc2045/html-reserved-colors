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

export function playAudio(audio, volume = 1) {
  audio.currentTime = 0;
  audio.volume = volume;
  audio.play();
}

export function audiosCatch(audios, minute = 1) {
  audios.forEach((audio) => playAudio(audio, 0));
  setTimeout(() => audiosCatch(audios, minute), minute * 60_000);
}
