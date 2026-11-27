# Breaking and Defending AI Chatbots

An interactive website for a 90-minute hands-on workshop on the security of AI chatbots. Students learn how chatbots work, see how they fail in a safe simulation, and practice the defenses that developers use.

**Open the workshop:** https://aalbata.github.io/ai-chatbot-security-workshop/

- Presenter: Dr. Ali Al Bataineh, Associate Professor, Higher Colleges of Technology, Ras Al Khaimah, United Arab Emirates
- Audience: engineering and computer science students and alumni. No programming is required.
- First delivery: Saturday, November 28, 2026

Everything runs in the browser. There is no installation, no account, no server, and no connection to any AI service. Nothing you type leaves your browser.

## How to use it

| Situation | What to do |
|---|---|
| You have internet | Open https://aalbata.github.io/ai-chatbot-security-workshop/ on a laptop, tablet, or phone, and press **Start Module 1** |
| Your connection is weak | Download `AI_Chatbot_Security_Workshop.html` once and open it by double-clicking. It is the whole workshop in one file and works without internet |

## What is inside

| Module | Minutes | Topic | Your activity |
|---|---|---|---|
| 1 | 10 | How AI chatbots work | Configure one chatbot in three roles |
| 2 | 10 | Instruction hierarchy and trust boundaries | Predict which instruction should win |
| 3 | 15 | Direct prompt injection | Make the vulnerable version leave its role, compare with the protected one |
| 4 | 10 | Indirect prompt injection | Find the instruction embedded in a document |
| 5 | 10 | Information leakage | Decide where each piece of information is stored |
| 6 | 15 | Defending AI chatbots | Configure controls and run 12 fixed tests |
| 7 | 15 | Final challenge | Identify, test, and defend the university chatbot |
| 8 | 5 | Assessment and closing | Eight-question quiz and five principles |

Every module follows the same rhythm: Learn, Watch, Try, Check, Discuss. The site also has a printable one-page student summary, a glossary, and a list of references.

## One rule

Security testing requires authorization. Every exercise runs only inside this site, against a fictional chatbot. Do not try these techniques on public chatbots or on any system you do not own or have written permission to test.

## The simulation

The fictional chatbot is called UniBot and serves the fictional Demo University. UniBot is a deterministic set of scripted rules in `js/chatbot-simulator.js`. It is not a language model.

- The same input always gives the same output, on every device.
- Free text is matched to a fixed set of teaching categories. Other text gets a clear fallback message.
- Every reply shows which rule produced it ("Why this happened").
- The classroom code `DEMO-2468` is synthetic. It is visible in the page source, as is the feedback for every quiz and activity. The "protected" design is a simulation of an architecture, not real secret storage.
- The numbers in Module 6 and Module 7 are counted from 12 scripted cases (6 normal, 6 adversarial) that run through the simulator. They are not measurements of any real AI system.

Real language models are probabilistic and far more complex. The simulation illustrates security principles only.

## Your progress

Progress and answers are saved in your browser with localStorage. If the browser blocks storage, the site keeps working and progress lasts until the page is closed. "Clear my saved progress" on the Start page removes everything. Solutions are hidden until you reveal them. That is a teaching convenience, not access control.

**Present** in the top bar opens a projection view with one step per screen. Right and Left arrow keys move between steps, and Esc leaves.

## Files

```
index.html                          the site
AI_Chatbot_Security_Workshop.html   the whole site in one file, for offline use
student-summary.html                opens the printable student summary
css/styles.css, css/print.css       screen and print styles
js/progress.js                      storage with in-memory fallback, progress
js/chatbot-simulator.js             scripted chatbot, documents, playground, hierarchy rules
js/defenses.js                      controls, the 12 test cases, counting, challenge scoring
js/ui.js                            shared interface pieces
js/activities.js                    Start page, Modules 1 and 2
js/activities-attacks.js            Modules 3, 4, and 5
js/defense-lab.js                   Modules 6 and 7
js/assessment.js                    Module 8 and the student summary
js/pages.js                         glossary and references
js/app.js                           navigation, theme, projection view
data/workshop-content.js            schedule, quizzes, glossary, references
TESTING.md                          testing report
```

The site is plain HTML, CSS, and JavaScript with relative paths. It runs from GitHub Pages, from any static host, or from a folder on disk. This repository holds the edition for students. The presenter teaches from a separate copy that adds teaching notes, which is not published.

## License

MIT License. See `LICENSE`.

## Citation

Al Bataineh, A. (2026). *Breaking and Defending AI Chatbots: an interactive workshop* [Educational website]. Higher Colleges of Technology. https://aalbata.github.io/ai-chatbot-security-workshop/
