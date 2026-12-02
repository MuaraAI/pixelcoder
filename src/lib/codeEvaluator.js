const SANDBOX_FORBIDDEN_PATTERNS = [
  {
    name: 'Storage Access Violation',
    regex: /\b(localStorage|sessionStorage|indexedDB|cookieStore)\b/,
    detail: 'Sandbox security guard blocked direct browser storage access.',
  },
  {
    name: 'DOM / Window Escape Violation',
    regex: /\b(window|document|globalThis|self|top|parent|opener|location|navigator)\s*(\.|\[)/,
    detail: 'Sandbox security guard blocked DOM/Window global access.',
  },
  {
    name: 'Network / Worker Escape Violation',
    regex: /\b(fetch|XMLHttpRequest|WebSocket|EventSource|Worker|SharedWorker|importScripts)\b/,
    detail: 'Sandbox security guard blocked unauthorized network or worker invocation.',
  },
  {
    name: 'Dynamic Code Evaluation Violation',
    regex: /\b(eval|Function)\s*\(|__proto__|\.\s*constructor\b/,
    detail: 'Sandbox security guard blocked dynamic code generation or prototype chain access.',
  },
];

const STATIC_INFINITE_LOOP_RE =
  /\bwhile\s*\(\s*(true|1|!0|!false|"[^"]+"|'[^']+')\s*\)|\bfor\s*\(\s*;\s*;\s*\)/;

export function parseStageHint(stage) {
  const rawHint = String(stage?.hint || '');
  if (stage?.hintExplanation && stage?.hintCode) {
    return {
      explanation: String(stage.hintExplanation).trim(),
      codeSnippet: String(stage.hintCode).trim(),
      rawHint,
    };
  }
  const normalized = rawHint.replace(/\\n/g, '\n');
  const marker = '\nContoh pola:\n';
  if (normalized.includes(marker)) {
    const [expPart, codePart] = normalized.split(marker);
    return {
      explanation: expPart.replace(/^Penjelasan:\s*/i, '').trim(),
      codeSnippet: codePart.trim(),
      rawHint: normalized,
    };
  }
  return {
    explanation: normalized.replace(/^Penjelasan:\s*/i, '').trim(),
    codeSnippet: String(stage?.solution || '').trim(),
    rawHint: normalized,
  };
}

export function detectSecurityViolations(trackId, strippedCode) {
  const flags = [];
  const code = String(strippedCode || '');

  if (/(;\s*DROP\s+TABLE|\bUNION\s+SELECT\b|--\s*OR\s+1\s*=\s*1)/i.test(code)) {
    flags.push({
      type: 'PAYLOAD_PATTERN',
      severity: 'CRITICAL',
      detail: 'Detected SQL injection signature in submitted code.',
    });
  }

  if (trackId === 'javascript') {
    for (const rule of SANDBOX_FORBIDDEN_PATTERNS) {
      if (rule.regex.test(code)) {
        flags.push({
          type: 'SANDBOX_VIOLATION',
          severity: 'CRITICAL',
          name: rule.name,
          detail: rule.detail,
        });
      }
    }
  }

  return flags;
}

export function instrumentJavaScriptLoops(code) {
  const guardStmt =
    'if (++__pcLoopTicks > 10000) { throw new Error("Infinite loop blocked by sandbox guard (>10,000 iterations)."); }';
  let instrumented = String(code || '');
  instrumented = instrumented.replace(
    /\b(while|for)\s*\(([^)]*)\)\s*\{/g,
    `$1 ($2) { ${guardStmt}`
  );
  instrumented = instrumented.replace(/\bdo\s*\{/g, `do { ${guardStmt}`);
  return `let __pcLoopTicks = 0;\n${instrumented}`;
}

function stripComments(trackId, code) {
  if (!code) return '';
  if (trackId === 'python') {
    return code
      .split('\n')
      .map((line) => {
        let quote = null;
        let out = '';
        for (let i = 0; i < line.length; i += 1) {
          const ch = line[i];
          const prev = i > 0 ? line[i - 1] : '';
          if (quote) {
            out += ch;
            if (ch === quote && prev !== '\\') quote = null;
          } else if (ch === '"' || ch === "'") {
            quote = ch;
            out += ch;
          } else if (ch === '#') {
            break;
          } else {
            out += ch;
          }
        }
        return out;
      })
      .join('\n');
  }

  let out = '';
  let quote = null;
  let inBlock = false;
  let inLine = false;
  for (let i = 0; i < code.length; i += 1) {
    const ch = code[i];
    const next = i + 1 < code.length ? code[i + 1] : '';
    const prev = i > 0 ? code[i - 1] : '';

    if (inBlock) {
      if (ch === '*' && next === '/') {
        inBlock = false;
        i += 1;
      }
      continue;
    }
    if (inLine) {
      if (ch === '\n') {
        inLine = false;
        out += '\n';
      }
      continue;
    }
    if (quote) {
      out += ch;
      if (ch === quote && prev !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || (trackId === 'javascript' && ch === '`')) {
      quote = ch;
      out += ch;
      continue;
    }
    if (ch === '/' && next === '/') {
      inLine = true;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlock = true;
      i += 1;
      continue;
    }
    out += ch;
  }
  return out;
}

function normalizeOutput(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

function formatJsArg(arg) {
  if (typeof arg === 'string') return arg;
  if (Array.isArray(arg) || (arg && typeof arg === 'object')) {
    try {
      return JSON.stringify(arg);
    } catch {
      return String(arg);
    }
  }
  return String(arg);
}

function runInIsolatedWorker(guardedCode, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const workerSource = `
      const formatArg = (arg) => {
        if (typeof arg === 'string') return arg;
        if (Array.isArray(arg) || (arg && typeof arg === 'object')) {
          try { return JSON.stringify(arg); } catch { return String(arg); }
        }
        return String(arg);
      };
      self.onmessage = async (ev) => {
        const code = String(ev.data || '');
        const logs = [];
        const fakeConsole = Object.freeze({
          log: (...args) => { if (logs.length < 200) logs.push(args.map(formatArg).join(' ')); },
          warn: (...args) => { if (logs.length < 200) logs.push(args.map(formatArg).join(' ')); },
          error: (...args) => { if (logs.length < 200) logs.push(args.map(formatArg).join(' ')); },
        });
        try {
          const runner = new Function(
            'console', 'window', 'document', 'localStorage', 'sessionStorage',
            'indexedDB', 'globalThis', 'self', 'fetch', 'XMLHttpRequest', 'importScripts',
            '"use strict";\\n' + code
          );
          const maybePromise = runner(
            fakeConsole, undefined, undefined, undefined, undefined,
            undefined, undefined, undefined, undefined, undefined, undefined
          );
          if (maybePromise && typeof maybePromise.then === 'function') {
            await maybePromise;
          }
          await Promise.resolve();
          await new Promise((r) => setTimeout(r, 10));
          self.postMessage({ ok: true, stdout: logs.join('\\n'), error: '' });
        } catch (err) {
          self.postMessage({ ok: false, stdout: logs.join('\\n'), error: (err && err.name ? (err.name + ': ' + err.message) : (err && err.message ? err.message : 'Runtime error')) });
        }
      };
    `;

    let worker;
    let blobUrl;
    let settled = false;
    const cleanup = () => {
      if (worker) {
        try { worker.terminate(); } catch { /* noop */ }
      }
      if (blobUrl) {
        try { URL.revokeObjectURL(blobUrl); } catch { /* noop */ }
      }
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        ok: false,
        stdout: '',
        error: 'Execution timed out (1.5s) — infinite loop terminated in isolated Web Worker.',
      });
    }, timeoutMs);

    try {
      const blob = new Blob([workerSource], { type: 'application/javascript' });
      blobUrl = URL.createObjectURL(blob);
      worker = new Worker(blobUrl);
      worker.onmessage = (ev) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        resolve(ev.data || { ok: false, stdout: '', error: 'Empty worker response' });
      };
      worker.onerror = (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        resolve({ ok: false, stdout: '', error: err?.message || 'Worker execution error' });
      };
      worker.postMessage(guardedCode);
    } catch {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        cleanup();
        resolve(null); // Signals fallback to direct shadowed runner
      }
    }
  });
}

