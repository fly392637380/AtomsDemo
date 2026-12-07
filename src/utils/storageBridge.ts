/**
 * 生成页面的存储桥。
 *
 * 背景：预览 iframe 使用 sandbox 且刻意不开 allow-same-origin，文档处于 opaque origin，
 * 直接访问 localStorage / sessionStorage 会抛 SecurityError，导致生成的数据类应用
 * （待办、记账、笔记）刷新即丢数据。这里按项目注入一个 Storage 垫片：
 *
 * - 读：使用渲染时同步内联的快照（getItem 是同步 API，不能异步向父页面要数据）
 * - 写：更新内存副本，再通过 postMessage 通知父页面落库
 * - 隔离：父页面按 atoms-demo-app-storage:<projectId>:<area> 分开存放，应用之间互不干扰
 *
 * 导出文件时会剥离这段垫片（见 exportHtml.ts），导出后使用浏览器原生存储。
 */

export const STORAGE_BRIDGE_MARKER = "__atoms_storage_bridge__";
export const STORAGE_BRIDGE_MESSAGE = "atoms-demo:storage";

export type StorageArea = "local" | "session";
export type StorageMap = Record<string, string>;

const STORAGE_KEY_PREFIX = "atoms-demo-app-storage";
/** 单个项目单个区域的存储上限，防止生成页面把 localStorage 写爆 */
const MAX_AREA_BYTES = 512 * 1024;
const MAX_VALUE_BYTES = 128 * 1024;

const storageKeyFor = (projectId: string, area: StorageArea) => `${STORAGE_KEY_PREFIX}:${projectId}:${area}`;

/** 读取某个项目某个区域的全部键值，供注入快照与父页面校验使用 */
export const readAppStorage = (projectId: string, area: StorageArea): StorageMap => {
    try {
        const raw = localStorage.getItem(storageKeyFor(projectId, area));
        if (!raw) return {};
        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
        // 只保留字符串值，避免脏数据影响垫片
        return Object.entries(parsed as Record<string, unknown>).reduce<StorageMap>((acc, [key, value]) => {
            if (typeof value === "string") acc[key] = value;
            return acc;
        }, {});
    } catch (error) {
        console.warn("[storageBridge] 读取项目存储失败:", error);
        return {};
    }
};

const persistAppStorage = (projectId: string, area: StorageArea, map: StorageMap): boolean => {
    const serialized = JSON.stringify(map);
    if (serialized.length > MAX_AREA_BYTES) {
        console.warn(`[storageBridge] 项目 ${projectId} 的 ${area} 存储超过上限，本次写入被丢弃`);
        return false;
    }
    try {
        localStorage.setItem(storageKeyFor(projectId, area), serialized);
        return true;
    } catch (error) {
        console.warn("[storageBridge] 写入项目存储失败（可能超出浏览器配额）:", error);
        return false;
    }
};

/** 写入或删除单个键：value 传 null 表示删除 */
export const writeAppStorageEntry = (
    projectId: string,
    area: StorageArea,
    key: string,
    value: string | null,
): void => {
    if (value !== null && value.length > MAX_VALUE_BYTES) {
        console.warn(`[storageBridge] 键 ${key} 的值过大，本次写入被丢弃`);
        return;
    }
    const map = readAppStorage(projectId, area);
    if (value === null) {
        if (!(key in map)) return;
        delete map[key];
    } else {
        map[key] = value;
    }
    persistAppStorage(projectId, area, map);
};

/** 清空某个项目的单个区域 */
export const clearAppStorageArea = (projectId: string, area: StorageArea): void => {
    try {
        localStorage.removeItem(storageKeyFor(projectId, area));
    } catch (error) {
        console.warn("[storageBridge] 清空项目存储失败:", error);
    }
};

/** 项目被删除时清理它的全部应用数据 */
export const clearAppStorage = (projectId: string): void => {
    clearAppStorageArea(projectId, "local");
    clearAppStorageArea(projectId, "session");
};

