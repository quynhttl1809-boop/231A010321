let cart = JSON.parse(localStorage.getItem('shoppingCart')) || [];
let orders = JSON.parse(localStorage.getItem('orderHistory')) || [];

const products = {
    '20': { name: 'Balo Leo Núi 50L', price: 450000 },
    '20': { name: 'Vali Du Lịch', price: 950000 },
    '5': { name: 'Lều Cắm Trại', price: 2200000 },
    '20': { name: 'Giày Trekking', price: 1500000 },
    '10': { name: 'Đèn Pin', price: 300000 },
    '40': { name: 'Mũ Cói Đi Biển', price: 250000 },
    '15': { name: 'Túi Ngủ', price: 450000 },
    '40': { name: 'Áo Khoác Gió', price: 350000 },
    '20': { name: 'Bộ Dụng Cụ', price: 150000 },
    '30': { name: 'Gối Cổ Chữ U', price: 120000 }, 
    '20': { name: 'Gậy Leo Núi', price: 320000 },
};

function formatCurrency(number) {
    return number.toLocaleString('vi-VN') + ' VNĐ';
}

function saveCart() {
    localStorage.setItem('shoppingCart', JSON.stringify(cart));
    updateTabCounts();
}

function saveOrders() {
    localStorage.setItem('orderHistory', JSON.stringify(orders));
    updateTabCounts();
}

function updateTabCounts() {
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0); 
    const orderCount = orders.length;

    const cartTab = document.querySelector('.shopping-tabs button:nth-child(2)'); 
    if (cartTab) cartTab.innerHTML = `Giỏ Hàng (${cartCount})`;

    const orderTab = document.querySelector('.shopping-tabs button:nth-child(3)');
    if (orderTab) orderTab.innerHTML = `Đơn Hàng (${orderCount})`;
}

function addToCart(productId, price) {
    let existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            name: products[productId] ? products[productId].name : `Sản phẩm ${productId}`,
            price: price,
            quantity: 1
        });
    }
    saveCart();
    
    const productName = products[productId] ? products[productId].name : `Sản phẩm ${productId}`;
    alert(`${productName} đã được thêm vào giỏ hàng!`);
    
    if (document.getElementById('giohang') && document.getElementById('giohang').classList.contains('active')) {
        renderCart();
    }
}

function removeItemFromCart(productId) {
    const index = cart.findIndex(item => item.id === productId);

    if (index !== -1) {
        cart.splice(index, 1);
        saveCart();
        renderCart();
    }
}

function renderCart() {
    const cartItemsDiv = document.getElementById('cart-items');
    let totalPrice = 0;
    let html = '';

    if (!cartItemsDiv) return; 

    if (cart.length === 0) {
        html = '<p style="text-align: center; margin-top: 30px; color: #4d1185;">Giỏ hàng trống. Hãy thêm sản phẩm để mua sắm!</p>'; 
    } else {
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            totalPrice += itemTotal;
            html += `
                <div class="cart-item">
                    <div class="cart-item-details">
                        ${item.name} (x${item.quantity})
                    </div>
                    <span>${formatCurrency(itemTotal)}</span>
                    <button class="remove-btn" data-product-id="${item.id}">Xóa</button>
                </div>
            `;
        });
        html += `<div id="cart-total-price">Tổng cộng: ${formatCurrency(totalPrice)}</div>`;
    }

    cartItemsDiv.innerHTML = html;

    document.querySelectorAll('.remove-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.target.getAttribute('data-product-id');
            removeItemFromCart(productId);
        });
    });

    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.disabled = cart.length === 0;
        checkoutBtn.style.opacity = cart.length === 0 ? '0.6' : '1';
    }
}

function cancelOrder(orderId) {
    const orderIndex = orders.findIndex(o => o.id === orderId);
    
    if (orderIndex !== -1) {
        orders.splice(orderIndex, 1);
        saveOrders();
        renderOrders();
        alert(`Đơn hàng #${orderId} đã được hủy.`);
    } else {
        alert('Không tìm thấy đơn hàng cần hủy.');
    }
}

