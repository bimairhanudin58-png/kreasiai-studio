const form = document.querySelector("#videoForm");
const ideaInput = document.querySelector("#idea");
const resultPanel = document.querySelector("#hasil");
const storyboard = document.querySelector("#storyboard");
const promptList = document.querySelector("#promptList");
const resultTitle = document.querySelector("#resultTitle");
const resultMeta = document.querySelector("#resultMeta");
const scriptText = document.querySelector("#scriptText");
const voiceText = document.querySelector("#voiceText");
let currentProject = null;

const sceneBlueprints = [
  ["Hook / Pembuka", "Buka dengan pertanyaan atau gambaran paling menarik untuk membuat penonton penasaran."],
  ["Pengenalan", "Kenalkan topik, latar, dan konteks utama dengan informasi yang mudah dipahami."],
  ["Perjalanan cerita", "Jelaskan perkembangan peristiwa secara runtut. Gunakan detail visual yang membantu penonton membayangkan cerita."],
  ["Konflik / Momen utama", "Sorot tantangan, perubahan, atau fakta paling penting. Bangun ketegangan secara bertahap."],
  ["Puncak cerita", "Tampilkan momen paling berkesan dengan narasi kuat dan visual yang dramatis."],
  ["Kesimpulan & ajakan", "Rangkum pesan utama dan tutup dengan ajakan yang sesuai untuk kanal video."]
];

function safe(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
}
function makeProject() {
  const idea = ideaInput.value.trim();
  const style = document.querySelector("#style").value;
  const ratio = document.querySelector("#ratio").value;
  const duration = document.querySelector("#duration").value;
  const tone = document.querySelector("#tone").value;
  const audience = document.querySelector("#audience").value;
  const language = document.querySelector("#language").value;
  const scenes = sceneBlueprints.map(([title, guidance], index) => ({
    number:index + 1,
    title,
    narration: `${guidance} Fokus pembahasan: ${idea}.`,
    visualPrompt: `A ${style} style scene illustrating ${idea}, scene ${index + 1}: ${title.toLowerCase()}. ${tone} mood, expressive composition, detailed environment, consistent visual design, cinematic lighting, no text, aspect ratio ${ratio}.`
  }));
  const intro = `Pernahkah kamu ingin mengetahui lebih jauh tentang ${idea}? Mari kita ikuti ceritanya bersama.`;
  const body = scenes.map((s) => `${s.title.toUpperCase()}\n${s.narration}`).join("\n\n");
  const outro = `Itulah rangkaian cerita tentang ${idea}. Semoga video ini memberi wawasan baru. Jika kamu menyukainya, jangan lupa dukung kanal ini dengan menyukai dan mengikuti untuk cerita berikutnya.`;
  const script = `${idea.toUpperCase()}\n\nPEMBUKA\n${intro}\n\n${body}\n\nPENUTUP\n${outro}`;
  return {title:idea, style, ratio, duration, tone, audience, language, script, voiceover:`${intro}\n\n${scenes.map(s=>s.narration).join("\n\n")}\n\n${outro}`, scenes, createdAt:new Date().toISOString()};
}
function renderProject(project) {
  currentProject = project;
  resultTitle.textContent = project.title;
  resultMeta.innerHTML = [project.style, project.ratio, project.duration, project.tone, project.audience, project.language].map(v=>`<span class="meta-chip">${safe(v)}</span>`).join("");
  scriptText.value = project.script;
  voiceText.value = project.voiceover;
  storyboard.innerHTML = project.scenes.map((scene) => `
    <article class="scene-card" data-scene="${scene.number}">
      <small>ADEGAN 0${scene.number}</small><h4>${safe(scene.title)}</h4>
      <textarea class="scene-narration" aria-label="Narasi adegan ${scene.number}">${safe(scene.narration)}</textarea>
    </article>`).join("");
  promptList.innerHTML = project.scenes.map((scene) => `
    <article class="prompt-item"><b>ADEGAN 0${scene.number} · ${safe(scene.title)}</b><p>${safe(scene.visualPrompt)}</p></article>`).join("");
  resultPanel.hidden = false;
}
async function makeProjectWithBackend() {
  const localProject = makeProject();
  // Saat frontend dijalankan lewat backend Node.js, gunakan endpoint demo.
  // Jika dibuka langsung sebagai file lokal atau server API tidak tersedia,
  // tetap gunakan generator lokal agar prototype tidak rusak.
  if (location.protocol === "file:") return localProject;

  const payload = {
    topic: ideaInput.value.trim(),
    style: document.querySelector("#style").value,
    ratio: document.querySelector("#ratio").value,
    duration: document.querySelector("#duration").value,
    tone: document.querySelector("#tone").value,
    audience: document.querySelector("#audience").value,
    language: document.querySelector("#language").value
  };

  try {
    const [scriptResponse, storyboardResponse] = await Promise.all([
      fetch("/api/generate/script", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify(payload)
      }),
      fetch("/api/generate/storyboard", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify(payload)
      })
    ]);
    if (!scriptResponse.ok || !storyboardResponse.ok) throw new Error("API demo tidak tersedia.");
    const scriptData = await scriptResponse.json();
    const storyboardData = await storyboardResponse.json();
    return {
      ...localProject,
      script: scriptData.script,
      voiceover: scriptData.voiceover,
      scenes: storyboardData.scenes,
      generationMode: "demo",
      generationNotice: scriptData.notice
    };
  } catch (error) {
    console.warn("Backend demo tidak terhubung; memakai generator lokal.", error);
    return localProject;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!ideaInput.value.trim()) return;
  const submitButton = form.querySelector('button[type="submit"]');
  const originalLabel = submitButton.textContent;
  submitButton.disabled = true;
  submitButton.textContent = "Menyusun draft...";
  try {
    const project = await makeProjectWithBackend();
    renderProject(project);
    if (project.generationMode === "demo") {
      const note = document.querySelector(".result-heading");
      if (note && !document.querySelector("#demoModeNotice")) {
        const info = document.createElement("p");
        info.id = "demoModeNotice";
        info.className = "demo-note";
        info.textContent = project.generationNotice || "Mode demo aktif: draft dibuat dengan template, bukan model AI.";
        note.insertAdjacentElement("afterend", info);
      }
    }
    resultPanel.scrollIntoView({behavior:"smooth",block:"start"});
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = originalLabel;
  }
});

