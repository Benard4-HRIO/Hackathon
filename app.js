// Import Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  doc
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD1hMsu6u9d97-bGrdjC9Wx-jMzzIoA5Lw",
  authDomain: "plate2plate-90845.firebaseapp.com",
  projectId: "plate2plate-90845",
  storageBucket: "plate2plate-90845.appspot.com",
  messagingSenderId: "392319091953",
  appId: "1:392319091953:web:63bd8a0b63300e1a4dd550"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Get DOM elements
const donationForm = document.getElementById("donationForm");
const donationList = document.getElementById("donationList");
const claimedDonationList = document.getElementById("claimedDonationList");

// Handle form submission
donationForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  try {
    await addDoc(collection(db, "donations"), {
      foodItem: document.getElementById("foodItem").value,
      quantity: document.getElementById("quantity").value,
      location: document.getElementById("location").value,
      expiry: document.getElementById("expiry").value,
      notes: document.getElementById("notes").value,
      claimed: false,
      timestamp: new Date()
    });

    console.log("✅ Donation added to Firestore!");
    donationForm.reset();
  } catch (err) {
    console.error("❌ Error adding donation:", err.message);
    alert("Error: " + err.message);
  }
});

// Real-time listener for donations
const donationsRef = collection(db, "donations");
const donationsQuery = query(donationsRef, orderBy("timestamp", "desc"));

onSnapshot(donationsQuery, (snapshot) => {
  donationList.innerHTML = "";
  claimedDonationList.innerHTML = "";

  snapshot.forEach((docSnap) => {
    const d = docSnap.data();
    const id = docSnap.id;

    const li = document.createElement("li");

    if (d.claimed) {
      li.textContent = `${d.foodItem} - ${d.quantity} (claimed from ${d.location})`;
      claimedDonationList.appendChild(li);
    } else {
      li.innerHTML = `
        ${d.foodItem} - ${d.quantity} (from ${d.location})
        <button class="claim-btn" data-id="${id}">Claim</button>
      `;
      donationList.appendChild(li);
    }
  });

  // Attach claim button events
  document.querySelectorAll(".claim-btn").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const donationId = e.target.getAttribute("data-id");
      await updateDoc(doc(db, "donations", donationId), { claimed: true });
    });
  });
 });

