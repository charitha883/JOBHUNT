
// ===== NovaForge Preview Guard =====
const IS_PREVIEW = window.location.protocol === "about:";
if (IS_PREVIEW) {
  console.warn("Preview mode active: backend calls disabled");
}

const catalog = [{"id": "i1", "title": "Frontend Engineer", "subtitle": "Nova Labs", "meta": "Bengaluru | Hybrid", "value": "LPA 18-24", "img": "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80"}, {"id": "i2", "title": "Backend Developer", "subtitle": "Orbit Systems", "meta": "Hyderabad | Remote", "value": "LPA 16-22", "img": "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=80"}, {"id": "i3", "title": "Product Designer", "subtitle": "Pixel Forge", "meta": "Pune | On-site", "value": "LPA 14-19", "img": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80"}, {"id": "i4", "title": "Data Analyst", "subtitle": "Insight Grid", "meta": "Chennai | Hybrid", "value": "LPA 10-15", "img": "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=900&q=80"}];
    let selected = null;
    let userSavedJobIds = []; // Renamed from 'saved'
    let currentUser = null;
    let authToken = localStorage.getItem('nova_auth_token') || '';
    const API_BASE = 'http://localhost:5001/api';
    const views = Array.from(document.querySelectorAll('.view'));

    // ===== NovaForge Preview Guard =====
    const IS_PREVIEW = window.location.protocol === "about:";
    if (IS_PREVIEW) {
      console.warn("Preview mode active: backend calls disabled");
    }

    function view(id) {
      views.forEach(v => v.classList.remove('active'));
      const el = document.getElementById(id);
      if (el) el.classList.add('active');
      if (id === 'saved') fetchAndRenderSavedJobs(); // Calls new function to fetch and render
      if (id === 'details') renderDetails();
    }

    function escapeHtml(value) {
      return String(value).replace(/[&<>"']/g, (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    }

    function renderCatalog() {
      const host = document.getElementById('listingGrid');
      host.innerHTML = catalog.map(item => '<article class="item"><img src="' + item.img + '" alt="' + escapeHtml(item.title) + '"/><div class="meta"><h3>' + escapeHtml(item.title) + '</h3><div class="hint">' + escapeHtml(item.subtitle) + '</div><div class="hint">Location: ' + escapeHtml(item.meta) + '</div><div class="row"><small>' + escapeHtml(item.value) + '</small><button data-open="' + item.id + '">View Role</button></div></div></article>').join('');
      host.querySelectorAll('button[data-open]').forEach(btn => {
        btn.addEventListener('click', () => {
          selected = catalog.find(it => it.id === btn.getAttribute('data-open'));
          view('details');
        });
      });
    }

    function renderDetails() {
      const host = document.getElementById('detailsHost');
      if (!selected) {
        host.textContent = 'Select an item from Home to view application details.';
        return;
      }

      const isSaved = userSavedJobIds.includes(selected.id);
      const saveButtonHtml = currentUser 
          ? `<button id="saveBtn" ${isSaved ? 'disabled' : ''}>${isSaved ? 'Saved' : 'Save Role'}</button>`
          : '<button disabled>Login to Save</button>';

      host.innerHTML = `
        <div class="row">
          <h3>${escapeHtml(selected.title)}</h3>
          ${saveButtonHtml}
        </div>
        <p class="hint">${escapeHtml(selected.subtitle)} | Location: ${escapeHtml(selected.meta)}</p>
        <p class="hint">Value: ${escapeHtml(selected.value)}</p>
        <p><strong>Role Description:</strong> This is an exciting opportunity for a highly motivated individual to join our dynamic team. You will be instrumental in developing innovative solutions that drive our product forward. We are looking for someone passionate about cutting-edge technology and problem-solving. This role involves working on complex systems and contributing to the full software development lifecycle from conception to deployment.</p>
        <h4>Key Responsibilities:</h4>
        <ul>
          <li>Design, develop, and maintain high-quality software solutions.</li>
          <li>Collaborate with cross-functional teams to define, design, and ship new features.</li>
          <li>Ensure the performance, quality, and responsiveness of applications.</li>
          <li>Identify and correct bottlenecks and fix bugs proactively.</li>
          <li>Help maintain code quality, organization, and automatization practices.</li>
          <li>Participate in code reviews and contribute to technical discussions.</li>
        </ul>
        <h4>Qualifications:</h4>
        <ul>
          <li>Bachelor's degree in Computer Science, Engineering, or a related field.</li>
          <li>Proven experience in relevant technologies (e.g., JavaScript, Python, Java, C++, UI/UX principles).</li>
          <li>Strong understanding of data structures, algorithms, and software design principles.</li>
          <li>Excellent problem-solving skills and meticulous attention to detail.</li>
          <li>Effective communication and strong teamwork abilities.</li>
          <li>Ability to thrive in a fast-paced, agile development environment.</li>
        </ul>
        <div class="row" style="margin-top:20px;">
          <button class="ghost-btn" id="backBtn">Back</button>
          <button class="primary" id="actionBtn">Apply Now</button>
        </div>
      `;
      
      const saveBtn = document.getElementById('saveBtn');
      if (saveBtn && currentUser) saveBtn.addEventListener('click', () => saveJobToBackend(selected.id));
      const backBtn = document.getElementById('backBtn');
      if (backBtn) backBtn.addEventListener('click', () => view('home'));
      const actionBtn = document.getElementById('actionBtn');
      if (actionBtn) actionBtn.addEventListener('click', () => {
        if (!currentUser) {
          alert('Login required for this action.');
          view('login');
          return;
        }
        alert('Application submitted successfully!');
      });
    }

    async function fetchAndRenderSavedJobs() {
      if (!currentUser || IS_PREVIEW) {
        userSavedJobIds = []; // Clear local saved jobs if no user or in preview
        document.getElementById('savedCount').textContent = '0';
        renderSavedJobsDisplay(); // Render empty list
        return;
      }
      try {
        const res = await fetch(API_BASE + '/user/saved-jobs', {
          method: 'GET',
          headers: getAuthHeaders(),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          userSavedJobIds = data.saved_job_ids || [];
          document.getElementById('savedCount').textContent = String(userSavedJobIds.length);
          renderSavedJobsDisplay(); // Render updated list
        } else {
          console.error('Failed to fetch saved jobs:', data.error || 'Unknown error');
          userSavedJobIds = []; // Clear on error
          alert('Failed to load saved jobs. Please try again.');
          renderSavedJobsDisplay(); // Render empty list
        }
      } catch (error) {
        console.error('Network error fetching saved jobs:', error);
        userSavedJobIds = []; // Clear on network error
        alert('Network error while fetching saved jobs.');
        renderSavedJobsDisplay(); // Render empty list
      }
    }

    async function saveJobToBackend(jobId) {
      if (!currentUser || IS_PREVIEW) {
        alert('Login required to save jobs.');
        view('login');
        return;
      }
      if (userSavedJobIds.includes(jobId)) {
        alert('This job is already saved.');
        return;
      }
      try {
        const res = await fetch(API_BASE + '/user/saved-jobs', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ job_id: jobId })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          userSavedJobIds.push(jobId);
          document.getElementById('savedCount').textContent = String(userSavedJobIds.length);
          alert('Job saved successfully!');
          renderDetails(); // Re-render details to show 'Saved' button disabled
        } else {
          alert('Failed to save job: ' + (data.error || 'Unknown error'));
        }
      } catch (error) {
        alert('Network error saving job.');
        console.error('Network error saving job:', error);
      }
    }

    async function removeJobFromBackend(jobId) {
      if (!currentUser || IS_PREVIEW) {
        alert('Login required to remove jobs.');
        view('login');
        return;
      }
      try {
        const res = await fetch(API_BASE + '/user/saved-jobs/' + jobId, {
          method: 'DELETE',
          headers: getAuthHeaders(),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          userSavedJobIds = userSavedJobIds.filter(id => id !== jobId);
          document.getElementById('savedCount').textContent = String(userSavedJobIds.length);
          renderSavedJobsDisplay(); // Re-render saved view
          if (selected && selected.id === jobId && document.getElementById('details').classList.contains('active')) {
            renderDetails(); // If removed job is currently in details view, update its button state
          }
          alert('Job removed successfully!');
        } else {
          alert('Failed to remove job: ' + (data.error || 'Unknown error'));
        }
      } catch (error) {
        alert('Network error removing job.');
        console.error('Network error removing job:', error);
      }
    }

    function renderSavedJobsDisplay() {
      const host = document.getElementById('savedHost');
      if (!userSavedJobIds.length) {
        host.textContent = 'No saved applications yet.';
        return;
      }

      const savedJobItems = catalog.filter(item => userSavedJobIds.includes(item.id));

      if (!savedJobItems.length) {
        host.textContent = 'No saved applications found in catalog.';
        return;
      }

      host.innerHTML = savedJobItems.map(item => `
        <div class="row" style="padding: 8px 0; border-bottom: 1px solid var(--line);">
          <span>${escapeHtml(item.title)} - ${escapeHtml(item.subtitle)}</span>
          <button data-remove="${item.id}" class="ghost-btn">Remove</button>
        </div>
      `).join('');

      host.querySelectorAll('button[data-remove]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const jobIdToRemove = btn.getAttribute('data-remove');
          await removeJobFromBackend(jobIdToRemove);
        });
      });
    }

    function getAuthHeaders() {
      const headers = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = 'Bearer ' + authToken;
      return headers;
    }

    async function submitAuth(form, endpoint, messageId) {
      const email = form.querySelector('input[name="email"]').value.trim();
      const password = form.querySelector('input[name="password"]').value.trim();
      const msg = document.getElementById(messageId);
      msg.textContent = '';

      if (IS_PREVIEW) {
        msg.textContent = 'Authentication disabled in preview mode.';
        return;
      }

      try {
        const res = await fetch('http://localhost:5001' + endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
          msg.textContent = data.error || 'Authentication failed.';
          return;
        }
        authToken = data.token || '';
        if (authToken) localStorage.setItem('nova_auth_token', authToken);
        currentUser = data.user || { email };
        syncAuthUI(); // Call syncAuthUI after successful auth to update UI and potentially redirect
        msg.textContent = endpoint.includes('signup') ? 'Signup successful.' : 'Login successful.';
        // The syncAuthUI function now handles redirection to home if on an auth view
      } catch {
        msg.textContent = 'Backend not reachable on port 5001.';
      }
    }

    function syncAuthUI() {
      const loginButton = document.querySelector('nav button[data-view="login"]');
      const signupButton = document.querySelector('nav button[data-view="signup"]');
      const logoutButton = document.getElementById('logoutBtn');

      const loginSection = document.getElementById('login');
      const signupSection = document.getElementById('signup');

      const hasUser = !!currentUser;

      // Toggle visibility of auth buttons in nav
      if (loginButton) loginButton.classList.toggle('hidden', hasUser);
      if (signupButton) signupButton.classList.toggle('hidden', hasUser);
      if (logoutButton) logoutButton.classList.toggle('hidden', !hasUser);

      // Manage visibility of login/signup sections.
      // These sections should be hidden if a user is logged in.
      if (loginSection) loginSection.classList.toggle('hidden', hasUser);
      if (signupSection) signupSection.classList.toggle('hidden', hasUser);

      // Fetch saved jobs when auth state changes
      fetchAndRenderSavedJobs();

      // If a user logs in and they are currently on a login/signup view, redirect to home.
      // Or if a user logs out and they were on a user-specific view, redirect to home.
      // This ensures appropriate views are shown based on authentication state.
      const currentActiveView = document.querySelector('.view.active');
      const currentActiveViewId = currentActiveView ? currentActiveView.id : null;

      if (hasUser && (currentActiveViewId === 'login' || currentActiveViewId === 'signup')) {
        view('home'); // Redirect to home if logged in and currently on an auth view
      } else if (!hasUser && (currentActiveViewId === 'saved' || currentActiveViewId === 'admin')) {
        // If logged out and on a user-specific view (saved, admin), redirect to home
        view('home');
      }
    }

    document.querySelectorAll('nav button[data-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        const viewId = btn.getAttribute('data-view');
        // Prevent navigating to login/signup if already logged in
        if ((viewId === 'login' || viewId === 'signup') && currentUser) {
          alert('You are already logged in.');
          return;
        }
        // Prevent navigating to saved/admin if not logged in
        if ((viewId === 'saved' || viewId === 'admin') && !currentUser) {
            alert('Login required to access this section.');
            view('login'); // Redirect to login if trying to access protected view when logged out
            return;
        }
        view(viewId);
      });
    });
    const signupForm = document.getElementById('signup-form');
    if (signupForm) signupForm.addEventListener('submit', (e) => { e.preventDefault(); submitAuth(signupForm, '/api/auth/signup', 'signup-message'); });
    const loginForm = document.getElementById('login-form');
    if (loginForm) loginForm.addEventListener('submit', (e) => { e.preventDefault(); submitAuth(loginForm, '/api/auth/login', 'login-message'); });
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', () => { 
      currentUser = null; 
      authToken = ''; 
      localStorage.removeItem('nova_auth_token'); 
      userSavedJobIds = []; // Clear local saved jobs on logout
      syncAuthUI(); 
      view('home'); 
    });

    renderCatalog();
    fetchAndRenderSavedJobs(); // Initial fetch and render of saved jobs
    syncAuthUI(); // Initial UI sync on page load