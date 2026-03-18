// Cart data
let cart = [];
let totalChickens = 0;

// Products data
const products = {
    1: { name: 'Poulet 1.8kg', price: 3500 },
    2: { name: 'Poulet 2kg', price: 4000 },
    3: { name: 'Poulet 2.5kg', price: 4500 }
};

// Update quantity
function updateQuantity(productId, change) {
    const input = document.getElementById(`quantity-${productId}`);
    let currentValue = parseInt(input.value) || 0;
    let newValue = currentValue + change;
    
    if (newValue < 0) newValue = 0;
    if (newValue > 20) newValue = 20; // Limit to 20 of each product
    
    input.value = newValue;
}

// Add to cart
function addToCart(productId, productName, price) {
    const quantity = parseInt(document.getElementById(`quantity-${productId}`).value);
    
    if (quantity <= 0) {
        showNotification('Veuillez sélectionner une quantité', 'warning');
        return;
    }
    
    // Check if product already in cart
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: productId,
            name: productName,
            price: price,
            quantity: quantity
        });
    }
    
    // Reset quantity input
    document.getElementById(`quantity-${productId}`).value = 0;
    
    // Update cart display
    updateCartDisplay();
    showNotification(`${quantity} ${productName}(s) ajouté(s) au panier`, 'success');
}

// Update cart display
function updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Votre panier est vide</p>
            </div>
        `;
    } else {
        let cartHTML = '';
        totalChickens = 0;
        
        cart.forEach(item => {
            totalChickens += item.quantity;
            cartHTML += `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>${item.price} FCFA x ${item.quantity}</p>
                    </div>
                    <div class="cart-item-total">
                        <span>${item.price * item.quantity} FCFA</span>
                        <button class="remove-item" onclick="removeFromCart(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        
        cartItemsContainer.innerHTML = cartHTML;
    }
    
    updateTotals();
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartDisplay();
    showNotification('Article retiré du panier', 'info');
}

// Update totals
function updateTotals() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const deliveryCost = totalChickens >= 4 ? 0 : 2000;
    const grandTotal = subtotal + deliveryCost;
    
    document.getElementById('subtotal').textContent = `${subtotal} FCFA`;
    document.getElementById('delivery').textContent = deliveryCost === 0 ? 'Gratuite' : `${deliveryCost} FCFA`;
    document.getElementById('grandTotal').textContent = `${grandTotal} FCFA`;
    
    // Update delivery info visibility
    const deliveryInfo = document.querySelector('.delivery-info');
    if (totalChickens >= 4) {
        deliveryInfo.innerHTML = '<small style="color: #28a745;">✓ Livraison gratuite obtenue!</small>';
    } else {
        const needed = 4 - totalChickens;
        deliveryInfo.innerHTML = `<small>Livraison gratuite à partir de 4 poulets (${needed} supplémentaire(s) requis)</small>`;
    }
}

// Send to WhatsApp
function sendToWhatsApp() {
    // Validate cart
    if (cart.length === 0) {
        showNotification('Votre panier est vide', 'warning');
        return;
    }
    
    // Validate form
    const form = document.getElementById('orderFormElement');
    const formData = new FormData(form);
    
    const nom = formData.get('nom');
    const telephone = formData.get('telephone');
    const adresse = formData.get('adresse');
    const dateLivraison = formData.get('dateLivraison');
    
    if (!nom || !telephone || !adresse || !dateLivraison) {
        showNotification('Veuillez remplir tous les champs du formulaire', 'warning');
        return;
    }
    
    // Calculate totals
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const deliveryCost = totalChickens >= 4 ? 0 : 2000;
    const grandTotal = subtotal + deliveryCost;
    
    // Build WhatsApp message
    let message = `*NOUVELLE COMMANDE - HALLO GUINAR*\n\n`;
    message += `*Informations client:*\n`;
    message += `Nom: ${nom}\n`;
    message += `Téléphone: ${telephone}\n`;
    message += `Adresse: ${adresse}\n`;
    message += `Date de livraison: ${dateLivraison}\n\n`;
    
    message += `*Détails de la commande:*\n`;
    cart.forEach(item => {
        message += `• ${item.name}: ${item.quantity} x ${item.price} FCFA = ${item.price * item.quantity} FCFA\n`;
    });
    
    message += `\n*Récapitulatif:*\n`;
    message += `Sous-total: ${subtotal} FCFA\n`;
    message += `Livraison: ${deliveryCost === 0 ? 'Gratuite' : deliveryCost + ' FCFA'}\n`;
    message += `*Total: ${grandTotal} FCFA*\n\n`;
    message += `Total poulets: ${totalChickens}\n`;
    
    // Encode message for URL
    const encodedMessage = encodeURIComponent(message);
    
    // Open WhatsApp
    const whatsappUrl = `https://wa.me/+221781727312?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
    
    showNotification('Redirection vers WhatsApp...', 'success');
}

// Show notification
function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${getNotificationIcon(type)}"></i>
        <span>${message}</span>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Get notification icon
function getNotificationIcon(type) {
    switch(type) {
        case 'success': return 'fa-check-circle';
        case 'warning': return 'fa-exclamation-triangle';
        case 'error': return 'fa-times-circle';
        case 'info': return 'fa-info-circle';
        default: return 'fa-info-circle';
    }
}

// Scroll to products
function scrollToProducts() {
    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
}

// Set minimum date to today
document.addEventListener('DOMContentLoaded', function() {
    const dateInput = document.getElementById('dateLivraison');
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    
    // Initialize cart display
    updateCartDisplay();
});

// Add smooth scroll behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});
