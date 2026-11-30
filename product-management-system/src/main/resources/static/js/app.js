const API = '/api/v1/products';

const $ = id => document.getElementById(id);

let products = [];
let toastTimer;
let pendingDeleteId = null;


/* NOTIFICATION */

function notify(message, isError = false) {

    const el = $('toast');

    el.textContent = message;

    el.style.background = isError
        ? '#a83246'
        : '#24263b';

    el.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(
        () => el.classList.remove('show'),
        3200
    );

}


/* API REQUEST */

async function request(url, options = {}) {

    const response = await fetch(url, {

        ...options,

        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        }

    });

    if (response.status === 204) {
        return null;
    }

    const text = await response.text();

    let data;

    try {

        data = text ? JSON.parse(text) : null;

    } catch {

        data = text;

    }

    if (!response.ok) {

        let message =
            typeof data === 'string'
                ? data
                : (
                    data?.message ||
                    data?.error ||
                    data?.details ||
                    `Request failed (${response.status})`
                );

        if (Array.isArray(data?.errors)) {
            message = data.errors.join(' ');
        }

        throw new Error(message);

    }

    return data;

}


/* FORMATTING */

function money(value) {

    return new Intl.NumberFormat('en-IN', {

        style: 'currency',

        currency: 'INR',

        maximumFractionDigits: 2

    }).format(Number(value || 0));

}


/* HTML ESCAPING */

