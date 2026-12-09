const API_URL = '/api/items';

const itemForm = document.getElementById('itemForm');
const formMessage = document.getElementById('formMessage');
const itemsList = document.getElementById('itemsList');
const searchInput = document.getElementById('searchInput');
const filterType = document.getElementById('filterType');
const filterCategory = document.getElementById('filterCategory');

// Default date input to today
document.getElementById('date').valueAsDate = new Date();

// Fetch and display items based on current search & filters
async function loadItems() {
  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.append('search', searchInput.value.trim());
  if (filterType.value !== 'All') params.append('type', filterType.value);
  if (filterCategory.value !== 'All') params.append('category', filterCategory.value);

  try {
    const res = await fetch(`${API_URL}?${params.toString()}`);
    const items = await res.json();
    renderItems(items);
  } catch (err) {
    itemsList.innerHTML = '<p>Failed to load items. Check your server connection.</p>';
  }
}

// Render item cards safely using DOM creation (prevents XSS)
function renderItems(items) {
  itemsList.innerHTML = '';

  if (items.length === 0) {
    itemsList.innerHTML = '<p>No items found matching your filters.</p>';
    return;
  }

  items.forEach((item) => {
    const card = document.createElement('div');
    card.className = `item-card ${item.status === 'Returned' ? 'returned' : ''}`;

    const formattedDate = new Date(item.date).toLocaleDateString();

    card.innerHTML = `
      <div class="item-header">
        <h3 class="item-title"></h3>
        <div class="badges">
          <span class="badge ${item.type === 'Lost' ? 'badge-lost' : 'badge-found'}">${item.type}</span>
          <span class="badge ${item.status === 'Returned' ? 'badge-returned' : 'badge-open'}">${item.status}</span>
        </div>
      </div>
      <p class="item-desc"></p>
      <div class="item-meta">
        <div><strong>Category:</strong> <span class="item-cat"></span> | <strong>Location:</strong> <span class="item-loc"></span></div>
        <div><strong>Date:</strong> ${formattedDate} | <strong>Contact:</strong> <span class="item-contact"></span></div>
      </div>
      <div class="item-actions"></div>
    `;

    // Use textContent for user-entered strings so HTML tags cannot be injected
    card.querySelector('.item-title').textContent = item.title;
    card.querySelector('.item-desc').textContent = item.description;
    card.querySelector('.item-cat').textContent = item.category;
    card.querySelector('.item-loc').textContent = item.location;
    card.querySelector('.item-contact').textContent = item.contactInfo;

    const actionsDiv = card.querySelector('.item-actions');

    if (item.status === 'Open') {
      const returnBtn = document.createElement('button');
      returnBtn.className = 'btn-small btn-return';
      returnBtn.textContent = 'Mark as Returned';
      returnBtn.onclick = () => markAsReturned(item._id);
      actionsDiv.appendChild(returnBtn);
    }

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-small btn-delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.onclick = () => deleteItem(item._id);
    actionsDiv.appendChild(deleteBtn);

    itemsList.appendChild(card);
  });
}

// Handle new item submission
itemForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formMessage.textContent = '';

  const payload = {
    type: document.getElementById('type').value,
    category: document.getElementById('category').value,
    title: document.getElementById('title').value,
    description: document.getElementById('description').value,
    location: document.getElementById('location').value,
    date: document.getElementById('date').value,
    contactInfo: document.getElementById('contactInfo').value
  };

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (!res.ok) {
      formMessage.style.color = '#dc2626';
      formMessage.textContent = data.error || 'Error submitting report.';
      return;
    }

    formMessage.style.color = '#16a34a';
    formMessage.textContent = 'Report posted successfully!';
    itemForm.reset();
    document.getElementById('date').valueAsDate = new Date();
    loadItems();
  } catch (err) {
    formMessage.style.color = '#dc2626';
    formMessage.textContent = 'Network error while submitting report.';
  }
});

// Mark an item as Returned
async function markAsReturned(id) {
  await fetch(`${API_URL}/${id}/return`, { method: 'PATCH' });
  loadItems();
}

// Delete an item
async function deleteItem(id) {
  if (!confirm('Are you sure you want to delete this report?')) return;
  await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  loadItems();
}

// Live search & filter listeners
searchInput.addEventListener('input', loadItems);
filterType.addEventListener('change', loadItems);
filterCategory.addEventListener('change', loadItems);

// Initial load
loadItems();