// 序列化进 <script> 时必须转义，避免数据里出现 </script> 或行分隔符把脚本截断
const serializeForScript = (data: unknown): string =>
    JSON.stringify(data)
        .replace(/</g, "\\u003c")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");

const buildBridgeScript = (
    projectId: string,
    snapshot: { local: StorageMap; session: StorageMap },
): string => `<script>
/* ${STORAGE_BRIDGE_MARKER} */
(function () {
  var PROJECT_ID = ${serializeForScript(projectId)};
  var SNAPSHOT = ${serializeForScript(snapshot)};

  function createStorage(area) {
    var data = {};
    var initial = SNAPSHOT[area] || {};
    for (var k in initial) {
      if (Object.prototype.hasOwnProperty.call(initial, k)) data[k] = String(initial[k]);
    }

    function post(action, key, value) {
      try {
        parent.postMessage({
          type: "${STORAGE_BRIDGE_MESSAGE}",
          projectId: PROJECT_ID,
          area: area,
          action: action,
          key: key,
          value: value
        }, "*");
      } catch (e) {}
    }

    var storage = {
      getItem: function (key) {
        var k = String(key);
        return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null;
      },
      setItem: function (key, value) {
        var k = String(key);
        var v = String(value);
        data[k] = v;
        post("set", k, v);
      },
      removeItem: function (key) {
        var k = String(key);
        if (!Object.prototype.hasOwnProperty.call(data, k)) return;
        delete data[k];
        post("remove", k, null);
      },
      clear: function () {
        data = {};
        post("clear", null, null);
      },
      key: function (index) {
        var keys = Object.keys(data);
        var i = Number(index);
        return i >= 0 && i < keys.length ? keys[i] : null;
      }
    };

    Object.defineProperty(storage, "length", {
      get: function () { return Object.keys(data).length; }
    });

    return storage;
  }

  function install(name, storage) {
    // opaque origin 下读取原属性会直接抛 SecurityError，因此不能"先判断再覆盖"，只能直接定义
    try {
      Object.defineProperty(window, name, { configurable: true, get: function () { return storage; } });
      return true;
    } catch (e) {}
    try {
      window[name] = storage;
      return true;
    } catch (e) {}
    return false;
  }

  var okLocal = install("localStorage", createStorage("local"));
  var okSession = install("sessionStorage", createStorage("session"));
  if (!okLocal || !okSession) {
    console.warn("[storage-bridge] 无法接管 localStorage / sessionStorage");
  }
})();
</script>`;

/**
 * 把存储桥插到 <head> 之后（必须在页面自身脚本之前执行，
 * 否则页面初始化时读不到已经保存的数据）。
 */
export const injectStorageBridge = (html: string, projectId: string): string => {
    if (!html.trim() || !projectId) return html;
    if (html.includes(STORAGE_BRIDGE_MARKER)) return html;

    const script = buildBridgeScript(projectId, {
        local: readAppStorage(projectId, "local"),
        session: readAppStorage(projectId, "session"),
    });

    const headMatch = html.match(/<head[^>]*>/i);
    if (headMatch && headMatch.index !== undefined) {
        const at = headMatch.index + headMatch[0].length;
        return `${html.slice(0, at)}${script}${html.slice(at)}`;
    }

    // 没有 head 时退到 body 前，再退到 html 后，最后兜底放最前面
    const bodyMatch = html.match(/<body[^>]*>/i);
    if (bodyMatch && bodyMatch.index !== undefined) {
        return `${html.slice(0, bodyMatch.index)}${script}${html.slice(bodyMatch.index)}`;
    }

    const htmlMatch = html.match(/<html[^>]*>/i);
    if (htmlMatch && htmlMatch.index !== undefined) {
        const at = htmlMatch.index + htmlMatch[0].length;
        return `${html.slice(0, at)}${script}${html.slice(at)}`;
    }

    return `${script}${html}`;
};
