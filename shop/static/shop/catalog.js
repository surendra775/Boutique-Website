// =====================================================
//  CATALOG PAGE
//  Sections, dress cards, the grid button and the lightbox
// =====================================================


// ---------- 1. SETTINGS ----------
// Your WhatsApp number. This is only a placeholder, change it later.
// Write the country code first, then the number, with no +, spaces or dashes.
// Example for India: '919876543210'
const WHATSAPP_NUMBER = '910000000000';


// ---------- 2. DATA FROM DJANGO ----------
// Django puts the sections and dresses into the page (json_script in catalog.html).
const sections = JSON.parse(document.getElementById('sections-data').textContent);


// ---------- 3. SMALL HELPER FUNCTIONS ----------

// Gives true if the text looks like a photo file name, for example '/media/dresses/a.jpg'
function isImage(text) {
  return /\.(jpg|jpeg|png|webp)$/i.test(text);
}

// Makes the price look like ₹2,499
function formatPrice(price) {
  return '₹' + price.toLocaleString('en-IN');
}

// Makes one slide: a real photo, or a colored placeholder box
function createSlide(photo, hex, altText) {
  const slide = document.createElement('div');
  slide.className = 'slide';

  if (isImage(photo)) {
    const img = document.createElement('img');
    img.src = photo;
    img.alt = altText;
    slide.appendChild(img);
  } else {
    slide.classList.add('placeholder');
    slide.style.setProperty('--c', hex);
    slide.textContent = photo;
  }
  return slide;
}

// Puts the photos of one color into a slider, and makes one small dot for each photo
function fillSlider(slider, dotsBox, color, altText) {
  slider.innerHTML = '';
  dotsBox.innerHTML = '';

  color.photos.forEach(function (photo, index) {
    slider.appendChild(createSlide(photo, color.hex, altText));

    const dot = document.createElement('button');
    dot.className = 'dot' + (index === 0 ? ' active' : '');
    dot.setAttribute('aria-label', 'Show view ' + (index + 1));
    dot.addEventListener('click', function (event) {
      event.stopPropagation();
      slider.scrollTo({ left: slider.clientWidth * index, behavior: 'smooth' });
    });
    dotsBox.appendChild(dot);
  });

  dotsBox.hidden = color.photos.length < 2;   // one photo only: no dots needed
  slider.scrollTo({ left: 0 });
}

// When the user slides the photos, the dot of the current photo becomes active
function connectDots(slider, dotsBox) {
  slider.addEventListener('scroll', function () {
    const current = Math.round(slider.scrollLeft / slider.clientWidth);
    dotsBox.querySelectorAll('.dot').forEach(function (dot, index) {
      dot.classList.toggle('active', index === current);
    });
  }, { passive: true });
}


// ---------- 4. THE LIGHTBOX (big photos of one dress) ----------
const dressLightbox = document.getElementById('dressLightbox');
const dressLightboxClose = document.getElementById('dressLightboxClose');
const dressLightboxName = document.getElementById('dressLightboxName');
const dressLightboxSlider = document.getElementById('dressLightboxSlider');
const dressLightboxDots = document.getElementById('dressLightboxDots');

connectDots(dressLightboxSlider, dressLightboxDots);

function openDressLightbox(dress, colorIndex) {
  dressLightboxName.textContent = dress.name;
  fillSlider(dressLightboxSlider, dressLightboxDots, dress.colors[colorIndex], dress.name);
  dressLightbox.classList.add('open');
  dressLightbox.setAttribute('aria-hidden', 'false');
}

function closeDressLightbox() {
  dressLightbox.classList.remove('open');
  dressLightbox.setAttribute('aria-hidden', 'true');
}

dressLightboxClose.addEventListener('click', closeDressLightbox);

// Tap on the dark area outside the photo closes it
dressLightbox.addEventListener('click', function (event) {
  if (event.target === dressLightbox) closeDressLightbox();
});

// Escape key closes it
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') closeDressLightbox();
});

// Arrow buttons in the lightbox (they show only on computers)
document.getElementById('lightboxLeft').addEventListener('click', function () {
  dressLightboxSlider.scrollBy({ left: -dressLightboxSlider.clientWidth, behavior: 'smooth' });
});
document.getElementById('lightboxRight').addEventListener('click', function () {
  dressLightboxSlider.scrollBy({ left: dressLightboxSlider.clientWidth, behavior: 'smooth' });
});


