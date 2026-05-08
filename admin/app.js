// ===== Admin Dashboard Logic =====

const supabase = window.supabaseClient;

let allItems = [];
let allCategories = [];
let currentEditId = null;
let deleteTargetId = null;
let deleteTargetName = '';

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
  setupAuthListeners();
  checkAuthState();
  setupNavigation();
  setupModals();
  setupForms();
  setupSearchAndFilters();
});

// ===== Auth State =====
async function checkAuthState() {
  const { data: { session } } = await supabase.auth.getSession();
  if (session) {
    showDashboard();
  } else {
    showLogin();
  }
}

function showLogin() {
  document.getElementById('loginPage').classList.remove('hidden');
  document.getElementById('dashboardPage').classList.add('hidden');
}

function showDashboard() {
  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('dashboardPage').classList.remove('hidden');
  loadCategories();
  loadItems();
}

// ===== Auth Listeners =====
function setupAuthListeners() {
  // Login form
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const btn = document.getElementById('loginBtn');

    btn.disabled = true;
    btn.textContent = 'جاري الدخول...';
    hideError('loginError');

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      showError('loginError', error.message);
    } else {
      showDashboard();
    }

    btn.disabled = false;
    btn.textContent = 'دخول';
  });

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await supabase.auth.signOut();
    showLogin();
  });

  // Forgot password toggle
  document.getElementById('showForgot').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('forgotForm').classList.remove('hidden');
  });

  document.getElementById('showLogin').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('forgotForm').classList.add('hidden');
    document.getElementById('loginForm').classList.remove('hidden');
  });

  // Forgot password form
  document.getElementById('forgotForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('forgotEmail').value;
    const btn = document.getElementById('forgotBtn');

    btn.disabled = true;
    btn.textContent = 'جاري الإرسال...';
    hideError('forgotError');
    hideSuccess('forgotSuccess');

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/admin/'
    });

    if (error) {
      showError('forgotError', error.message);
    } else {
      showSuccess('forgotSuccess', 'تَم إرسال رابط إعادة التعيين إلى بريدك الإلكتروني');
    }

    btn.disabled = false;
    btn.textContent = 'إرسال رابط التعيين';
  });

  // Auth state change listener
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN') {
      showDashboard();
    } else if (event === 'SIGNED_OUT') {
      showLogin();
    }
  });
}

// ===== Navigation =====
function setupNavigation() {
  document.querySelectorAll('.dash-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.dash-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const target = tab.dataset.tab;
      document.querySelectorAll('.dash-tab-content').forEach(c => c.classList.add('hidden'));
      if (target === 'items') {
        document.getElementById('tabItems').classList.remove('hidden');
      } else {
        document.getElementById('tabCategories').classList.remove('hidden');
      }
    });
  });
}

// ===== Load Data =====
async function loadCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('id');

  if (error) {
    showToast('خطأ في تحميل الفئات: ' + error.message, 'error');
    return;
  }

  allCategories = data;

  // Update category selects
  const select = document.getElementById('itemCategory');
  const filter = document.getElementById('filterCategory');
  const currentFilter = filter.value;

  select.innerHTML = '<option value="">اختر الفئة</option>';
  filter.innerHTML = '<option value="all">كل الفئات</option>';

  data.forEach(cat => {
    select.innerHTML += `<option value="${cat.name}">${cat.name}</option>`;
    filter.innerHTML += `<option value="${cat.name}">${cat.name}</option>`;
  });

  filter.value = currentFilter;

  // Load categories table
  renderCategoriesTable();
}

async function loadItems() {
  const { data, error } = await supabase
    .from('menu_items')
    .select('*')
    .order('id');

  if (error) {
    showToast('خطأ في تحميل الأصناف: ' + error.message, 'error');
    return;
  }

  allItems = data;
  renderItemsTable();
}

