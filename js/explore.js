/* ============================================================
   Git Navigator — explore.js
   Powers the interactive mock repository, the pull request
   tab tour, and the quick quiz on explore.html.
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Explanations shown beside the mock repository ---------- */

  var SECTION_INFO = {
    code: {
      tone: "blue",
      badge: "Where you edit files",
      title: "Code",
      what: "Code is the project\u2019s shared folder. Every file in the repository lives here: the README, the website pages, the images, all of it.",
      when: "Use it when you want to read the project\u2019s files, check the README, or change something yourself.",
      can: [
        "Open any file by clicking its name.",
        "Edit a file with the pencil icon (GitHub calls this \u201CEdit this file\u201D), or add a new one with \u201CAdd file\u201D.",
        "Switch branches with the dropdown that currently says \u201Cmain\u201D."
      ],
      analogy: "a shared folder for the whole project, with a note on every change showing who edited it and when.",
      tip: "You can\u2019t break the project from here. GitHub asks you to propose your change first, and nothing changes for the project until a maintainer reviews and merges it."
    },

    issues: {
      tone: "green",
      badge: "Where tasks live",
      title: "Issues",
      what: "Issues are the project\u2019s to-do list. Each issue is a bug to fix, a feature to add or a question to answer, and anyone can open one.",
      when: "Use it when you find something wrong, have an idea for the project, or want to find a task to work on.",
      can: [
        "Open an issue to report a bug or suggest an idea.",
        "Comment on an issue to ask a question or say you\u2019d like to work on it.",
        "Filter by labels such as \u201Cgood first issue\u201D or \u201Cbug\u201D to find a task that suits you."
      ],
      analogy: "a noticeboard of sticky notes showing what needs doing, who is doing it and how it\u2019s going.",
      tip: "Looking for a first contribution? Filter issues by the label \u201Cgood first issue\u201D, then leave a comment to say you\u2019d like to take one on, so nobody else starts the same task."
    },

    "pull-requests": {
      tone: "purple",
      badge: "Where changes are reviewed",
      title: "Pull requests",
      what: "A pull request (often shortened to PR) is how you say: \u201CHere are the changes I made. Please review them.\u201D It shows what changed and gives the project\u2019s maintainers a place to discuss and accept it.",
      when: "Use it after you have edited a file or made commits, when you want your change to become part of the project.",
      can: [
        "Open a pull request that asks to merge your branch into the project\u2019s main branch.",
        "Talk with reviewers in the Conversation tab.",
        "Check your commits, automatic tests and changed files in the other tabs."
      ],
      analogy: "a \u201Cplease review my work\u201D folder that stays open until a maintainer merges or closes it.",
      tip: "You never need a second pull request for a fix. Add another commit to the same branch and the pull request updates itself. Part 2 below shows exactly where to look."
    },

    actions: {
      tone: "orange",
      badge: "Where automation runs",
      title: "Actions",
      what: "Actions are automatic jobs, called workflows, that the project has set up to run for you \u2014 like testing code when someone opens a pull request, or publishing the website when changes are merged.",
      when: "Use it when you want to see what ran, why it ran and whether it passed. If a test on your pull request is failing, the details behind it live here.",
      can: [
        "See a history of every workflow run and whether it passed, failed or is still running.",
        "Click a run to read its logs and find out what went wrong.",
        "See what triggered a run, such as a new pull request or a push to main."
      ],
      analogy: "a team of robots that quietly test and ship the project while people sleep.",
      tip: "You don\u2019t need to set up Actions to contribute. But if a check fails on your pull request, open the run, read the log, fix the problem on the same branch \u2014 and it runs again by itself."
    }
  };

  /* ---------- Explanations for the four tabs inside a pull request ---------- */

  var PR_TAB_INFO = {
    conversation: {
      tone: "purple",
      badge: "PR tab 1 of 4 \u00B7 The discussion",
      title: "Conversation",
      what: "Conversation is the main page of a pull request. It holds the description you wrote, every comment from reviewers, and a timeline of what has happened so far: commits added, checks run, reviews given.",
      when: "It\u2019s the first tab you\u2019ll read and the one you\u2019ll come back to. Whenever someone comments on or reviews your work, the message appears here.",
      can: [
        "Read feedback from reviewers and reply to it.",
        "Follow the timeline to see new commits, review decisions and check results.",
        "Re-request a review once you have made the requested changes."
      ],
      analogy: "a group chat and an activity log for your change, all on one page.",
      tip: "If a reviewer asks \u201CCould you change X?\u201D, fix it on the same branch and mention it in a reply here. Reviewers get a notice that you have pushed new commits."
    },

    commits: {
      tone: "purple",
      badge: "PR tab 2 of 4 \u00B7 The save points",
      title: "Commits",
      what: "Commits lists every save point included in this pull request, newest first. Each line shows the commit message, who made it, when, and a short ID such as 8f3c2a1.",
      when: "Use it to check exactly which changes are in your pull request \u2014 especially after you add a new one.",
      can: [
        "Click a commit message to see the exact changes made in that commit.",
        "Check that your latest change has arrived: it appears at the top of the list.",
        "Copy a commit\u2019s short ID when someone asks for it."
      ],
      analogy: "a table of contents for your changes, where each commit is one chapter with a title you wrote.",
      tip: "After you edit a file on the same branch, come back here. If your new commit is listed, your pull request has picked it up."
    },

    checks: {
      tone: "purple",
      badge: "PR tab 3 of 4 \u00B7 The automatic tests",
      title: "Checks",
      what: "Checks are automatic tests that run on your changes, set up by the project. You might see \u201CRun tests\u201D, \u201CCheck links\u201D or \u201CPreview build\u201D. Each one reports whether it passed, failed or is still running.",
      when: "Use it when your pull request shows a yellow dot or a red X. Not every project has checks, so this tab may not appear at all.",
      can: [
        "See at a glance what passed (green tick), failed (red X) or is still running (yellow dot).",
        "Click \u201CDetails\u201D next to a failed check to read what went wrong.",
        "Fix the problem, commit to the same branch, and the checks run again by themselves."
      ],
      analogy: "a spell-check and a fire drill for your change, run before a human takes a proper look.",
      tip: "A red check is normal, not a rejection. Read the Details page, fix what it points to, and add the fix to the same branch. If you\u2019re stuck, ask in Conversation."
    },

    "files-changed": {
      tone: "purple",
      badge: "PR tab 4 of 4 \u00B7 The before and after",
      title: "Files changed",
      what: "Files changed shows the actual difference your pull request makes, file by file. Removed lines appear in red, added lines in green, and unchanged lines stay grey for context.",
      when: "Use it before asking for review, or after getting feedback, to double-check exactly what you are changing.",
      can: [
        "Jump to a file with the list on the left (or the dropdown on a small screen).",
        "Read the green and red lines to see what was added, removed or edited.",
        "Hover over a line and click the blue + to leave a comment about that line.",
        "Tick \u201CViewed\u201D on a file once you have checked it, to keep your place."
      ],
      analogy: "Track Changes in a document, colour-coded so you can see exactly what moved.",
      tip: "If a reviewer asks for a small tweak, you don\u2019t need a new pull request. Change the file on the same branch and the update shows up here by itself."
    }
  };

  /* ---------- Render the explanation card ---------- */

  function renderInfo(info) {
    var bullets = info.can
      .map(function (item) {
        return "<li>" + item + "</li>";
      })
      .join("");

    return (
      '<p class="explain-card__badge explain-card__badge--' + info.tone + '">' + info.badge + "</p>" +
      '<h3 class="explain-card__title">' + info.title + "</h3>" +
      '<p class="explain-card__what">' + info.what + "</p>" +
      '<div class="explain-block"><h4>When you\u2019ll use it</h4><p>' + info.when + "</p></div>" +
      '<div class="explain-block"><h4>What you can do there</h4><ul class="explain-list">' + bullets + "</ul></div>" +
      '<p class="explain-analogy"><span class="explain-analogy__label">Think of it as</span>' + info.analogy + "</p>" +
      '<p class="explain-tip"><strong>Beginner tip:</strong> ' + info.tip + "</p>"
    );
  }

  /* ---------- Accessible tabs (mouse, touch and keyboard) ---------- */

  function setupTabs(tablist, infoMap, explainEl) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));

    function select(name, options) {
      var moveFocus = options && options.focus;

      tabs.forEach(function (tab) {
        var isSelected = tab.getAttribute("data-tab") === name;
        tab.setAttribute("aria-selected", String(isSelected));
        tab.tabIndex = isSelected ? 0 : -1;

        var panel = document.getElementById(tab.getAttribute("aria-controls"));
        if (panel) {
          panel.hidden = !isSelected;
        }
        if (isSelected && moveFocus) {
          tab.focus();
        }
      });

      if (infoMap && explainEl) {
        explainEl.innerHTML = renderInfo(infoMap[name]);
      }
    }

    tablist.addEventListener("click", function (event) {
      var tab = event.target.closest('[role="tab"]');
      if (!tab || !tablist.contains(tab)) {
        return;
      }
      select(tab.getAttribute("data-tab"));
    });

    tablist.addEventListener("keydown", function (event) {
      var current = event.target.closest('[role="tab"]');
      if (!current) {
        return;
      }

      var index = tabs.indexOf(current);
      var next = null;

      if (event.key === "ArrowRight") {
        next = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft") {
        next = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = tabs.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      select(tabs[next].getAttribute("data-tab"), { focus: true });
    });

    var initial = tabs.filter(function (tab) {
      return tab.getAttribute("aria-selected") === "true";
    })[0] || tabs[0];

    select(initial.getAttribute("data-tab"));

    return { select: select };
  }

  var sectionTabs = document.getElementById("section-tablist");
  var sectionExplain = document.getElementById("section-explain");
  var mainExplorer = null;

  if (sectionTabs && sectionExplain) {
    mainExplorer = setupTabs(sectionTabs, SECTION_INFO, sectionExplain);
  }

  var prTabs = document.getElementById("pr-tablist");
  var prExplain = document.getElementById("pr-explain");

  if (prTabs && prExplain) {
    setupTabs(prTabs, PR_TAB_INFO, prExplain);
  }

  /* ---------- Deep links such as explore.html#pull-requests ---------- */

  if (mainExplorer) {
    var HASH_TO_TAB = {
      "#code": "code",
      "#issues": "issues",
      "#pull-requests": "pull-requests",
      "#actions": "actions"
    };

    var openFromHash = function () {
      var name = HASH_TO_TAB[window.location.hash];
      if (!name) {
        return;
      }
      mainExplorer.select(name);

      var explorer = document.getElementById("explorer");
      if (explorer) {
        explorer.scrollIntoView({ block: "start" });
      }
    };

    window.addEventListener("hashchange", openFromHash);
    openFromHash();
  }

  /* ---------- Quick quiz ---------- */

  var QUIZ = [
    {
      question: "You spot a typo in a file and want to fix it yourself. Where do you go?",
      options: ["Issues", "Code", "Actions"],
      answer: 1,
      explain: "Code holds the project\u2019s files. Open the file, click the pencil icon, make your edit and propose the change."
    },
    {
      question: "You found a bug but don\u2019t have a fix yet. Where do you tell the project about it?",
      options: ["Pull requests", "Actions", "Issues"],
      answer: 2,
      explain: "Issues are the project\u2019s to-do list. Opening one lets the maintainers and other contributors know about the bug."
    },
    {
      question: "You have made your edit and want the project to review it before accepting it. Where does your change go?",
      options: ["Pull requests", "Commits", "Settings"],
      answer: 0,
      explain: "A pull request says, \u201CHere are my changes, please review them.\u201D It is also where the conversation with reviewers happens."
    },
    {
      question: "A reviewer left you a comment and you want to read it and reply. Which pull request tab do you open?",
      options: ["Commits", "Checks", "Conversation"],
      answer: 2,
      explain: "Conversation is the discussion page of a pull request. Reviewer comments, your replies and the timeline all live there."
    }
  ];

  function initQuiz() {
    var root = document.getElementById("quiz-app");
    if (!root) {
      return;
    }

    var answers = QUIZ.map(function () {
      return null;
    });

    function render() {
      var answered = 0;
      var correct = 0;
      var html = '<ol class="quiz__list">';

      QUIZ.forEach(function (item, qIndex) {
        var chosen = answers[qIndex];
        var isAnswered = chosen !== null;

        if (isAnswered) {
          answered += 1;
          if (chosen === item.answer) {
            correct += 1;
          }
        }

        html += '<li class="quiz__item">';
        html += '<p class="quiz__number">Question ' + (qIndex + 1) + " of " + QUIZ.length + "</p>";
        html += '<h3 class="quiz__question">' + item.question + "</h3>";
        html += '<div class="quiz__options">';

        item.options.forEach(function (option, oIndex) {
          var classes = "quiz__option";
          var mark = "";

          if (isAnswered) {
            if (oIndex === item.answer) {
              classes += " is-correct";
              mark = '<span class="quiz__mark" aria-hidden="true">\u2713</span>';
            } else if (oIndex === chosen) {
              classes += " is-wrong";
              mark = '<span class="quiz__mark" aria-hidden="true">\u2715</span>';
            }
          }

          html +=
            '<button class="' + classes + '" type="button" data-q="' + qIndex + '" data-o="' + oIndex + '"' +
            (isAnswered ? " disabled" : "") + ">" +
            "<span>" + option + "</span>" + mark +
            "</button>";
        });

        html += "</div>";

        if (isAnswered) {
          var isRight = chosen === item.answer;
          html +=
            '<p class="quiz__feedback" tabindex="-1" data-q="' + qIndex + '">' +
            (isRight
              ? "<strong>Correct!</strong> "
              : "<strong>Not quite.</strong> The answer is \u201C" + item.options[item.answer] + "\u201D. ") +
            item.explain +
            "</p>";
        }

        html += "</li>";
      });

      html += "</ol>";

      if (answered > 0) {
        var message = "<strong>" + correct + " of " + QUIZ.length + "</strong> correct";
        if (answered === QUIZ.length) {
          message += correct === QUIZ.length
            ? " \u2014 a perfect score! You\u2019re ready to explore real repositories."
            : " \u2014 nice work. Read the notes above and you\u2019re set.";
        } else {
          message += " so far.";
        }

        html +=
          '<div class="quiz__score" aria-live="polite">' +
          "<p>" + message + "</p>" +
          '<button class="btn btn--secondary btn--small" type="button" id="quiz-reset">Start over</button>' +
          "</div>";
      }

      root.innerHTML = html;
    }

    root.addEventListener("click", function (event) {
      var option = event.target.closest(".quiz__option");

      if (option) {
        var q = Number(option.getAttribute("data-q"));
        var o = Number(option.getAttribute("data-o"));

        if (answers[q] === null) {
          answers[q] = o;
          render();

          var feedback = root.querySelector('.quiz__feedback[data-q="' + q + '"]');
          if (feedback) {
            feedback.focus({ preventScroll: false });
          }
        }
        return;
      }

      if (event.target.closest("#quiz-reset")) {
        answers = QUIZ.map(function () {
          return null;
        });
        render();

        var firstOption = root.querySelector(".quiz__option");
        if (firstOption) {
          firstOption.focus();
        }
      }
    });

    render();
  }

  initQuiz();
})();
