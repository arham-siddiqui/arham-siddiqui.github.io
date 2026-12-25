const projects = {
  "agentic-network-ops": {
    "title": "Agentic Network Ops",
    "demo": "network-ops",
    "dates": "2026",
    "description": "I built a Docker-based distributed-services lab for investigating infrastructure failures through measured telemetry. Python services, Prometheus, Grafana, and Toxiproxy support controlled CPU pressure, network latency, request timeouts, and worker outages. Read-only tools expose metrics, sanitized logs, and alerts, while a deterministic diagnostic baseline and labelled evaluation pipeline compare incident reports against separate ground truth. An interactive demo supports simulation, recorded runs, and a local live view.\n\nThe replay below shows one recorded trial per fault at six times speed. Only the moving dots are illustrative.",
    "links": [
      [
        "GitHub",
        "https://github.com/arham-siddiqui/agentic-network-ops"
      ],
      [
        "Full demo",
        "https://arham-siddiqui.github.io/agentic-network-ops/"
      ]
    ]
  },
  "apple-image-validation": {
    "title": "Apple Image Validation Backend",
    "demo": "apple-pipeline",
    "dates": "Jan 2026 – May 2026",
    "description": "Built under contract for Apple. The platform checks large image datasets: several models score each image for blur, noise, content and aesthetics, configurable rules filter the results, and a web interface puts images in front of human reviewers. I designed the execution engine, which tracks dependencies between jobs, runs them on asynchronous workers from a message queue, and isolates and retries failures.",
    "links": [
      [
        "GitHub",
        "https://github.com/Generative-AI-at-Berkeley/apple-sp26"
      ]
    ]
  },
  "deepmind-calendar-agent": {
    "title": "Google DeepMind Calendar Agent",
    "demo": "calendar-agent",
    "dates": "Sep 2025 – Mar 2026",
    "description": "Built under contract for Google DeepMind, this Gemini-powered calendar agent adapts its autonomy from user trust signals. A Beta-Binomial estimator and Hybrid LinUCB controller use acceptance, edits, overrides, and uncertainty to move the agent along a constrained six-level autonomy ladder.\n\nYou can try a simplified version below, with made-up events and fixed rules in place of the learned controller.",
    "links": [
      [
        "GitHub",
        "https://github.com/arham-siddiqui/deepmindtrustbandit"
      ],
      [
        "Report",
        "https://drive.google.com/file/d/1IaMvZWYHsVTkg4qxuARYHjinMlAsfYGb/view?usp=sharing"
      ]
    ]
  },
  "bair-llm-reliability": {
    "title": "BAIR Research: LLM Reliability & Behavior",
    "dates": "Sep 2026 – Present",
    "description": "As an undergraduate researcher at Berkeley Artificial Intelligence Research, I build evaluations of how reliable language models are: how confident they are, whether their answers hold up when a prompt is reworded or run again, whether they recover from mistakes, and whether they give in when a user pushes back. The work is ongoing.",
    "links": [
      [
        "BAIR",
        "https://bair.berkeley.edu/"
      ]
    ]
  },
  "curriculearn": {
    "title": "Curriculearn",
    "dates": "Jun 2026",
    "description": "Teachers rarely know where a lesson will lose students until they are teaching it. Curriculearn takes a lesson they already have, splits it into segments, and scores each one for cognitive load, concept flow, retention and engagement. It then rewrites the weak spots and keeps an edit only if the score improves.\n\nThe “brain response” behind those scores is simulated from text embeddings, not measured from students. I built it with two teammates at a Berkeley hackathon.",
    "links": [
      [
        "GitHub",
        "https://github.com/jshaha/Curriculearn-"
      ]
    ]
  },
  "audio-modeling": {
    "title": "Spatial-Temporal Audio Modeling",
    "dates": "2025",
    "description": "Which neural network is best at recognizing the street sounds that matter to a pedestrian who cannot see? I compared five architectures on seven classes from the UrbanSound8K dataset, including car horns, sirens and jackhammers. A hybrid that reads each clip’s spectrum with convolutions and follows it over time with an LSTM did best, at 90.5% accuracy against 81.0% for a plain dense network.",
    "links": [
      [
        "Paper",
        "https://drive.google.com/file/d/1QWZQWzyw2lvL7dsTVzgifarasgnO7Yx-/view"
      ]
    ]
  },
  "omar": {
    "title": "Overhead Movement Alarm Radar",
    "demo": "omar",
    "lead": true,
    "dates": "2021 – 2025",
    "description": "A cane finds what is on the ground. It misses branches and signs at head height, a problem that a blind student at the Hatlen Center described to me and my high school team in 2021. We started building a cap that could warn him.\n\nUltrasonic sensors on the brim watch the path ahead, and a motor inside the cap vibrates on the side where something is close, which leaves his hearing free. We tested it with him over four years. He asked for something less bulky, with less wiring on show, so we rebuilt the second prototype smaller. We later gave devices to more than 50 blind students at the Hatlen Center.",
    "links": [
      [
        "GitHub",
        "https://github.com/orgs/overheadinitiative/repositories"
      ],
      [
        "Patent application (provisional)",
        "https://drive.google.com/file/d/1IsqUJUhZ8AhV0gP2z1cJfP_0TotN7TdU/view?usp=sharing"
      ]
    ]
  },
  "cometkitz": {
    "title": "CometKitz Robotics Kits Program",
    "dates": "Jan 2022 – Jun 2025",
    "description": "A single robotics kit can cost hundreds of dollars, which keeps them out of a lot of public school classrooms. I started CometKitz with my teammates on the Wilcox Robotics Team to change that where we could.\n\nWe designed and printed our own robot chassis, wrote lessons aligned with the Next Generation Science Standards, and adjusted them with teachers in our district. Then we took the kits into two elementary schools, where students programmed the robots, ran them on taped courses and worked out why they went wrong. NBC Bay Area covered the program in February 2024.",
    "links": [
      [
        "Program website",
        "https://wilcox-robotics-team.com/cometkitz/"
      ],
      [
        "NBC Bay Area feature",
        "https://www.nbcbayarea.com/news/local/bay-area-proud/south-bay-high-school-robotics-team-bringing-sport-to-next-generation/3461924/"
      ]
    ]
  },
  "santa-clara-coding-association": {
    "title": "Santa Clara Coding Association",
    "dates": "Mar 2021 – Jun 2025",
    "description": "I founded a citywide, student-led group that ran coding clubs, workshops and hackathons for beginners. We taught Python, Java and computational thinking through hands-on lessons, and reached more than 1,500 students.",
    "links": []
  },
  "bwsi-assistive-navigation": {
    "title": "Assistive Navigation Systems",
    "dates": "Feb 2024 – Aug 2024",
    "description": "StreetSmart is a prototype for pedestrians with visual impairments, built at the MIT Beaver Works Summer Institute. Give it a photo or an audio clip and it recognizes a street sign or a hazard, such as a siren or construction noise, then says what it found out loud. It runs as a Streamlit app.",
    "links": [
      [
        "GitHub",
        "https://github.com/arham-siddiqui/BWSICapstone"
      ]
    ]
  },
  "medical-testing": {
    "title": "Reactionary Effects of Medical Testing on Rodents",
    "dates": "2023",
    "description": "A comparative study of whether a classifier can match a rodent’s reactions after an injection to the drug most likely behind them. With two co-authors, I generated synthetic profiles with 13 features, such as heart rate and white blood cell count, covering the 72 hours after an injection, then compared support vector and nearest-neighbor classifiers on them. Nearest neighbors did much better. Because the data were simulated, the result says nothing yet about real animals.",
    "links": [
      [
        "Paper",
        "https://drive.google.com/file/d/11fWXFii5x58CW5lnXpjaRmcB6PSN2_9P/view?usp=sharing"
      ]
    ]
  },
  "csiro-climate-tech": {
    "title": "USA-Australia Climate Technology MOU",
    "dates": "Jul 2023",
    "description": "Research for a climate technology agreement between the United States and Australia. I looked at where machine learning could help with running power grids, measuring emissions, assessing ESG risk and shaping AI policy, and wrote it up for policy readers rather than engineers.",
    "links": [
      [
        "MOU Document",
        "https://drive.google.com/file/d/1_jiD-_7O4Z4gR_ssvHjP_t0hHEDm2tTn/view?usp=sharing"
      ]
    ]
  },
  "phishing-risk": {
    "title": "Phishing Risk Classification",
    "dates": "2022",
    "description": "A comparison of classifiers that flag phishing sites from features such as the shape of a URL or the age of a domain. On a public UCI dataset of 11,055 sites with 30 features each, a tuned random forest reached 97.1% accuracy, just ahead of an ensemble at 96.7% and nearest neighbors at 95.8%.",
    "links": [
      [
        "Paper",
        "https://drive.google.com/file/d/16oNMado2GaJaP75GkoUNIX9YOVOqHVdo/view?usp=sharing"
      ]
    ]
  },
  "casting-defect": {
    "title": "Casting Defect Detection",
    "dates": "2022",
    "description": "A study of whether a model can inspect metal castings for defects from photographs. I trained logistic regression, a random forest and two small convolutional networks on 7,348 public images. The random forest came out ahead, with an AUC of 98.2% against 89.1% for logistic regression.",
    "links": [
      [
        "Paper",
        "https://drive.google.com/file/d/1WbAatQpwBvLNHQ37LbNRM69TbPMvFCpf/view?usp=sharing"
      ]
    ]
  }
};

