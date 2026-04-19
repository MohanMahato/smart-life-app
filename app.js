// app.js
import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { collection, addDoc, getDocs, query, where, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let currentUser = null;

// Auth check — agar login nahi to wapas bhejo
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = 'login.html';
  } else {
    currentUser = user;
    document.getElementById('userName').textContent = user.displayName || user.email;
    loadExpenses();
    loadAlerts();
    generateRoutine();
    runAILogic();
  }
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
  signOut(auth);
});

// ===== ROUTINE GENERATOR =====
function generateRoutine() {
  const hour = new Date().getHours();
  let plan = [];
  if (hour < 9)  plan.push("🌅 6:00 - Wake up, drink water, 10 min stretch");
  plan.push("📚 9:00 - Study Session 1 (2 hours)");
  plan.push("🍽️ 11:00 - Breakfast break (30 min)");
  plan.push("📚 11:30 - Study Session 2 (1.5 hours)");
  plan.push("🏃 1:00 PM - Gym / Walk (45 min)");
  plan.push("😴 2:00 PM - Rest / Nap (30 min)");
  plan.push("📖 3:00 PM - Study Session 3 (1.5 hours)");
  plan.push("🎮 5:00 PM - Free time / Hobby");
  plan.push("🍛 7:00 PM - Dinner");
  plan.push("📵 9:00 PM - No screen, wind down");
  plan.push("😴 10:30 PM - Sleep");
  document.getElementById('routine-output').innerHTML =
    plan.map(p => `<p>${p}</p>`).join('');
}

// ===== EXPENSE TRACKER =====
async function addExpense() {
  const name = document.getElementById('expName').value;
  const amount = parseFloat(document.getElementById('expAmount').value);
  if (!name || !amount) return alert('Fill both fields!');
  await addDoc(collection(db, 'expenses'), {
    uid: currentUser.uid, name, amount,
    date: serverTimestamp()
  });
  document.getElementById('expName').value = '';
  document.getElementById('expAmount').value = '';
  loadExpenses();
}
window.addExpense = addExpense;

async function loadExpenses() {
  const q = query(collection(db, 'expenses'), where('uid', '==', currentUser.uid));
  const snap = await getDocs(q);
  let total = 0, html = '';
  snap.forEach(doc => {
    const d = doc.data();
    total += d.amount;
    html += `<div class="expense-item">
      <span>${d.name}</span><span>₹${d.amount}</span>
    </div>`;
  });
  document.getElementById('expense-list').innerHTML = html || 'No expenses yet';
  document.getElementById('expense-total').textContent = `Total: ₹${total}`;
}

// ===== MOOD SUGGESTIONS =====
const moodMap = {
  happy:    "Great mood! 🎉 Try a challenging task or help someone.",
  tired:    "Take a 20-min nap 😴. Then light music + tea.",
  stressed: "Deep breaths 🧘. 5-min walk, then calming music.",
  focused:  "You're in the zone! 🎯 Start your hardest task now."
};
function setMood(mood) {
  document.getElementById('mood-suggestion').textContent = moodMap[mood];
  addDoc(collection(db, 'moods'), {
    uid: currentUser.uid, mood, date: serverTimestamp()
  });
}
window.setMood = setMood;

// ===== ALERTS =====
async function addAlert() {
  const name = prompt("Alert naam? (eg: Mobile recharge, Milk)");
  const days = parseInt(prompt("Kitne din baad? (eg: 3)"));
  if (!name || !days) return;
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + days);
  await addDoc(collection(db, 'alerts'), {
    uid: currentUser.uid, name, dueDate: dueDate.toISOString()
  });
  loadAlerts();
}
window.addAlert = addAlert;

async function loadAlerts() {
  const q = query(collection(db, 'alerts'), where('uid', '==', currentUser.uid));
  const snap = await getDocs(q);
  const today = new Date();
  let html = '';
  snap.forEach(doc => {
    const d = doc.data();
    const due = new Date(d.dueDate);
    const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    const urgency = diff <= 1 ? '🔴' : diff <= 3 ? '🟡' : '🟢';
    html += `<div class="alert-item">${urgency} ${d.name} — ${diff} din baaki</div>`;
  });
  document.getElementById('alerts-list').innerHTML = html || 'No alerts';
}

// ===== AI LOGIC =====
async function runAILogic() {
  const q = query(collection(db, 'expenses'), where('uid', '==', currentUser.uid));
  const snap = await getDocs(q);
  let total = 0, count = 0;
  snap.forEach(d => { total += d.data().amount; count++; });
  let tips = [];
  if (total > 5000) tips.push("⚠️ Is hafte zyada kharch hua. Bachao karo!");
  if (count > 10)   tips.push("📊 Bohot transactions hain. Budget check karo.");
  if (tips.length === 0) tips.push("✅ Sab theek lag raha hai. Keep it up!");
  document.getElementById('ai-tips').innerHTML = tips.map(t => `<p>${t}</p>`).join('');
}