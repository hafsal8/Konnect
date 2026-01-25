// updateWorkerAI.js
import { db } from "./firebase-config for worker to ai.js";

import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  collection,
  query,
  where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";


// -----------------------------
// UPDATE workerai FOR 1 WORKER
// -----------------------------
export async function updateWorkerAI(workerId) {
  try {
    console.log("Updating AI for worker:", workerId);

    // 1️⃣ Get worker data
    const workerRef = doc(db, "workers", workerId);
    const workerSnap = await getDoc(workerRef);

    if (!workerSnap.exists()) {
      console.log("❌ Worker not found:", workerId);
      return;
    }

    const worker = workerSnap.data();

    const name = worker.name || "";
    const rating = worker.avgRating || 0;

    // Convert "Electrician, Technician" → ["Electrician", "Technician"]
    let skillArray = [];
    if (typeof worker.skills === "string") {
      skillArray = worker.skills.split(",").map(s => s.trim());
    } else if (Array.isArray(worker.skills)) {
      skillArray = worker.skills;
    }

    const location = {
      lat: worker.lat || 0,
      lng: worker.lng || 0
    };

    // 2️⃣ Count bookings
    const bookingsQ = query(
      collection(db, "bookings"),
      where("workerId", "==", workerId)
    );
    const bookingSnap = await getDocs(bookingsQ);

    let totalJobs = 0;
    let completedJobs = 0;

    bookingSnap.forEach(doc => {
      const b = doc.data();
      totalJobs++;
      if (b.status === "completed") completedJobs++;
    });

    // 3️⃣ Get rating from ratings collection (avgRating)
    let recentReview = rating;

    const ratingQ = query(
      collection(db, "ratings"),
      where("workerId", "==", workerId)
    );
    const ratingSnap = await getDocs(ratingQ);

    ratingSnap.forEach(doc => {
      const r = doc.data();
      if (r.avgRating) recentReview = r.avgRating;
    });

    // 4️⃣ Write FINAL DATA to workerai
    const aiRef = doc(db, "workerai", workerId);

    await setDoc(aiRef, {
      name,
      rating,
      recent_review: recentReview,
      skills: skillArray,
      location,
      completed_jobs: completedJobs,
      total_jobs: totalJobs
    });

    console.log("✔ Successfully updated workerAI:", workerId);

  } catch (err) {
    console.error("❌ Error:", err);
  }
}


// -----------------------------
// UPDATE ALL WORKERS
// -----------------------------
export async function updateAllWorkersAI() {
  const snap = await getDocs(collection(db, "workers"));
  snap.forEach(doc => {
    updateWorkerAI(doc.id); // update each worker
  });
}
