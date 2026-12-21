document.querySelectorAll('#termine .item .cursor-pointer').forEach((item) => {
  item.addEventListener('click', () => {
    const hiddenDiv = item.nextElementSibling;
    // Close all other open elements
    const openitems = document.querySelectorAll('#termine .item .content');
    openitems.forEach((openItem) => {
      if (openItem != hiddenDiv) {
        openItem.classList.add('hidden');
      }
    });
    // Open content
    if (hiddenDiv) {
      hiddenDiv.classList.toggle('hidden');
    }
  });
});

// Mobile menu (hamburger)
const menuToggle = document.querySelector('#menu-toggle');
const mobileMenu = document.querySelector('#mobile-menu');

if (menuToggle && mobileMenu) {
  const setMenu = (open) => {
    mobileMenu.classList.toggle('hidden', !open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    menuToggle.querySelector('.icon-open').classList.toggle('hidden', open);
    menuToggle.querySelector('.icon-close').classList.toggle('hidden', !open);
  };

  menuToggle.addEventListener('click', () => {
    setMenu(mobileMenu.classList.contains('hidden'));
  });

  // Close the menu when a link is tapped
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  // Escape closes the menu
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileMenu.classList.contains('hidden')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
}

const dialog = document.querySelector('#dialog');

// Sport accordion: click a card to expand its detail panel (one open at a time)
document.querySelectorAll('.sport-card').forEach((card) => {
  const toggle = card.querySelector('.sport-card-toggle');
  const panel = card.querySelector('.sport-panel');
  toggle.addEventListener('click', () => {
    const isOpen = card.classList.contains('expanded');
    document.querySelectorAll('.sport-card.expanded').forEach((open) => {
      open.classList.remove('expanded');
      open.querySelector('.sport-panel').classList.add('hidden');
      open.querySelector('.sport-card-toggle').setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      card.classList.add('expanded');
      panel.classList.remove('hidden');
      toggle.setAttribute('aria-expanded', 'true');
    }
  });
});
const dialogShowBtn = document.querySelectorAll('.dialog-btn');
const dialogCloseBtn = document.querySelector('dialog button');

// "Show the dialog" button opens the dialog modally
dialogShowBtn.forEach((btn) => {
  const contentId = btn.getAttribute('content-id');
  const title = document.querySelector(`#${contentId}`)?.firstElementChild.textContent;
  const content = document.querySelector(`#${contentId} .content`)?.innerHTML;
  if (content) {
    btn.addEventListener('click', () => {
      dialog.querySelector('.dialog-title').textContent = title;
      dialog.querySelector('.dialog-content').innerHTML = content;
      dialog.showModal();
    });
  }
});

// Function to open image in modal
function openImageModal(imageUrl, title) {
  // Create an image element for the modal
  const imgElement = document.createElement('img');
  imgElement.src = imageUrl;
  imgElement.alt = title;
  imgElement.className = 'w-full h-auto max-h-[80vh] object-contain';
  
  // Set the modal content
  dialog.querySelector('.dialog-title').textContent = title;
  dialog.querySelector('.dialog-content').innerHTML = '';
  dialog.querySelector('.dialog-content').appendChild(imgElement);
  
  // Show the modal
  dialog.showModal();
}

// Make sure the function is available globally for inline onclick handlers
window.openImageModal = openImageModal;

// Gallery images (anything with data-modal-src): open full size in the modal
document.addEventListener('click', (event) => {
  const img = event.target.closest('img[data-modal-src]');
  if (!img) return;
  openImageModal(img.dataset.modalSrc, img.dataset.modalTitle || 'Bild');
});