document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach(t=>{t.classList.remove("active");t.setAttribute("aria-selected","false");});
  tab.classList.add("active"); tab.setAttribute("aria-selected","true");
  document.querySelectorAll(".tab-content").forEach(panel=>panel.hidden=true);
  document.querySelector("#tab-"+tab.dataset.tab).hidden=false;
}));

function copyText(text, button) {
  const original = button.textContent;
  const fallback = () => { button.textContent = "Pilih dan salin manual"; };
  if (!navigator.clipboard?.writeText) return fallback();
  navigator.clipboard.writeText(text).then(()=>{button.textContent="Tersalin ✓";setTimeout(()=>button.textContent=original,1600);}).catch(fallback);
}
document.querySelectorAll("[data-copy]").forEach(button=>button.addEventListener("click",()=>copyText(document.getElementById(button.dataset.copy).value,button)));
document.querySelector("#copyScenes").addEventListener("click",()=>copyText(Array.from(storyboard.querySelectorAll(".scene-card")).map(card=>card.querySelector("h4").textContent+"\n"+card.querySelector("textarea").value).join("\n\n"),document.querySelector("#copyScenes")));
document.querySelector("#copyPrompts").addEventListener("click",()=>copyText(currentProject.scenes.map(s=>s.title+"\n"+s.visualPrompt).join("\n\n"),document.querySelector("#copyPrompts")));

function downloadFile(name, content, type) {
  const blob = new Blob([content],{type});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a"); link.href=url; link.download=name; link.click();
  URL.revokeObjectURL(url);
}
function getEditedProject() {
  if (!currentProject) return null;
  return {...currentProject, script:scriptText.value, voiceover:voiceText.value, scenes:currentProject.scenes.map((s,i)=>({...s,narration:storyboard.querySelectorAll(".scene-narration")[i]?.value ?? s.narration}))};
}
document.querySelector("#downloadProject").addEventListener("click",()=>{const p=getEditedProject();if(p)downloadFile("kreasiai-project.json",JSON.stringify(p,null,2),"application/json");});
document.querySelector("#downloadText").addEventListener("click",()=>{const p=getEditedProject();if(p)downloadFile("kreasiai-naskah.txt",p.script+"\n\nVOICE-OVER\n"+p.voiceover,"text/plain;charset=utf-8");});
document.querySelector("#saveProject").addEventListener("click",()=>{
  const p=getEditedProject();if(!p)return;
  try{localStorage.setItem("kreasiai-last-project",JSON.stringify(p));const b=document.querySelector("#saveProject");b.textContent="Tersimpan ✓";setTimeout(()=>b.textContent="Simpan proyek",1600);}
  catch{alert("Penyimpanan browser tidak tersedia. Silakan unduh JSON sebagai cadangan.");}
});
document.querySelector("#playVoice").addEventListener("click",()=>{
  if(!("speechSynthesis" in window)){alert("Browser ini belum mendukung pratinjau suara.");return;}
  speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(voiceText.value);
  utterance.lang=currentProject?.language==="English"?"en-US":"id-ID";utterance.rate=1; speechSynthesis.speak(utterance);
});
document.querySelector("#stopVoice").addEventListener("click",()=>{if("speechSynthesis" in window)speechSynthesis.cancel();});
document.querySelectorAll(".template-card").forEach(card=>card.addEventListener("click",()=>{ideaInput.value=card.dataset.prompt;ideaInput.focus();document.querySelector("#buat-video").scrollIntoView({behavior:"smooth"});}));
document.querySelector("#menuToggle").addEventListener("click",()=>document.querySelector("#sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-item").forEach(link=>link.addEventListener("click",()=>document.querySelector("#sidebar").classList.remove("open")));
try { const saved=localStorage.getItem("kreasiai-last-project"); if(saved){const p=JSON.parse(saved);if(p?.title&&Array.isArray(p.scenes))renderProject(p);} } catch {}
