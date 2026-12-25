# Where the figures come from

Every number, recording and photo on the projects pages is listed here with its source.
"Recorded" means it was copied from an experiment's own output. "Illustrative"
means it was made for the page and supports no research claim.

| Figure | Recorded | Illustrative |
| --- | --- | --- |
| Persona Vectors | Responses, judge scores, means, intervals | Nothing |
| Silent Speech | Sensor signals, lip landmarks, predictions, accuracy | Nothing |
| TaskShift | Similarity (CKA) chart | The room, its route planner and its labels |
| Agentic Network Ops | Telemetry, alerts, diagnoses | The moving request dots |
| DeepMind Calendar Agent | Nothing | The whole simulation |
| Apple Image Validation | Nothing | A static overview of the stages |
| Overhead Movement Alarm Radar | Two project videos, two patent drawings | Nothing |
| CometKitz, Curriculearn | Photos | Nothing |

## Miniatures on `projects.html`

- Persona Vectors: the recorded means and intervals from `data/persona.json`, at the same scale as the full chart.
- Silent Speech: one recorded frame of the 20 lip landmarks, from the word “heart”.
- TaskShift: the illustrated room in its starting arrangement, with the route its planner finds.

## Persona Vectors: `data/persona.json`

- Source: [persona-vectors-decal](https://github.com/arham-siddiqui/persona-vectors-decal) at commit `cf20986` (MIT).
  Files: `replication/test_generations.jsonl`, `analysis/test_by_condition.csv`,
  `analysis/test_per_example.csv`, `selection.json`.
- The project replicates Chen et al., 2025, [Persona Vectors](https://arxiv.org/abs/2507.21509). The method is theirs.
- Model: Qwen2.5-1.5B-Instruct, steered at layer 12. Scores come from a language-model judge.
- Prompt and sample shown: `pv_eval_007` s0, `013` s0, `009` s2, `001` s0, `010` s0.
  The first four were chosen because the score changes. The last scores 0 at every strength.
- One candidate, `017` s2, was left out: the judge scored its +2 response 85, but the text disagrees with the user.

## Silent Speech: `data/silent-speech.json`

- Accuracy: [silent-speech-interpretability](https://github.com/arham-siddiqui/silent-speech-interpretability) at commit `e90829c`,
  strict five-fold evaluation in which neither the encoders nor the classifier saw the test speakers.
  An earlier 78.3% figure used a less strict protocol and is not used here.
- Predictions: `reports/results/true_encoder_cv_predictions.csv`, a local file that is not in the public repository.
  Speaker 6, held out in fold 2. Each prediction averages the speaker's repeated takes of a prompt,
  so it does not belong to the single take on screen.
- Recordings: RVTALL, Ge et al., 2023, [doi:10.6084/m9.figshare.c.6942846.v1](https://doi.org/10.6084/m9.figshare.c.6942846.v1),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  Takes: word14 #1, sentences2 #3, word13 #1, sentences1 #2, vowel5 #1.
- Changes made: cropped, downsampled, smoothed, scaled to 8 bits. No audio, video or face images are published,
  only 20 lip points per frame, two radar maps and the laser envelope.

## TaskShift: `data/taskshift.json`

- Source: [TaskShift](https://github.com/arham-siddiqui/TaskShift) at commit `4a09e65`, `docs/results_report.md`.
- The eight per-seed values come from local run files that are not in the public repository
  (`thor_improved_labels_dinov2_seed_sweep`). Their mean matches the published 0.945.
- The room does not run DINOv2 or any other model. A short route planner in `taskshift.js` produces its labels.

## Agentic Network Ops: `data/netops.json`

- Source: [agentic-network-ops](https://github.com/arham-siddiqui/agentic-network-ops) at commit `98272ea`,
  `site/data/recorded/lab-eval-2026-11-22.json`, run `final-2026-11-22`. First trial of each fault.

## DeepMind Calendar Agent

- The six level names and the general approach come from the report linked on the page.
- The events, thresholds and update weights in `calendar-agent.js` were invented for the page.
  No project code, prompts or user data were used.

## Apple Image Validation: `apple-pipeline.js`

- Drawn from the project's public descriptions only: the earlier version of this site and the resume.
  The project repository is private and was not used.
- It shows stages, not services. The architecture diagram on the earlier site described a
  previous service-level design, so it was not reused.

## Overhead Movement Alarm Radar: `../media/omar/`

- `outdoor-test.mp4` and `early-prototype.mp4` are the project's own videos from the earlier site,
  resized to 960 by 540 with their metadata removed. Nothing was cut or staged.
- The captions were transcribed by software. Unclear speech is left out.
- `cap-drawing.png` is Figure 3 and `mount-drawing.png` is Figure 2 of the provisional patent
  application linked on the page. Only the paper background was removed.
- The account of the testing comes from the team's
  [public journals](https://github.com/orgs/overheadinitiative/repositories).

## Photos: `../media/cometkitz/`, `../media/curriculearn/`

- Originals from the earlier site, resized with their metadata removed. The taped course photo is
  also cropped, which leaves out a student's face.
- Program details come from the [program page](https://wilcox-robotics-team.com/cometkitz/) and the
  [NBC Bay Area feature](https://www.nbcbayarea.com/news/local/bay-area-proud/south-bay-high-school-robotics-team-bringing-sport-to-next-generation/3461924/).

## Numbers in the other descriptions

- Audio, phishing, casting and rodent studies: the paper linked in each dialog.
  The rodent profiles were generated for the study, not observed.
