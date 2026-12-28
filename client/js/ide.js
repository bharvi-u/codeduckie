const DEFAULT_WEB_CODE = `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; text-align: center; padding: 24px; }
    h2 { color: #0a8754; }
  </style>
</head>
<body>
  <h2>🦆 Hello from CodeDuckie!</h2>
  <p>Edit this HTML/CSS/JS and click Run Code.</p>
</body>
</html>`;

const DEFAULT_JS_CODE = `const nums = [1, 2, 3, 4, 5];
const doubled = nums.map(n => n * 2);
console.log("Doubled:", doubled);`;

function initIDE() {
  const modeSelect = document.getElementById("ideMode");
  const editor = document.getElementById("codeEditor");
  const preview = document.getElementById("previewFrame");
  const consoleOut = document.getElementById("consoleOutput");
  const runBtn = document.getElementById("runCodeBtn");

  function loadTemplate() {
    if (modeSelect.value === "web") {
      editor.value = DEFAULT_WEB_CODE;
      preview.classList.remove("hidden");
      consoleOut.classList.add("hidden");
      runCode();
    } else {
      editor.value = DEFAULT_JS_CODE;
      preview.classList.add("hidden");
      consoleOut.classList.remove("hidden");
      runCode();
    }
  }

  function runCode() {
    if (modeSelect.value === "web") {
      preview.srcdoc = editor.value;
    } else {
      const logs = [];
      const originalLog = console.log;
      console.log = (...args) => logs.push(args.map(String).join(" "));
      try {
        new Function(editor.value)();
        consoleOut.textContent = logs.length ? logs.join("\n") : "Executed with no output.";
      } catch (err) {
        consoleOut.textContent = `Error: ${err.message}`;
      } finally {
        console.log = originalLog;
      }
    }
  }

  modeSelect.addEventListener("change", loadTemplate);
  runBtn.addEventListener("click", runCode);
  loadTemplate();
}