// app.js
import { db } from "./firebase-config.js";
import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// 1) Fetch workers from Firestore
async function fetchWorkersFromFirebase() {
  const colRef = collection(db, "workerai");
  const snap = await getDocs(colRef);

  const workers = [];
  snap.forEach(doc => {
    workers.push({
      id: doc.id,
      ...doc.data()
    });
  });

  return workers;
}

// 2) Call Python AI API
async function rankWorkersWithAI(workers, jobSkills, userLocation) {
  const res = await fetch("http://127.0.0.1:5000/rank-workers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ workers, jobSkills, userLocation })
  });

  if (!res.ok) {
    throw new Error("AI server error: " + res.status);
  }

  return await res.json();
}


// 3) Display ranked workers in UI
function displayWorkers(list) {
  const container = document.getElementById("results");
  container.innerHTML = ""; // clear old

  list.forEach(w => {
    const card = document.createElement("div");
    card.className = "worker-card";
    card.innerHTML = `
      <strong>${w.name}</strong><br>
      Rating: ${w.rating}<br>
      AI Score: ${w.aiScore}<br>
      Skills: ${
    Array.isArray(w.skills) 
      ? w.skills.join(", ") 
      : String(w.skills)  // converts string to displayable
}<br>
      Completed Jobs: ${w.completed_jobs}/${w.total_jobs}<br>
      <hr>
    `;
    container.appendChild(card);
  });
}

// 4) Button logic
document.getElementById("findBestBtn").addEventListener("click", async () => {
  try {
    // get values from inputs
    const skillsText = document.getElementById("skillsInput").value;
    const jobSkills = skillsText.split(",").map(s => s.trim()).filter(Boolean);

    const lat = parseFloat(document.getElementById("latInput").value);
    const lng = parseFloat(document.getElementById("lngInput").value);
    const userLocation = { lat, lng };

    // 4.1 fetch workers from firebase
    const workers = await fetchWorkersFromFirebase();

    // 4.2 send to Python AI
    const rankedWorkers = await rankWorkersWithAI(workers, jobSkills, userLocation);

    // 4.3 show result
    displayWorkers(rankedWorkers);

  } catch (err) {
    console.error(err);
    alert("Error: " + err.message);
  }
});
