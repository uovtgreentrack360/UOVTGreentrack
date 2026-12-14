
import { initializeApp } from
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';

import {
  getAuth, signInWithEmailAndPassword,
  onAuthStateChanged, signOut
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

import {
  getFirestore, doc, getDoc
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const form = document.querySelector('#login');
const status = document.querySelector('#status');
const account = document.querySelector('#account');
const logout = document.querySelector('#logout');

onAuthStateChanged(auth, async user => {
  form.hidden = !!user;
  account.hidden = !user;
  logout.hidden = !user;
  status.textContent = '';
  account.replaceChildren();

  if (!user) return;

  try {
    const snapshot = await getDoc(
      doc(db, 'users', user.uid)
    );

    if (auth.currentUser?.uid !== user.uid) return;

    if (!snapshot.exists()) {
      status.textContent = 'User profile not found.';
      return;
    }

    const profile = snapshot.data();

    const heading = document.createElement('h2');
    heading.textContent = 'Welcome, ' + profile.name;
    account.appendChild(heading);

    for (const [label, value] of Object.entries({
      Email: user.email,
      Role: profile.role,
      Batch: profile.batch
    })) {
      const p = document.createElement('p');
      p.textContent = label + ': ' + value;
      account.appendChild(p);
    }

    status.textContent = 'Profile loaded successfully.';

  } catch (error) {
    status.textContent = 'Profile access failed: ' + error.code;
  }
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;

  try {
    await signInWithEmailAndPassword(
      auth,
      form.email.value.trim(),
      form.password.value
    );
    form.reset();
  } catch (error) {
    status.textContent = 'Login failed: ' + error.code;
  } finally {
    button.disabled = false;
  }
});

logout.addEventListener('click', async () => {
  await signOut(auth);
});
