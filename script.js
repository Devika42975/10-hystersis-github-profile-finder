const API_URL = 'https://api.github.com/users';
const SEARCH_API = 'https://api.github.com/search/users';
const usernameInput = document.getElementById('username-input');
const searchBtn = document.getElementById('search-btn');
const profileDiv = document.getElementById('profile');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error');
const suggestionsDiv = document.getElementById('suggestions');
let searchTimeout;

async function fetchUser(username){
  errorDiv.textContent = '';
  errorDiv.classList.remove('show');
  profileDiv.classList.add('hidden');
  loadingDiv.classList.remove('hidden');

  try{
    const res = await fetch(`${API_URL}/${username}`);
    if(!res.ok) throw new Error('User not found');
    const data = await res.json();
    displayProfile(data);
  }catch(err){
    errorDiv.textContent = '❌ ' + err.message;
    errorDiv.classList.add('show');
  }finally{
    loadingDiv.classList.add('hidden');
  }
}

function displayProfile(user){
  document.getElementById('avatar').src = user.avatar_url;
  document.getElementById('name').textContent = user.name || user.login;
  document.getElementById('bio').textContent = user.bio || 'No bio available';
  document.getElementById('username').textContent = '@' + user.login;
  document.getElementById('location').textContent = user.location ? '📍 ' + user.location : '';
  document.getElementById('link').href = user.blog || '';
  document.getElementById('link').textContent = user.blog ? '🔗 ' + user.blog : '';
  document.getElementById('repos').textContent = user.public_repos;
  document.getElementById('followers').textContent = user.followers;
  document.getElementById('following').textContent = user.following;

  profileDiv.classList.remove('hidden');
}

searchBtn.addEventListener('click', ()=>{
  const username = usernameInput.value.trim();
  if(!username) return;
  fetchUser(username);
});

usernameInput.addEventListener('keypress', (e)=>{
  if(e.key === 'Enter') searchBtn.click();
});

// Autocomplete suggestions
usernameInput.addEventListener('input', (e)=>{
  clearTimeout(searchTimeout);
  const query = e.target.value.trim();
  
  if(query.length < 1){
    suggestionsDiv.classList.add('hidden');
    return;
  }

  searchTimeout = setTimeout(()=>{
    fetchSuggestions(query);
  }, 300);
});

async function fetchSuggestions(query){
  try{
    const res = await fetch(`${SEARCH_API}?q=${query}&per_page=8`);
    const data = await res.json();
    displaySuggestions(data.items || []);
  }catch(err){
    console.error('Error fetching suggestions:', err);
  }
}

function displaySuggestions(items){
  suggestionsDiv.innerHTML = '';
  
  if(items.length === 0){
    suggestionsDiv.innerHTML = '<div style="padding:12px 16px;color:var(--text-muted);text-align:center">No users found</div>';
    suggestionsDiv.classList.remove('hidden');
    return;
  }

  items.forEach(item => {
    const div = document.createElement('div');
    div.className = 'suggestion-item';
    div.innerHTML = `
      <img src="${item.avatar_url}" class="suggestion-avatar" />
      <div class="suggestion-info">
        <div class="suggestion-name">${item.login}</div>
      </div>
    `;
    div.addEventListener('click', ()=>{
      usernameInput.value = item.login;
      suggestionsDiv.classList.add('hidden');
      fetchUser(item.login);
    });
    suggestionsDiv.appendChild(div);
  });
  
  suggestionsDiv.classList.remove('hidden');
}

// Hide suggestions when clicking outside
document.addEventListener('click', (e)=>{
  if(e.target !== usernameInput && !suggestionsDiv.contains(e.target)){
    suggestionsDiv.classList.add('hidden');
  }
});