function renderOrders() {
    const orderHistoryDiv = document.getElementById('order-history');
    let html = '';

    if (!orderHistoryDiv) return; 

    if (orders.length === 0) {
        html = '<p style="text-align: center; margin-top: 30px; color: #4d1185;">Chưa có đơn hàng nào.</p>';
    } else {
        orders.sort((a, b) => b.timestamp - a.timestamp); // Sắp xếp mới nhất lên đầu
        
        orders.forEach(order => {
            const date = new Date(order.timestamp).toLocaleString('vi-VN');
            const status = order.status || 'Đang xử lý'; 
            const statusColor = status === 'Đã Hủy' ? 'red' : (status === 'Hoàn thành' ? 'green' : 'blue');
            const isCancellable = status === 'Đang xử lý';

            html += `
                <div class="order-item">
                    <div class="order-item-details">
                        <strong>Đơn hàng #${order.id}</strong> (Ngày: ${date})<br>
                        ${order.items.length} sản phẩm - Tổng: ${formatCurrency(order.totalPrice)}<br>
                        <span style="color: ${statusColor}; font-weight: bold;">Trạng thái: ${status}</span>
                    </div>
                    ${isCancellable ? `<button class="cancel-order-btn" data-order-id="${order.id}">Hủy mua</button>` : ''}
                </div>
            `;
        });
    }

    orderHistoryDiv.innerHTML = html;

    document.querySelectorAll('.cancel-order-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const orderId = e.target.getAttribute('data-order-id');
            if (confirm(`Bạn có chắc chắn muốn hủy đơn hàng #${orderId} không?`)) {
                cancelOrder(orderId);
            }
        });
    });
}

function showShoppingTab(tabId) {
    document.querySelectorAll('.shopping-content').forEach(content => {
        content.classList.remove('active');
    });
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });

    const targetContent = document.getElementById(tabId);
    const targetButton = document.querySelector(`.tab-button[onclick*='${tabId}']`);

    if (targetContent) targetContent.classList.add('active');
    if (targetButton) {
        targetButton.classList.add('active');
    }
    
    if (tabId === 'giohang') {
        renderCart(); 
    } else if (tabId === 'donhang') {
        renderOrders(); 
    }
}

function openPurchaseForm(productName, price, productId) {
    const modal = document.getElementById('purchase-modal');
    const summary = document.getElementById('product-summary-info');
    
    if (!modal) return;

    summary.innerHTML = `<strong>Sản phẩm:</strong> ${productName} <br> <strong>Tổng tiền:</strong> ${formatCurrency(price)}`;
    document.getElementById('purchase-hidden-data').value = JSON.stringify({
        id: productId,
        name: productName,
        price: price
    });
    
    modal.style.display = 'block';
}

function closePurchaseForm() {
    const modal = document.getElementById('purchase-modal');
    if (modal) {
        modal.style.display = 'none';
        const form = document.getElementById('purchase-form');
        if (form) form.reset();
    }
}

function openBookingForm(tourName) {
    const modal = document.getElementById('booking-modal');
    const tourNameDisplay = document.getElementById('tour-name-display'); 
    
    if (!modal) return;

    if (tourNameDisplay) {
        tourNameDisplay.textContent = tourName;
    }
    
    modal.style.display = 'block';
}

function closeBookingForm() {
    const modal = document.getElementById('booking-modal');
    if (modal) {
        modal.style.display = 'none';
        const form = document.getElementById('booking-form');
        if (form) form.reset();
    }
}

function initializeTypingEffect() {
    const textElement = document.getElementById('typing-text-display') || document.getElementById('typing-text');
    if (!textElement) return;

    const phrases = [
        "Trải nghiệm những hành trình không thể nào quên.",
        "Bạn muốn đi đâu?",
        "Khám Phá Việt Nam cùng chúng tôi!",
    ];

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;
    let deletingSpeed = 50;
    let pauseTime = 1500;
    
    function typeWriter() {
        const currentPhrase = phrases[phraseIndex];

        if (isDeleting) {
            textElement.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            textElement.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? deletingSpeed : typingSpeed;

        if (!isDeleting && charIndex === currentPhrase.length) {
            speed = pauseTime;
            isDeleting = true;
        } 
        else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            speed = typingSpeed;
        }

        setTimeout(typeWriter, speed);
    }
    setTimeout(typeWriter, 500);
}