// ===== Render Items Table =====
function renderItemsTable() {
  const container = document.getElementById('itemsTable');
  const searchTerm = document.getElementById('adminSearch').value.toLowerCase();
  const filterCat = document.getElementById('filterCategory').value;
  const filterAvail = document.getElementById('filterAvailable').value;

  let items = [...allItems];

  // Apply filters
  if (filterCat !== 'all') {
    items = items.filter(i => i.category === filterCat);
  }
  if (filterAvail !== 'all') {
    items = items.filter(i => String(i.available) === filterAvail);
  }
  if (searchTerm) {
    items = items.filter(i =>
      i.name.toLowerCase().includes(searchTerm) ||
      i.description.toLowerCase().includes(searchTerm)
    );
  }

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🍽️</div>
        <h3>لا توجد أصناف</h3>
        <p>اضغط "إضافة صنف جديد" للبدء.</p>
      </div>
    `;
    return;
  }

  let html = `
    <table class="dash-table">
      <thead>
        <tr>
          <th>الصورة</th>
          <th>الاسم</th>
          <th>الفئة</th>
          <th>السعر</th>
          <th>الحالة</th>
          <th>الإجراءات</th>
        </tr>
      </thead>
      <tbody>
  `;

  items.forEach(item => {
    const imgSrc = item.image || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 60 60%22><rect fill=%22%23f0ebe5%22 width=%2260%22 height=%2260%22/><text fill=%22%23bbb%22 font-size=%2212%22 text-anchor=%22middle%22 x=%2230%22 y=%2235%22>لا توجد</text></svg>';
    html += `
      <tr>
        <td><img src="${imgSrc}" alt="${item.name}" class="table-img" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 60 60%22><rect fill=%22%23f0ebe5%22 width=%2260%22 height=%2260%22/></svg>'"></td>
        <td class="cell-name">${item.name}</td>
        <td class="cell-category">${item.category}</td>
        <td class="cell-price">${parseFloat(item.price).toFixed(2)} د.ج</td>
        <td>
          <button class="btn-toggle ${item.available ? 'active' : ''}" data-id="${item.id}" data-available="${item.available}">
            ${item.available ? 'متاح' : 'غير متاح'}
          </button>
        </td>
        <td class="cell-actions">
          <button class="btn-icon btn-edit" data-id="${item.id}" title="تعديل">✏️</button>
          <button class="btn-icon btn-delete" data-id="${item.id}" data-name="${item.name}" title="حذف">🗑️</button>
        </td>
      </tr>
    `;
  });

  html += '</tbody></table>';
  container.innerHTML = html;

  // Attach event listeners
  container.querySelectorAll('.btn-toggle').forEach(btn => {
    btn.addEventListener('click', () => toggleAvailability(btn));
  });
  container.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', () => editItem(parseInt(btn.dataset.id)));
  });
  container.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => showDeleteModal(parseInt(btn.dataset.id), btn.dataset.name));
  });
}

// ===== Render Categories Table =====
function renderCategoriesTable() {
  const container = document.getElementById('categoriesTable');

  if (allCategories.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📂</div>
        <h3>لا توجد فئات</h3>
        <p>أضف فئات لتنظيم أصناف القائمة.</p>
      </div>
    `;
    return;
  }

  let html = `
    <table class="dash-table">
      <thead>
        <tr>
          <th>اسم الفئة</th>
          <th>عدد الأصناف</th>
          <th>الإجراءات</th>
        </tr>
      </thead>
      <tbody>
  `;

  allCategories.forEach(cat => {
    const count = allItems.filter(i => i.category === cat.name).length;
    html += `
      <tr>
        <td class="cell-name">${cat.name}</td>
        <td>${count} صنف</td>
        <td class="cell-actions">
          <button class="btn-icon btn-delete" data-name="${cat.name}" title="حذف">
            🗑️ حذف
          </button>
        </td>
      </tr>
    `;
  });

  html += '</tbody></table>';
  container.innerHTML = html;
}

// ===== Search and Filters =====
function setupSearchAndFilters() {
  document.getElementById('adminSearch').addEventListener('input', () => {
    renderItemsTable();
  });
  document.getElementById('filterCategory').addEventListener('change', () => {
    renderItemsTable();
  });
  document.getElementById('filterAvailable').addEventListener('change', () => {
    renderItemsTable();
  });
}

