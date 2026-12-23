// =====================================================
//  TRENDING FASHIONS
//  Dress cards, color options, photo sliders and the lightbox
// =====================================================


// ---------- 1. DRESS DATA ----------
// This list is the only place where you write the dress details.
// Each dress has: a name, a price, and one or more colors.
// Each color has: a name, a color code (hex), and its photos (front, back, side...).
//
// For now the photos are placeholders: just a word like 'Front'.
// When you have a real photo, write its path instead, for example:
//   photos: ['images/rose-gown-pink-front.jpg', 'images/rose-gown-pink-back.jpg']
// If a dress has only one color, keep only one color line (no color choice is needed).
const dresses = JSON.parse(document.getElementById('dresses-data').textContent);


// ---------- 2. SMALL HELPER FUNCTIONS ----------

// Gives true if the text looks like a photo file name, for example 'images/a.jpg'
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
    slide.style.setProperty('--c', hex);   // the CSS uses this color for the background
    slide.textContent = photo;             // the word, for example Front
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
      event.stopPropagation();   // do not open the lightbox
      slider.scrollTo({ left: slider.clientWidth * index, behavior: 'smooth' });
    });
    dotsBox.appendChild(dot);
  });

  dotsBox.hidden = color.photos.length < 2;   // one photo only: no dots needed
  slider.scrollTo({ left: 0 });               // start from the first photo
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


// ---------- 3. THE LIGHTBOX (big photos of one dress) ----------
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


// ---------- 4. MAKE ONE DRESS CARD ----------
// Every card is made by this same function. Only the dress data is different.
function createCard(dress) {
  let selectedColor = 0;   // which color is chosen now (0 = the first one)

  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <div class="slider"></div>
    <h3 class="card-name">${dress.name}</h3>
    <div class="dots"></div>
    <p class="card-price">${formatPrice(dress.price)}</p>
    <div class="color-options"></div>
  `;

  const slider = card.querySelector('.slider');
  const dotsBox = card.querySelector('.dots');
  const colorBox = card.querySelector('.color-options');

  // Show the photos of the first color
  fillSlider(slider, dotsBox, dress.colors[0], dress.name);
  connectDots(slider, dotsBox);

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

      // Mark the chosen circle
      colorBox.querySelectorAll('.color-dot').forEach(function (other, i) {
        other.classList.toggle('active', i === index);
      });

      // Change the photos to the chosen color
      fillSlider(slider, dotsBox, color, dress.name);
    });

    colorBox.appendChild(button);
  });

  return card;
}


// ---------- 5. SHOW THE CARDS ON THE PAGE ----------
const cardRow = document.getElementById('cardRow');

dresses.forEach(function (dress) {
  cardRow.appendChild(createCard(dress));
});

// Arrow buttons for the row (they show only on computers, phones just swipe)
document.getElementById('rowLeft').addEventListener('click', function () {
  cardRow.scrollBy({ left: -cardRow.clientWidth * 0.8, behavior: 'smooth' });
});
document.getElementById('rowRight').addEventListener('click', function () {
  cardRow.scrollBy({ left: cardRow.clientWidth * 0.8, behavior: 'smooth' });
});