function initializeScrollReveal() {
    const revealItems = document.querySelectorAll('.reveal-item, .diadiem-card, .tour-card-preview, .product-item');
    if (revealItems.length === 0) return;

    revealItems.forEach(item => {
        if (!item.classList.contains('reveal-item-init')) {
            item.classList.add('reveal-item-init');
        }
    });

    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;
        const elementVisible = 150; 
        revealItems.forEach(item => {
            const elementTop = item.getBoundingClientRect().top;
            if (elementTop < windowHeight - elementVisible) {
                item.classList.add('active');
            }
        });
    };
    
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll();
}

function initializeNavbar() {
    const currentPage = window.location.pathname.split("/").pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href').split("/").pop() || 'index.html';
        if(linkHref === currentPage) {
            link.classList.add('active');
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initializeNavbar();
    initializeTypingEffect();
    initializeScrollReveal();

    updateTabCounts();

    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.target.getAttribute('data-product-id');
            const price = parseInt(e.target.getAttribute('data-price')); 
            addToCart(productId, price);
        });
    });

    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length > 0) {
                const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
                openPurchaseForm(`Giỏ Hàng (${cart.length} sản phẩm)`, totalPrice, 'all'); 
            } else {
                alert('Giỏ hàng của bạn đang trống!');
            }
        });
    }

    const purchaseForm = document.getElementById('purchase-form');
    if (purchaseForm) {
        purchaseForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const hiddenData = JSON.parse(document.getElementById('purchase-hidden-data').value);
            const name = document.getElementById('purchase-name').value;
            const phone = document.getElementById('purchase-phone').value;
            const address = document.getElementById('purchase-address').value;
            
            const newOrder = {
                id: Date.now().toString().slice(-6), 
                timestamp: Date.now(),
                customer: name,
                address: address,
                phone: phone,
                status: 'Đang xử lý', 
                totalPrice: hiddenData.price,
                items: hiddenData.id === 'all' ? [...cart] : [{id: hiddenData.id, name: hiddenData.name, price: hiddenData.price, quantity: 1}]
            };

            orders.push(newOrder);
            saveOrders();
            
            if (hiddenData.id === 'all') {
                cart = []; 
                saveCart();
            }
            
            alert(`Đơn hàng #${newOrder.id} (${newOrder.items.length} sản phẩm) đã được đặt thành công!`);
            closePurchaseForm();

            if (document.getElementById('donhang')) {
                showShoppingTab('donhang'); 
            }
        });
    }

    document.querySelectorAll('.dat-tour-btn, .book-tour-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            let tourName = e.target.getAttribute('data-tour-name') || 
                           e.target.closest('.tour-item')?.querySelector('h3')?.textContent.trim() || 
                           'Tour du lịch';
            
            openBookingForm(tourName);
        });
    });

    const bookingForm = document.getElementById('booking-form');
    if(bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Đặt Tour thành công! Chúng tôi sẽ liên hệ sớm để xác nhận thông tin.');
            closeBookingForm(); 
        });
    }

    window.onclick = function(event) {
        const purchaseModal = document.getElementById('purchase-modal');
        const bookingModal = document.getElementById('booking-modal'); 
        
        if (event.target === purchaseModal) {
            closePurchaseForm();
        }
        
        if (event.target === bookingModal) {
            closeBookingForm();
        }
    }

    if (document.getElementById('sanpham')) {
        showShoppingTab('sanpham');
    }
});

window.showShoppingTab = showShoppingTab;
window.addToCart = addToCart; 
window.openPurchaseForm = openPurchaseForm;
window.closePurchaseForm = closePurchaseForm;
window.removeItemFromCart = removeItemFromCart; 
window.cancelOrder = cancelOrder; 
window.openBookingForm = openBookingForm; 
window.closeBookingForm = closeBookingForm;