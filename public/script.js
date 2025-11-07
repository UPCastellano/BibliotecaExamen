// ===== CONFIGURACIÓN =====
const API = "/libros";
const API_AUTORES = "/autores";

// ===== ESTADO GLOBAL =====
let allBooks = [];
let allAuthors = [];
let isEditing = false;
let currentView = 'home';

// ===== ELEMENTOS DEL DOM =====
const navBtns = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view');
const tbody = document.getElementById("books-tbody");
const form = document.getElementById("book-form");
const inputId = document.getElementById("book-id");
const inputTitulo = document.getElementById("titulo");
const selectAutor = document.getElementById("autorId");
const btnReset = document.getElementById("reset-btn");
const btnReload = document.getElementById("reload-btn");
const searchInput = document.getElementById("search-input");
const saveBtn = document.getElementById("save-btn");
const saveText = document.getElementById("save-text");
const totalBooksEl = document.getElementById("total-books");
const totalAuthorsEl = document.getElementById("total-authors");
const messageContainer = document.getElementById("message-container");

// ===== SISTEMA DE NAVEGACIÓN =====
function showView(viewName) {
  // Ocultar todas las vistas
  views.forEach(view => {
    view.classList.remove('active');
  });
  
  // Remover clase active de todos los botones
  navBtns.forEach(btn => {
    btn.classList.remove('active');
  });
  
  // Mostrar vista seleccionada
  const targetView = document.getElementById(`${viewName}-view`);
  if (targetView) {
    targetView.classList.add('active');
    currentView = viewName;
    
    // Activar botón correspondiente
    const targetBtn = document.querySelector(`[data-view="${viewName}"]`);
    if (targetBtn) {
      targetBtn.classList.add('active');
    }
    
    // Cargar datos específicos de la vista
    loadViewData(viewName);
  }
}

function loadViewData(viewName) {
  switch (viewName) {
    case 'home':
      updateStats();
      break;
    case 'books':
      loadBooks();
      break;
    case 'add':
      loadAutores();
      break;
  }
}

// ===== UTILIDADES =====
function showMessage(message, type = 'success') {
  const messageEl = document.createElement('div');
  messageEl.className = `message message-${type}`;
  messageEl.innerHTML = `
    <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
    <span>${message}</span>
  `;
  
  messageContainer.appendChild(messageEl);
  
  // Auto remove after 4 seconds
  setTimeout(() => {
    messageEl.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => messageEl.remove(), 300);
  }, 4000);
}

function setLoading(loading) {
  if (loading) {
    tbody.innerHTML = `
      <tr class="loading-row">
        <td colspan="4" class="loading-cell">
          <div class="loading">
            <i class="fas fa-spinner fa-spin"></i>
            <span>Cargando...</span>
          </div>
        </td>
      </tr>
    `;
  }
}

function updateSaveButton() {
  if (isEditing) {
    saveText.textContent = 'Actualizar';
  } else {
    saveText.textContent = 'Guardar';
  }
}

function updateStats() {
  if (totalBooksEl) totalBooksEl.textContent = allBooks.length;
  if (totalAuthorsEl) totalAuthorsEl.textContent = allAuthors.length;
}

function animateNumber(element, targetNumber) {
  if (!element) return;
  
  const startNumber = parseInt(element.textContent) || 0;
  const duration = 1000;
  const startTime = performance.now();
  
  function updateNumber(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const currentNumber = Math.floor(startNumber + (targetNumber - startNumber) * progress);
    element.textContent = currentNumber;
    
    if (progress < 1) {
      requestAnimationFrame(updateNumber);
    }
  }
  
  requestAnimationFrame(updateNumber);
}