function escapeHtml(value) {

    return String(value ?? '').replace(
        /[&<>"']/g,

        c => ({

            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'

        }[c])

    );

}


/* STOCK STATUS */

function stockBadge(qty) {

    if (qty === 0) {

        return '<span class="badge out">Out of stock</span>';

    }

    if (qty <= 5) {

        return '<span class="badge low">Low stock</span>';

    }

    return '<span class="badge in">In stock</span>';

}


/* PRODUCT ROW */

function rowProduct(p, withActions = false) {

    return `

        ${withActions ? `<td>#${p.productId}</td>` : ''}

        <td>

            <span class="product-name">
                ${escapeHtml(p.productName)}
            </span>

            ${withActions ? '' : `

                <span class="product-sub">
                    ID #${p.productId}
                </span>

            `}

        </td>

        <td>${escapeHtml(p.category)}</td>

        <td>${money(p.price)}</td>

        <td>${p.quantity}</td>

        <td>${stockBadge(Number(p.quantity))}</td>

        ${withActions ? `

            <td>

                <button
                    class="table-action"
                    data-edit="${p.productId}">
                    Edit
                </button>

                <button
                    class="table-action delete"
                    data-delete="${p.productId}">
                    Delete
                </button>

            </td>

        ` : ''}

    `;

}


/* DASHBOARD STATISTICS */

function render() {

    const total = products.length;

    const units = products.reduce(

        (s, p) => s + Number(p.quantity || 0),

        0

    );

    const value = products.reduce(

        (s, p) =>

            s + Number(p.price || 0) * Number(p.quantity || 0),

        0

    );

    const low = products.filter(

        p => Number(p.quantity) <= 5

    ).length;


    $('totalProducts').textContent =
        total.toLocaleString('en-IN');

    $('totalUnits').textContent =
        units.toLocaleString('en-IN');

    $('inventoryValue').textContent =
        money(value);

    $('lowStock').textContent =
        low.toLocaleString('en-IN');


    const recent = [...products]

        .sort((a, b) =>

            Number(b.productId) - Number(a.productId)

        )

        .slice(0, 5);


    $('recentRows').innerHTML = recent.length

        ? recent.map(p =>

            `<tr>${rowProduct(p)}</tr>`

        ).join('')

        : `

            <tr>

                <td colspan="5" class="empty-cell">
                    No products yet. Add your first product.
                </td>

            </tr>

        `;


    renderProducts();

}


/* DISPLAY ALL PRODUCTS */

function renderProducts() {

    const q = $('searchInput').value.trim().toLowerCase();

    const filtered = products.filter(p =>

        String(p.productName).toLowerCase().includes(q) ||

        String(p.category).toLowerCase().includes(q) ||

        String(p.productId).includes(q)

    );


    $('resultCount').textContent =

        `${filtered.length} product${filtered.length === 1 ? '' : 's'}`;


    $('productRows').innerHTML = filtered.length

        ? filtered.map(p =>

            `<tr>${rowProduct(p, true)}</tr>`

        ).join('')

        : `

            <tr>

                <td colspan="7" class="empty-cell">
                    No matching products found.
                </td>

            </tr>

        `;

}


/* LOAD PRODUCTS */

async function loadProducts() {

    try {

        products = await request(API) || [];

        render();

    } catch (e) {

        notify(`Could not load products: ${e.message}`, true);

        $('recentRows').innerHTML = `

            <tr>

                <td colspan="5" class="empty-cell">
                    Could not connect to the API.
                    Check that Spring Boot is running.
                </td>

            </tr>

        `;

    }

}


/* NAVIGATION */

function showSection(name) {

    document.querySelectorAll('.page-section')

        .forEach(s =>

            s.classList.toggle('hidden', s.id !== name)

        );


    document.querySelectorAll('.nav-link')

        .forEach(a =>

            a.classList.toggle(

                'active',

                a.dataset.section === name

            )

        );


    $('pageTitle').textContent = {

        overview: 'Overview',

        products: 'All Products',

        operations: 'Product Operations',

        reports: 'Reports & Insights'

    }[name] || 'Overview';


    history.replaceState(null, '', `#${name}`);

}


document.querySelectorAll('.nav-link').forEach(a => {

    a.addEventListener('click', e => {

        e.preventDefault();

        showSection(a.dataset.section);

    });

});


document.querySelectorAll('[data-go]').forEach(b => {

    b.addEventListener('click', () =>

        showSection(b.dataset.go)

    );

});


/* ADD / UPDATE PRODUCT MODAL */

function openModal(product = null) {

    $('productForm').reset();

    $('productId').value = product?.productId || '';

    $('modalTitle').textContent =

        product ? 'Update Product' : 'Add New Product';

    $('saveProduct').textContent =

        product ? 'Save Changes' : 'Save Product';


    if (product) {

        $('productName').value = product.productName;

        $('productCategory').value = product.category;

        $('productPrice').value = product.price;

        $('productQuantity').value = product.quantity;

    }


    $('productModal').classList.remove('hidden');

    $('productName').focus();

}


function closeModal() {

    $('productModal').classList.add('hidden');

}


$('quickAdd').onclick =
$('addProductBtn').onclick =
$('createOperation').onclick = () => openModal();


$('closeModal').onclick =
$('cancelModal').onclick = closeModal;


$('productModal').addEventListener('click', e => {

    if (e.target === $('productModal')) {

        closeModal();

    }

});


/* SEARCH */

$('searchInput').addEventListener('input', renderProducts);


/* CREATE AND UPDATE PRODUCT */

$('productForm').addEventListener('submit', async e => {

    e.preventDefault();

    const id = $('productId').value;


    const payload = {

        productName: $('productName').value.trim(),

        category: $('productCategory').value.trim(),

        price: Number($('productPrice').value),

        quantity: Number($('productQuantity').value)

    };


    if (

        !payload.productName ||

        !payload.category ||

        !Number.isFinite(payload.price) ||

        !Number.isInteger(payload.quantity) ||

        payload.price <= 0 ||

        payload.quantity < 0

    ) {

        notify(

            'Enter valid details. Price must be above zero and quantity must be a non-negative whole number.',

            true

        );

        return;

    }


    try {

        await request(

            id ? `${API}/${id}` : API,

            {

                method: id ? 'PUT' : 'POST',

                body: JSON.stringify(payload)

            }

        );


        closeModal();

        notify(

            id

                ? 'Product updated successfully.'

                : 'Product created successfully.'

        );


        await loadProducts();

    } catch (err) {

        notify(err.message, true);

    }

});


/* EDIT PRODUCT */

function editProduct(id) {

    const product = products.find(

        p => Number(p.productId) === Number(id)

    );

    if (product) {

        openModal(product);

    } else {

        notify('Product not found.', true);

    }

}


/* CUSTOM DELETE CONFIRMATION MODAL */

function openDeleteModal(product) {

    if (!product) {

        notify('Product not found.', true);

        return;

    }


    pendingDeleteId = Number(product.productId);


    $('deleteProductName').textContent = product.productName;

    $('deleteProductId').textContent =

        `Product ID: #${product.productId}`;


    $('confirmDelete').disabled = false;

    $('confirmDelete').textContent = 'Delete Product';


    $('deleteModal').classList.remove('hidden');

}


function closeDeleteModal() {

    $('deleteModal').classList.add('hidden');

    pendingDeleteId = null;

}


$('cancelDelete').addEventListener('click', closeDeleteModal);


$('deleteModal').addEventListener('click', e => {

    if (e.target === $('deleteModal')) {

        closeDeleteModal();

    }

});


/* TABLE EDIT AND DELETE BUTTONS */

document.addEventListener('click', e => {

    const edit = e.target.closest('[data-edit]');

    const del = e.target.closest('[data-delete]');


    if (edit) {

        editProduct(edit.dataset.edit);

    }


    if (del) {

        const id = Number(del.dataset.delete);

        const product = products.find(

            p => Number(p.productId) === id

        );

        openDeleteModal(product);

    }

});


/* CONFIRM ACTUAL DELETION */

$('confirmDelete').addEventListener('click', async () => {

    if (pendingDeleteId === null) {

        return;

    }


    const id = pendingDeleteId;

    const button = $('confirmDelete');


    button.disabled = true;

    button.textContent = 'Deleting...';


    try {

        await request(`${API}/${id}`, {

            method: 'DELETE'

        });


        closeDeleteModal();

        notify('Product deleted successfully.');


        await loadProducts();


        $('deleteId').value = '';

    } catch (err) {

        notify(err.message, true);

    } finally {

        button.disabled = false;

        button.textContent = 'Delete Product';

    }

});


/* READ PRODUCT BY ID */

$('readForm').addEventListener('submit', async e => {

    e.preventDefault();

    const id = $('readId').value;


    try {

        const p = await request(`${API}/${id}`);


        $('readResult').innerHTML = `

            <strong>${escapeHtml(p.productName)}</strong>

            <br>

            Category: ${escapeHtml(p.category)}

            <br>

            Price: ${money(p.price)}

            · Quantity: ${p.quantity}

        `;

    } catch (err) {

        $('readResult').textContent = err.message;

        notify(err.message, true);

    }

});


/* UPDATE PRODUCT BY ID */

$('updateForm').addEventListener('submit', async e => {

    e.preventDefault();

    const id = Number($('updateId').value);


    try {

        const p = await request(`${API}/${id}`);

        showSection('products');

        openModal(p);

    } catch (err) {

        notify(err.message, true);

    }

});


/* DELETE PRODUCT BY ID USING CUSTOM MODAL */

$('deleteForm').addEventListener('submit', e => {

    e.preventDefault();

    const id = Number($('deleteId').value);


    const product = products.find(

        p => Number(p.productId) === id

    );


    if (!product) {

        notify('Product not found.', true);

        return;

    }


    openDeleteModal(product);

});


/* REPORT DISPLAY */

function renderReport(title, data) {

    $('reportTitle').textContent = title;

    $('reportSubtitle').textContent =

        `${data.length} result${data.length === 1 ? '' : 's'} returned by the API.`;


    $('reportRows').innerHTML = data.length

        ? data.map(p => `

            <tr>

                <td>#${p.productId}</td>

                <td>
                    <span class="product-name">
                        ${escapeHtml(p.productName)}
                    </span>
                </td>

                <td>${escapeHtml(p.category)}</td>

                <td>${money(p.price)}</td>

                <td>${p.quantity}</td>

            </tr>

        `).join('')

        : `

            <tr>

                <td colspan="5" class="empty-cell">
                    No products match this report.
                </td>

            </tr>

        `;

}


/* PRICE REPORT */

$('priceReport').addEventListener('submit', async e => {

    e.preventDefault();

    try {

        const min = $('minPrice').value;

        const data = await request(

            `${API}/reports/price?minPrice=${encodeURIComponent(min)}`

        );


        renderReport(

            `Products priced at or above ${money(min)}`,

            data

        );

    } catch (err) {

        notify(err.message, true);

    }

});


/* CATEGORY REPORT */

$('categoryReport').addEventListener('submit', async e => {

    e.preventDefault();

    try {

        const category = $('categoryName').value.trim();

        const data = await request(

            `${API}/reports/category?category=${encodeURIComponent(category)}`

        );


        renderReport(

            `Category: ${category}`,

            data

        );

    } catch (err) {

        notify(err.message, true);

    }

});


/* TOP STOCK REPORT */

$('stockReport').addEventListener('submit', async e => {

    e.preventDefault();

    try {

        const limit = $('stockLimit').value;

        const data = await request(

            `${API}/reports/top-stock?limit=${encodeURIComponent(limit)}`

        );


        renderReport(

            `Top ${limit} Products by Stock`,

            data

        );

    } catch (err) {

        notify(err.message, true);

    }

});


/* CLEAR REPORT */

$('clearReport').onclick = () => {

    $('reportTitle').textContent = 'Report Results';

    $('reportSubtitle').textContent =

        'Your generated report will appear here.';


    $('reportRows').innerHTML = `

        <tr>

            <td colspan="5" class="empty-cell">
                No report generated yet.
            </td>

        </tr>

    `;

};


/* KEYBOARD CONTROLS */

document.addEventListener('keydown', e => {

    if (e.key === 'Escape') {

        if (!$('deleteModal').classList.contains('hidden')) {

            closeDeleteModal();

        } else if (!$('productModal').classList.contains('hidden')) {

            closeModal();

        }

    }

});


/* INITIALIZE DASHBOARD */

const initial = location.hash.replace('#', '');

showSection(

    ['overview', 'products', 'operations', 'reports'].includes(initial)

        ? initial

        : 'overview'

);

loadProducts();