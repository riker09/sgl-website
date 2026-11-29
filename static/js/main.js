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