// ===== FUNCIONES DE RENDERIZADO =====
function renderRows(books) {
  if (books.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center" style="padding: 48px; color: var(--text-muted);">
          <i class="fas fa-book-open" style="font-size: 2rem; margin-bottom: 16px; opacity: 0.5;"></i>
          <div>No hay libros disponibles</div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = "";
  
  books.forEach((book, index) => {
    const tr = document.createElement("tr");
    tr.style.animationDelay = `${index * 0.05}s`;
    tr.className = 'fade-in-up';
    
    tr.innerHTML = `
      <td style="font-family: monospace; color: var(--text-muted);">#${book.id}</td>
      <td style="font-weight: 500;">${book.titulo}</td>
      <td style="color: var(--text-secondary);">${book.autorNombre || 'Sin autor'}</td>
      <td>
        <div class="row-actions">
          <button data-id="${book.id}" class="btn-edit edit" title="Editar">
            <i class="fas fa-edit"></i>
            Editar
          </button>
          <button data-id="${book.id}" class="btn-danger delete" title="Eliminar">
            <i class="fas fa-trash"></i>
            Eliminar
          </button>
        </div>
      </td>
    `;
    
    tbody.appendChild(tr);
  });
}

function filterBooks(searchTerm) {
  if (!searchTerm.trim()) {
    renderRows(allBooks);
    return;
  }
  
  const filteredBooks = allBooks.filter(book => 
    book.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (book.autorNombre && book.autorNombre.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  renderRows(filteredBooks);
}

// ===== FUNCIONES DE API =====
async function loadBooks() {
  try {
    setLoading(true);
    const res = await fetch(API);
    
    if (!res.ok) {
      throw new Error(`Error ${res.status}: ${res.statusText}`);
    }
    
    const data = await res.json();
    allBooks = data;
    renderRows(data);
    updateStats();
    
  } catch (error) {
    console.error('Error loading books:', error);
    showMessage('Error al cargar los libros', 'error');
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center" style="padding: 48px; color: var(--danger);">
          <i class="fas fa-exclamation-triangle" style="font-size: 2rem; margin-bottom: 16px;"></i>
          <div>Error al cargar los libros</div>
        </td>
      </tr>
    `;
  }
}

async function loadAutores() {
  try {
    const res = await fetch(API_AUTORES);
    
    if (!res.ok) {
      throw new Error(`Error ${res.status}: ${res.statusText}`);
    }
    
    const autores = await res.json();
    allAuthors = autores;
    
    selectAutor.innerHTML = '<option value="">Selecciona un autor</option>';
    
    autores.forEach(autor => {
      const opt = document.createElement("option");
      opt.value = autor.id;
      opt.textContent = autor.nombre;
      selectAutor.appendChild(opt);
    });
    
    updateStats();
    
  } catch (error) {
    console.error('Error loading authors:', error);
    showMessage('Error al cargar los autores', 'error');
  }
}

async function saveBook(bookData) {
  const id = inputId.value;
  const isEdit = Boolean(id);
  
  try {
    // Show loading state
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Guardando...</span>';
    
    const res = await fetch(isEdit ? `${API}/${id}` : API, {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bookData),
    });
    
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ message: "Error desconocido" }));
      throw new Error(errorData.message || `Error ${res.status}: ${res.statusText}`);
    }
    
    // Show success message
    showMessage(
      isEdit ? 'Libro actualizado exitosamente' : 'Libro agregado exitosamente',
      'success'
    );
    
    // Reset form
    form.reset();
    inputId.value = "";
    isEditing = false;
    updateSaveButton();
    
    // Navigate to books view
    showView('books');
    
  } catch (error) {
    console.error('Error saving book:', error);
    showMessage(error.message || 'Error al guardar el libro', 'error');
  } finally {
    // Reset button state
    saveBtn.disabled = false;
    updateSaveButton();
  }
}

async function deleteBook(id) {
  try {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    
    if (!res.ok) {
      throw new Error(`Error ${res.status}: ${res.statusText}`);
    }
    
    showMessage('Libro eliminado exitosamente', 'success');
    await loadBooks();
    
  } catch (error) {
    console.error('Error deleting book:', error);
    showMessage('Error al eliminar el libro', 'error');
  }
}

// ===== EVENT LISTENERS =====

// Navigation buttons
navBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const viewName = btn.getAttribute('data-view');
    showView(viewName);
  });
});

// Hero action buttons
document.querySelectorAll('[data-view]').forEach(btn => {
  if (btn.classList.contains('btn')) {
    btn.addEventListener('click', () => {
      const viewName = btn.getAttribute('data-view');
      showView(viewName);
    });
  }
});

// Table actions
tbody.addEventListener("click", async (e) => {
  const target = e.target.closest('button');
  if (!target) return;
  
  const id = target.getAttribute("data-id");
  
  if (target.classList.contains("edit")) {
    const book = allBooks.find(b => b.id == id);
    if (!book) return;
    
    // Fill form with book data
    inputId.value = id;
    inputTitulo.value = book.titulo;
    
    // Find and select the author
    const option = Array.from(selectAutor.options).find(o => o.textContent === book.autorNombre);
    if (option) selectAutor.value = option.value;
    
    isEditing = true;
    updateSaveButton();
    
    // Navigate to add view
    showView('add');
    
    // Focus on title input
    setTimeout(() => inputTitulo.focus(), 100);
    
    showMessage('Modo edición activado', 'success');
  }
  
  if (target.classList.contains("delete")) {
    const book = allBooks.find(b => b.id == id);
    const bookTitle = book ? book.titulo : 'este libro';
    
    if (!confirm(`¿Eliminar "${bookTitle}"?\n\nEsta acción no se puede deshacer.`)) {
      return;
    }
    
    await deleteBook(id);
  }
});

// Form submission
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  
  const payload = {
    titulo: inputTitulo.value.trim(),
    autorId: Number(selectAutor.value),
  };
  
  // Validation
  if (!payload.titulo) {
    showMessage('Por favor ingresa un título', 'error');
    inputTitulo.focus();
    return;
  }
  
  if (!payload.autorId) {
    showMessage('Por favor selecciona un autor', 'error');
    selectAutor.focus();
    return;
  }
  
  await saveBook(payload);
});

// Reset button
btnReset.addEventListener("click", () => {
  form.reset();
  inputId.value = "";
  isEditing = false;
  updateSaveButton();
  
  showMessage('Formulario limpiado', 'success');
});

// Reload button
btnReload.addEventListener("click", async () => {
  const icon = btnReload.querySelector('i');
  icon.style.transform = 'rotate(360deg)';
  icon.style.transition = 'transform 0.5s ease';
  
  await loadBooks();
  
  setTimeout(() => {
    icon.style.transform = 'rotate(0deg)';
  }, 500);
});

// Search functionality
searchInput.addEventListener("input", (e) => {
  const searchTerm = e.target.value;
  filterBooks(searchTerm);
});

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Load initial data
    await Promise.all([loadAutores(), loadBooks()]);
    
    // Show home view by default
    showView('home');
    
  } catch (error) {
    console.error('Error during initialization:', error);
    showMessage('Error al inicializar la aplicación', 'error');
  }
});

// ===== MANEJO DE ERRORES GLOBALES =====
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  showMessage('Ocurrió un error inesperado', 'error');
});

window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
  showMessage('Ocurrió un error inesperado', 'error');
});