// ---------- 5. MAKE ONE DRESS CARD ----------
function createCard(dress) {
  let selectedColor = 0;   // which color is chosen now (0 = the first one)

  const card = document.createElement('article');
  card.className = 'catalog-card';
  card.innerHTML = `
    <div class="catalog-photo">
      <div class="slider"></div>
      <h3 class="card-name"></h3>
      <div class="dots"></div>
      <div class="color-options"></div>
    </div>
    <div class="catalog-footer">
      <p class="catalog-price"></p>
      <a class="whatsapp-btn" target="_blank" rel="noopener">Buy on WhatsApp</a>
    </div>
  `;

  const slider = card.querySelector('.slider');
  const dotsBox = card.querySelector('.dots');
  const colorBox = card.querySelector('.color-options');
  const whatsapp = card.querySelector('.whatsapp-btn');

  card.querySelector('.card-name').textContent = dress.name;
  card.querySelector('.catalog-price').textContent = formatPrice(dress.price);

  // The WhatsApp message says the dress name, the chosen color and the price
  function updateWhatsapp() {
    const color = dress.colors[selectedColor];
    const message = 'Hi, I want to buy ' + dress.name + ' (' + color.name + ') - ' + formatPrice(dress.price);
    whatsapp.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
  }

  // Show the photos of the first color
  fillSlider(slider, dotsBox, dress.colors[0], dress.name);
  connectDots(slider, dotsBox);
  updateWhatsapp();

  // Tap on the photo: open the lightbox with the chosen color
  slider.addEventListener('click', function () {
    openDressLightbox(dress, selectedColor);
  });

  // One small circle for each color
  dress.colors.forEach(function (color, index) {
    const button = document.createElement('button');
    button.className = 'color-dot' + (index === 0 ? ' active' : '');
    button.style.background = color.hex;
    button.setAttribute('aria-label', color.name);

    button.addEventListener('click', function () {
      selectedColor = index;

      colorBox.querySelectorAll('.color-dot').forEach(function (other, i) {
        other.classList.toggle('active', i === index);
      });

      fillSlider(slider, dotsBox, color, dress.name);
      updateWhatsapp();
    });

    colorBox.appendChild(button);
  });

  return card;
}


// ---------- 6. SHOW THE SECTIONS ON THE PAGE ----------
const sectionsBox = document.getElementById('sections');
const sectionSelect = document.getElementById('sectionSelect');
const gridToggle = document.getElementById('gridToggle');

if (sections.length === 0) {
  sectionsBox.innerHTML = '<p class="catalog-empty">No dresses yet. Please come back soon.</p>';
}

sections.forEach(function (section) {
  // An option in the dropdown
  const option = document.createElement('option');
  option.value = section.id;
  option.textContent = section.name;
  sectionSelect.appendChild(option);

  // The section: a label and a row of cards
  const block = document.createElement('section');
  block.className = 'catalog-section';
  block.dataset.id = section.id;
  block.innerHTML = `
    <h2 class="section-label"></h2>
    <div class="row-wrap">
      <button class="arrow left" aria-label="Scroll left">&#8249;</button>
      <div class="card-row"></div>
      <button class="arrow right" aria-label="Scroll right">&#8250;</button>
    </div>
  `;
  block.querySelector('.section-label').textContent = section.name;

  const row = block.querySelector('.card-row');
  section.dresses.forEach(function (dress) {
    row.appendChild(createCard(dress));
  });

  // Arrow buttons for the row (they show only on computers, phones just swipe)
  block.querySelector('.arrow.left').addEventListener('click', function () {
    row.scrollBy({ left: -row.clientWidth * 0.8, behavior: 'smooth' });
  });
  block.querySelector('.arrow.right').addEventListener('click', function () {
    row.scrollBy({ left: row.clientWidth * 0.8, behavior: 'smooth' });
  });

  sectionsBox.appendChild(block);
});


// ---------- 7. THE DROPDOWN AND THE GRID BUTTON ----------

// Dropdown: show only the chosen section, or all of them
sectionSelect.addEventListener('change', function () {
  const chosen = sectionSelect.value;
  sectionsBox.querySelectorAll('.catalog-section').forEach(function (block) {
    block.hidden = chosen !== 'all' && block.dataset.id !== chosen;
  });
});

// Grid button: switch all sections between sliding rows and a grid
gridToggle.addEventListener('click', function () {
  const isGrid = sectionsBox.classList.toggle('is-grid');
  gridToggle.classList.toggle('active', isGrid);
  gridToggle.setAttribute('aria-pressed', isGrid);
});