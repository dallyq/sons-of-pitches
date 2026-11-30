const navbar = document.querySelector(".navbar");
const navbarToggle = document.querySelector(".navbar-toggle");

navbarToggle.addEventListener("click", () => {
    const isOpen = navbar.classList.toggle("open");
    navbarToggle.setAttribute("aria-expanded", isOpen);
    navbarToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

// Gallery slideshow: fade to the next photo every few seconds
const slides = document.querySelectorAll(".gallery-slides img");
let currentSlide = 0;

if (slides.length > 1) {
    setInterval(() => {
        slides[currentSlide].classList.remove("active");
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add("active");
    }, 5000);
}

// Subscribe form: no mailing list is connected yet, so just confirm on screen
const subscribeForm = document.querySelector(".subscribe-form");
const subscribeThanks = document.querySelector(".subscribe-thanks");

// Only the home page has the form
if (subscribeForm) {
    subscribeForm.addEventListener("submit", (event) => {
        event.preventDefault();
        subscribeForm.hidden = true;
        subscribeThanks.hidden = false;
    });
}

// Join form: no backend is connected yet, so just confirm on screen
const joinForm = document.querySelector(".join-form");
const joinThanks = document.querySelector(".join-thanks");

if (joinForm) {
    joinForm.addEventListener("submit", (event) => {
        event.preventDefault();
        joinForm.hidden = true;
        joinThanks.hidden = false;
    });
}
