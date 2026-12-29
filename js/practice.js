/* ============================================================
   Git Navigator — practice.js
   Powers the pretend-GitHub simulator on practice.html:
   editing README.md, proposing a change on a new branch, opening
   a pull request, responding to review feedback and merging.
   Nothing here talks to a server; all of it runs in the browser.
   ============================================================ */

(function () {
  "use strict";

  var screen = document.getElementById("px-screen");
  var coachNow = document.getElementById("px-now");
  var missionsEl = document.getElementById("px-missions");
  var progressText = document.getElementById("px-progress-text");
  var progressBar = document.getElementById("px-progress");
  var progressFill = document.getElementById("px-progress-fill");
  var restartBtn = document.getElementById("px-restart");
  var windowEl = document.getElementById("px-window");
  var dialog = document.getElementById("px-dialog");

  if (!screen || !coachNow || !missionsEl || !dialog) {
    return;
  }

  /* ---------- Fixed facts about the pretend repository ---------- */

  var PR_NUMBER = 22;
  var ISSUE_NUMBER = 21;
  var SHAS = ["8f3c2a1", "b41d9e2", "d29c7f0", "e6b71a4"];
  var MERGE_SHA = "6a4e1c9";

  var ORIGINAL_README = [
    "# Hello GitHub",
    "",
    "A friendly starter project for new contributors.",
    "",
    "## Setup guide",
    "",
    "1. Install the project.",
    "2. Run the project locally.",
    "3. Recieve a welcome message when you open your first pull request.",
    "",
    "If you get stuck, ask a question in Discussions. A maintainer will be happy to help."
  ].join("\n");

  var STEPS = [
    "Fix the typo",
    "Open a pull request",
    "Update it from feedback",
    "Get it merged"
  ];

  // Closing keywords GitHub recognises for linking a pull request to issue #21.
  var CLOSING_RE = /\b(close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#21\b/i;
  var CLOSING_GLOBAL = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#21\b/gi;

  var ICONS = {
    repo: '<path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 17a2 2 0 0 1 2-2h11"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    branch: '<circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="8" r="2.2"/><path d="M6 7.2v9.6"/><path d="M18 10.2c0 3.2-2.6 4.8-6 4.8H6"/>',
    pencil: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M13.5 6.5l3 3"/>',
    pr: '<circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="19" r="2.2"/><path d="M6 7.2v9.6"/><path d="M18 16.8V9.5A3.5 3.5 0 0 0 14.5 6H11"/>',
    issue: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/>',
    fork: '<circle cx="6" cy="5" r="2.2"/><circle cx="18" cy="5" r="2.2"/><circle cx="12" cy="19" r="2.2"/><path d="M6 7.2v2.3a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7.2"/><path d="M12 12.5v4.3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
    merge: '<circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="19" r="2.2"/><path d="M6 7.2v9.6"/><path d="M6 8c0 4 2.8 6 6.5 6H18v2.8"/>',
    alert: '<path d="M12 4l9 15.5H3z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5h.01"/>',
    comment: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    dots: '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    chevronLeft: '<path d="M14.5 6L8.5 12l6 6"/>',
    arrowRight: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>'
  };

  function svg(name, className) {
    return (
      "<svg" + (className ? ' class="' + className + '"' : "") +
      ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      ICONS[name] + "</svg>"
    );
  }

  /* ---------- Small helpers ---------- */

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // User-typed text: escaped, closing keywords highlighted, newlines kept.
  function formatDescription(text) {
    return esc(text)
      .replace(CLOSING_GLOBAL, function (match) {
        return '<strong class="px-fixword">' + match + "</strong>";
      })
      .replace(/\r?\n/g, "<br>");
  }

  function slugify(text) {
    var slug = String(text)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40)
      .replace(/-+$/g, "");
    return !slug || slug === "main" ? "update-readme" : slug;
  }

  function branchProblem(name) {
    var value = String(name).trim();
    if (!value) {
      return "Give your new branch a name.";
    }
    if (value.toLowerCase() === "main") {
      return "Call it something other than main \u2014 this branch is for your new idea.";
    }
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/.test(value)) {
      return "Use letters, numbers, hyphens, underscores or dots (up to 48 characters).";
    }
    return "";
  }

  // A deliberately small Markdown renderer for the README preview.
  function renderInline(escaped) {
    return escaped
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function renderMarkdown(text) {
    var lines = String(text).replace(/\r\n/g, "\n").split("\n");
    var html = "";
    var list = "";
    var para = [];

    function closeList() {
      if (list) {
        html += "</" + list + ">";
        list = "";
      }
    }
    function closePara() {
      if (para.length) {
        html += "<p>" + renderInline(para.join(" ")) + "</p>";
        para = [];
      }
    }
    function closeAll() {
      closePara();
      closeList();
    }

    lines.forEach(function (line) {
      var trimmed = line.trim();
      var heading = /^(#{1,3})\s+(.*)$/.exec(trimmed);
      var ordered = /^\d+\.\s+(.*)$/.exec(trimmed);
      var bullet = /^[-*]\s+(.*)$/.exec(trimmed);

      if (!trimmed) {
        closeAll();
        return;
      }
      if (heading) {
        closeAll();
        var level = heading[1].length;
        html += "<h" + level + ">" + renderInline(esc(heading[2])) + "</h" + level + ">";
        return;
      }
      if (ordered) {
        closePara();
        if (list !== "ol") {
          closeList();
          html += "<ol>";
          list = "ol";
        }
        html += "<li>" + renderInline(esc(ordered[1])) + "</li>";
        return;
      }
      if (bullet) {
        closePara();
        if (list !== "ul") {
          closeList();
          html += "<ul>";
          list = "ul";
        }
        html += "<li>" + renderInline(esc(bullet[1])) + "</li>";
        return;
      }
      closeList();
      para.push(esc(trimmed));
    });

    closeAll();
    return html || '<p class="px-muted">Nothing to preview yet.</p>';
  }

  // Classic LCS line diff; the README is short, so simplicity wins.
  function diffLines(before, after) {
    var a = before.split("\n");
    var b = after.split("\n");
    var n = a.length;
    var m = b.length;
    var dp = [];
    var ops = [];
    var i;
    var j;

    for (i = 0; i <= n; i++) {
      dp.push([]);
      for (j = 0; j <= m; j++) {
        dp[i][j] = 0;
      }
    }
    for (i = n - 1; i >= 0; i--) {
      for (j = m - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }

    i = 0;
    j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) {
        ops.push({ type: "same", text: a[i] });
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        ops.push({ type: "del", text: a[i] });
        i++;
      } else {
        ops.push({ type: "add", text: b[j] });
        j++;
      }
    }
    while (i < n) {
      ops.push({ type: "del", text: a[i] });
      i++;
    }
    while (j < m) {
      ops.push({ type: "add", text: b[j] });
      j++;
    }
    return ops;
  }

  /* ---------- State ---------- */

  var state;
  var checksTimer = null;
  var mergeTimer = null;
  var dialogState = null;

  function initialState() {
    return {
      screen: "code",          // code | issues | pulls | file | fork | editor | prform | pr
      forked: false,
      content: ORIGINAL_README, // README.md as it is on the working branch
      draft: ORIGINAL_README,   // what is currently in the editor
      branch: "main",           // the pull request's branch, once proposed
      commits: [],              // { sha, message, description }
      pr: null,                 // { title, description }
      prTitle: "",
      prDesc: "",
      prLinked: false,          // did the description include a closing keyword?
      prTab: "conversation",    // conversation | commits | checks | files
      editorMode: "first",      // first | update
      editorTab: "edit",        // edit | preview
      editorError: "",          // message shown under the editor, if any
      checks: "idle",           // idle | queued | passed
      timeline: [],             // review | commits | approved | merged | comment events
      replyDraft: "",
      merged: false,
      approved: false,
      finalizing: false,        // second commit made, waiting for checks + merge
      issueClosed: false,
      branchDeleted: false
    };
  }

  function currentStep() {
    if (state.merged) {
      return 5;
    }
    if (state.commits.length >= 2) {
      return 4;
    }
    if (state.pr) {
      return 3;
    }
    if (state.commits.length >= 1) {
      return 2;
    }
    return 1;
  }

  /* ---------- The coach panel ---------- */

  var LINK_EDIT = { href: "contribute.html#edit-file", label: "Walkthrough 1: Edit a file" };
  var LINK_OPEN = { href: "contribute.html#open-pr", label: "Walkthrough 2: Open a pull request" };
  var LINK_UPDATE = { href: "contribute.html#update-pr", label: "Walkthrough 3: Update a pull request" };
  var LINK_AFTER = { href: "contribute.html#after-merge", label: "What happens after you open a PR" };

  function coachFor() {
    if (state.merged) {
      if (!state.branchDeleted) {
        return {
          title: "Merged! One optional step left",
          text: "Your change is part of <code>main</code>" +
            (state.issueClosed ? ", and issue #21 closed automatically." : ".") +
            " Optional tidy-up: click <strong>Delete branch</strong> in the Conversation tab.",
          link: { href: "contribute.html#after-merge", label: "After the merge" }
        };
      }
      return {
        title: "Mission complete \u2014 all tidy!",
        text: "You fixed a typo, proposed it on a new branch, opened a pull request, updated it from Mira\u2019s feedback and got it merged" +
          (state.issueClosed
            ? ", and issue #21 closed automatically."
            : ". Issue #21 stayed open because the description didn\u2019t include <code>Fixes #21</code> \u2014 remember that next time.") +
          " That\u2019s the whole contribution workflow!",
        link: { href: "glossary.html", label: "Look up any word in the glossary" }
      };
    }

    if (state.finalizing) {
      return {
        title: "Checks are running on your update",
        text: "Your new commit went straight to <code>" + esc(state.branch) + "</code>, so pull request #22 picked it up. Watch: the checks pass, Mira approves, and your change is merged.",
        link: LINK_AFTER
      };
    }

    if (state.screen === "editor") {
      if (state.editorMode === "update") {
        return {
          title: "Add the Contributing section",
          text: "At the very end of the file, add a blank line, then <code>## Contributing</code>, then <code>Pull requests are welcome!</code> on the next line. Click <strong>Commit changes\u2026</strong> when both are in.",
          link: LINK_UPDATE
        };
      }
      return {
        title: "Fix the typo, nothing else",
        text: "In the Setup guide, change <strong>Recieve</strong> to <strong>Receive</strong>. Leave the rest of the file as it is, then click <strong>Commit changes\u2026</strong>.",
        link: LINK_EDIT
      };
    }

    if (state.screen === "prform") {
      return {
        title: "Describe your change",
        text: "A clear title and a short description help Mira review it. Add <code>Fixes #21</code> on a line of its own, then click <strong>Create pull request</strong>.",
        link: LINK_OPEN
      };
    }

    if (state.screen === "pr") {
      if (state.prTab === "files") {
        return {
          title: "Open the file menu",
          text: "Click the <strong>\u22ef</strong> button (Show options) above README.md, then choose <strong>Edit file</strong>.",
          link: LINK_UPDATE
        };
      }
      if (state.prTab === "checks") {
        return {
          title: "Checks are on your side",
          text: (state.checks === "passed"
            ? "Both checks passed. "
            : "The checks are still finishing. ") +
            "Now open <strong>Files changed</strong> and make the small addition Mira asked for.",
          link: LINK_UPDATE
        };
      }
      if (state.prTab === "commits") {
        return {
          title: "Every update is a new commit",
          text: "Your first commit is listed here; after you update the file, a second one appears at the top. Open <strong>Files changed</strong> to make Mira\u2019s change.",
          link: LINK_UPDATE
        };
      }
      return {
        title: "Mira asked for one more thing",
        text: "Read her review below, then open the <strong>Files changed</strong> tab. You can reply in the Conversation tab if you like, but you don\u2019t have to.",
        link: LINK_UPDATE
      };
    }

    if (state.screen === "issues") {
      return {
        title: "Here\u2019s your task",
        text: "Issue #21 explains what needs fixing. Switch back to the <strong>Code</strong> tab when you\u2019re ready to look at the file.",
        link: LINK_EDIT
      };
    }

    if (state.screen === "pulls") {
      if (state.pr) {
        return {
          title: state.merged ? "Your pull request was merged" : "Your pull request is open",
          text: "Open pull request #22 to see the discussion, checks and changed files. It\u2019s where your change lives now.",
          link: LINK_AFTER
        };
      }
      return {
        title: "No pull requests yet",
        text: "When you finish editing and propose your change, your pull request will appear here. Head back to the <strong>Code</strong> tab to start.",
        link: LINK_EDIT
      };
    }

    if (state.commits.length) {
      return {
        title: "Your fix is in progress",
        text: "Pull request #22 is where your fix lives now. Open the <strong>Pull requests</strong> tab and choose it to get back.",
        link: LINK_UPDATE
      };
    }

    if (state.screen === "fork") {
      return {
        title: "GitHub asks you to fork first",
        text: "You can\u2019t edit octo-learn\u2019s project directly, so GitHub makes you your own copy. Click <strong>Fork this repository</strong> to continue.",
        link: LINK_EDIT
      };
    }

    if (state.screen === "file") {
      return {
        title: "Found the typo?",
        text: "In the Setup guide, step 3 says <strong>Recieve</strong>. Click the pencil button <strong>Edit file</strong> at the top right of the file.",
        link: LINK_EDIT
      };
    }

    return {
      title: "Open README.md",
      text: "Issue #21 is about a typo in <code>README.md</code>. Click the file in the list to open it.",
      link: LINK_EDIT
    };
  }

  function paintCoach() {
    var step = currentStep();
    var done = Math.min(step - 1, STEPS.length);
    var html = "";

    STEPS.forEach(function (label, index) {
      var n = index + 1;
      var cls = "px-mission";
      var mark = String(n);
      var extra = "";
      if (n < step) {
        cls += " is-done";
        mark = svg("check");
        extra = '<span class="visually-hidden">Done: </span>';
      } else if (n === step) {
        cls += " is-current";
        extra = '<span class="visually-hidden">Now: </span>';
      }
      html +=
        '<li class="' + cls + '"' + (n === step ? ' aria-current="step"' : "") + ">" +
        '<span class="px-mission__mark" aria-hidden="true">' + mark + "</span>" +
        "<span>" + extra + label + "</span></li>";
    });
    missionsEl.innerHTML = html;

    progressText.textContent = step > STEPS.length
      ? "All " + STEPS.length + " steps done"
      : "Step " + step + " of " + STEPS.length + " \u00b7 " + done + " done";
    progressBar.setAttribute("aria-valuenow", String(done));
    progressFill.style.width = (done / STEPS.length * 100) + "%";

    var coach = coachFor();
    coachNow.innerHTML =
      '<p class="px-coach__now-label">Coach says</p>' +
      '<h3 class="px-coach__now-title" id="px-coach-title">' + coach.title + "</h3>" +
      '<p class="px-coach__now-text">' + coach.text + "</p>" +
      '<a class="px-coach__link" href="' + coach.link.href + '">' + coach.link.label + " " + svg("arrowRight") + "</a>";
  }

  /* ---------- Rendering, with focus kept in a sensible place ---------- */

  function render(options) {
    options = options || {};

    var active = document.activeElement;
    var activeId = active && active.id && screen.contains(active) ? active.id : "";
    var selStart = null;
    var selEnd = null;
    if (activeId && typeof active.selectionStart === "number") {
      try {
        selStart = active.selectionStart;
        selEnd = active.selectionEnd;
      } catch (error) {
        selStart = null;
      }
    }

    screen.innerHTML = renderScreen();
    paintCoach();

    var target = options.focus ? document.querySelector(options.focus) : null;
    if (target && typeof target.focus === "function") {
      target.focus({ preventScroll: true });
      if (options.caretEnd && typeof target.setSelectionRange === "function") {
        target.setSelectionRange(target.value.length, target.value.length);
      }
      return;
    }

    if (activeId) {
      var again = document.getElementById(activeId);
      if (again && typeof again.focus === "function") {
        again.focus({ preventScroll: true });
        if (selStart !== null && typeof again.setSelectionRange === "function") {
          try {
            again.setSelectionRange(selStart, selEnd);
          } catch (error) {
            // Not a text field; nothing more to restore.
          }
        }
      }
    }
  }

  function renderScreen() {
    switch (state.screen) {
      case "issues":
        return renderRepo("issues", issuesContent());
      case "pulls":
        return renderRepo("pulls", pullsContent());
      case "file":
        return renderFile();
      case "fork":
        return renderFork();
      case "editor":
        return renderEditor();
      case "prform":
        return renderPrForm();
      case "pr":
        return renderPr();
      default:
        return renderRepo("code", codeContent());
    }
  }

  /* ---------- Repository screens: Code, Issues, Pull requests ---------- */

  var REPO_TITLES = { code: "Code tab", issues: "Issues tab", pulls: "Pull requests tab" };

  function repoTabs(active) {
    var issuesCount = state.issueClosed ? "" : ' <span class="px-count">1</span>';
    var prsCount = state.pr && !state.merged ? ' <span class="px-count">1</span>' : "";

    function tab(id, label, extra) {
      var selected = active === id;
      return (
        '<button class="px-tab" type="button" role="tab" id="px-repotab-' + id + '" data-repo-tab="' + id + '"' +
        ' aria-selected="' + (selected ? "true" : "false") + '" aria-controls="px-repo-panel"' +
        ' tabindex="' + (selected ? "0" : "-1") + '">' + label + extra + "</button>"
      );
    }

    return (
      '<div class="px-repo-head">' + svg("repo", "px-repo-head__icon") +
        '<span class="px-repo-head__owner">octo-learn</span>' +
        '<span class="px-muted" aria-hidden="true">/</span>' +
        '<span class="px-repo-head__name">hello-github</span>' +
        '<span class="px-pill">Public</span>' +
      "</div>" +
      '<div class="px-tabs px-tabs--bar" role="tablist" aria-label="Repository">' +
        tab("code", "Code", "") +
        tab("issues", "Issues", issuesCount) +
        tab("pulls", "Pull requests", prsCount) +
      "</div>"
    );
  }

  function renderRepo(active, content) {
    return (
      '<h3 class="visually-hidden" id="px-screen-title" tabindex="-1">' + REPO_TITLES[active] + "</h3>" +
      repoTabs(active) +
      '<div class="px-repo-body" id="px-repo-panel" role="tabpanel" aria-labelledby="px-repotab-' + active + '">' +
        content +
      "</div>"
    );
  }

  function codeContent() {
    var merged = state.merged;
    var previewText = merged ? state.content : ORIGINAL_README;
    var mainMessage = merged && state.commits.length ? state.commits[0].message : "Initial commit";

    return (
      '<div class="px-toolbar">' +
        '<span class="px-chip">' + svg("branch") + "main</span>" +
        (state.pr && !merged
          ? '<p class="px-toolbar__hint">Pull request #22 is open on <code>' + esc(state.branch) + "</code>.</p>"
          : "") +
        (merged ? '<p class="px-toolbar__hint">Updated by pull request #22.</p>' : "") +
      "</div>" +
      '<ul class="px-filelist"><li>' +
        '<button class="px-filerow" type="button" data-action="open-file">' +
          svg("file", "px-filerow__icon") +
          '<span class="px-filerow__name">README.md</span>' +
          '<span class="px-filerow__meta">' + esc(mainMessage) + "</span>" +
        "</button>" +
      "</li></ul>" +
      '<div class="px-readme">' +
        '<div class="px-readme__head">' + svg("file") + "README.md</div>" +
        '<div class="px-readme__body px-md">' + renderMarkdown(previewText) + "</div>" +
      "</div>"
    );
  }

  function issuesContent() {
    var closed = state.issueClosed;

    return (
      '<div class="px-issue">' +
        '<div class="px-issue__head">' +
          '<h4 class="px-issue__title">Fix the typo in the setup guide</h4>' +
          '<span class="px-pill ' + (closed ? "px-pill--merged" : "px-pill--open") + '">' +
            (closed ? "Closed" : "Open") +
          "</span>" +
        "</div>" +
        '<div class="px-issue__meta">' +
          "<span>#" + ISSUE_NUMBER + " opened by <strong>mira-maintainer</strong></span>" +
          '<span class="px-label">good first issue</span>' +
          '<span class="px-pill">typo</span>' +
        "</div>" +
        '<div class="px-issue__body">' +
          "<p>The setup guide in <code>README.md</code> has a small spelling mistake: " +
          "<strong>\u201cRecieve\u201d</strong> should be <strong>\u201cReceive\u201d</strong>.</p>" +
          "<p>Could someone fix it? Just that one word, proposed on a new branch, please. " +
          '<span class="px-muted">\u2014 Mira</span></p>' +
        "</div>" +
      "</div>" +
      '<div class="px-issue__actions">' +
        '<button class="px-btn px-btn--green" type="button" data-action="start-fix">' +
          (closed ? "See the merged fix in the Code tab" : "Go to Code and fix it") +
        "</button>" +
      "</div>"
    );
  }

  function pullsContent() {
    if (!state.pr) {
      return (
        '<div class="px-empty">' + svg("pr") +
          "<p><strong>No pull requests yet</strong><br>" +
          "When you propose a change, your pull request will show up here.</p>" +
        "</div>"
      );
    }

    var merged = state.merged;
    var count = state.commits.length;

    return (
      '<ul class="px-prlist"><li>' +
        '<button class="px-prrow' + (merged ? " is-merged" : "") + '" type="button" data-action="open-pr">' +
          svg("pr", "px-prrow__icon") +
          '<span class="px-prrow__main">' +
            '<span class="px-prrow__title">' + esc(state.pr.title) + ' <span class="px-muted">#' + PR_NUMBER + "</span></span>" +
            '<span class="px-prrow__meta">' + (merged ? "Merged" : "Open") + " \u00b7 you " +
              (merged ? "merged " : "want to merge ") + count + " commit" + (count === 1 ? "" : "s") +
              " into main from " + esc(state.branch) + "</span>" +
          "</span>" +
          '<span class="px-pill ' + (merged ? "px-pill--merged" : "px-pill--open") + '">' +
            (merged ? "Merged" : "Open") +
          "</span>" +
        "</button>" +
      "</li></ul>"
    );
  }

  /* ---------- File view and fork prompt ---------- */

  function renderFile() {
    var merged = state.merged;
    var source = merged ? state.content : ORIGINAL_README;

    var lines = source.split("\n").map(function (line, index) {
      var text = esc(line);
      if (!merged) {
        text = text.replace(/Recieve/g, '<mark class="px-typo">Recieve</mark>');
      }
      return (
        '<div class="px-code__line">' +
          '<span class="px-code__num" aria-hidden="true">' + (index + 1) + "</span>" +
          '<span class="px-code__text">' + (text || " ") + "</span>" +
        "</div>"
      );
    }).join("");

    return (
      '<h3 class="visually-hidden" id="px-screen-title" tabindex="-1">README.md in octo-learn / hello-github</h3>' +
      '<div class="px-crumbs">' +
        '<button class="px-backbtn" type="button" data-action="back-to-code">' + svg("chevronLeft") + "Code</button>" +
        '<span class="px-muted" aria-hidden="true">/</span>' +
        '<span class="px-crumbs__file">' + svg("file") + "README.md</span>" +
      "</div>" +
      '<div class="px-filecard">' +
        '<div class="px-filecard__head">' +
          '<span class="px-filecard__name">' + svg("file") + "README.md</span>" +
          '<span class="px-filecard__tools">' +
            '<span class="px-chip">' + svg("branch") + "main</span>" +
            (merged
              ? '<span class="px-pill px-pill--merged">Merged</span>'
              : '<button class="px-btn px-btn--green" id="px-edit-file-btn" type="button" data-action="edit-from-file" title="Edit file">' +
                  svg("pencil") + "Edit file" +
                "</button>") +
          "</span>" +
        "</div>" +
        '<div class="px-code">' + lines + "</div>" +
      "</div>" +
      (merged
        ? '<p class="px-filenote">This is the merged version: your fix is in main and the typo is gone.</p>'
        : '<p class="px-filenote">The typo is highlighted in the Setup guide. On real GitHub, hovering the pencil shows the tooltip \u201cEdit file\u201d.</p>')
    );
  }

  function renderFork() {
    return (
      '<div class="px-prompt">' +
        '<span class="px-prompt__icon" aria-hidden="true">' + svg("fork") + "</span>" +
        '<h3 id="px-screen-title" tabindex="-1">You need to fork this repository to propose changes</h3>' +
        "<p>You don\u2019t have write access to <strong>octo-learn / hello-github</strong>, so GitHub " +
        "will make you your own copy (a <strong>fork</strong>) to edit. Nothing you do in your copy " +
        "changes the original project.</p>" +
        '<div class="px-prompt__actions">' +
          '<button class="px-btn px-btn--green" type="button" data-action="do-fork">' +
            svg("fork") + "Fork this repository" +
          "</button>" +
          '<button class="px-btn" type="button" data-action="cancel-fork">Back to the file</button>' +
        "</div>" +
      "</div>"
    );
  }

  /* ---------- Editor ---------- */

  function editorBranch() {
    return state.editorMode === "update" ? state.branch : "main";
  }

  function renderEditor() {
    var isUpdate = state.editorMode === "update";

    function editorTab(id, label) {
      var selected = state.editorTab === id;
      return (
        '<button class="px-tab" type="button" role="tab" id="px-editor-tab-' + id + '" data-editor-tab="' + id + '"' +
        ' aria-selected="' + (selected ? "true" : "false") + '" aria-controls="px-editor-panel"' +
        ' tabindex="' + (selected ? "0" : "-1") + '">' + label + "</button>"
      );
    }

    var panel = state.editorTab === "edit"
      ? '<textarea class="px-textarea" id="px-editor-text" spellcheck="true" aria-label="File contents">' + esc(state.draft) + "</textarea>"
      : '<div class="px-preview px-md">' + renderMarkdown(state.draft) + "</div>";

    return (
      '<h3 class="visually-hidden" id="px-screen-title" tabindex="-1">' +
        (isUpdate ? "Edit README.md to update pull request #22" : "Edit README.md") +
      "</h3>" +
      '<div class="px-editor">' +
        '<div class="px-editor__top">' +
          '<div class="px-editor__file">' + svg("file") + "<span>README.md</span>" +
            '<span class="px-editor__branch">' + svg("branch") + esc(editorBranch()) + "</span>" +
          "</div>" +
          '<div class="px-editor__tabs" role="tablist" aria-label="Editor view">' +
            editorTab("edit", "Edit") + editorTab("preview", "Preview") +
          "</div>" +
        "</div>" +
        (isUpdate
          ? '<p class="px-editor__note">' + svg("info") +
            "<span>You\u2019re updating <strong>pull request #22</strong> on branch <code>" + esc(state.branch) +
            "</code>. A commit here joins your pull request.</span></p>"
          : '<p class="px-editor__fork">Editing your fork <code>you / hello-github</code> \u00b7 the original project is untouched.</p>') +
        '<div id="px-editor-panel" role="tabpanel" aria-labelledby="px-editor-tab-' + state.editorTab + '">' +
          panel +
        "</div>" +
        '<p class="px-alert px-editor__error" id="px-editor-error" role="alert"' +
          (state.editorError ? "" : " hidden") + ">" +
          (state.editorError ? svg("alert") + "<span>" + state.editorError + "</span>" : "") +
        "</p>" +
        '<div class="px-editor__foot">' +
          '<p class="px-editor__hint">' +
            (isUpdate ? "Cancel returns to your pull request." : "Nothing is saved until you commit.") +
          "</p>" +
          '<div class="px-editor__actions">' +
            '<button class="px-btn" type="button" data-action="cancel-edit">Cancel</button>' +
            '<button class="px-btn px-btn--green" type="button" data-action="open-commit">Commit changes\u2026</button>' +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function startFirstEdit() {
    state.editorMode = "first";
    state.editorTab = "edit";
    state.editorError = "";
    state.screen = "editor";
    render({ focus: "#px-editor-text" });

    // Select the typo so a beginner can simply type over it.
    var area = document.getElementById("px-editor-text");
    if (area) {
      var index = area.value.indexOf("Recieve");
      if (index !== -1) {
        area.focus({ preventScroll: true });
        area.setSelectionRange(index, index + "Recieve".length);
      }
    }
  }

  function openUpdateEditor() {
    if (!state.pr || state.merged || state.finalizing) {
      return;
    }
    state.editorMode = "update";
    state.editorTab = "edit";
    state.editorError = "";
    state.draft = state.content;
    state.screen = "editor";
    render({ focus: "#px-editor-text", caretEnd: true });
  }

  function editorProblem() {
    var text = state.draft;

    if (state.editorMode === "update") {
      if (!/^\s*##\s+contributing\s*$/im.test(text)) {
        return "Mira asked for a heading <code>## Contributing</code> at the end of the file (two # signs, a space, then Contributing).";
      }
      if (!/pull requests are welcome/i.test(text)) {
        return "Now add the line <code>Pull requests are welcome!</code> under your new heading.";
      }
      return "";
    }

    if (/recieve/i.test(text)) {
      return "Not yet \u2014 <strong>Recieve</strong> is still in the file. Look under Setup guide and change it to <strong>Receive</strong>.";
    }
    if (!/receive/i.test(text)) {
      return "The word <strong>receive</strong> is missing now. Fix the spelling of \u201cRecieve\u201d rather than deleting the step.";
    }
    return "";
  }

  function tryOpenCommit() {
    var problem = editorProblem();
    state.editorError = problem;

    if (problem) {
      if (state.editorTab !== "edit") {
        state.editorTab = "edit";
        render({ focus: "#px-editor-text" });
        return;
      }
      var errorEl = document.getElementById("px-editor-error");
      if (errorEl) {
        errorEl.innerHTML = svg("alert") + "<span>" + problem + "</span>";
        errorEl.hidden = false;
      }
      var area = document.getElementById("px-editor-text");
      if (area) {
        area.focus({ preventScroll: true });
      }
      return;
    }

    openCommitDialog(state.editorMode);
  }

  /* ---------- Commit dialog ---------- */

  function defaultDialogBranch() {
    return slugify(dialogState && dialogState.message ? dialogState.message : "update-readme");
  }

  function warningDialog(kind) {
    var isFirst = kind === "first";
    return (
      '<div class="px-dialog__head">' +
        '<h2 class="px-dialog__title" id="px-dialog-title" tabindex="-1">' +
          (isFirst ? "Not so fast \u2014 that\u2019s main!" : "That would start a second pull request") +
        "</h2>" +
        '<button class="px-iconbtn" type="button" data-dlg="close" aria-label="Close">' + svg("x") + "</button>" +
      "</div>" +
      '<div class="px-dialog__body">' +
        '<div class="px-warn">' +
          '<div class="px-warn__banner">' + svg("alert") +
            "<div><h4>" + (isFirst ? "Changes on main skip review" : "Your fix belongs on the same branch") + "</h4>" +
            "<p>" + (isFirst
              ? "You don\u2019t have write access to octo-learn\u2019s <code>main</code> branch. And even where you do, saving straight to <code>main</code> skips the review your change deserves."
              : "A pull request only watches the branch it came from. A new branch would start a second pull request, and pull request #22 would never see your fix.") +
            "</p></div>" +
          "</div>" +
          '<p class="px-dialog__context">' + (isFirst
            ? "Go back and choose <strong>Create a new branch for this commit and start a pull request</strong> instead. Your edit is safe \u2014 nothing has been saved yet."
            : "Go back and keep <strong>Commit directly to the <code>" + esc(state.branch) + "</code> branch</strong> selected. Your edit is safe \u2014 nothing has been saved yet.") +
          "</p>" +
          '<div class="px-warn__actions">' +
            '<button class="px-btn px-btn--green" type="button" data-dlg="back">Take me back</button>' +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function renderCommitDialog(focusSelector) {
    var d = dialogState;
    if (!d) {
      return;
    }

    if (d.warning) {
      dialog.innerHTML = warningDialog(d.warning);
      var warnTitle = dialog.querySelector("#px-dialog-title");
      if (warnTitle) {
        warnTitle.focus({ preventScroll: true });
      }
      return;
    }

    var isUpdate = d.mode === "update";
    var directLabel = isUpdate
      ? "Commit directly to the <code>" + esc(state.branch) + "</code> branch"
      : "Commit directly to the <code>main</code> branch";
    var showBranchField = !isUpdate && d.choice === "branch";
    var branchValue = d.mode === "first" ? (d.branchTouched ? d.branch : defaultDialogBranch()) : "";

    dialog.innerHTML =
      '<div class="px-dialog__head">' +
        '<h2 class="px-dialog__title" id="px-dialog-title" tabindex="-1">Commit changes</h2>' +
        '<button class="px-iconbtn" type="button" data-dlg="close" aria-label="Close">' + svg("x") + "</button>" +
      "</div>" +
      '<form class="px-dialog__body" id="px-commit-form" novalidate>' +
        '<p class="px-dialog__context">' + (isUpdate
          ? "Saving <code>README.md</code> on branch <code>" + esc(state.branch) + "</code>."
          : "Saving <code>README.md</code> in your fork <code>you / hello-github</code>.") + "</p>" +
        '<div class="px-field">' +
          '<label for="px-commit-message">Commit message</label>' +
          '<input class="px-input" id="px-commit-message" name="message" type="text" autocomplete="off" maxlength="72" placeholder="Fix typo in setup guide" value="' + esc(d.message) + '">' +
          '<p class="px-error" id="px-commit-message-err"' + (d.messageError ? "" : " hidden") + ">" + esc(d.messageError) + "</p>" +
          '<p class="px-hint">A short summary of what you changed. ' + (isUpdate ? "This commit joins pull request #22." : "It becomes your pull request title too.") + "</p>" +
        "</div>" +
        '<div class="px-field">' +
          '<label for="px-commit-desc">Description <span class="px-muted">(optional)</span></label>' +
          '<textarea class="px-input" id="px-commit-desc" name="description" rows="2">' + esc(d.description) + "</textarea>" +
        "</div>" +
        '<fieldset class="px-radios">' +
          "<legend>Where should this change be saved?</legend>" +
          '<label class="px-radio' + (d.choice === "direct" ? " is-checked" : "") + '">' +
            '<input type="radio" name="px-place" value="direct"' + (d.choice === "direct" ? " checked" : "") + ">" +
            "<span>" + directLabel + "</span>" +
          "</label>" +
          '<label class="px-radio' + (d.choice === "branch" ? " is-checked" : "") + '">' +
            '<input type="radio" name="px-place" value="branch"' + (d.choice === "branch" ? " checked" : "") + ">" +
            "<span>Create a new branch for this commit and start a pull request</span>" +
          "</label>" +
        "</fieldset>" +
        '<div class="px-branchfield" id="px-branchfield"' + (showBranchField ? "" : " hidden") + ">" +
          '<label for="px-branch-name">Branch name</label>' +
          '<input class="px-input" id="px-branch-name" name="branch" type="text" autocomplete="off" spellcheck="false" maxlength="48" value="' + esc(branchValue) + '">' +
          '<p class="px-error" id="px-branch-err"' + (d.branchError ? "" : " hidden") + ">" + esc(d.branchError) + "</p>" +
        "</div>" +
        '<div class="px-dialog__actions">' +
          '<button class="px-btn" type="button" data-dlg="cancel">Cancel</button>' +
          '<button class="px-btn px-btn--green" type="submit" id="px-commit-submit">' + (d.choice === "branch" ? "Propose changes" : "Commit changes") + "</button>" +
        "</div>" +
      "</form>";

    var focusTarget = (focusSelector && dialog.querySelector(focusSelector)) || dialog.querySelector("#px-dialog-title");
    if (focusTarget) {
      focusTarget.focus({ preventScroll: true });
    }
  }

  function openCommitDialog(mode) {
    dialogState = {
      mode: mode,
      choice: mode === "update" ? "direct" : "branch",
      message: "",
      description: "",
      branch: "",
      branchTouched: false,
      messageError: "",
      branchError: "",
      warning: ""
    };

    if (!dialog.open) {
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    }
    renderCommitDialog("#px-commit-message");
  }

  function closeDialog() {
    dialogState = null;
    if (dialog.open) {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
    }
  }

  function submitCommitDialog() {
    var d = dialogState;
    if (!d) {
      return;
    }

    // Read the fields themselves so nothing typed is ever missed.
    var messageInput = document.getElementById("px-commit-message");
    var descInput = document.getElementById("px-commit-desc");
    var branchInput = document.getElementById("px-branch-name");
    if (messageInput) {
      d.message = messageInput.value;
    }
    if (descInput) {
      d.description = descInput.value;
    }
    if (branchInput) {
      d.branch = branchInput.value;
    }

    var message = d.message.trim();
    var description = d.description.trim();

    if (!message) {
      d.messageError = "Write a short commit message first.";
      renderCommitDialog("#px-commit-message");
      return;
    }
    d.messageError = "";

    if (d.mode === "first") {
      if (d.choice === "direct") {
        d.warning = "first";
        renderCommitDialog();
        return;
      }
      var branchName = d.branch.trim();
      var problem = branchProblem(branchName);
      if (problem) {
        d.branchError = problem;
        var branchErr = document.getElementById("px-branch-err");
        if (branchErr) {
          branchErr.textContent = problem;
          branchErr.hidden = false;
        }
        if (branchInput) {
          branchInput.focus({ preventScroll: true });
        }
        return;
      }
      completeFirstCommit(message, description, branchName);
      return;
    }

    if (d.choice === "branch") {
      d.warning = "update";
      renderCommitDialog();
      return;
    }
    completeUpdateCommit(message, description);
  }

  function completeFirstCommit(message, description, branchName) {
    state.commits.push({ sha: SHAS[0], message: message, description: description });
    state.branch = branchName;
    state.content = state.draft;
    state.draft = state.content;
    state.prTitle = message;
    state.prDesc = "";
    state.editorError = "";
    state.screen = "prform";
    closeDialog();
    render({ focus: "#px-pr-title", caretEnd: true });
  }

  function completeUpdateCommit(message, description) {
    var commit = { sha: SHAS[state.commits.length] || "a1b2c3d", message: message, description: description };
    state.commits.push(commit);
    state.content = state.draft;
    state.draft = state.content;
    state.editorError = "";
    state.timeline.push({ type: "commits", commits: [commit] });
    state.finalizing = true;
    state.checks = "queued";
    state.screen = "pr";
    state.prTab = "conversation";
    closeDialog();
    render({ focus: "#px-screen-title" });
    scheduleChecks("update");
  }

  /* ---------- Pull request form ---------- */

  function linkHint(text) {
    if (CLOSING_RE.test(text)) {
      return (
        '<p class="px-link-hint is-ok" id="px-link-hint">' + svg("checkCircle") +
        "<span>Nice \u2014 issue #21 will close automatically when this is merged.</span></p>"
      );
    }
    return (
      '<p class="px-link-hint" id="px-link-hint">' + svg("info") +
      "<span>Tip: add <strong>Fixes #21</strong> on a line of its own, and issue #21 will close when this is merged.</span></p>"
    );
  }

  function renderPrForm() {
    return (
      '<form class="px-form" id="px-pr-form" novalidate>' +
        '<div class="px-form__intro">' +
          '<h3 class="px-screen-title" id="px-screen-title" tabindex="-1">Open a pull request</h3>' +
          '<p class="px-sub">Your commit is on branch <code>' + esc(state.branch) + "</code>. " +
          "Describe what it does so Mira knows what to review.</p>" +
        "</div>" +
        '<div class="px-compare" aria-label="Branches being compared">' +
          '<span class="px-compare__label">base</span>' +
          '<span class="px-chip">' + svg("branch") + "main</span>" +
          '<span class="px-compare__arrow" aria-hidden="true">\u2190</span>' +
          '<span class="px-compare__label">compare</span>' +
          '<span class="px-chip px-chip--blue">' + svg("branch") + esc(state.branch) + "</span>" +
        "</div>" +
        '<div class="px-field">' +
          '<label for="px-pr-title">Title</label>' +
          '<input class="px-input" id="px-pr-title" type="text" autocomplete="off" maxlength="80" value="' + esc(state.prTitle) + '">' +
          '<p class="px-error" id="px-pr-title-err" role="alert" hidden>Give your pull request a short title.</p>' +
        "</div>" +
        '<div class="px-field">' +
          '<label for="px-pr-desc">Description</label>' +
          '<textarea class="px-input px-input--area" id="px-pr-desc" rows="5" placeholder="What did you change, and why? Example: I fixed the spelling of &quot;Recieve&quot; in the Setup guide and checked it in Preview.">' + esc(state.prDesc) + "</textarea>" +
          '<p class="px-error" id="px-pr-desc-err" role="alert" hidden>Add a sentence or two so Mira knows what changed and why.</p>' +
        "</div>" +
        linkHint(state.prDesc) +
        '<div class="px-form__actions">' +
          '<button class="px-btn px-btn--green" type="submit">' + svg("pr") + "Create pull request</button>" +
        "</div>" +
      "</form>"
    );
  }

  /* ---------- Pull request view ---------- */

  function prTabButton(id, label, extra, selected) {
    return (
      '<button class="px-tab" type="button" role="tab" id="px-prtab-' + id + '" data-pr-tab="' + id + '"' +
      ' aria-selected="' + (selected ? "true" : "false") + '" aria-controls="px-pr-panel"' +
      ' tabindex="' + (selected ? "0" : "-1") + '">' + label + extra + "</button>"
    );
  }

  function renderPr() {
    var merged = state.merged;
    var count = state.commits.length;
    var tabs = ["conversation", "commits", "checks", "files"];
    var tab = tabs.indexOf(state.prTab) === -1 ? "conversation" : state.prTab;
    var panels = {
      conversation: prConversation,
      commits: prCommits,
      checks: prChecks,
      files: prFilesChanged
    };

    return (
      '<button class="px-repolink" type="button" data-action="go-repo">' + svg("repo") + "octo-learn / hello-github</button>" +
      '<div class="px-pr-head">' +
        '<h3 class="px-pr-title" id="px-screen-title" tabindex="-1">' + esc(state.pr.title) +
          ' <span class="px-pr-num">#' + PR_NUMBER + "</span></h3>" +
        '<p class="px-pr-meta">' +
          '<span class="px-pill ' + (merged ? "px-pill--merged" : "px-pill--open") + '">' + (merged ? "Merged" : "Open") + "</span>" +
          "<span><strong>you</strong> " + (merged ? "merged " : "wants to merge ") + count + " commit" + (count === 1 ? "" : "s") +
          " into <code>main</code> from <code>" + esc(state.branch) + "</code></span>" +
        "</p>" +
      "</div>" +
      '<div class="px-tabs px-tabs--bar px-prtabs" role="tablist" aria-label="Pull request">' +
        prTabButton("conversation", "Conversation", "", tab === "conversation") +
        prTabButton("commits", "Commits", ' <span class="px-count">' + count + "</span>", tab === "commits") +
        prTabButton("checks", "Checks", ' <span class="px-count">2</span>', tab === "checks") +
        prTabButton("files", "Files changed", ' <span class="px-count">1</span>', tab === "files") +
      "</div>" +
      '<div class="px-panel" id="px-pr-panel" role="tabpanel" aria-labelledby="px-prtab-' + tab + '">' +
        panels[tab]() +
      "</div>"
    );
  }

  /* ---------- Conversation tab ---------- */

  function reviewAskHtml() {
    return (
      "<p>Thanks for fixing that typo \u2014 nice catch!</p>" +
      "<p>One small thing before I merge: could you add a short <strong>Contributing</strong> section at the end of " +
      "<code>README.md</code>? Use the heading <code>## Contributing</code> and put " +
      "<code>Pull requests are welcome!</code> on the next line.</p>" +
      "<p>Commit it to this pull request\u2019s branch and I\u2019ll take another look.</p>"
    );
  }

  function renderEvent(ev) {
    if (ev.type === "review") {
      return (
        '<li class="px-event">' +
          '<span class="px-avatar px-avatar--mira" aria-hidden="true">M</span>' +
          '<div class="px-event__main">' +
            '<p class="px-event__line"><strong>mira-maintainer</strong> reviewed changes' +
              '<span class="px-event__time">just now</span></p>' +
            '<div class="px-comment">' +
              '<div class="px-comment__head">' +
                '<span class="px-badge px-badge--changes">Requested changes</span>' +
                '<span class="px-avatar px-avatar--mira px-avatar--sm" aria-hidden="true">M</span>' +
                "<strong>mira-maintainer</strong>" +
              "</div>" +
              '<div class="px-comment__body">' + reviewAskHtml() + "</div>" +
            "</div>" +
          "</div>" +
        "</li>"
      );
    }

    if (ev.type === "commits") {
      var rows = ev.commits.map(function (commit) {
        return (
          '<span class="px-commitref"><code>' + esc(commit.sha) + "</code>" +
          "<span>" + esc(commit.message) + "</span></span>"
        );
      }).join("");
      return (
        '<li class="px-event">' +
          '<span class="px-avatar" aria-hidden="true">Y</span>' +
          '<div class="px-event__main">' +
            '<p class="px-event__line"><strong>you</strong> added ' + ev.commits.length + " commit" +
              (ev.commits.length === 1 ? "" : "s") + '<span class="px-event__time">just now</span></p>' +
            rows +
          "</div>" +
        "</li>"
      );
    }

    if (ev.type === "approved") {
      return (
        '<li class="px-event">' +
          '<span class="px-event__icon px-event__icon--green" aria-hidden="true">' + svg("check") + "</span>" +
          '<div class="px-event__main">' +
            '<p class="px-event__line"><strong>mira-maintainer</strong> approved these changes' +
              '<span class="px-event__time">just now</span></p>' +
          "</div>" +
        "</li>"
      );
    }

    if (ev.type === "merged") {
      return (
        '<li class="px-event">' +
          '<span class="px-event__icon px-event__icon--purple" aria-hidden="true">' + svg("merge") + "</span>" +
          '<div class="px-event__main">' +
            '<p class="px-event__line"><strong>mira-maintainer</strong> merged commit <code>' + esc(ev.sha) +
              "</code> into <code>main</code>" +
              '<span class="px-event__time">just now</span></p>' +
          "</div>" +
        "</li>"
      );
    }

    // A reply typed by the player.
    return (
      '<li class="px-event">' +
        '<span class="px-avatar" aria-hidden="true">Y</span>' +
        '<div class="px-event__main">' +
          '<p class="px-event__line"><strong>you</strong> commented<span class="px-event__time">just now</span></p>' +
          '<div class="px-comment"><div class="px-comment__body">' +
            esc(ev.text).replace(/\r?\n/g, "<br>") +
          "</div></div>" +
        "</div>" +
      "</li>"
    );
  }

  function doneCard() {
    var branchSafe = esc(state.branch);
    var actions;

    if (!state.branchDeleted) {
      actions =
        '<button class="px-btn" type="button" data-action="delete-branch">' + svg("branch") + "Delete branch</button>" +
        '<button class="px-btn px-btn--quiet" id="px-again-btn" type="button" data-action="restart">Practice again</button>';
    } else {
      actions =
        '<span class="px-branchdone">' + svg("checkCircle") + "<span>Branch <code>" + branchSafe +
          "</code> deleted \u2014 all tidy.</span></span>" +
        '<button class="px-btn px-btn--quiet" id="px-again-btn" type="button" data-action="restart">Practice again</button>';
    }

    return (
      '<div class="px-done">' +
        '<p class="px-done__eyebrow">Practice run complete</p>' +
        '<h4 id="px-merged-title" tabindex="-1">Merged! Here\u2019s what you just did</h4>' +
        '<ul class="px-done__list">' +
          "<li>" + svg("checkCircle") + "<span>Fixed the typo and proposed it on a new branch, <code>" + branchSafe + "</code>.</span></li>" +
          "<li>" + svg("checkCircle") + "<span>Opened pull request #22 with a clear title and description.</span></li>" +
          "<li>" + svg("checkCircle") + "<span>Updated the same branch, so pull request #22 picked up your new commit by itself.</span></li>" +
          "<li>" + svg("checkCircle") + "<span>Mira merged your change into <code>main</code>.</span></li>" +
        "</ul>" +
        (state.issueClosed
          ? '<p class="px-done__text">Issue #21 closed automatically because your description said how to close it. That\u2019s the whole contribution workflow!</p>'
          : '<p class="px-done__warn">' + svg("info") +
            "<span>Issue #21 is still open: your description didn\u2019t include a closing keyword like <strong>Fixes #21</strong>. " +
            "The change itself is merged \u2014 add that line next time and the issue will close on its own.</span></p>") +
        '<div class="px-done__actions">' + actions + "</div>" +
      "</div>"
    );
  }

  function prConversation() {
    var html = "";

    if (state.merged) {
      html += doneCard();
    }

    html +=
      '<div class="px-comment">' +
        '<div class="px-comment__head">' +
          '<span class="px-avatar px-avatar--sm" aria-hidden="true">Y</span>' +
          "<strong>you</strong> opened this pull request" +
          '<span class="px-event__time">just now</span>' +
        "</div>" +
        '<div class="px-comment__body"><p>' + formatDescription(state.pr.description) + "</p></div>" +
      "</div>";

    if (state.checks === "queued") {
      html +=
        '<div class="px-checksbox px-checksbox--queued">' + svg("clock") +
          "<div><strong>Some checks haven\u2019t completed yet</strong>" +
          "<small>Checks are running on your latest commit\u2026</small></div>" +
        "</div>";
    } else {
      html +=
        '<div class="px-checksbox px-checksbox--passed">' + svg("checkCircle") +
          "<div><strong>All checks have passed</strong>" +
          "<small>2 successful checks</small></div>" +
        "</div>";
    }

    html += '<ol class="px-timeline">' + state.timeline.map(renderEvent).join("") + "</ol>";

    if (!state.merged) {
      html +=
        '<form class="px-reply" id="px-reply-form" novalidate>' +
          '<label for="px-reply">Reply to Mira <span class="px-muted">(optional)</span></label>' +
          '<textarea class="px-input px-input--reply" id="px-reply" rows="2" placeholder="Say thanks, or ask a question\u2026">' +
            esc(state.replyDraft) +
          "</textarea>" +
          '<div class="px-reply__actions">' +
            '<p class="px-reply__hint">A reply doesn\u2019t change the file \u2014 you still add a commit for that.</p>' +
            '<button class="px-btn" type="submit">' + svg("comment") + "Comment</button>" +
          "</div>" +
        "</form>";
    }

    return html;
  }

  /* ---------- Commits tab ---------- */

  function prCommits() {
    var rows = state.commits.slice().reverse().map(function (commit) {
      return (
        '<li class="px-commitrow">' +
          '<span class="px-avatar" aria-hidden="true">Y</span>' +
          '<div class="px-commitrow__main">' +
            '<span class="px-commitrow__msg">' + esc(commit.message) + "</span>" +
            (commit.description
              ? '<span class="px-commitrow__desc">' + esc(commit.description) + "</span>"
              : "") +
            '<span class="px-commitrow__meta">' +
              "<span><strong>you</strong> committed just now</span>" +
              "<code>" + esc(commit.sha) + "</code>" +
              '<span class="px-chip">' + svg("branch") + esc(state.branch) + "</span>" +
            "</span>" +
          "</div>" +
        "</li>"
      );
    }).join("");

    return (
      '<p class="px-hint">Newest first. A pull request keeps every commit on its branch, so nothing you add is lost.</p>' +
      '<ol class="px-commitlist">' + rows + "</ol>"
    );
  }

  /* ---------- Checks tab ---------- */

  function prChecks() {
    var queued = state.checks === "queued";
    var summary = queued
      ? '<div class="px-check-summary px-check-summary--queued">' + svg("clock") +
          "<div><strong>Checks are running\u2026</strong>" +
          "<small>2 checks are queued on your latest commit.</small></div></div>"
      : '<div class="px-check-summary px-check-summary--passed">' + svg("checkCircle") +
          "<div><strong>All checks have passed</strong>" +
          "<small>2 successful checks. Nothing to fix.</small></div></div>";

    var items = ["Check links", "Run tests"].map(function (name) {
      return (
        '<li class="px-checkrow">' +
          '<span class="px-checkrow__name">' + name + "</span>" +
          '<span class="px-checkrow__state ' +
            (queued ? "px-checkrow__state--queued" : "px-checkrow__state--passed") + '">' +
            svg(queued ? "clock" : "checkCircle") +
            (queued ? "Queued\u2026" : "Successful in 12s") +
          "</span>" +
        "</li>"
      );
    }).join("");

    return (
      summary +
      '<ul class="px-checklist">' + items + "</ul>" +
      '<p class="px-hint">Checks run again by themselves every time you add a commit to this pull request\u2019s branch.</p>'
    );
  }

  /* ---------- Files changed tab ---------- */

  function editLocked() {
    return !state.pr || state.finalizing || state.merged;
  }

  function prFilesChanged() {
    var ops = diffLines(ORIGINAL_README, state.content);
    var added = 0;
    var removed = 0;

    var lines = ops.map(function (op) {
      if (op.type === "add") {
        added += 1;
      } else if (op.type === "del") {
        removed += 1;
      }
      var sign = op.type === "add" ? "+" : (op.type === "del" ? "\u2212" : " ");
      return (
        '<div class="px-diffline px-diffline--' + op.type + '">' +
          '<span class="px-diffline__sign" aria-hidden="true">' + sign + "</span>" +
          '<span class="px-diffline__code">' + esc(op.text) + "</span>" +
        "</div>"
      );
    }).join("");

    var locked = editLocked();
    var lockTitle = state.merged
      ? "Merged pull requests can\u2019t be edited"
      : (state.finalizing ? "Waiting for checks on your latest commit" : "Show options");

    return (
      '<div class="px-files-head">' +
        "<span>1 changed file</span>" +
        '<span class="px-stats"><span class="px-stat--add">+' + added + "</span>" +
          '<span class="px-stat--del">\u2212' + removed + "</span></span>" +
      "</div>" +
      '<div class="px-diff">' +
        '<div class="px-diff__head">' +
          '<span class="px-diff__name">' + svg("file") + "<span>README.md</span>" +
            '<span class="px-stats"><span class="px-stat--add">+' + added + "</span>" +
              '<span class="px-stat--del">\u2212' + removed + "</span></span>" +
          "</span>" +
          '<span class="px-diff__tools">' +
            '<button class="px-iconbtn" type="button" id="px-file-menu-btn" aria-haspopup="true" aria-expanded="false"' +
              ' aria-controls="px-file-menu" aria-label="Show options" title="' + lockTitle + '"' +
              (locked ? " disabled" : "") + ">" + svg("dots") + "</button>" +
            '<div class="px-menu" id="px-file-menu" role="menu" aria-labelledby="px-file-menu-btn" hidden>' +
              '<button class="px-menu__item" type="button" role="menuitem" id="px-edit-file" data-action="edit-file">Edit file</button>' +
            "</div>" +
          "</span>" +
        "</div>" +
        '<div class="px-diff__body" role="group" aria-label="Changes to README.md">' + lines + "</div>" +
      "</div>" +
      (state.merged
        ? '<p class="px-hint">This pull request is merged. The file can\u2019t be edited here anymore, but the changes stay visible for anyone reading the discussion.</p>'
        : (state.finalizing
          ? '<p class="px-hint">Your update is committed and checks are running on it \u2014 no need to edit anything else.</p>'
          : '<p class="px-hint">This compares your branch with <code>main</code>. Green lines were added, red lines were removed.</p>'))
    );
  }

  /* ---------- Checks, approval and merge (all pretend, all timed) ---------- */

  function clearTimers() {
    if (checksTimer) {
      clearTimeout(checksTimer);
      checksTimer = null;
    }
    if (mergeTimer) {
      clearTimeout(mergeTimer);
      mergeTimer = null;
    }
  }

  function scheduleChecks(kind) {
    if (checksTimer) {
      clearTimeout(checksTimer);
      checksTimer = null;
    }
    if (mergeTimer) {
      clearTimeout(mergeTimer);
      mergeTimer = null;
    }
    checksTimer = setTimeout(function () {
      checksTimer = null;
      state.checks = "passed";
      render();
      if (kind === "update") {
        mergeTimer = setTimeout(finishMerge, 1100);
      }
    }, kind === "update" ? 1600 : 1900);
  }

  function finishMerge() {
    mergeTimer = null;
    if (!state.pr || state.merged) {
      return;
    }
    state.finalizing = false;
    state.checks = "passed";
    state.approved = true;
    state.merged = true;
    state.issueClosed = !!state.prLinked;
    state.timeline.push({ type: "approved" });
    state.timeline.push({ type: "merged", sha: MERGE_SHA });

    if (state.screen === "pr") {
      state.prTab = "conversation";
      render({ focus: "#px-merged-title" });
    } else {
      render();
    }
  }

  /* ---------- File options menu (in Files changed) ---------- */

  function toggleMenu() {
    var menu = document.getElementById("px-file-menu");
    var btn = document.getElementById("px-file-menu-btn");
    if (!menu || !btn) {
      return;
    }
    if (menu.hidden) {
      menu.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      var item = document.getElementById("px-edit-file");
      if (item) {
        item.focus({ preventScroll: true });
      }
    } else {
      closeMenu(true);
    }
  }

  function closeMenu(returnFocus) {
    var menu = document.getElementById("px-file-menu");
    var btn = document.getElementById("px-file-menu-btn");
    if (!menu || menu.hidden) {
      return;
    }
    menu.hidden = true;
    if (btn) {
      btn.setAttribute("aria-expanded", "false");
      if (returnFocus) {
        btn.focus({ preventScroll: true });
      }
    }
  }

  function onDocumentClick(e) {
    var menu = document.getElementById("px-file-menu");
    if (!menu || menu.hidden) {
      return;
    }
    var tools = screen.querySelector(".px-diff__tools");
    if (tools && e.target && tools.contains(e.target)) {
      return;
    }
    closeMenu(false);
  }

  /* ---------- Tabs and actions inside the pretend screen ---------- */

  function syncDraftFromDom() {
    if (state.screen !== "editor" || state.editorTab !== "edit") {
      return;
    }
    var area = document.getElementById("px-editor-text");
    if (area) {
      state.draft = area.value;
    }
  }

  function activateTab(tabEl, moveFocus) {
    var focusSel = null;
    var value;

    if (tabEl.hasAttribute("data-repo-tab")) {
      value = tabEl.getAttribute("data-repo-tab");
      state.screen = value;
      focusSel = "#px-repotab-" + value;
    } else if (tabEl.hasAttribute("data-pr-tab")) {
      if (!state.pr) {
        return;
      }
      value = tabEl.getAttribute("data-pr-tab");
      state.prTab = value;
      focusSel = "#px-prtab-" + value;
    } else if (tabEl.hasAttribute("data-editor-tab")) {
      syncDraftFromDom();
      value = tabEl.getAttribute("data-editor-tab");
      state.editorTab = value;
      focusSel = "#px-editor-tab-" + value;
    } else {
      return;
    }

    render(moveFocus && focusSel ? { focus: focusSel } : {});
  }

  function cancelEditor() {
    var wasUpdate = state.editorMode === "update";
    state.draft = state.content;
    state.editorError = "";
    state.editorTab = "edit";

    if (wasUpdate && state.pr) {
      state.screen = "pr";
      state.prTab = "files";
      render({ focus: "#px-prtab-files" });
    } else {
      state.screen = "file";
      render({ focus: "#px-edit-file-btn" });
    }
  }

  function runAction(action) {
    switch (action) {
      case "open-file":
        state.screen = "file";
        render({ focus: "#px-screen-title" });
        break;
      case "back-to-code":
      case "start-fix":
      case "go-repo":
        state.screen = "code";
        state.prTab = "conversation";
        render({ focus: "#px-repotab-code" });
        break;
      case "edit-from-file":
        if (state.pr) {
          // Once a pull request exists, edits belong to it, not to main.
          state.screen = "pr";
          state.prTab = state.merged ? "conversation" : "files";
          render({ focus: state.merged ? "#px-screen-title" : "#px-prtab-files" });
        } else if (state.forked) {
          startFirstEdit();
        } else {
          state.screen = "fork";
          render({ focus: "#px-screen-title" });
        }
        break;
      case "do-fork":
        state.forked = true;
        startFirstEdit();
        break;
      case "cancel-fork":
        state.screen = "file";
        render({ focus: "#px-edit-file-btn" });
        break;
      case "cancel-edit":
        cancelEditor();
        break;
      case "open-commit":
        tryOpenCommit();
        break;
      case "edit-file":
        openUpdateEditor();
        break;
      case "open-pr":
        if (state.pr) {
          state.screen = "pr";
          state.prTab = "conversation";
          render({ focus: "#px-screen-title" });
        }
        break;
      case "delete-branch":
        if (state.pr && state.merged && !state.branchDeleted) {
          state.branchDeleted = true;
          render({ focus: "#px-again-btn" });
        }
        break;
      case "restart":
        restartPractice();
        break;
      default:
        break;
    }
  }

  /* ---------- Events inside the pretend screen ---------- */

  function onScreenClick(e) {
    var target = e.target;
    if (!target || typeof target.closest !== "function") {
      return;
    }
    syncDraftFromDom();

    // Submit buttons are handled here rather than by native form submission,
    // so the simulator also works where form submission is restricted.
    var submitBtn = target.closest('button[type="submit"]');
    if (submitBtn && screen.contains(submitBtn)) {
      e.preventDefault();
      closeMenu(false);
      handleScreenSubmit(submitBtn.form);
      return;
    }

    if (target.closest("#px-file-menu-btn")) {
      toggleMenu();
      return;
    }

    var actionEl = target.closest("[data-action]");
    if (actionEl && screen.contains(actionEl)) {
      closeMenu(false);
      runAction(actionEl.getAttribute("data-action"));
      return;
    }

    var tabEl = target.closest('[role="tab"]');
    if (tabEl && screen.contains(tabEl)) {
      closeMenu(false);
      activateTab(tabEl, true);
    }
  }

  function onScreenInput(e) {
    var target = e.target;
    var id = target && target.id;

    if (id === "px-editor-text") {
      state.draft = target.value;
      if (state.editorError) {
        state.editorError = "";
        var err = document.getElementById("px-editor-error");
        if (err) {
          err.hidden = true;
          err.innerHTML = "";
        }
      }
      return;
    }

    if (id === "px-pr-title") {
      state.prTitle = target.value;
      if (target.value.trim()) {
        var titleErr = document.getElementById("px-pr-title-err");
        if (titleErr) {
          titleErr.hidden = true;
        }
      }
      return;
    }

    if (id === "px-pr-desc") {
      state.prDesc = target.value;
      if (target.value.trim()) {
        var descErr = document.getElementById("px-pr-desc-err");
        if (descErr) {
          descErr.hidden = true;
        }
      }
      var hint = document.getElementById("px-link-hint");
      if (hint && hint.parentNode) {
        var holder = document.createElement("div");
        holder.innerHTML = linkHint(target.value);
        hint.parentNode.replaceChild(holder.firstChild, hint);
      }
      return;
    }

    if (id === "px-reply") {
      state.replyDraft = target.value;
    }
  }

  function submitPrForm() {
    var titleInput = document.getElementById("px-pr-title");
    var descInput = document.getElementById("px-pr-desc");
    var titleErr = document.getElementById("px-pr-title-err");
    var descErr = document.getElementById("px-pr-desc-err");
    if (!titleInput || !descInput) {
      return;
    }

    state.prTitle = titleInput.value;
    state.prDesc = descInput.value;

    var titleOk = !!state.prTitle.trim();
    var descOk = !!state.prDesc.trim();
    if (titleErr) {
      titleErr.hidden = titleOk;
    }
    if (descErr) {
      descErr.hidden = descOk;
    }

    if (!titleOk) {
      titleInput.focus({ preventScroll: true });
      return;
    }
    if (!descOk) {
      descInput.focus({ preventScroll: true });
      return;
    }

    createPullRequest();
  }

  function createPullRequest() {
    state.pr = {
      title: state.prTitle.trim(),
      description: state.prDesc.trim()
    };
    state.prLinked = CLOSING_RE.test(state.pr.description);
    state.checks = "queued";
    state.timeline = [{ type: "review" }];
    state.prTab = "conversation";
    state.screen = "pr";
    render({ focus: "#px-screen-title" });
    scheduleChecks("first");
  }

  function submitReply() {
    var input = document.getElementById("px-reply");
    if (!input) {
      return;
    }
    var text = input.value.trim();
    if (!text) {
      input.focus({ preventScroll: true });
      return;
    }
    state.replyDraft = "";
    state.timeline.push({ type: "comment", text: text });
    render({ focus: "#px-reply" });
  }

  function handleScreenSubmit(form) {
    if (!form || !form.id) {
      return;
    }
    if (form.id === "px-pr-form") {
      submitPrForm();
    } else if (form.id === "px-reply-form") {
      submitReply();
    }
  }

  function onScreenSubmit(e) {
    var form = e.target;
    if (!form || (form.id !== "px-pr-form" && form.id !== "px-reply-form")) {
      return;
    }
    e.preventDefault();
    handleScreenSubmit(form);
  }

  function onScreenKeydown(e) {
    var target = e.target;
    if (!target || typeof target.closest !== "function") {
      return;
    }

    var menu = document.getElementById("px-file-menu");
    if (menu && !menu.hidden) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
        return;
      }
      if (e.key === "Tab") {
        closeMenu(false);
      }
    }

    var tabEl = target.closest('[role="tab"]');
    if (!tabEl || !screen.contains(tabEl)) {
      return;
    }
    var key = e.key;
    if (key !== "ArrowRight" && key !== "ArrowLeft" && key !== "Home" && key !== "End") {
      return;
    }

    var tabs = Array.prototype.slice.call(tabEl.parentNode.querySelectorAll('[role="tab"]'));
    var index = tabs.indexOf(tabEl);
    if (index === -1) {
      return;
    }
    var next = index;
    if (key === "ArrowRight") {
      next = (index + 1) % tabs.length;
    } else if (key === "ArrowLeft") {
      next = (index - 1 + tabs.length) % tabs.length;
    } else if (key === "Home") {
      next = 0;
    } else {
      next = tabs.length - 1;
    }
    e.preventDefault();
    if (next !== index) {
      activateTab(tabs[next], true);
    }
  }

  /* ---------- Commit dialog events ---------- */

  function syncDialogFields() {
    if (!dialogState || dialogState.warning) {
      return;
    }
    var msg = document.getElementById("px-commit-message");
    var desc = document.getElementById("px-commit-desc");
    var br = document.getElementById("px-branch-name");
    if (msg) {
      dialogState.message = msg.value;
    }
    if (desc) {
      dialogState.description = desc.value;
    }
    if (br && dialogState.mode === "first" && br.value !== defaultDialogBranch()) {
      dialogState.branchTouched = true;
      dialogState.branch = br.value;
    }
  }

  function onDialogInput(e) {
    var target = e.target;
    if (!dialogState || dialogState.warning || !target) {
      return;
    }
    var id = target.id;

    if (id === "px-commit-message") {
      dialogState.message = target.value;
      if (dialogState.mode === "first" && !dialogState.branchTouched) {
        var br = document.getElementById("px-branch-name");
        if (br) {
          br.value = defaultDialogBranch();
        }
      }
      if (dialogState.messageError) {
        dialogState.messageError = "";
        var msgErr = document.getElementById("px-commit-message-err");
        if (msgErr) {
          msgErr.hidden = true;
          msgErr.textContent = "";
        }
      }
    } else if (id === "px-commit-desc") {
      dialogState.description = target.value;
    } else if (id === "px-branch-name") {
      dialogState.branchTouched = true;
      dialogState.branch = target.value;
      if (dialogState.branchError) {
        dialogState.branchError = "";
        var brErr = document.getElementById("px-branch-err");
        if (brErr) {
          brErr.hidden = true;
          brErr.textContent = "";
        }
      }
    }
  }

  function onDialogChange(e) {
    var target = e.target;
    if (!dialogState || dialogState.warning || !target || target.name !== "px-place") {
      return;
    }
    syncDialogFields();
    dialogState.choice = target.value;
    dialogState.branchError = "";
    renderCommitDialog('input[name="px-place"]:checked');
  }

  function onDialogSubmit(e) {
    e.preventDefault();
    if (!dialogState || dialogState.warning) {
      return;
    }
    submitCommitDialog();
  }

  function onDialogClick(e) {
    // A click on the dialog element itself is a click on the backdrop.
    if (e.target === dialog) {
      closeDialog();
      return;
    }
    var target = e.target;
    if (!target || typeof target.closest !== "function") {
      return;
    }

    // Handle the dialog's submit button directly (see onScreenClick for why).
    var submitBtn = target.closest('button[type="submit"]');
    if (submitBtn && dialog.contains(submitBtn)) {
      e.preventDefault();
      if (dialogState && !dialogState.warning) {
        submitCommitDialog();
      }
      return;
    }

    var el = target.closest("[data-dlg]");
    if (!el) {
      return;
    }
    var action = el.getAttribute("data-dlg");

    if (action === "close" || action === "cancel") {
      closeDialog();
    } else if (action === "back" && dialogState) {
      // Keep everything they typed, forget the warning, preselect the safe option.
      dialogState.warning = "";
      dialogState.messageError = "";
      dialogState.branchError = "";
      dialogState.choice = dialogState.mode === "first" ? "branch" : "direct";
      renderCommitDialog('input[name="px-place"]:checked');
    }
  }

  /* ---------- Restart and start ---------- */

  function restartPractice() {
    clearTimers();
    closeDialog();
    state = initialState();
    render({ focus: "#px-screen-title" });
    if (windowEl && typeof windowEl.scrollIntoView === "function") {
      var reduceMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      try {
        windowEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      } catch (error) {
        windowEl.scrollIntoView(true);
      }
    }
  }

  state = initialState();
  render();

  screen.addEventListener("click", onScreenClick);
  screen.addEventListener("input", onScreenInput);
  screen.addEventListener("submit", onScreenSubmit);
  screen.addEventListener("keydown", onScreenKeydown);

  dialog.addEventListener("click", onDialogClick);
  dialog.addEventListener("input", onDialogInput);
  dialog.addEventListener("change", onDialogChange);
  dialog.addEventListener("submit", onDialogSubmit);
  dialog.addEventListener("close", function () {
    // A "close" event from the previous dialog can arrive just after it was
    // reopened. Only clear the state if the dialog is actually closed now.
    if (!dialog.open) {
      dialogState = null;
    }
  });

  document.addEventListener("click", onDocumentClick);

  if (restartBtn) {
    restartBtn.addEventListener("click", function () {
      restartPractice();
    });
  }
})();
