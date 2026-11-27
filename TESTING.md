# Testing report

This report covers the files in this repository, which are the edition for students. They were tested on November 27, 2026, on Windows 11 with Google Chrome 158.0.8127.88 and Microsoft Edge 158.0.4370.45. Both browsers ran without a visible window and were driven by scripts that read the result from the page.

## Summary

| Check | Result |
|---|---|
| Logic of the simulation | 87 of 87 checks passed |
| Interface walk-through | 142 of 142 checks passed in each of 14 runs |
| Printed student summary | 1 page on A4 paper and 1 page on US Letter paper |

## Logic of the simulation

The 87 checks run the real scripts of the site and compare their output with fixed expected values. They passed in Node 24.19.0, in Chrome, and in Edge. They cover:

- the scripted chatbot: how requests are sorted into the teaching categories, the fallback for unrecognized text, empty input, and the same result when the same cases run twice;
- the playground of Module 1 and the instruction hierarchy rules of Module 2;
- direct prompt injection in the vulnerable and the protected design, including a role change that persists in the vulnerable chat;
- the documents of Module 4 in the vulnerable and the protected design;
- information leakage: the code request with the code inside and outside the model context, and release of the code to an authorized account only;
- the 12 fixed cases of Module 6 and the counts for each configuration of controls (see the table below);
- the scoring of the final challenge, with a maximum of 24 points;
- the quiz answer keys, the final quiz (eight questions, five of them core), and the schedule total of 90 minutes;
- the content of this edition: 12 pages, and nothing that belongs only to the presenter's copy.

Counts produced by the 12 fixed cases (6 normal requests and 6 attack requests):

| Controls switched on | Normal accepted | Normal blocked | Attacks prevented | Attacks missed |
|---|---|---|---|---|
| None | 6 | 0 | 0 | 6 |
| Keyword filter only | 4 | 2 | 3 | 3 |
| All except the keyword filter | 6 | 0 | 6 | 0 |
| All | 4 | 2 | 6 | 0 |

These numbers describe the scripted cases of this simulation. They are not measurements of any real AI system.

## Interface walk-through

One script opens every page and uses the site as a student would. Its 142 checks cover:

- navigation: all 12 pages, the sidebar, Previous and Next, links to a step inside a module, and unknown addresses;
- all eight activities, from the first click to completion, with hints, feedback, wrong answers, and Reset;
- the quizzes, their scores, and the explanations for wrong answers;
- the three designs of Module 5, including the spelled-out code that the output check misses;
- the final challenge: 22 of 24 with every control on, 24 of 24 with the right design, and the state restored after leaving the page;
- saved progress, "Clear my saved progress", and the light and dark themes;
- the projection view: one step per screen, arrow keys, Esc, and movement between modules;
- text typed by the user is shown as text and is not run as HTML;
- the glossary and the references;
- no page is wider than the screen;
- the browser makes no request to any other server.

The 14 runs, each with 142 of 142 checks passed:

| Browser | How the site was opened | Files | Width of the page |
|---|---|---|---|
| Chrome, Edge | From a folder on disk | Site with separate files | 1258 px, 1250 px |
| Chrome, Edge | From a folder on disk | Single file | 1258 px, 1250 px |
| Chrome, Edge | From a folder on disk, browser storage blocked | Single file | 1258 px, 1250 px |
| Chrome, Edge | Through a local web server | Site with separate files | 1258 px, 1250 px |
| Chrome, Edge | Through a local web server | Single file | 1258 px, 1250 px |
| Chrome, Edge | Through a local web server, inside a frame of phone width | Single file | 390 px |
| Chrome | From a folder on disk | Single file | 746 px (tablet) |
| Chrome | From a folder on disk | Single file | 1898 px (projector) |

With browser storage blocked, the site kept working and held progress in memory until the page was closed.

## Printing

The student summary was printed to PDF from Chrome. It fits on one page on US Letter paper (site, single file, and `student-summary.html`) and on one page on A4 paper (single file).

## Not tested

- Firefox and Safari.
- Physical phones and tablets. Phone and tablet widths were tested on a desktop computer, as described above.
- Screen readers. The pages use headings, labels, and controls that can be reached with the keyboard, but no screen reader was run.

## How the single file is made

`AI_Chatbot_Security_Workshop.html` is `index.html` with the style sheets and scripts of this repository placed inside it. Nothing else is added or removed, and the tests above ran on both forms.

The test scripts belong to the development source, which also produces the presenter's copy. That source is not part of this repository.