const moved = new Set(["persona-vectors", "silent-speech", "taskshift"]);

window.mountProjects = function mountProjects() {
const dialog = document.querySelector("#project-dialog");
if (!dialog) window.portfolioDemos?.mount(document.querySelector("main"));   // A featured project's own page.
if (!dialog || dialog.dataset.bound) return;
dialog.dataset.bound = "true";
const dialogTitle = document.querySelector("#project-dialog-title");
const dialogMeta = document.querySelector("#project-dialog-meta");
const dialogDescription = document.querySelector("#project-dialog-description");
const dialogLinks = document.querySelector("#project-dialog-links");
const dialogDemo = document.querySelector("#project-dialog-demo");
const closeButton = document.querySelector(".project-modal-close");
let lastTrigger = null;

function clearDemo() {
  if (!dialogDemo) return;
  window.portfolioDemos?.unmount(dialogDemo);
  dialogDemo.replaceChildren();
}

function openProject(slug, trigger = null) {
  const project = projects[slug];
  if (!project) return;

  lastTrigger = trigger;
  dialogTitle.textContent = project.title;
  dialogMeta.textContent = project.dates;
  dialogDescription.textContent = project.description;
  dialogLinks.replaceChildren(
    ...project.links.map(([label, href]) => {
      const link = document.createElement("a");
      link.textContent = label;
      link.href = href;
      link.target = "_blank";
      link.rel = "noreferrer";
      return link;
    }),
  );

  clearDemo();
  if (dialogDemo) {
    // Footage leads its dialog; everything else follows the text.
    if (project.lead) dialogDescription.before(dialogDemo);
    else dialogDescription.after(dialogDemo);
    if (project.demo) {
      const host = document.createElement("div");
      host.className = "demo-host";
      host.dataset.demo = project.demo;
      dialogDemo.append(host);
    }
    // Photos wait in a <template>, so none are fetched until a dialog needs them.
    const photos = document.getElementById?.(`photos-${slug}`);
    if (photos) dialogDemo.append(document.importNode(photos.content, true));
  }

  window.history.replaceState(null, "", `#${slug}`);
  if (!dialog.open) dialog.showModal();
  if (project.demo) window.portfolioDemos?.mount(dialogDemo);
  window.requestAnimationFrame(() => dialogTitle.focus({ preventScroll: true }));
}

document.querySelectorAll("[data-project]").forEach((trigger) => {
  trigger.addEventListener("click", () => openProject(trigger.dataset.project, trigger));
});

closeButton.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  clearDemo();
  window.history.replaceState(null, "", window.location.pathname);
  window.requestAnimationFrame(() => lastTrigger?.focus({ preventScroll: true }));
});

clearDemo();   // A cached page may have been captured while a dialog figure was open.

const initialProject = window.location.hash.slice(1);
if (projects[initialProject]) openProject(initialProject);
// Featured projects used to be sections of this page, so their old links lead to the new pages.
else if (moved.has(initialProject)) window.location.replace(`./${initialProject}.html`);
};
window.unmountProjects = () => window.portfolioDemos?.unmount();
window.mountProjects();
