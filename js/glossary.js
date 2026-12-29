/* ============================================================
   Git Navigator — glossary.js
   Holds the glossary terms and powers the live search and
   category filters on glossary.html.

   To add a term, add one object to TERMS below. The filter
   counts, search and "no results" message update by themselves.
   ============================================================ */

(function () {
  "use strict";

  var TERMS = [
    {
      term: "Branch",
      category: "Making changes",
      meaning: "A separate line of work inside a repository, so you can make changes without touching the main version.",
      analogy: "A side road that lets you work safely and rejoin the main road when your change is ready.",
      where: "The branch dropdown on the Code tab. A pull request always compares two branches."
    },
    {
      term: "Checks",
      also: "status checks",
      category: "Working together",
      meaning: "Automatic tests a project runs on a pull request to check that the change works.",
      analogy: "A spell-check and a smoke alarm that go off before a human reads your work.",
      where: "The Checks tab of a pull request. The full history of test runs lives in the Actions tab."
    },
    {
      term: "Clone",
      category: "Making changes",
      meaning: "Download a full copy of a repository, including its history, to your own computer.",
      analogy: "Photocopying a whole workbook so you can fill it in at your own desk.",
      where: "The green Code button on a repository: copy the URL, then use git clone, or use GitHub Desktop."
    },
    {
      term: "Commit",
      category: "Basics",
      meaning: "A saved snapshot of your changes, stored in the project\u2019s history with a message, an author and a time.",
      analogy: "A save point in a game: you can always look back at what the project looked like at that moment.",
      where: "The Commits tab of a pull request, and the \u201Ccommits\u201D link above the file list on the Code tab."
    },
    {
      term: "Commit message",
      category: "Making changes",
      meaning: "A short note that describes what a commit changes, written so other people can understand it later.",
      analogy: "The label you write on a box before putting it on a shelf.",
      where: "The text box you fill in when you save a change on GitHub. It is shown beside every commit."
    },
    {
      term: "Contributor",
      category: "Working together",
      meaning: "Anyone who helps a project, whether by writing code, fixing docs, reporting bugs or answering questions.",
      analogy: "A neighbour who helps in the community garden in whatever way they can.",
      where: "Commit authors, issue writers and reviewers. Many projects list their contributors on the main page."
    },
    {
      term: "Diff",
      also: "difference",
      category: "Making changes",
      meaning: "A view of exactly what changed between two versions: added lines in green, removed lines in red.",
      analogy: "Track Changes in a word processor, showing every edit at a glance.",
      where: "The Files changed tab of a pull request, and the page for any single commit."
    },
    {
      term: "Fork",
      category: "Basics",
      meaning: "Your own copy of someone else\u2019s repository, kept in your GitHub account.",
      analogy: "Making a photocopy of a shared recipe book that you are allowed to scribble in.",
      where: "The Fork button near the top of someone else\u2019s repository. Your copy then appears under your username."
    },
    {
      term: "GitHub",
      category: "Basics",
      meaning: "A website where people store projects and work on them together.",
      analogy: "A shared workshop built on top of Git, the tool that keeps track of every version of a project.",
      where: "github.com. Every repository lives at github.com/owner/name."
    },
    {
      term: "Issue",
      category: "Working together",
      meaning: "A post on the project\u2019s to-do list: a bug to fix, an idea to add or a question to answer.",
      analogy: "A sticky note on a shared noticeboard that anyone can read and reply to.",
      where: "The Issues tab of a repository. Labels like \u201Cgood first issue\u201D help you pick one."
    },
    {
      term: "Label",
      category: "Working together",
      meaning: "A coloured tag on an issue or pull request that sorts it into a group, such as \u201Cbug\u201D or \u201Cenhancement\u201D.",
      analogy: "Coloured stickers on folders, so you can see at a glance what needs attention.",
      where: "Beside issue and pull request titles. Click one to filter the list."
    },
    {
      term: "License",
      category: "Basics",
      meaning: "A file that explains what other people are allowed to do with the project\u2019s code: use it, change it, share it.",
      analogy: "The house rules posted at the door, telling visitors what is and is not allowed.",
      where: "A LICENSE file at the top of the Code tab."
    },
    {
      term: "Main branch",
      also: "default branch",
      category: "Basics",
      meaning: "The main version of a repository, where finished and approved work usually lives.",
      analogy: "The main road of the project. Side roads join it once their work is approved.",
      where: "The branch dropdown on the Code tab. It is usually called main, or master on older projects."
    },
    {
      term: "Maintainer",
      category: "Working together",
      meaning: "A person who looks after a project: reviewing and merging pull requests, and guiding contributors.",
      analogy: "The club organiser who keeps things running and welcomes newcomers.",
      where: "Names on reviews and comments. Not every project lists its maintainers formally."
    },
    {
      term: "Merge",
      category: "Working together",
      meaning: "To join the changes from one branch into another, usually from an approved pull request into the main branch.",
      analogy: "Stapling your approved pages into the main binder.",
      where: "The green \u201CMerge pull request\u201D button at the bottom of a pull request\u2019s Conversation tab."
    },
    {
      term: "Merge conflict",
      category: "Making changes",
      meaning: "What happens when two changes touch the same lines and Git cannot decide which version to keep, so you choose.",
      analogy: "Two people editing the same sentence at once: someone has to sit down and combine them by hand.",
      where: "On your computer during a pull or merge. GitHub also offers a \u201CResolve conflicts\u201D button for simple cases."
    },
    {
      term: "Open source",
      category: "Basics",
      meaning: "Software whose code is shared publicly, so anyone can inspect it, learn from it and help improve it under its license.",
      analogy: "A community garden: anyone can help tend it, as long as everyone follows the same rules.",
      where: "Public repositories on GitHub. Check the LICENSE file to see what is allowed."
    },
    {
      term: "Pull",
      category: "Making changes",
      meaning: "Bring the latest changes from GitHub into the copy of the project on your computer.",
      analogy: "Refreshing your copy of a shared document so it matches everyone else\u2019s.",
      where: "Run git pull in your terminal, or use Fetch/Pull in GitHub Desktop."
    },
    {
      term: "Pull request",
      also: "PR",
      category: "Working together",
      meaning: "A request to review and merge the changes from one branch into another.",
      analogy: "Handing your edited pages to an editor with a note: \u201CPlease check these before they go in the book.\u201D",
      where: "The Pull requests tab. Each one has its own Conversation, Commits, Checks and Files changed tabs."
    },
    {
      term: "Push",
      category: "Making changes",
      meaning: "Send commits from your computer to GitHub, so your branch and its changes can be seen online.",
      analogy: "Uploading your finished pages so the rest of the group can read them.",
      where: "Run git push in your terminal, or use the Publish/Sync buttons in GitHub Desktop."
    },
    {
      term: "README",
      category: "Basics",
      meaning: "A file that introduces the project: what it does, how to set it up and how to get involved.",
      analogy: "The \u201CStart here\u201D card that comes with a new board game.",
      where: "Shown below the file list on the Code tab. It is usually named README.md."
    },
    {
      term: "Repository",
      also: "repo",
      category: "Basics",
      meaning: "A project on GitHub: its files and folders, plus the full history of every change.",
      analogy: "A shared project folder that remembers who changed what, and when.",
      where: "Every project page on GitHub, shown near the top as owner/repository-name."
    },
    {
      term: "Review",
      category: "Working together",
      meaning: "Feedback on a pull request from someone who read it: a comment, an approval or a request for changes.",
      analogy: "An editor reading your draft and marking what to keep, fix or improve.",
      where: "The Conversation tab of a pull request. Reviews appear in the timeline and beside \u201CReviewers\u201D."
    }
  ];

  var CATEGORY_TONES = {
    "Basics": "blue",
    "Making changes": "green",
    "Working together": "purple"
  };

  var PIN_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/>' +
    '<circle cx="12" cy="10" r="2.5"/>' +
    "</svg>";

  function init() {
    var searchInput = document.getElementById("glossary-search");
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll("#glossary-filters .filter-chip"));
    var grid = document.getElementById("glossary-grid");
    var statusEl = document.getElementById("glossary-status");
    var resetBtn = document.getElementById("glossary-reset");
    var emptyEl = document.getElementById("glossary-empty");
    var emptyText = document.getElementById("glossary-empty-text");
    var emptyClear = document.getElementById("glossary-empty-clear");

    if (!searchInput || !grid || !statusEl) {
      return;
    }

    var state = { query: "", category: "All" };

    /* Put the number of terms on each filter button. */
    filterButtons.forEach(function (button) {
      var category = button.getAttribute("data-category");
      var count = category === "All"
        ? TERMS.length
        : TERMS.filter(function (term) { return term.category === category; }).length;
      var countEl = button.querySelector(".filter-chip__count");
      if (countEl) {
        countEl.textContent = count;
      }
    });

    function tokensFor(query) {
      return query.toLowerCase().split(/\s+/).filter(function (token) {
        return token.length > 0;
      });
    }

    function matches(term, tokens) {
      if (tokens.length === 0) {
        return true;
      }
      var haystack = [
        term.term,
        term.also || "",
        term.category,
        term.meaning,
        term.analogy,
        term.where
      ].join(" ").toLowerCase();

      return tokens.every(function (token) {
        return haystack.indexOf(token) !== -1;
      });
    }

    function renderCard(term) {
      var tone = CATEGORY_TONES[term.category] || "blue";
      var also = term.also
        ? '<span class="term-card__also">also called ' + term.also + "</span>"
        : "";

      return (
        '<article class="term-card term-card--' + tone + '">' +
          '<div class="term-card__head">' +
            '<h3 class="term-card__term">' + term.term + also + "</h3>" +
            '<span class="term-chip">' + term.category + "</span>" +
          "</div>" +
          '<p class="term-card__meaning">' + term.meaning + "</p>" +
          '<p class="term-card__analogy">' +
            '<span class="term-card__label">Think of it as</span>' + term.analogy +
          "</p>" +
          '<p class="term-card__where">' + PIN_ICON +
            "<span><strong>Where you\u2019ll see it:</strong> " + term.where + "</span>" +
          "</p>" +
        "</article>"
      );
    }

    function statusMessage(count) {
      var total = TERMS.length;
      var query = state.query.trim();

      if (count === 0) {
        return "No terms match your search.";
      }
      if (count === total && !query && state.category === "All") {
        return "Showing all " + total + " terms.";
      }

      var text = "Showing " + count + " of " + total + " terms";
      if (state.category !== "All") {
        text += " in " + state.category;
      }
      if (query) {
        text += " for \u201C" + query + "\u201D";
      }
      return text + ".";
    }

    function emptyMessage() {
      var query = state.query.trim();
      if (query) {
        return (
          "No terms match \u201C" + query + "\u201D" +
          (state.category !== "All" ? " in " + state.category : "") +
          ". Try a shorter word, like \u201Cfork\u201D or \u201Cmerge\u201D."
        );
      }
      return "No terms in this category yet.";
    }

    function syncFilterButtons() {
      filterButtons.forEach(function (button) {
        button.setAttribute(
          "aria-pressed",
          String(button.getAttribute("data-category") === state.category)
        );
      });
    }

    function render() {
      var tokens = tokensFor(state.query);
      var visible = TERMS.filter(function (term) {
        var inCategory = state.category === "All" || term.category === state.category;
        return inCategory && matches(term, tokens);
      });

      grid.innerHTML = visible.map(renderCard).join("");
      grid.hidden = visible.length === 0;

      emptyEl.hidden = visible.length > 0;
      emptyText.textContent = emptyMessage();

      statusEl.textContent = statusMessage(visible.length);
      resetBtn.hidden = !(state.query.trim() !== "" || state.category !== "All");
    }

    function resetAll() {
      state.query = "";
      state.category = "All";
      searchInput.value = "";
      syncFilterButtons();
      render();
      searchInput.focus();
    }

    searchInput.addEventListener("input", function () {
      state.query = searchInput.value;
      render();
    });

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        state.category = button.getAttribute("data-category");
        syncFilterButtons();
        render();
      });
    });

    resetBtn.addEventListener("click", resetAll);
    if (emptyClear) {
      emptyClear.addEventListener("click", resetAll);
    }

    syncFilterButtons();
    render();
  }

  init();
})();
