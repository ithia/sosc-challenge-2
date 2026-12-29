const explainButton = document.getElementById("explain-error");
const errorInput = document.getElementById("git-error");
const resultBox = document.getElementById("ai-result");

explainButton.addEventListener("click", async () => {
  const error = errorInput.value.trim();

  if (!error) {
    resultBox.textContent = "Please paste a Git or GitHub error first.";
    return;
  }

  explainButton.disabled = true;
  explainButton.textContent = "Thinking...";
  resultBox.textContent = "Getting an explanation...";

  try {
   const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), 30000);

let response;

try {
  response = await fetch("/api/explain", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ error }),
    signal: controller.signal
  });
} finally {
  clearTimeout(timeout);
}

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.explanation || "Something went wrong.");
    }

    resultBox.textContent = data.explanation;
  } catch (error) {
  if (error.name === "AbortError") {
    resultBox.textContent = "The AI is taking too long. Please try again.";
    return;
  }

  resultBox.textContent = error.message || "Unable to connect. Please try again.";
} finally {
  explainButton.disabled = false;
  explainButton.textContent = "Explain this error";
}
});