// Every internal note in one of five groups. so the whole of the feedback can be read at a glance.
// A test checks that each note is counted once.
import { KIND, NOTES } from "./story";

export const THEMES: { title: string; line: string; notes: string[] }[] = [
  { title: "Catches more scams", line: "Passwords and codes. other languages and countries. and fewer false alarms.", notes: ["@bimo v3.72.1", "@lyx v2.1.1", "@elodie v2.2.0", "@conrs v2.3.0", "@taiga v3.2.1", "@yeluo v3.16.8", "@rafatsayed180 v3.19.8", "@josedelbanks v3.27.0"] },
  { title: "A clear answer and next step", line: "How sure the Elf is. what to do first. the score and the working.", notes: ["@duc-34 v3.66.0", "@hanmilton v3.72.1", "@mungyu6 v3.72.1", "@normanarchibald v3.71.0", "@eliot v3.68.0", "@ailook1979 v3.67.1", "@oned v3.63.0", "@chaol2562 v3.41.0", "@tsai-qd v3.43.0", "@shenrui20071026 v3.45.0", "@lix-7 v3.5.8", "@duc-34 v3.12.0", "@amanshah0844 v3.15.1", "@syahberry77 v3.19.0", "@duc-34 v3.24.0", "@ul7ragamer v3.25.0", "@rexchen1126 v3.30.1", "@w1281683192 v3.59.0", "@joy v3.60.0", "@ilgassq v3.62.0"] },
  { title: "Shorter and calmer", line: "One picker. the paste box first. Calm view and a short result.", notes: ["@unisong v3.31.0", "@xulq002 v3.47.0", "@elias v3.50.0", "@aratagandesblood v3.61.0", "@aratagandesblood v3.61.0", "@talos-ii v3.51.0", "@mrx960626 v3.9.0", "@s755102 v3.13.0", "@wang-5 v3.19.0", "@tarwin v3.19.0", "@lyj3178436141 v3.19.3", "@mauribntz v3.19.6", "@jammyverse v3.28.0"] },
  { title: "Easy to report and share", line: "One tap to report. to copy for family and to send a warning.", notes: ["@dlong v3.13.0", "@duc-34 v3.23.0", "@liu-5 v3.26.0"] },
  { title: "Bugs fixed", line: "A wrong count. a cut off warning and a lost first tap.", notes: ["@plucky-koala v3.35.0", "@li-ning v3.19.4", "@wenfeng v3.19.5", "@adams v3.19.7"] },
];

export const KIND_NAMES = KIND.map((k) => k.who);
export const TOTAL_NOTES = NOTES.filter((n) => n.part === "builder").length + KIND.length;
