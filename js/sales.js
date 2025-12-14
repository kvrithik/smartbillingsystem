// Store current bills for viewing
let currentBills = [];

document.addEventListener('DOMContentLoaded', () => {
    // Set current month as default
    const now = new Date();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    document.getElementById('month-select').value = `${now.getFullYear()}-${month}`;
    
    loadReport();
    
    // Add change listener for month select
    document.getElementById('month-select').addEventListener('change', loadReport);
});

function loadReport() {
    const selectedMonth = document.getElementById('month-select').value;
    const bills = JSON.parse(localStorage.getItem('salesHistory')) || [];
    
    // Filter bills for selected month
    const filteredBills = bills.filter(bill => {
        const billDate = new Date(bill.date);
        const billMonth = `${billDate.getFullYear()}-${(billDate.getMonth() + 1).toString().padStart(2, '0')}`;
        return billMonth === selectedMonth;
    });
    
    // Store filtered bills for viewing
    currentBills = filteredBills;
    
    // Calculate summary
    const totalSales = filteredBills.reduce((sum, bill) => sum + bill.total, 0);
    const totalBills = filteredBills.length;
    const avgBill = totalBills > 0 ? totalSales / totalBills : 0;
    
    document.getElementById('total-sales').textContent = `₹${totalSales.toFixed(2)}`;
    document.getElementById('total-bills').textContent = totalBills;
    document.getElementById('avg-bill').textContent = `₹${avgBill.toFixed(2)}`;
    
    // Load table
    loadTable(filteredBills);
}

function loadTable(bills) {
    const tbody = document.getElementById('sales-tbody');
    
    if (bills.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No sales data for this month</td></tr>';
        return;
    }
    
    tbody.innerHTML = bills.map((bill, index) => {
        const date = new Date(bill.date);
        const itemsList = bill.items.map(item => item.name).join(', ');
        const customerName = bill.customerName || 'N/A';
        const customerPhone = bill.customerPhone || 'N/A';
        
        return `
            <tr>
                <td>${date.toLocaleDateString()}</td>
                <td>${bill.billNo}</td>
                <td>${customerName}</td>
                <td>${customerPhone}</td>
                <td>${itemsList.length > 30 ? itemsList.substring(0, 30) + '...' : itemsList}</td>
                <td>₹${bill.subtotal.toFixed(2)}</td>
                <td>₹${bill.labour.toFixed(2)}</td>
                <td>₹${bill.total.toFixed(2)}</td>
                <td>
                    <button class="btn btn-view" onclick="viewBill(${index})">View</button>
                    <button class="btn btn-danger" onclick="deleteBill(${bill.billNo})" style="margin-left: 5px;">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

function viewBill(index) {
    const bill = currentBills[index];
    if (!bill) return;
    
    const date = new Date(bill.date);
    const customerName = bill.customerName || 'N/A';
    const customerPhone = bill.customerPhone || 'N/A';
    
    let billDetailsHTML = `
        <div class="bill-details-header">
            <h3>BHARAT Refrigeration Harur-Samudra pumps</h3>
            <p><strong>Customer Name:</strong> ${customerName}</p>
            <p><strong>Phone:</strong> ${customerPhone}</p>
            <p><strong>Bill No:</strong> ${bill.billNo}</p>
            <p><strong>Date:</strong> ${date.toLocaleDateString()}</p>
        </div>
        <table class="bill-details-table">
            <thead>
                <tr>
                    <th>Item Name</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    bill.items.forEach(item => {
        billDetailsHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.type === 'quantity' ? item.quantity : '-'}</td>
                <td>₹${item.price.toFixed(2)}</td>
                <td>₹${item.total.toFixed(2)}</td>
            </tr>
        `;
    });
    
    billDetailsHTML += `
            </tbody>
        </table>
        <div style="margin-top: 20px; padding-top: 15px; border-top: 2px solid #eee;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span><strong>Subtotal:</strong></span>
                <span>₹${bill.subtotal.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span><strong>Labour/Model Erection:</strong></span>
                <span>₹${bill.labour.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 1.2em; font-weight: bold; padding-top: 10px; border-top: 2px solid #2c3e50;">
                <span>Final Total:</span>
                <span>₹${bill.total.toFixed(2)}</span>
            </div>
        </div>
    `;
    
    document.getElementById('bill-details').innerHTML = billDetailsHTML;
    document.getElementById('bill-modal').style.display = 'block';
}

function closeBillModal() {
    document.getElementById('bill-modal').style.display = 'none';
}

function deleteBill(billNo) {
    if (!confirm('Are you sure you want to delete this bill? This action cannot be undone.')) {
        return;
    }
    
    // Get all bills from localStorage
    const bills = JSON.parse(localStorage.getItem('salesHistory')) || [];
    
    // Remove the bill with matching billNo
    const updatedBills = bills.filter(bill => bill.billNo !== billNo);
    
    // Save updated bills back to localStorage
    localStorage.setItem('salesHistory', JSON.stringify(updatedBills));
    
    // Reload the report to reflect the changes
    loadReport();
    
    alert('Bill deleted successfully!');
}

// Close modal when clicking outside
window.onclick = function(event) {
    const billModal = document.getElementById('bill-modal');
    if (event.target == billModal) {
        billModal.style.display = 'none';
    }
}

function exportReport() {
    const selectedMonth = document.getElementById('month-select').value;
    const bills = JSON.parse(localStorage.getItem('salesHistory')) || [];
    
    const filteredBills = bills.filter(bill => {
        const billDate = new Date(bill.date);
        const billMonth = `${billDate.getFullYear()}-${(billDate.getMonth() + 1).toString().padStart(2, '0')}`;
        return billMonth === selectedMonth;
    });
    
    let csv = 'Date,Bill No,Customer Name,Phone,Items,Subtotal,Labour,Total\n';
    filteredBills.forEach(bill => {
        const date = new Date(bill.date);
        const itemsList = bill.items.map(item => item.name).join('; ');
        const customerName = bill.customerName || 'N/A';
        const customerPhone = bill.customerPhone || 'N/A';
        csv += `${date.toLocaleDateString()},${bill.billNo},"${customerName}","${customerPhone}","${itemsList}",${bill.subtotal},${bill.labour},${bill.total}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${selectedMonth}.csv`;
    a.click();
}