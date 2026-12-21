// Get the elements we need from the HTML page
const heroImage = document.getElementById('heroImage');
const brand = document.getElementById('brand');
const navbar = document.getElementById('navbar');
const lightbox = document.getElementById('lightbox');
const lightboxClose = document.getElementById('lightboxClose');
const heroContent = document.getElementById('heroContent');   // the text on the big image

// We remember if the image is small right now (true) or big (false)
let isSmall = false;

// lerp = "linear interpolation".
// It gives a value between a and b. t = 0 gives a, t = 1 gives b, t = 0.5 gives the middle.
function lerp(a, b, t) {
  return a + (b - a) * t;
}

function updateImage() {
  const screenWidth = document.documentElement.clientWidth;
  const screenHeight = window.innerHeight;
  const headerHeight = navbar.offsetHeight;

  // BIG state (top of the page): image fills the whole screen, behind the header
  const bigLeft = 0;
  const bigTop = 0;
  const bigWidth = screenWidth;
  const bigHeight = screenHeight;
  const bigRadius = 0;

  // SMALL state (after scrolling): a circle next to the boutique name
  const smallSize = screenWidth < 600 ? 44 : 56;
  const brandBox = brand.getBoundingClientRect();   // position of the name
  const smallLeft = brandBox.right + 16;            // right after the name
  const smallTop = (headerHeight - smallSize) / 2;  // centered in the header
  const smallRadius = smallSize / 2;                // half of size = circle

  // How far did we scroll? progress goes from 0 (top) to 1 (fully small)
  const scrollDistance = screenHeight * 0.6;
  let progress = window.scrollY / scrollDistance;
  progress = Math.min(Math.max(progress, 0), 1);    // keep it between 0 and 1

  // Smooth start and end (ease in-out)
  const t = progress * progress * (3 - 2 * progress);

  // Move from the BIG state to the SMALL state
  heroImage.style.left = lerp(bigLeft, smallLeft, t) + 'px';
  heroImage.style.top = lerp(bigTop, smallTop, t) + 'px';
  heroImage.style.width = lerp(bigWidth, smallSize, t) + 'px';
  heroImage.style.height = lerp(bigHeight, smallSize, t) + 'px';
  heroImage.style.borderRadius = lerp(bigRadius, smallRadius, t) + 'px';

  // Fade out the text on the image while we scroll (gone after 40% of the movement)
  const textOpacity = 1 - Math.min(progress * 2.5, 1);
  heroContent.style.opacity = textOpacity;
  // When the text is almost invisible, it should not be clickable
  heroContent.style.pointerEvents = textOpacity < 0.2 ? 'none' : 'auto';

  // The image counts as "small" when it is almost at the end of the movement
  isSmall = progress >= 0.98;
  heroImage.classList.toggle('is-small', isSmall);

  // Soon after we start scrolling, the header changes to the white style with the pink line
  document.body.classList.toggle('is-solid', progress > 0.05);
}

// ---------- LIGHTBOX (open the photo when the small circle is tapped) ----------
function openLightbox() {
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
}

// Tap on the image: open the popup only if the image is small
heroImage.addEventListener('click', function () {
  if (isSmall) openLightbox();
});

// Keyboard support: Enter or Space also opens it
heroImage.addEventListener('keydown', function (event) {
  if ((event.key === 'Enter' || event.key === ' ') && isSmall) {
    event.preventDefault();
    openLightbox();
  }
});

// Close with the X button
lightboxClose.addEventListener('click', closeLightbox);

// Close when tapping the dark area outside the photo
lightbox.addEventListener('click', function (event) {
  if (event.target === lightbox) closeLightbox();
});

// Close with the Escape key
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') closeLightbox();
});

// ---------- RUN THE SCROLL EFFECT ----------
// Run when the user scrolls, resizes the window, or the page finishes loading
window.addEventListener('scroll', updateImage, { passive: true });
window.addEventListener('resize', updateImage);
window.addEventListener('load', updateImage);

// Run once at the start
updateImage();
