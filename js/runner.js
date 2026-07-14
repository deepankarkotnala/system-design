// Pyodide runner: runs user Python in a Web Worker (created from a Blob so it
// works on GitHub Pages and local servers alike). Lazy-loads on first Run.

const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
const RUN_TIMEOUT_MS = 15000;

const WORKER_SRC = `
importScripts("${PYODIDE_URL}");
let pyodide = null;

async function init() {
  pyodide = await loadPyodide();
  pyodide.setStdout({ batched: (s) => postMessage({ type: "stdout", text: s }) });
  pyodide.setStderr({ batched: (s) => postMessage({ type: "stderr", text: s }) });
}

const HARNESS = \`
import json, traceback

def __run_tests__(fn_name, tests_json):
    tests = json.loads(tests_json)
    fn = globals().get(fn_name)
    if fn is None:
        return json.dumps({"error": "Function '" + fn_name + "' not found. Keep the given function name."})
    results = []
    for t in tests:
        try:
            got = fn(*t["args"])
            exp = t["expected"]
            if t.get("unordered") and isinstance(got, list) and isinstance(exp, list):
                ok = sorted(map(repr, got)) == sorted(map(repr, exp))
            else:
                ok = got == exp
            results.append({"ok": bool(ok), "got": repr(got), "expected": repr(exp), "args": repr(t["args"])[1:-1]})
        except Exception:
            results.append({"ok": False, "error": traceback.format_exc(limit=3), "expected": repr(t["expected"]), "args": repr(t["args"])[1:-1]})
    return json.dumps({"results": results})
\`;

onmessage = async (ev) => {
  const msg = ev.data;
  try {
    if (!pyodide) {
      postMessage({ type: "status", text: "loading" });
      await init();
      postMessage({ type: "status", text: "ready" });
    }
    if (msg.type === "warmup") return;

    pyodide.runPython("for k in list(globals()): \\n    if not k.startswith('_') and k not in ('json','traceback'): del globals()[k]");

    if (msg.type === "run") {
      const t0 = performance.now();
      await pyodide.loadPackagesFromImports(msg.code);
      pyodide.runPython(msg.code);
      postMessage({ type: "done", ms: Math.round(performance.now() - t0) });
    } else if (msg.type === "test") {
      const t0 = performance.now();
      await pyodide.loadPackagesFromImports(msg.code);
      pyodide.runPython(msg.code);
      pyodide.runPython(HARNESS);
      const runTests = pyodide.globals.get("__run_tests__");
      const out = runTests(msg.fnName, msg.testsJson);
      runTests.destroy();
      postMessage({ type: "testdone", payload: JSON.parse(out), ms: Math.round(performance.now() - t0) });
    }
  } catch (err) {
    postMessage({ type: "error", text: String(err.message || err) });
  }
};
`;

let worker = null;
let busy = false;
let timeoutHandle = null;
let workerWarm = false;

function makeWorker() {
  const blob = new Blob([WORKER_SRC], { type: "application/javascript" });
  return new Worker(URL.createObjectURL(blob));
}

export function isBusy() {
  return busy;
}

export function stop() {
  if (worker) {
    worker.terminate();
    worker = null;
    busy = false;
    clearTimeout(timeoutHandle);
  }
}

export function execute(msg, cb) {
  if (busy) return false;
  busy = true;
  if (!worker) worker = makeWorker();

  worker.onmessage = (ev) => {
    const m = ev.data;
    if (m.type === "stdout") cb.onStdout?.(m.text);
    else if (m.type === "stderr") cb.onStderr?.(m.text);
    else if (m.type === "status") {
      if (m.text === "ready") workerWarm = true;
      cb.onStatus?.(m.text);
    } else if (m.type === "done") {
      busy = false;
      clearTimeout(timeoutHandle);
      cb.onDone?.(m.ms);
    } else if (m.type === "testdone") {
      busy = false;
      clearTimeout(timeoutHandle);
      cb.onTestDone?.(m.payload, m.ms);
    } else if (m.type === "error") {
      busy = false;
      clearTimeout(timeoutHandle);
      cb.onError?.(m.text);
    }
  };

  worker.postMessage(msg);

  const limit = RUN_TIMEOUT_MS + (workerWarm ? 0 : 60000);
  timeoutHandle = setTimeout(() => {
    stop();
    cb.onError?.(`Execution timed out (> ${Math.round(limit / 1000)}s). Infinite loop? Worker was reset.`);
  }, limit);

  return true;
}

export function warmup(onStatus) {
  if (worker || busy) return;
  worker = makeWorker();
  worker.onmessage = (ev) => {
    if (ev.data.type === "status") {
      onStatus?.(ev.data.text);
      if (ev.data.text === "ready") workerWarm = true;
    }
  };
  worker.postMessage({ type: "warmup" });
}