// ===== Modals =====
function setupModals() {
  // Item modal
  document.getElementById('closeModal').addEventListener('click', closeItemModal);
  document.getElementById('cancelModal').addEventListener('click', closeItemModal);
  document.querySelector('#itemModal .modal-overlay').addEventListener('click', closeItemModal);

  // Category modal
  document.getElementById('addCategoryBtn').addEventListener('click', () => {
    document.getElementById('categoryModal').classList.remove('hidden');
  });
  document.getElementById('closeCategoryModal').addEventListener('click', () => {
    document.getElementById('categoryModal').classList.add('hidden');
  });
  document.getElementById('cancelCategoryModal').addEventListener('click', () => {
    document.getElementById('categoryModal').classList.add('hidden');
  });
  document.querySelector('#categoryModal .modal-overlay').addEventListener('click', () => {
    document.getElementById('categoryModal').classList.add('hidden');
  });

  // Delete modal
  document.getElementById('closeDeleteModal').addEventListener('click', closeDeleteModal);
  document.getElementById('cancelDeleteModal').addEventListener('click', closeDeleteModal);
  document.querySelector('#deleteModal .modal-overlay').addEventListener('click', closeDeleteModal);

  // Add item button
  document.getElementById('addItemBtn').addEventListener('click', () => {
    currentEditId = null;
    document.getElementById('modalTitle').textContent = 'إضافة صنف جديد';
    document.getElementById('itemForm').reset();
    document.getElementById('itemId').value = '';
    document.getElementById('itemAvailable').checked = true;
    document.getElementById('imagePreview').classList.add('hidden');
    document.getElementById('itemImageUrl').value = '';
    document.querySelectorAll('#tagsCheckboxes input').forEach(cb => cb.checked = false);
    document.getElementById('itemModal').classList.remove('hidden');
  });

  // Image preview
  document.getElementById('itemImage').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const preview = document.getElementById('imagePreview');
        preview.innerHTML = `<img src="${ev.target.result}" alt="Preview">`;
        preview.classList.remove('hidden');
      };
      reader.readAsDataURL(file);
    }
  });
}

function closeItemModal() {
  document.getElementById('itemModal').classList.add('hidden');
  hideError('itemFormError');
}

function closeDeleteModal() {
  document.getElementById('deleteModal').classList.add('hidden');
}