async function runJavaScriptSandbox(code) {
  if (STATIC_INFINITE_LOOP_RE.test(code)) {
    return { ok: false, stdout: '', error: 'Infinite loop blocked by sandbox guard.' };
  }

  const securityViolations = detectSecurityViolations('javascript', code).filter(
    (v) => v.type === 'SANDBOX_VIOLATION'
  );
  if (securityViolations.length > 0) {
    return {
      ok: false,
      stdout: '',
      error: securityViolations[0].detail,
      securityViolation: securityViolations[0],
    };
  }

  const guardedCode = instrumentJavaScriptLoops(code);

  // Prefer true Web Worker isolation when running inside browser
  if (typeof Worker !== 'undefined' && typeof Blob !== 'undefined' && typeof URL !== 'undefined') {
    const workerRes = await runInIsolatedWorker(guardedCode, 1500);
    if (workerRes) return workerRes;
  }

  // Fallback for Node CLI test runner (verify_45_stages.mjs)
  const logs = [];
  const fakeConsole = Object.freeze({
    log: (...args) => {
      if (logs.length < 200) logs.push(args.map(formatJsArg).join(' '));
    },
    warn: (...args) => {
      if (logs.length < 200) logs.push(args.map(formatJsArg).join(' '));
    },
    error: (...args) => {
      if (logs.length < 200) logs.push(args.map(formatJsArg).join(' '));
    },
  });

  try {
    const fn = new Function(
      'console',
      'window',
      'document',
      'localStorage',
      'sessionStorage',
      'indexedDB',
      'globalThis',
      'self',
      'fetch',
      'XMLHttpRequest',
      `"use strict";\n${guardedCode}`
    );
    const maybePromise = fn(
      fakeConsole,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined
    );
    if (maybePromise && typeof maybePromise.then === 'function') {
      await maybePromise;
    }
    await Promise.resolve();
    await new Promise((resolve) => setTimeout(resolve, 10));
    return { ok: true, stdout: logs.join('\n'), error: '' };
  } catch (err) {
    return { ok: false, stdout: logs.join('\n'), error: err?.name ? `${err.name}: ${err.message}` : (err?.message || 'Runtime error') };
  }
}

