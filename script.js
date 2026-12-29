/* =====================================================
   BOOK MANAGEMENT SYSTEM
   FRONTEND + SPRING BOOT BACKEND
===================================================== */

const API_URL = "http://localhost:8080/api/books";

let books = [];
let selectedBookId = null;
let selectedRating = 0;
let currentUser = null;
let currentRole = "USER";
let authHeader = null;


/* =====================================================
   LOGIN
===================================================== */
/* =====================================================
   LOGIN + REGISTER
===================================================== */

const AUTH_URL = "http://localhost:8080/api/auth";

function enterApp(username, role, credentials) {

    currentUser = username;
    currentRole = (role || "USER").replace("ROLE_", "").toUpperCase();

    authHeader = "Basic " + btoa(credentials);

    sessionStorage.setItem("bookUser", username);
    sessionStorage.setItem("bookRole", currentRole);
    sessionStorage.setItem("bookAuth", authHeader);

    document.getElementById("loginPage")
        .classList.add("hidden");

    document.getElementById("app")
        .classList.remove("hidden");

    document.getElementById("loggedUser")
        .textContent = username;

    applyRolePermissions();

    initializeApp();
}
function apiFetch(url, options = {}) {

    const headers = {
        ...(options.headers || {}),
        "Authorization": authHeader
    };

    return fetch(url, {
        ...options,
        headers
    });
}

/* ---------- SHOW REGISTER ---------- */

function showRegister() {

    document.getElementById("loginForm")
        .classList.add("hidden");

    document.getElementById("toRegister")
        .classList.add("hidden");

    document.getElementById("registerForm")
        .classList.remove("hidden");

    document.getElementById("toLogin")
        .classList.remove("hidden");
}


/* ---------- SHOW LOGIN ---------- */

function showLogin() {

    document.getElementById("registerForm")
        .classList.add("hidden");

    document.getElementById("toLogin")
        .classList.add("hidden");

    document.getElementById("loginForm")
        .classList.remove("hidden");

    document.getElementById("toRegister")
        .classList.remove("hidden");
}


/* =====================================================
   LOGIN
===================================================== */

