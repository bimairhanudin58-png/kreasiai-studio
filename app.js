const form = document.querySelector("#videoForm");
const ideaInput = document.querySelector("#idea");
const resultPanel = document.querySelector("#resultPanel");
const storyboard = document.querySelector("#storyboard");
const resultTitle = document.querySelector("#resultTitle");
const resultMeta = document.querySelector("#resultMeta");
const copyButton = document.querySelector("#copyResult");

const scenes = [
  { title: "Pembuka yang menarik", description: (idea) => `Buka dengan visual yang kuat dan pertanyaan pemancing tentang “${idea}”. Bangun rasa penasaran penonton.` },
  { title: "Pengenalan cerita", description: (idea) => `Perkenalkan latar, tokoh, dan konteks utama dari ${idea}. Gunakan narasi singkat agar mudah dipahami.` },
  { title: "Konflik atau inti pembahasan", description: (idea) => `Tampilkan tantangan, fakta penting, atau momen utama dalam ${idea}. Variasikan sudut kamera dan ritme adegan.` },
  { title: "Puncak cerita", description: (idea) => `Sorot bagian paling menarik dari ${idea} dengan visual dramatis, musik yang membangun emosi, dan narasi yang kuat.` },
  { title: "Penutup dan pesan", description: (idea) => `Akhiri ${idea} dengan rangkuman atau pesan utama, lalu tampilkan ajakan untuk menyukai dan mengikuti kanal.` },
  { title: "Outro", description: () => "Tampilkan judul kanal, identitas visual, dan transisi akhir yang rapi." }
];

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const idea = ideaInput.value.trim();
  if (!idea) return;

  const style = document.querySelector("#style").value;
  const ratio = document.querySelector("#ratio").value;
  const duration = document.querySelector("#duration").value;

  resultTitle.textContent = `Storyboard: ${idea.length > 52 ? idea.slice(0, 52) + "…" : idea}`;
  resultMeta.innerHTML = [style, ratio, duration, "Bahasa Indonesia"].map((item) => `<span class="meta-chip">${escapeHtml(item)}</span>`).join("");
  storyboard.innerHTML = scenes.map((scene, index) => `
    <article class="scene-card">
      <small>ADEGAN 0${index + 1}</small>
      <h4>${scene.title}</h4>
      <p>${escapeHtml(scene.description(idea))}</p>
    </article>
  `).join("");
  resultPanel.hidden = false;
  resultPanel.scrollIntoView({ behavior: "smooth", block: "start" });
});

copyButton.addEventListener("click", async () => {
  const text = [
    resultTitle.textContent,
    resultMeta.innerText,
    ...Array.from(storyboard.querySelectorAll(".scene-card")).map((card) => `${card.querySelector("small").textContent} — ${card.querySelector("h4").textContent}\n${card.querySelector("p").textContent}`)
  ].join("\n\n");
  try {
    await navigator.clipboard.writeText(text);
    copyButton.textContent = "Tersalin ✓";
    setTimeout(() => { copyButton.textContent = "Salin konsep ⧉"; }, 1800);
  } catch {
    copyButton.textContent = "Gagal menyalin";
  }
});

document.querySelectorAll(".template-card").forEach((card) => {
  card.addEventListener("click", () => {
    ideaInput.value = card.dataset.prompt;
    ideaInput.focus();
    document.querySelector("#buat-video").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelector("#menuToggle").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("open");
});
document.querySelectorAll(".nav-item").forEach((link) => {
  link.addEventListener("click", () => document.querySelector("#sidebar").classList.remove("open"));
});