function runCheck(check, strippedCode, actualStdout, expectedOutput) {
  if (check.type === 'regex') {
    const re = new RegExp(check.pattern, check.flags || '');
    const passed = re.test(strippedCode);
    return {
      name: check.name,
      passed,
      detail: passed ? 'Verified in code' : check.failHint || `Missing required pattern: ${check.name}`,
    };
  }
  if (check.type === 'forbidden') {
    const re = new RegExp(check.pattern, check.flags || '');
    const passed = !re.test(strippedCode);
    return {
      name: check.name,
      passed,
      detail: passed ? 'Clean' : check.failHint || `Avoid forbidden pattern: ${check.name}`,
    };
  }
  if (check.type === 'stdout') {
    const normActual = normalizeOutput(actualStdout);
    const normExpected = normalizeOutput(expectedOutput);
    const passed = normActual === normExpected;
    return {
      name: check.name,
      passed,
      detail: passed
        ? `Output matched "${normExpected.replace(/\n/g, ' | ')}"`
        : `Expected "${normExpected.replace(/\n/g, ' | ')}", got "${normActual.replace(/\n/g, ' | ') || '(empty)'}"`,
    };
  }
  return { name: check.name, passed: true, detail: 'OK' };
}

function runTrackSpecificDiagnostics(trackId, stage, strippedCode, lang = 'id') {
  const isEn = lang === 'en';
  if (trackId === 'python') {
    // Catch unquoted dictionary key access such as hero[hp] when hp was never defined as a variable
    const bracketVarMatches = Array.from(strippedCode.matchAll(/\b([a-zA-Z_]\w*)\s*\[\s*([a-zA-Z_]\w*)\s*\]/g));
    for (const m of bracketVarMatches) {
      const keyName = m[2];
      const assignedVar = new RegExp(`\\b${keyName}\\s*=`).test(strippedCode) || new RegExp(`for\\s+${keyName}\\b`).test(strippedCode);
      if (!assignedVar && /hp|name|atk|def|key/i.test(keyName)) {
        return isEn
          ? `Dictionary key "${keyName}" must be wrapped in quotes, e.g. ${m[1]}["${keyName}"] instead of ${m[1]}[${keyName}].`
          : `Key dictionary "${keyName}" wajib memakai tanda kutip: ${m[1]}["${keyName}"], bukan ${m[1]}[${keyName}]!`;
      }
    }
    // Helpful Stage 7 hint if dict wasn't defined above print
    if (stage?.stageNumber === 7 && /print\s*\(\s*hero/i.test(strippedCode) && !/hero\s*=\s*\{/.test(strippedCode)) {
      return isEn
        ? 'Missing dictionary definition above print(): add hero = {"name": "Pixel", "hp": 100} first.'
        : 'Kamu belum mendefinisikan dictionary-nya: tulis hero = {"name": "Pixel", "hp": 100} terlebih dahulu di atas print().';
    }
  }
  return null;
}

export async function evaluateStageCode(trackId, stage, rawCode, lang = 'id') {
  const isEn = lang === 'en';
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const code = String(rawCode || '');
  const stripped = stripComments(trackId, code);
  const hintMeta = parseStageHint(stage);

  if (!stripped.trim()) {
    return {
      passed: false,
      stdout: '',
      errorMessage:
        lang === 'en'
          ? 'Code editor has no executable statements yet.'
          : 'Editor kode belum memiliki baris perintah yang bisa dijalankan.',
      testResults: [
        {
          name: 'Executable code present',
          passed: false,
          detail:
            lang === 'en'
              ? 'Write your code outside comments before attacking.'
              : 'Tulis kodenya di luar komentar sebelum menyerang.',
        },
      ],
      securityFlags: [],
      hintMeta,
      executionMs: 1,
    };
  }

  const preDiagnostic = runTrackSpecificDiagnostics(trackId, stage, stripped, lang);
  if (preDiagnostic) {
    return {
      passed: false,
      stdout: '',
      errorMessage: preDiagnostic,
      testResults: [
        {
          name: lang === 'en' ? 'Syntax & Pattern Diagnostic' : 'Diagnostik Sintaks Kode',
          passed: false,
          detail: preDiagnostic,
        },
      ],
      securityFlags: [],
      hintMeta,
      executionMs: 2,
    };
  }

  const securityFlags = detectSecurityViolations(trackId, stripped);

  let jsSandbox = null;
  if (trackId === 'javascript') {
    jsSandbox = await runJavaScriptSandbox(stripped);
    if (!jsSandbox.ok) {
      return {
        passed: false,
        stdout: jsSandbox.stdout,
        errorMessage: jsSandbox.error,
        testResults: [
          { name: 'JavaScript Isolated Sandbox', passed: false, detail: jsSandbox.error },
        ],
        securityFlags,
        hintMeta,
        executionMs: Math.max(
          1,
          Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start)
        ),
      };
    }
  }

  const checks =
    Array.isArray(stage.checks) && stage.checks.length > 0
      ? stage.checks
      : [
          {
            name: 'Solution structure check',
            type: 'regex',
            pattern: stage.regexMatch || '.+',
          },
        ];

  const nonStdoutChecks = checks.filter((c) => c.type !== 'stdout');
  const testResults = [];

  for (const check of nonStdoutChecks) {
    testResults.push(
      runCheck(check, stripped, jsSandbox ? jsSandbox.stdout : '', stage.expectedOutput)
    );
  }

  const allStructurePassed = testResults.every((t) => t.passed);

  let actualStdout = '';
  if (trackId === 'javascript') {
    actualStdout = jsSandbox.stdout;
    const stdoutChecks = checks.filter((c) => c.type === 'stdout');
    if (stdoutChecks.length > 0) {
      for (const sc of stdoutChecks) {
        testResults.push(runCheck(sc, stripped, actualStdout, stage.expectedOutput));
      }
    } else {
      testResults.push(
        runCheck(
          { name: 'Console stdout matches expected output', type: 'stdout' },
          stripped,
          actualStdout,
          stage.expectedOutput
        )
      );
    }
  } else {
    // WHY: python/cpp are pattern-checked, there is no interpreter in the browser, so stdout
    // is reported as not executed instead of pretending the expected output was produced.
    actualStdout = '';
    const expected = normalizeOutput(stage.expectedOutput).replace(/\n/g, ' | ');
    testResults.push({
      name: isEn ? 'Code pattern matches the target' : 'Pola kode sesuai target',
      passed: allStructurePassed,
      detail: allStructurePassed
        ? (isEn
            ? `Pattern verified. Reference output (not executed in browser): "${expected}"`
            : `Pola terverifikasi. Output acuan (tidak dijalankan di browser): "${expected}"`)
        : (isEn ? 'Fix the failing checks above.' : 'Perbaiki pemeriksaan yang gagal di atas.'),
    });
  }

  const passed = testResults.every((t) => t.passed);
  const failedItem = testResults.find((t) => !t.passed);

  return {
    passed,
    stdout: actualStdout,
    errorMessage: passed ? '' : failedItem?.detail || 'One or more assertions failed.',
    testResults,
    securityFlags,
    hintMeta,
    executionMs: Math.max(
      2,
      Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start)
    ),
  };
}
