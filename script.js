// Get the elements we need from the HTML page
const heroImage = document.getElementById('heroImage');
const brand = document.getElementById('brand');
const navbar = document.getElementById('navbar');

// lerp = "linear interpolation".
// It gives a value between a and b. t = 0 gives a, t = 1 gives b, t = 0.5 gives the middle.
function lerp(a, b, t) {
  return a + (b - a) * t;
}

function updateImage() {
  const screenWidth = document.documentElement.clientWidth;
  const screenHeight = window.innerHeight;
  const headerHeight = navbar.offsetHeight;
  const margin = 16;

  // BIG state (top of the page): image fills the screen below the header
  const bigLeft = margin;
  const bigTop = headerHeight + margin;
  const bigWidth = screenWidth - margin * 2;
  const bigHeight = screenHeight - headerHeight - margin * 2;
  const bigRadius = 16;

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
}

// Run when the user scrolls, resizes the window, or the page finishes loading
window.addEventListener('scroll', updateImage, { passive: true });
window.addEventListener('resize', updateImage);
window.addEventListener('load', updateImage);

// Run once at the start
updateImage();
