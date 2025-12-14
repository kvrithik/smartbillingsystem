// Load items from localStorage
let items = JSON.parse(localStorage.getItem('hardwareItems')) || [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadItems();
    loadCart();
    updateTotals();
    
    // Labour input listener
    document.getElementById('labour').addEventListener('input', updateTotals);
});

function loadItems() {
    const itemsList = document.getElementById('items-list');
    itemsList.innerHTML = '';
    
    // Group items by name
    const groupedItems = {};
    items.forEach(item => {
        if (!groupedItems[item.name]) {
            groupedItems[item.name] = [];
        }
        groupedItems[item.name].push(item);
    });
    
    Object.keys(groupedItems).forEach(itemName => {
        const itemCard = document.createElement('div');
        itemCard.className = 'item-card';
        
        const itemsForName = groupedItems[itemName];
        const latestItem = itemsForName[itemsForName.length - 1]; // Get latest price
        
        itemCard.innerHTML = `
            <h3>${itemName}</h3>
            <div class="price">₹${latestItem.price.toFixed(2)}</div>
            <p>Type: ${latestItem.type === 'direct' ? 'Direct Price' : 'Quantity × Price'}</p>
            <button class="btn btn-primary" onclick="addToCart('${itemName}', ${latestItem.price}, '${latestItem.type}')">
                Add to Cart
            </button>
        `;
        
        itemsList.appendChild(itemCard);
    });
}

function addToCart(itemName, price, type) {
    const existingItem = cart.find(item => item.name === itemName);
    
    if (existingItem) {
        if (type === 'quantity') {
            existingItem.quantity += 1;
        }
    } else {
        cart.push({
            name: itemName,
            price: price,
            type: type,
            quantity: type === 'direct' ? 1 : 1,
            total: type === 'direct' ? price : price
        });
    }
    
    updateCartItemTotal(cart.find(item => item.name === itemName));
    saveCart();
    loadCart();
    updateTotals();
}

function updateCartItemTotal(item) {
    if (item.type === 'direct') {
        item.total = item.price;
    } else {
        item.total = item.quantity * item.price;
    }
}

function loadCart() {
    const cartItems = document.getElementById('cart-items');
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">Cart is empty</p>';
        return;
    }
    
    cart.forEach((item, index) => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        
        cartItem.innerHTML = `
            <div class="item-info">
                <div class="item-name">${item.name}</div>
                <div class="item-details">
                    ${item.type === 'quantity' 
                        ? `Quantity: <input type="number" class="quantity-input" value="${item.quantity}" min="1" onchange="updateQuantity(${index}, this.value)"> × ₹${item.price.toFixed(2)}`
                        : `Price: ₹${item.price.toFixed(2)}`
                    }
                </div>
            </div>
            <div class="item-actions">
                <span style="font-weight: bold; font-size: 1.1em;">₹${item.total.toFixed(2)}</span>
                <button class="btn btn-danger" onclick="removeFromCart(${index})">Remove</button>
            </div>
        `;
        
        cartItems.appendChild(cartItem);
    });
}

function updateQuantity(index, quantity) {
    cart[index].quantity = parseInt(quantity);
    updateCartItemTotal(cart[index]);
    saveCart();
    loadCart();
    updateTotals();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    loadCart();
    updateTotals();
}

function updateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
    const labour = parseFloat(document.getElementById('labour').value) || 0;
    const finalTotal = subtotal + labour;
    
    document.getElementById('subtotal').textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById('final-total').textContent = `₹${finalTotal.toFixed(2)}`;
}

function clearCart() {
    if (confirm('Are you sure you want to clear the cart?')) {
        cart = [];
        document.getElementById('customer-name').value = '';
        document.getElementById('customer-phone').value = '';
        document.getElementById('labour').value = '';
        saveCart();
        loadCart();
        updateTotals();
    }
}

function printBill() {
    const customerName = document.getElementById('customer-name').value || 'N/A';
    const customerPhone = document.getElementById('customer-phone').value || 'N/A';
    const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
    const labour = parseFloat(document.getElementById('labour').value) || 0;
    const finalTotal = subtotal + labour;
    
    const billContent = `
        <html>
            <head>
                <title>Bill Print</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    .bill-header { text-align: center; margin-bottom: 20px; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
                    .total-row { font-weight: bold; font-size: 1.2em; }
                </style>
            </head>
            <body>
                <div class="bill-header">
                    <h1>BHARAT Refrigeration Harur-Samudra pumps</h1>
                    <p>Customer Name: ${customerName}</p>
                    <p>Phone: ${customerPhone}</p>
                    <p>Bill No: ${Date.now()}</p>
                    <p>Date: ${new Date().toLocaleDateString()}</p>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${cart.map(item => `
                            <tr>
                                <td>${item.name}</td>
                                <td>${item.type === 'quantity' ? item.quantity : '-'}</td>
                                <td>₹${item.price.toFixed(2)}</td>
                                <td>₹${item.total.toFixed(2)}</td>
                            </tr>
                        `).join('')}
                        <tr>
                            <td colspan="3">Subtotal</td>
                            <td>₹${subtotal.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td colspan="3">Labour/Model Erection</td>
                            <td>₹${labour.toFixed(2)}</td>
                        </tr>
                        <tr class="total-row">
                            <td colspan="3">Final Total</td>
                            <td>₹${finalTotal.toFixed(2)}</td>
                        </tr>
                    </tbody>
                </table>
            </body>
        </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(billContent);
    printWindow.document.close();
    printWindow.print();
    
    // Save to sales history
    saveBillToHistory(subtotal, labour, finalTotal, customerName, customerPhone);
}

function showQRCode() {
    const finalTotal = parseFloat(document.getElementById('final-total').textContent.replace('₹', '').replace(',', ''));
    document.getElementById('qr-amount').textContent = finalTotal.toFixed(2);
    document.getElementById('qr-modal').style.display = 'block';
    
    // In production, generate QR code using a library like qrcode.js
    // For now, using placeholder
}

function closeQRModal() {
    document.getElementById('qr-modal').style.display = 'none';
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function saveBillToHistory(subtotal, labour, total, customerName, customerPhone) {
    const bills = JSON.parse(localStorage.getItem('salesHistory')) || [];
    bills.push({
        date: new Date().toISOString(),
        billNo: Date.now(),
        customerName: customerName || 'N/A',
        customerPhone: customerPhone || 'N/A',
        items: [...cart],
        subtotal: subtotal,
        labour: labour,
        total: total
    });
    localStorage.setItem('salesHistory', JSON.stringify(bills));
    
    // Clear cart after saving
    cart = [];
    document.getElementById('customer-name').value = '';
    document.getElementById('customer-phone').value = '';
    document.getElementById('labour').value = '';
    saveCart();
    loadCart();
    updateTotals();
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('qr-modal');
    if (event.target == modal) {
        modal.style.display = 'none';
    }
}