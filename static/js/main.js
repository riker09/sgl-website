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