document.getElementById("loginForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const username =
            document.getElementById("username")
                .value.trim();

        const password =
            document.getElementById("password")
                .value;

        const error =
            document.getElementById("loginError");

        error.classList.remove("login-success");

        try {

            const response = await fetch(
                `${AUTH_URL}/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        username: username,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {

    error.textContent = "";

    enterApp(
        data.username,
        data.role,
        username + ":" + password
    );

}
            else {

                error.textContent =
                    "❌ " + data.message;
            }

        } catch (err) {

            console.error(err);

            error.textContent =
                "❌ Cannot connect to server";
        }

    });


/* =====================================================
   REGISTER
===================================================== */

document.getElementById("registerForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const username =
            document.getElementById("regUsername")
                .value.trim();

        const password =
            document.getElementById("regPassword")
                .value;

        const confirm =
            document.getElementById("regConfirm")
                .value;

        const msg =
            document.getElementById("registerMsg");

        msg.classList.remove("login-success");


        if (password !== confirm) {

            msg.textContent =
                "❌ Passwords match aagala";

            return;
        }


        try {

            const response = await fetch(
                `${AUTH_URL}/register`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        username: username,
                        password: password
                    })
                }
            );

            const data = await response.json();


            if (response.ok) {

                this.reset();

                msg.textContent = "";

                showLogin();

                const error =
                    document.getElementById("loginError");

                error.textContent =
                    "✅ Account created! Ippo login pannunga";

                error.classList.add("login-success");

            } else {

                msg.textContent =
                    "❌ " + data.message;
            }

        } catch (err) {

            console.error(err);

            msg.textContent =
                "❌ Cannot connect to server";
        }

    });




/* =====================================================
   INITIALIZE APP
===================================================== */

async function initializeApp() {

    await loadBooks();

    updateDashboard();
    displayAllBooks();
    displayAvailableBooks();
    displayEbooks();
    displayBorrowBooks();
    displayReturnBooks();
    displayWishlist();
    displayReviews();
    displayCategories();
    displayStatistics();
    updateCategoryFilter();
    searchDashboard();

}


/* =====================================================
   LOAD BOOKS FROM SPRING BOOT
===================================================== */

async function loadBooks() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load books");
        }

        books = await response.json();

        console.log("Books loaded from backend:", books);

    } catch (error) {

        console.error("Load books error:", error);

        alert(
            "❌ Cannot connect to backend.\n\n" +
            "Please make sure Spring Boot is running on port 8080."
        );

    }

}


/* =====================================================
   PAGE NAVIGATION
===================================================== */

function showPage(pageId, button) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    const page = document.getElementById(pageId);

    if (page) {
        page.classList.remove("hidden");
    }

    document.querySelectorAll(".menu-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    if (button) {
        button.classList.add("active");
    }


    if (pageId === "dashboard") {
        updateDashboard();
        searchDashboard();
    }

    if (pageId === "allBooks") {
        displayAllBooks();
    }

    if (pageId === "available") {
        displayAvailableBooks();
    }

    if (pageId === "ebooks") {
        displayEbooks();
    }

    if (pageId === "borrow") {
        displayBorrowBooks();
    }

    if (pageId === "return") {
        displayReturnBooks();
    }

    if (pageId === "wishlist") {
        displayWishlist();
    }

    if (pageId === "reviews") {
        displayReviews();
    }

    if (pageId === "categories") {
        displayCategories();
    }

    if (pageId === "statistics") {
        displayStatistics();
    }

}


/* =====================================================
   DASHBOARD
===================================================== */

function updateDashboard() {

    const total = books.length;

    const available = books.filter(book =>
        book.type !== "ebook" &&
        book.available === true
    ).length;

    const borrowed = books.filter(book =>
        book.type !== "ebook" &&
        book.available === false
    ).length;

    const ebooks = books.filter(book =>
        book.type === "ebook"
    ).length;


    document.getElementById("totalBooks").textContent = total;

    document.getElementById("availableCount").textContent = available;

    document.getElementById("borrowedCount").textContent = borrowed;

    document.getElementById("ebookCount").textContent = ebooks;

    document.getElementById("overdueCount").textContent = "0";

    document.getElementById("fineCount").textContent = "₹0";

}


/* =====================================================
   DASHBOARD SEARCH
===================================================== */

function searchDashboard() {

    const input = document.getElementById("dashboardSearch");

    if (!input) return;

    const search = input.value.toLowerCase().trim();

    const results = books.filter(book =>

        String(book.id).toLowerCase().includes(search) ||

        (book.title || "")
            .toLowerCase()
            .includes(search) ||

        (book.author || "")
            .toLowerCase()
            .includes(search)

    );


    const container =
        document.getElementById("dashboardResults");


    container.innerHTML = results.length

        ? results.map(createBookCard).join("")

        : "<p>No books found.</p>";

}


/* =====================================================
   CREATE BOOK CARD
===================================================== */

function createBookCard(book) {

    const isEbook = book.type === "ebook";


    const status = isEbook

        ? "Always Available"

        : book.available
            ? "Available"
            : "Borrowed";


    return `

        <div class="book-card">

            <h3>
                ${book.title || "Untitled Book"}
            </h3>

            <p>
                <strong>ID:</strong>
                ${book.id}
            </p>

            <p>
                <strong>Author:</strong>
                ${book.author || "Unknown"}
            </p>

            <p>
                <strong>Publisher:</strong>
                ${book.publisher || "Not Available"}
            </p>

            <p>
                <strong>Year:</strong>
                ${book.year || "Not Available"}
            </p>

            <p>
                <strong>Category:</strong>
                ${book.category || "Not Available"}
            </p>

            <span class="book-type">

                ${
                    isEbook
                    ? "📖 eBook"
                    : "📚 Physical Book"
                }

            </span>

            <p>
                <strong>Status:</strong>
                ${status}
            </p>


            <div class="book-actions">
            ${
    isEbook
    ? `<button onclick="readEbook(${book.id})">📖 Read E-Book</button>`
    : ""
}


                ${
                    !isEbook && book.available

                    ?

                    `
                    <button onclick="borrowBook(${book.id})">
                        📥 Borrow
                    </button>
                    `

                    : ""
                }


                ${
                    !isEbook && !book.available

                    ?

                    `
                    <button onclick="returnBook(${book.id})">
                        📤 Return
                    </button>
                    `

                    : ""
                }


                <button onclick="toggleWishlist(${book.id})">

                    ${
                        book.wishlist
                        ? "💔 Remove"
                        : "❤️ Wishlist"
                    }

                </button>


                <button onclick="openReview(${book.id})">

                    ⭐ Review

                </button>


            </div>

        </div>

    `;

}


/* =====================================================
   ALL BOOKS
===================================================== */

function displayAllBooks() {

    const searchElement =
        document.getElementById("bookSearch");

    const categoryElement =
        document.getElementById("categoryFilter");

    const typeElement =
        document.getElementById("typeFilter");


    const search = searchElement
        ? searchElement.value.toLowerCase().trim()
        : "";


    const category = categoryElement
        ? categoryElement.value
        : "all";


    const type = typeElement
        ? typeElement.value
        : "all";


    const filtered = books.filter(book => {


        const matchesSearch =

            String(book.id)
                .toLowerCase()
                .includes(search)

            ||

            (book.title || "")
                .toLowerCase()
                .includes(search)

            ||

            (book.author || "")
                .toLowerCase()
                .includes(search);


        const matchesCategory =

            category === "all" ||

            book.category === category;


        const matchesType =

            type === "all" ||

            book.type === type;


        return matchesSearch &&
               matchesCategory &&
               matchesType;

    });


    document.getElementById("allBooksContainer").innerHTML =

        filtered.length

            ? filtered.map(createBookCard).join("")

            : "<p>No books found.</p>";

}


/* =====================================================
   AVAILABLE BOOKS
===================================================== */

function displayAvailableBooks() {

    const available = books.filter(book =>

        book.type !== "ebook" &&
        book.available === true

    );


    document.getElementById("availableContainer").innerHTML =

        available.length

            ? available.map(createBookCard).join("")

            : "<p>No books are currently available.</p>";

}


/* =====================================================
   EBOOKS
===================================================== */

function displayEbooks() {

    const ebooks = books.filter(book =>
        book.type === "ebook"
    );


    document.getElementById("ebookContainer").innerHTML =

        ebooks.length

            ? ebooks.map(createBookCard).join("")

            : "<p>No eBooks available.</p>";

}


/* =====================================================
   BORROW PAGE
===================================================== */

function displayBorrowBooks() {

    const available = books.filter(book =>

        book.type !== "ebook" &&
        book.available === true

    );


    document.getElementById("borrowContainer").innerHTML =

        available.length

            ? available.map(createBookCard).join("")

            : "<p>No books available for borrowing.</p>";

}


/* =====================================================
   BORROW BOOK
===================================================== */

async function borrowBook(id) {

    const book = books.find(book =>
        Number(book.id) === Number(id)
    );


    if (!book) return;


    if (book.type === "ebook") {

        alert("eBooks cannot be borrowed.");

        return;

    }


    if (!book.available) {

        alert("This book is already borrowed.");

        return;

    }


    try {

        const response = await fetch(
            `${API_URL}/${id}/borrow`,
            {
                method: "PUT"
            }
        );


        if (!response.ok) {

            const errorText = await response.text();

            console.error(errorText);

            throw new Error("Borrow failed");

        }


        alert(
            `"${book.title}" borrowed successfully! 📥`
        );


        await initializeApp();


    } catch (error) {

        console.error("Borrow error:", error);

        alert("❌ Failed to borrow book.");

    }

}


/* =====================================================
   RETURN PAGE
===================================================== */

function displayReturnBooks() {

    const borrowed = books.filter(book =>

        book.type !== "ebook" &&
        book.available === false

    );


    document.getElementById("returnContainer").innerHTML =

        borrowed.length

            ? borrowed.map(createBookCard).join("")

            : "<p>No borrowed books.</p>";

}


/* =====================================================
   RETURN BOOK
===================================================== */

async function returnBook(id) {

    const book = books.find(book =>
        Number(book.id) === Number(id)
    );


    if (!book) return;


    try {

        const response = await fetch(
            `${API_URL}/${id}/return`,
            {
                method: "PUT"
            }
        );


        if (!response.ok) {

            const errorText = await response.text();

            console.error(errorText);

            throw new Error("Return failed");

        }


        alert(
            `"${book.title}" returned successfully! 📚`
        );


        await initializeApp();


    } catch (error) {

        console.error("Return error:", error);

        alert("❌ Failed to return book.");

    }

}


/* =====================================================
   WISHLIST
===================================================== */

async function toggleWishlist(id) {

    const book = books.find(book =>
        Number(book.id) === Number(id)
    );

    if (!book) return;

    const newWishlistStatus = !book.wishlist;

    try {

        const response = await fetch(
            `${API_URL}/${id}/wishlist?wishlist=${newWishlistStatus}`,
            {
                method: "PUT"
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Wishlist error:", errorText);
            throw new Error("Wishlist update failed");
        }

        alert(
            newWishlistStatus
                ? "❤️ Added to wishlist!"
                : "💔 Removed from wishlist!"
        );

        await initializeApp();

    } catch (error) {

        console.error("Wishlist error:", error);
        alert("❌ Failed to update wishlist.");

    }
}


/* =====================================================
   DISPLAY WISHLIST
===================================================== */

function displayWishlist() {

    const wishlist = books.filter(book =>
        book.wishlist === true
    );


    document.getElementById("wishlistContainer").innerHTML =

        wishlist.length

            ? wishlist.map(createBookCard).join("")

            : "<p>Your wishlist is empty.</p>";

}


/* =====================================================
   ADD BOOK MODAL
===================================================== */

function openAddBook() {

    if (currentRole !== "ADMIN") {
        alert("Only ADMIN can add books.");
        return;
    }

    document.getElementById("addBookModal")
        .classList.remove("hidden");
}


function closeAddBook() {

    document.getElementById("addBookModal")
        .classList.add("hidden");

}


/* =====================================================
   ADD BOOK
===================================================== */

document.getElementById("addBookForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();
        if (currentRole !== "ADMIN") {
    alert("Only ADMIN can add books.");
    return;
}


        const title =
            document.getElementById("newTitle")
                .value.trim();


        const author =
            document.getElementById("newAuthor")
                .value.trim();


        const publisher =
            document.getElementById("newPublisher")
                .value.trim();


        const year =
            Number(
                document.getElementById("newYear")
                    .value
            );


        const category =
            document.getElementById("newCategory")
                .value;


        const type =
            document.getElementById("newType")
                .value;


        const newBook = {

            title: title,

            author: author,

            publisher: publisher,

            year: year,

            category: category,

            type: type,

            available: true,

            wishlist: false,

            rating: 0,

            review: ""

        };


        try {

            const response = await fetch(
                API_URL,
                {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(newBook)

                }
            );


            if (!response.ok) {

                const errorText =
                    await response.text();

                console.error(
                    "Add book API error:",
                    errorText
                );

                throw new Error("Failed to add book");

            }


            alert(
                "Book added successfully! 📚"
            );


            this.reset();

            closeAddBook();

            await initializeApp();


        } catch (error) {

            console.error(
                "Add book error:",
                error
            );

            alert(
                "❌ Failed to add book."
            );

        }

    });


/* =====================================================
   CATEGORY FILTER
===================================================== */

function updateCategoryFilter() {

    const select =
        document.getElementById("categoryFilter");


    if (!select) return;


    const categories = [

        ...new Set(

            books
                .map(book => book.category)
                .filter(category => category)

        )

    ];


    select.innerHTML =
        `<option value="all">
            All Categories
        </option>`;


    categories.forEach(category => {

        select.innerHTML +=

            `<option value="${category}">
                ${category}
            </option>`;

    });

}


/* =====================================================
   CATEGORIES
===================================================== */

function displayCategories() {

    const categories = [

        ...new Set(

            books
                .map(book => book.category)
                .filter(category => category)

        )

    ];


    const container =
        document.getElementById(
            "categoriesContainer"
        );


    container.innerHTML =

        categories.map(category => {


            const count =
                books.filter(book =>
                    book.category === category
                ).length;


            return `

                <div
                    class="category-card"
                    onclick="showCategoryBooks('${category}')">

                    <h3>
                        🏷️ ${category}
                    </h3>

                    <p>
                        ${count} book(s)
                    </p>

                </div>

            `;

        }).join("");

}


function showCategoryBooks(category) {

    const selected =
        books.filter(book =>
            book.category === category
        );


    document.getElementById(
        "categoryBooks"
    ).innerHTML = `

        <h2>
            ${category} Books
        </h2>

        <br>

        <div class="book-grid">

            ${
                selected.length

                ? selected
                    .map(createBookCard)
                    .join("")

                : "<p>No books found.</p>"
            }

        </div>

    `;

}


/* =====================================================
   REVIEW MODAL
===================================================== */

function openReview(id) {

    const book = books.find(book =>
        Number(book.id) === Number(id)
    );


    if (!book) return;


    selectedBookId = Number(id);

    selectedRating = Number(book.rating) || 0;


    document.getElementById(
        "reviewBookTitle"
    ).textContent = book.title;


    document.getElementById(
        "reviewText"
    ).value = book.review || "";


    updateStars();


    document.getElementById(
        "reviewModal"
    ).classList.remove("hidden");

}


function closeReview() {

    document.getElementById(
        "reviewModal"
    ).classList.add("hidden");

}


function setRating(rating) {

    selectedRating = rating;

    updateStars();

}


function updateStars() {

    const stars =
        document.querySelectorAll(
            "#starBox span"
        );


    stars.forEach((star, index) => {

        if (index < selectedRating) {

            star.classList.add("selected");

        } else {

            star.classList.remove("selected");

        }

    });

}


/* =====================================================
   SUBMIT REVIEW
===================================================== */

async function submitReview() {

    if (selectedBookId === null) {

        alert("Please select a book.");

        return;

    }


    const book = books.find(book =>
        Number(book.id) === Number(selectedBookId)
    );


    if (!book) {

        alert("Book not found.");

        return;

    }


    if (selectedRating === 0) {

        alert("Please select a rating.");

        return;

    }


    const review =
        document.getElementById(
            "reviewText"
        ).value.trim();


    try {

        const url =
            `${API_URL}/${selectedBookId}/review` +
            `?rating=${selectedRating}` +
            `&review=${encodeURIComponent(review)}`;


        console.log(
            "Submitting review to:",
            url
        );


        const response = await fetch(
            url,
            {
                method: "PUT"
            }
        );


        if (!response.ok) {

            const errorText =
                await response.text();

            console.error(
                "Review API error:",
                errorText
            );

            throw new Error(
                "Review request failed"
            );

        }


        const updatedBook =
            await response.json();


        console.log(
            "Review updated:",
            updatedBook
        );


        alert(
            "Review submitted successfully! ⭐"
        );


        closeReview();


        await initializeApp();


    } catch (error) {

        console.error(
            "Review error:",
            error
        );

        alert(
            "❌ Failed to submit review."
        );

    }

}


/* =====================================================
   DISPLAY REVIEWS
===================================================== */

function displayReviews() {

    const reviewed =
        books.filter(book =>
            Number(book.rating) > 0
        );


    document.getElementById(
        "reviewContainer"
    ).innerHTML =

        reviewed.length

        ?

        reviewed.map(book => `

            <div class="book-card">

                <h3>
                    ${book.title}
                </h3>

                <p>
                    ⭐ ${book.rating}/5
                </p>

                <p>
                    ${book.review || "No written review."}
                </p>

                <button
                    class="primary-btn"
                    onclick="openReview(${book.id})">

                    Edit Review

                </button>

            </div>

        `).join("")

        :

        "<p>No reviews yet.</p>";

}


/* =====================================================
   STATISTICS
===================================================== */

function displayStatistics() {

    const total =
        books.length;


    const physical =
        books.filter(book =>
            book.type !== "ebook"
        ).length;


    const ebooks =
        books.filter(book =>
            book.type === "ebook"
        ).length;


    const available =
        books.filter(book =>
            book.type !== "ebook" &&
            book.available === true
        ).length;


    document.getElementById(
        "statisticsContainer"
    ).innerHTML = `

        <div class="stat-card">

            <h3>
                Total Books
            </h3>

            <strong>
                ${total}
            </strong>

        </div>


        <div class="stat-card">

            <h3>
                Physical Books
            </h3>

            <strong>
                ${physical}
            </strong>

        </div>


        <div class="stat-card">

            <h3>
                eBooks
            </h3>

            <strong>
                ${ebooks}
            </strong>

        </div>


        <div class="stat-card">

            <h3>
                Available
            </h3>

            <strong>
                ${available}
            </strong>

        </div>

    `;


    displayCategoryStatistics();

}


function displayCategoryStatistics() {

    const categories = [

        ...new Set(

            books
                .map(book => book.category)
                .filter(category => category)

        )

    ];


    const container =
        document.getElementById(
            "categoryStatistics"
        );


    container.innerHTML =

        categories.map(category => {


            const count =
                books.filter(book =>
                    book.category === category
                ).length;


            return `

                <div
                    class="dashboard-card"
                    style="margin-bottom:10px;">

                    <h3>
                        ${category}
                    </h3>

                    <strong>
                        ${count}
                    </strong>

                </div>

            `;

        }).join("");

}


/* =====================================================
   DARK MODE
===================================================== */

function toggleTheme() {

    document.body.classList.toggle("dark");


    const button =
        document.getElementById(
            "themeBtn"
        );


    if (
        document.body.classList.contains("dark")
    ) {

        button.textContent =
            "☀️ Light Mode";

    } else {

        button.textContent =
            "🌙 Dark Mode";

    }

}


/* =====================================================
   LOGOUT
===================================================== */

function logout() {

    if (!confirm("Are you sure you want to logout?")) return;

    sessionStorage.clear();

    currentUser = null;
    currentRole = "USER";
    authHeader = null;

    document.getElementById("app").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");

    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
    document.getElementById("loginError").textContent = "";
}


/* =====================================================
   AUTO LOGIN
===================================================== */

const savedUser = sessionStorage.getItem("bookUser");
const savedRole = sessionStorage.getItem("bookRole");
const savedAuth = sessionStorage.getItem("bookAuth");

if (savedUser && savedRole && savedAuth) {

    currentUser = savedUser;
    currentRole = savedRole;
    authHeader = savedAuth;

    document.getElementById("loginPage")
        .classList.add("hidden");

    document.getElementById("app")
        .classList.remove("hidden");

    document.getElementById("loggedUser")
        .textContent = savedUser;

    applyRolePermissions();

    initializeApp();
}


/* =====================================================
   E-BOOK READER
===================================================== */
function readEbook(id) {

    const book = books.find(b => Number(b.id) === Number(id));

    if (!book) {
        alert("E-Book is not available.");
        return;
    }

    let ebookUrl;

    if (book.title.toLowerCase().includes("rich dad poor dad")) {
        ebookUrl = "http://localhost:8080/ebooks/rich-dad-poor-dad.pdf";
    }
    else if (book.title.toLowerCase().includes("atomic habits")) {
        ebookUrl = "http://localhost:8080/ebooks/atomic-habits.pdf";
    }
    else {
        alert("E-Book is not available for this book.");
        return;
    }

    window.open(ebookUrl, "_blank");
}


function closeEbook() {
    document.getElementById("ebookModal").classList.add("hidden");
    document.getElementById("ebookFrame").src = "";
}
function applyRolePermissions() {

    const adminButton =
        document.getElementById("addBookMenuBtn");

    if (adminButton) {
        adminButton.style.display =
            currentRole === "ADMIN" ? "block" : "none";
    }

    const adminLabel =
        document.getElementById("loggedUser");

    if (adminLabel) {
        adminLabel.textContent =
            currentUser + " (" + currentRole + ")";
    }
}