// ===== Forms =====
function setupForms() {
  // Item form
  document.getElementById('itemForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('itemFormError');

    const name = document.getElementById('itemName').value.trim();
    const category = document.getElementById('itemCategory').value;
    const price = parseFloat(document.getElementById('itemPrice').value);
    const description = document.getElementById('itemDescription').value.trim();
    const available = document.getElementById('itemAvailable').checked;
    const imageFile = document.getElementById('itemImage').files[0];
    const imageUrl = document.getElementById('itemImageUrl').value;

    // Get selected tags
    const tags = [];
    document.querySelectorAll('#tagsCheckboxes input:checked').forEach(cb => {
      tags.push(cb.value);
    });

    let finalImageUrl = imageUrl;

    // Upload image if provided
    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `menu-images/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('menu-images')
        .upload(filePath, imageFile);

      if (uploadError) {
        showError('itemFormError', 'خطأ في رفع الصورة: ' + uploadError.message);
        return;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('menu-images')
        .getPublicUrl(filePath);

      finalImageUrl = publicUrl;
    }

    const itemData = {
      name,
      category,
      description,
      price,
      image: finalImageUrl,
      tags,
      available
    };

    const saveBtn = document.getElementById('saveItemBtn');
    saveBtn.disabled = true;

    if (currentEditId) {
      // Update
      const { error } = await supabase
        .from('menu_items')
        .update(itemData)
        .eq('id', currentEditId);

      if (error) {
        showError('itemFormError', 'خطأ في التحديث: ' + error.message);
      } else {
        showToast('تَم تحديث الصنف بنجاح', 'success');
        closeItemModal();
        loadItems();
      }
    } else {
      // Insert
      const { error } = await supabase
        .from('menu_items')
        .insert([itemData]);

      if (error) {
        showError('itemFormError', 'خطأ في الإضافة: ' + error.message);
      } else {
        showToast('تَم إضافة الصنف بنجاح', 'success');
        closeItemModal();
        loadItems();
      }
    }

    saveBtn.disabled = false;
  });

  // Category form
  document.getElementById('categoryForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('categoryFormError');

    const name = document.getElementById('categoryName').value.trim();

    if (!name) {
      showError('categoryFormError', 'يرجى إدخال اسم الفئة');
      return;
    }

    const { error } = await supabase
      .from('categories')
      .insert([{ name }]);

    if (error) {
      if (error.code === '23505') {
        showError('categoryFormError', 'هذه الفئة موجودة بالفعل');
      } else {
        showError('categoryFormError', 'خطأ: ' + error.message);
      }
      return;
    }

    showToast('تَم إضافة الفئة بنجاح', 'success');
    document.getElementById('categoryForm').reset();
    document.getElementById('categoryModal').classList.add('hidden');
    loadCategories();
    loadItems();
  });

  // Delete confirmation
  document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
    if (!deleteTargetId) return;

    const { error } = await supabase
      .from('menu_items')
      .delete()
      .eq('id', deleteTargetId);

    if (error) {
      showToast('خطأ في الحذف: ' + error.message, 'error');
    } else {
      showToast('تَم حذف الصنف بنجاح', 'success');
      loadItems();
    }

    closeDeleteModal();
    deleteTargetId = null;
  });
}

// ===== Edit Item =====
function editItem(id) {
  const item = allItems.find(i => i.id === id);
  if (!item) return;

  currentEditId = id;

  document.getElementById('modalTitle').textContent = 'تعديل الصنف';
  document.getElementById('itemId').value = id;
  document.getElementById('itemName').value = item.name;
  document.getElementById('itemCategory').value = item.category;
  document.getElementById('itemPrice').value = item.price;
  document.getElementById('itemDescription').value = item.description;
  document.getElementById('itemAvailable').checked = item.available;
  document.getElementById('itemImageUrl').value = item.image || '';

  // Set tags
  document.querySelectorAll('#tagsCheckboxes input').forEach(cb => {
    cb.checked = item.tags && item.tags.includes(cb.value);
  });

  // Show image preview if exists
  if (item.image) {
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = `<img src="${item.image}" alt="Preview">`;
    preview.classList.remove('hidden');
  } else {
    document.getElementById('imagePreview').classList.add('hidden');
  }

  document.getElementById('itemModal').classList.remove('hidden');
}

// ===== Toggle Availability =====
async function toggleAvailability(btn) {
  const id = parseInt(btn.dataset.id);
  const current = btn.dataset.available === 'true';
  const newVal = !current;

  const { error } = await supabase
    .from('menu_items')
    .update({ available: newVal })
    .eq('id', id);

  if (error) {
    showToast('خطأ في التحديث: ' + error.message, 'error');
  } else {
    loadItems();
  }
}

// ===== Delete Item =====
function showDeleteModal(id, name) {
  deleteTargetId = id;
  deleteTargetName = name;
  document.getElementById('deleteItemName').textContent = name;
  document.getElementById('deleteModal').classList.remove('hidden');
}

// ===== Helpers =====
function showError(elementId, message) {
  const el = document.getElementById(elementId);
  el.textContent = message;
  el.classList.remove('hidden');
}

function hideError(elementId) {
  const el = document.getElementById(elementId);
  el.classList.add('hidden');
}

function showSuccess(elementId, message) {
  const el = document.getElementById(elementId);
  el.textContent = message;
  el.classList.remove('hidden');
}

function hideSuccess(elementId) {
  const el = document.getElementById(elementId);
  el.classList.add('hidden');
}

// ===== Toast Notifications =====
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
