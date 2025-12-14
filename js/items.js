let items = JSON.parse(localStorage.getItem('hardwareItems')) || [];

document.addEventListener('DOMContentLoaded', () => {
    loadItemsTable();
    
    document.getElementById('add-item-form').addEventListener('submit', (e) => {
        e.preventDefault();
        addItem();
    });
});

function addItem() {
    const name = document.getElementById('item-name').value;
    const price = parseFloat(document.getElementById('item-price').value);
    const type = document.getElementById('item-type').value;
    
    if (!name || !price) {
        alert('Please fill all fields');
        return;
    }
    
    items.push({
        id: Date.now(),
        name: name,
        price: price,
        type: type,
        createdAt: new Date().toISOString()
    });
    
    saveItems();
    loadItemsTable();
    document.getElementById('add-item-form').reset();
    alert('Item added successfully!');
}

function deleteItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        items = items.filter(item => item.id !== id);
        saveItems();
        loadItemsTable();
    }
}

function loadItemsTable() {
    const table = document.getElementById('items-table');
    
    if (items.length === 0) {
        table.innerHTML = '<p>No items found. Add items to get started.</p>';
        return;
    }
    
    // Group by name and show latest price
    const grouped = {};
    items.forEach(item => {
        if (!grouped[item.name] || new Date(item.createdAt) > new Date(grouped[item.name].createdAt)) {
            grouped[item.name] = item;
        }
    });
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>Item Name</th>
                    <th>Price</th>
                    <th>Type</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    Object.values(grouped).forEach(item => {
        html += `
            <tr>
                <td>${item.name}</td>
                <td>₹${item.price.toFixed(2)}</td>
                <td>${item.type === 'direct' ? 'Direct Price' : 'Quantity × Price'}</td>
                <td>
                    <button class="btn btn-danger" onclick="deleteItem(${item.id})">Delete</button>
                </td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    table.innerHTML = html;
}

function saveItems() {
    localStorage.setItem('hardwareItems', JSON.stringify(items));
}