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

// Shop cart: a demo cart kept in the browser (localStorage); nothing is sent anywhere
const CART_KEY = "sopCart";
const DELIVERY_COST = 100;

const loadCart = () => JSON.parse(localStorage.getItem(CART_KEY) || "[]");
const saveCart = (cart) => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
};
const formatPrice = (amount) => `R${amount.toLocaleString("en-ZA")}`;
const cartSubtotal = (cart) => cart.reduce((sum, item) => sum + item.price * item.qty, 0);

function updateCartCount() {
    const count = loadCart().reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll(".navbar-cart-count").forEach((badge) => {
        badge.textContent = count;
        badge.hidden = count === 0;
    });
    document.querySelectorAll(".navbar-cart").forEach((link) => {
        link.setAttribute("aria-label", `Cart, ${count} ${count === 1 ? "item" : "items"}`);
    });
}

updateCartCount();

// Shop page: add a kit in the chosen size
document.querySelectorAll(".shop-item").forEach((card) => {
    const sizeSelect = card.querySelector(".shop-size");
    const message = card.querySelector(".shop-message");

    card.querySelector(".shop-add").addEventListener("click", () => {
        const size = sizeSelect.value;
        if (!size) {
            message.textContent = "Please select a size.";
            message.classList.add("error");
            sizeSelect.focus();
            return;
        }

        const cart = loadCart();
        const { id, name, price, image } = card.dataset;
        const existing = cart.find((item) => item.id === id && item.size === size);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ id, name, size, price: Number(price), image, qty: 1 });
        }
        saveCart(cart);

        message.classList.remove("error");
        message.innerHTML = `Added to cart. <a href="cart.html">View cart</a>`;
    });
});

// Cart page: list items with quantity controls
const cartItems = document.querySelector("#cart-items");

function renderCart() {
    const cart = loadCart();
    const isEmpty = cart.length === 0;
    document.querySelector(".cart-layout").hidden = isEmpty;
    document.querySelector("#cart-empty").hidden = !isEmpty;

    cartItems.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <img src="${item.image}" alt="">
            <div>
                <h3>${item.name}</h3>
                <p class="cart-item-size">Size ${item.size}</p>
                <div class="cart-qty">
                    <button type="button" data-action="decrease" data-index="${index}" aria-label="Decrease quantity">&minus;</button>
                    <span>${item.qty}</span>
                    <button type="button" data-action="increase" data-index="${index}" aria-label="Increase quantity">+</button>
                </div>
            </div>
            <div class="cart-item-end">
                <p class="cart-item-price">${formatPrice(item.price * item.qty)}</p>
                <button type="button" class="cart-remove" data-action="remove" data-index="${index}">Remove</button>
            </div>
        </div>
    `).join("");

    document.querySelector("#cart-subtotal").textContent = formatPrice(cartSubtotal(cart));
}

if (cartItems) {
    renderCart();

    cartItems.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const cart = loadCart();
        const item = cart[button.dataset.index];
        if (button.dataset.action === "increase") item.qty += 1;
        if (button.dataset.action === "decrease") item.qty -= 1;
        if (button.dataset.action === "remove" || item.qty < 1) {
            cart.splice(button.dataset.index, 1);
        }
        saveCart(cart);
        renderCart();
    });
}

// Checkout page: order summary, delivery choice and a pretend payment
const checkoutForm = document.querySelector("#checkout-form");

if (checkoutForm) {
    const cart = loadCart();
    const addressFields = document.querySelector("#address-fields");

    if (cart.length === 0) {
        document.querySelector("#checkout-layout").hidden = true;
        document.querySelector("#checkout-empty").hidden = false;
    }

    document.querySelector("#summary-items").innerHTML = cart.map((item) =>
        `<li><span>${item.name} (${item.size}) &times; ${item.qty}</span><span>${formatPrice(item.price * item.qty)}</span></li>`
    ).join("");

    const updateTotals = () => {
        const delivery = Number(checkoutForm.querySelector('input[name="delivery"]:checked').dataset.cost);
        const isPost = delivery > 0;
        addressFields.hidden = !isPost;
        addressFields.querySelectorAll("input").forEach((input) => { input.required = isPost; });

        const subtotal = cartSubtotal(cart);
        document.querySelector("#summary-subtotal").textContent = formatPrice(subtotal);
        document.querySelector("#summary-delivery").textContent = isPost ? formatPrice(delivery) : "Free";
        document.querySelector("#summary-total").textContent = formatPrice(subtotal + delivery);
        document.querySelector("#checkout-pay").textContent = `Pay ${formatPrice(subtotal + delivery)}`;
    };

    checkoutForm.querySelectorAll('input[name="delivery"]').forEach((radio) => {
        radio.addEventListener("change", updateTotals);
    });
    updateTotals();

    // Format the card number in groups of four and the expiry as MM/YY
    document.querySelector("#co-card-number").addEventListener("input", (event) => {
        const digits = event.target.value.replace(/\D/g, "").slice(0, 16);
        event.target.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    });
    document.querySelector("#co-expiry").addEventListener("input", (event) => {
        const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
        event.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    });
    document.querySelector("#co-cvc").addEventListener("input", (event) => {
        event.target.value = event.target.value.replace(/\D/g, "").slice(0, 4);
    });

    checkoutForm.addEventListener("submit", (event) => {
        event.preventDefault();
        document.querySelector("#order-number").textContent = `SOP-${Math.floor(10000 + Math.random() * 90000)}`;
        document.querySelector("#checkout-layout").hidden = true;
        document.querySelector(".checkout-demo").hidden = true;
        document.querySelector("#checkout-done").hidden = false;
        saveCart([]);
        window.scrollTo(0, 0);
    });
}
