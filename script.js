document.addEventListener('DOMContentLoaded', () => {
    /* ==================== 1. BANNER CARROSSEL ANIMADO ==================== */
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    const prevSlideBtn = document.getElementById('prevSlideBtn');
    const nextSlideBtn = document.getElementById('nextSlideBtn');
    let currentSlide = 0;
    let slideInterval;

    function showSlide(index) {
        if (index >= slides.length) currentSlide = 0;
        else if (index < 0) currentSlide = slides.length - 1;
        else currentSlide = index;

        slides.forEach((s, i) => s.classList.toggle('active', i === currentSlide));
        dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
    }

    function startAutoSlide() {
        slideInterval = setInterval(() => {
            showSlide(currentSlide + 1);
        }, 5000);
    }

    function resetAutoSlide() {
        clearInterval(slideInterval);
        startAutoSlide();
    }

    prevSlideBtn.addEventListener('click', () => {
        showSlide(currentSlide - 1);
        resetAutoSlide();
    });

    nextSlideBtn.addEventListener('click', () => {
        showSlide(currentSlide + 1);
        resetAutoSlide();
    });

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            showSlide(parseInt(dot.dataset.index, 10));
            resetAutoSlide();
        });
    });

    startAutoSlide();

    /* ==================== 2. ANIMAÇÃO SUAVE AO ROLAR (SCROLL REVEAL) ==================== */
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.06 });

    revealElements.forEach(el => revealObserver.observe(el));

    /* ==================== 3. FILTRO POR ABAS (GÊNEROS / EXCLUSIVOS / PROMO / ESGOTADOS) ==================== */
    const pillButtons = document.querySelectorAll('.pill-btn');
    const categorySections = document.querySelectorAll('.category-section');
    const cards = document.querySelectorAll('.product-card');
    const searchInput = document.getElementById('searchInput');
    const noResults = document.getElementById('no-results');

    let activeCategoryFilter = 'all';

    function applyFilters() {
        const term = searchInput.value.toLowerCase().trim();
        let totalVisibleCards = 0;

        categorySections.forEach(section => {
            const sectionCat = section.dataset.category;
            const matchesTab = activeCategoryFilter === 'all' || activeCategoryFilter === sectionCat;

            if (!matchesTab) {
                section.style.display = 'none';
                return;
            }

            let sectionVisibleCards = 0;
            const sectionCards = section.querySelectorAll('.product-card');

            sectionCards.forEach(card => {
                const name = card.querySelector('.product-name').textContent.toLowerCase();
                const brand = card.querySelector('.product-brand').textContent.toLowerCase();
                const meta = card.querySelector('.product-volume').textContent.toLowerCase();

                if (name.includes(term) || brand.includes(term) || meta.includes(term)) {
                    card.style.display = 'flex';
                    sectionVisibleCards++;
                    totalVisibleCards++;
                } else {
                    card.style.display = 'none';
                }
            });

            section.style.display = sectionVisibleCards > 0 ? 'block' : 'none';
        });

        noResults.style.display = totalVisibleCards === 0 ? 'block' : 'none';
    }

    pillButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            pillButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategoryFilter = btn.dataset.filter;
            applyFilters();
        });
    });

    // Sincroniza cliques do menu superior para garantir que todas as seções fiquem visíveis ao navegar por âncora
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            if (activeCategoryFilter !== 'all') {
                pillButtons.forEach(b => b.classList.remove('active'));
                document.querySelector('.pill-btn[data-filter="all"]').classList.add('active');
                activeCategoryFilter = 'all';
                applyFilters();
            }
        });
    });

    searchInput.addEventListener('input', applyFilters);

    /* ==================== 4. TOAST & OVERLAY ==================== */
    const toastAlert = document.getElementById('toastAlert');
    const overlayBackdrop = document.getElementById('overlayBackdrop');
    const cartDrawer = document.getElementById('cartDrawer');
    const checkoutModal = document.getElementById('checkoutModal');
    const authModal = document.getElementById('authModal');
    const termsModal = document.getElementById('termsModal');

    let toastTimeout;
    function showToast(message) {
        toastAlert.textContent = message;
        toastAlert.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toastAlert.classList.remove('show');
        }, 2800);
    }

    function closeAllOverlays() {
        cartDrawer.classList.remove('open');
        checkoutModal.classList.remove('active');
        authModal.classList.remove('active');
        termsModal.classList.remove('active');
        overlayBackdrop.classList.remove('active');
    }

    overlayBackdrop.addEventListener('click', closeAllOverlays);

    /* ==================== 5. LOGIN, CADASTRO E TERMOS DE USO ==================== */
    let currentUser = JSON.parse(localStorage.getItem('soundArchiveUser')) || null;
    const userStatusText = document.getElementById('userStatusText');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loggedAccountBox = document.getElementById('loggedAccountBox');
    const authTabs = document.querySelectorAll('.auth-tab');

    function updateAuthUI() {
        if (currentUser) {
            userStatusText.textContent = `Olá, ${currentUser.name.split(' ')[0]}`;
            loginForm.style.display = 'none';
            registerForm.style.display = 'none';
            document.querySelector('.auth-tabs').style.display = 'none';
            loggedAccountBox.style.display = 'block';
            document.getElementById('loggedUserName').textContent = currentUser.name;
            document.getElementById('loggedUserEmail').textContent = currentUser.email;
            document.getElementById('customerName').value = currentUser.name;
        } else {
            userStatusText.textContent = 'Entrar';
            document.querySelector('.auth-tabs').style.display = 'grid';
            loggedAccountBox.style.display = 'none';
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
        }
    }

    updateAuthUI();

    document.getElementById('openAuthBtn').addEventListener('click', () => {
        closeAllOverlays();
        updateAuthUI();
        authModal.classList.add('active');
        overlayBackdrop.classList.add('active');
    });

    document.getElementById('closeAuthBtn').addEventListener('click', closeAllOverlays);

    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            if (tab.dataset.tab === 'login') {
                loginForm.style.display = 'block';
                registerForm.style.display = 'none';
            } else {
                loginForm.style.display = 'none';
                registerForm.style.display = 'block';
            }
        });
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!document.getElementById('loginTerms').checked) {
            showToast('Aceite os Termos de Uso para continuar.');
            return;
        }
        const email = document.getElementById('loginEmail').value.trim();
        const savedAccounts = JSON.parse(localStorage.getItem('soundArchiveAccounts')) || [];
        const found = savedAccounts.find(acc => acc.email === email);

        currentUser = {
            name: found ? found.name : email.split('@')[0],
            email
        };
        localStorage.setItem('soundArchiveUser', JSON.stringify(currentUser));
        updateAuthUI();
        closeAllOverlays();
        showToast(`Bem-vindo(a) de volta, ${currentUser.name}!`);
    });

    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!document.getElementById('regTerms').checked) {
            showToast('Você precisa aceitar os Termos de Uso para se cadastrar.');
            return;
        }
        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;

        const savedAccounts = JSON.parse(localStorage.getItem('soundArchiveAccounts')) || [];
        savedAccounts.push({ name, email, password });
        localStorage.setItem('soundArchiveAccounts', JSON.stringify(savedAccounts));

        currentUser = { name, email };
        localStorage.setItem('soundArchiveUser', JSON.stringify(currentUser));
        updateAuthUI();
        closeAllOverlays();
        showToast('Cadastro realizado com sucesso!');
    });

    document.getElementById('logoutBtn').addEventListener('click', () => {
        currentUser = null;
        localStorage.removeItem('soundArchiveUser');
        updateAuthUI();
        closeAllOverlays();
        showToast('Você saiu da sua conta.');
    });

    function openTermsModal(e) {
        e.preventDefault();
        termsModal.classList.add('active');
    }

    document.getElementById('openTermsFromLogin').addEventListener('click', openTermsModal);
    document.getElementById('openTermsFromReg').addEventListener('click', openTermsModal);

    document.getElementById('closeTermsBtn').addEventListener('click', () => {
        termsModal.classList.remove('active');
    });

    document.getElementById('acceptTermsModalBtn').addEventListener('click', () => {
        document.getElementById('loginTerms').checked = true;
        document.getElementById('regTerms').checked = true;
        termsModal.classList.remove('active');
        showToast('Termos aceitos!');
    });

    /* ==================== 6. CARRINHO & PRODUTOS ==================== */
    let cart = [];
    let shippingFee = 0;
    let shippingCalculated = false;
    let fullAddressText = '';
    let selectedPaymentMethod = 'pix';
    let lastReceiptText = '';

    const cartCountEl = document.getElementById('cartCount');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartSubtotalValue = document.getElementById('cartSubtotalValue');
    const cartShippingValue = document.getElementById('cartShippingValue');
    const cartTotalValue = document.getElementById('cartTotalValue');
    const goToCheckoutBtn = document.getElementById('goToCheckoutBtn');

    function formatBRL(value) {
        return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    function parseBRL(text) {
        return parseFloat(text.replace('R$', '').replace(/\./g, '').replace(',', '.').trim());
    }

    cards.forEach((card, index) => {
        const isSoldOut = card.classList.contains('sold-out');
        const artist = card.querySelector('.product-brand').textContent.trim();
        const name = card.querySelector('.product-name').textContent.trim();
        const priceText = card.querySelector('.product-price').textContent.trim();
        const price = parseBRL(priceText);
        const imgSrc = card.querySelector('img').getAttribute('src');

        const btn = document.createElement('button');
        btn.type = 'button';

        if (isSoldOut) {
            btn.className = 'btn-add-cart disabled-soldout';
            btn.textContent = 'Produto Esgotado';
            btn.disabled = true;
        } else {
            btn.className = 'btn-add-cart';
            btn.textContent = 'Adicionar ao Carrinho';
            btn.addEventListener('click', () => {
                addToCart({
                    id: 'vinyl-' + index,
                    name: `${name} — ${artist}`,
                    price,
                    imgSrc
                });
            });
        }

        card.appendChild(btn);
    });

    function addToCart(product) {
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ ...product, qty: 1 });
        }
        updateCartUI();
        showToast(`"${product.name}" adicionado ao carrinho.`);
    }

    function changeQty(id, delta) {
        const item = cart.find(i => i.id === id);
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
        updateCartUI();
    }

    function removeItem(id) {
        cart = cart.filter(i => i.id !== id);
        updateCartUI();
    }

    function getCartSubtotal() {
        return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    }

    function getGrandTotal() {
        return getCartSubtotal() + (shippingCalculated ? shippingFee : 0);
    }

    function updateCartUI() {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        cartCountEl.textContent = totalItems;

        const subtotal = getCartSubtotal();
        cartSubtotalValue.textContent = formatBRL(subtotal);
        cartShippingValue.textContent = shippingCalculated ? formatBRL(shippingFee) : 'A calcular';
        cartTotalValue.textContent = formatBRL(getGrandTotal());
        goToCheckoutBtn.disabled = cart.length === 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Seu carrinho está vazio.</p>';
            return;
        }

        cartItemsContainer.innerHTML = '';
        cart.forEach(item => {
            const row = document.createElement('div');
            row.className = 'cart-item';
            row.innerHTML = `
                <img src="${item.imgSrc}" alt="${item.name}">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">${formatBRL(item.price * item.qty)}</div>
                    <div class="cart-item-controls">
                        <button type="button" class="qty-btn" data-action="dec">-</button>
                        <span>${item.qty}</span>
                        <button type="button" class="qty-btn" data-action="inc">+</button>
                        <button type="button" class="btn-remove-item">Remover</button>
                    </div>
                </div>
            `;
            row.querySelector('[data-action="dec"]').addEventListener('click', () => changeQty(item.id, -1));
            row.querySelector('[data-action="inc"]').addEventListener('click', () => changeQty(item.id, 1));
            row.querySelector('.btn-remove-item').addEventListener('click', () => removeItem(item.id));
            cartItemsContainer.appendChild(row);
        });
    }

    document.getElementById('openCartBtn').addEventListener('click', () => {
        cartDrawer.classList.add('open');
        overlayBackdrop.classList.add('active');
    });

    document.getElementById('closeCartBtn').addEventListener('click', closeAllOverlays);
    document.getElementById('closeCheckoutBtn').addEventListener('click', closeAllOverlays);
    document.getElementById('closeReceiptBtn').addEventListener('click', closeAllOverlays);

    /* ==================== 7. API DE CEP (VIACEP) + TAXA DE ENTREGA ==================== */
    const cepInput = document.getElementById('cepInput');
    const searchCepBtn = document.getElementById('searchCepBtn');
    const cepStatusMsg = document.getElementById('cepStatusMsg');
    const addressFields = document.getElementById('addressFields');
    const modalShippingFee = document.getElementById('modalShippingFee');

    cepInput.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '');
        if (v.length > 5) v = v.slice(0, 5) + '-' + v.slice(5, 8);
        e.target.value = v;
    });

    async function fetchCepData() {
        const cleanCep = cepInput.value.replace(/\D/g, '');
        if (cleanCep.length !== 8) {
            cepStatusMsg.textContent = 'Digite um CEP válido com 8 dígitos.';
            cepStatusMsg.style.color = '#B00020';
            return;
        }

        cepStatusMsg.textContent = 'Consultando CEP...';
        cepStatusMsg.style.color = 'var(--text-secondary)';

        try {
            const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
            const data = await response.json();

            if (data.erro) {
                cepStatusMsg.textContent = 'CEP não encontrado.';
                cepStatusMsg.style.color = '#B00020';
                addressFields.style.display = 'none';
                shippingCalculated = false;
                return;
            }

            document.getElementById('streetInput').value = data.logradouro || 'Endereço Central';
            document.getElementById('neighborhoodInput').value = data.bairro || 'Centro';
            document.getElementById('cityStateInput').value = `${data.localidade} - ${data.uf}`;
            addressFields.style.display = 'block';

            if (data.uf === 'SP') {
                shippingFee = 14.90;
            } else if (['RJ', 'MG', 'ES', 'PR', 'SC', 'RS'].includes(data.uf)) {
                shippingFee = 22.90;
            } else {
                shippingFee = 32.90;
            }

            shippingCalculated = true;
            cepStatusMsg.textContent = `Entrega disponível para ${data.localidade}/${data.uf} (3 a 6 dias úteis).`;
            cepStatusMsg.style.color = '#1B5E20';
            modalShippingFee.textContent = formatBRL(shippingFee);

            updateCartUI();
            prepareCheckoutData();
        } catch (error) {
            cepStatusMsg.textContent = 'Erro ao consultar a API de CEP. Tente novamente.';
            cepStatusMsg.style.color = '#B00020';
        }
    }

    searchCepBtn.addEventListener('click', fetchCepData);

    /* ==================== 8. CHECKOUT, PIX, CARTÃO & COMPROVANTE ==================== */
    goToCheckoutBtn.addEventListener('click', () => {
        cartDrawer.classList.remove('open');
        document.getElementById('paymentStep').style.display = 'block';
        document.getElementById('receiptStep').style.display = 'none';
        prepareCheckoutData();
        checkoutModal.classList.add('active');
    });

    function prepareCheckoutData() {
        const total = getGrandTotal();
        document.getElementById('checkoutGrandTotal').textContent = formatBRL(total);
        document.getElementById('pixTotalDisplay').textContent = formatBRL(total);

        const pixPayload = `00020126360014BR.GOV.BCB.PIX0114+5511999990000520400005303986540${total.toFixed(2)}5802BR5913SOUND ARCHIVE6009SAO PAULO62070503***6304`;
        document.getElementById('pixCopyPasteCode').textContent = pixPayload;
        document.getElementById('qrCodeImage').src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(pixPayload)}`;

        const installmentsSelect = document.getElementById('cardInstallments');
        installmentsSelect.innerHTML = '';
        for (let i = 1; i <= 6; i++) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = `${i}x de ${formatBRL(total / i)} sem juros`;
            installmentsSelect.appendChild(option);
        }
    }

    document.querySelectorAll('.payment-option').forEach(option => {
        option.addEventListener('click', () => {
            document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
            selectedPaymentMethod = option.dataset.method;

            const pixFields = document.getElementById('pixFields');
            const cardFields = document.getElementById('cardFields');
            const installmentsGroup = document.getElementById('installmentsGroup');

            if (selectedPaymentMethod === 'pix') {
                pixFields.style.display = 'block';
                cardFields.style.display = 'none';
            } else {
                pixFields.style.display = 'none';
                cardFields.style.display = 'block';
                installmentsGroup.style.display = selectedPaymentMethod === 'credito' ? 'block' : 'none';
            }
        });
    });

    document.getElementById('copyPixBtn').addEventListener('click', () => {
        const code = document.getElementById('pixCopyPasteCode').textContent;
        navigator.clipboard.writeText(code).then(() => {
            showToast('Código PIX copiado!');
        });
    });

    document.getElementById('confirmPaymentBtn').addEventListener('click', () => {
        const customerName = document.getElementById('customerName').value.trim();
        if (!customerName) {
            showToast('Por favor, informe seu nome completo.');
            document.getElementById('customerName').focus();
            return;
        }

        if (!shippingCalculated) {
            showToast('Informe seu CEP e calcule a taxa de entrega.');
            cepInput.focus();
            return;
        }

        const houseNumber = document.getElementById('numberInput').value.trim();
        if (!houseNumber) {
            showToast('Informe o número do endereço de entrega.');
            document.getElementById('numberInput').focus();
            return;
        }

        if (selectedPaymentMethod !== 'pix') {
            const cardNum = document.getElementById('cardNumber').value.trim();
            const cardHolder = document.getElementById('cardHolder').value.trim();
            const cardExpiry = document.getElementById('cardExpiry').value.trim();
            const cardCvv = document.getElementById('cardCvv').value.trim();

            if (!cardNum || !cardHolder || !cardExpiry || !cardCvv) {
                showToast('Preencha todos os dados do cartão.');
                return;
            }
        }

        const street = document.getElementById('streetInput').value;
        const neighborhood = document.getElementById('neighborhoodInput').value;
        const cityState = document.getElementById('cityStateInput').value;
        fullAddressText = `${street}, nº ${houseNumber} - ${neighborhood}, ${cityState} (CEP: ${cepInput.value})`;

        generateReceipt(customerName);
    });

    function generateReceipt(customerName) {
        const subtotal = getCartSubtotal();
        const total = getGrandTotal();
        const now = new Date();
        const dateStr = now.toLocaleDateString('pt-BR') + ' às ' + now.toLocaleTimeString('pt-BR');
        const protocol = 'SA-' + Math.floor(100000 + Math.random() * 900000);

        let methodLabel = 'PIX';
        if (selectedPaymentMethod === 'credito') {
            const parc = document.getElementById('cardInstallments').value;
            methodLabel = `Cartão de Crédito (${parc}x)`;
        } else if (selectedPaymentMethod === 'debito') {
            methodLabel = 'Cartão de Débito';
        }

        let itemsHtml = '';
        let itemsTxt = '';
        cart.forEach(item => {
            const sub = formatBRL(item.price * item.qty);
            itemsHtml += `<div class="receipt-line"><span>${item.qty}x ${item.name}</span><span>${sub}</span></div>`;
            itemsTxt += `${item.qty}x ${item.name} - ${sub}\n`;
        });

        document.getElementById('receiptContent').innerHTML = `
            <div class="receipt-header">
                <span class="receipt-badge-ok">Pagamento Realizado</span>
                <h3>SOUND ARCHIVE</h3>
                <p style="font-size: 0.76rem; color: var(--text-secondary);">Comprovante de Pedido #${protocol}</p>
            </div>
            <div class="receipt-line"><strong>Cliente:</strong><span>${customerName}</span></div>
            <div class="receipt-line"><strong>Data/Hora:</strong><span>${dateStr}</span></div>
            <div class="receipt-line"><strong>Pagamento:</strong><span>${methodLabel}</span></div>
            <div class="receipt-line"><strong>Entrega:</strong><span style="text-align:right; max-width:260px;">${fullAddressText}</span></div>
            <div class="receipt-items">${itemsHtml}</div>
            <div class="receipt-line"><span>Subtotal:</span><span>${formatBRL(subtotal)}</span></div>
            <div class="receipt-line"><span>Taxa de Entrega:</span><span>${formatBRL(shippingFee)}</span></div>
            <div class="receipt-line" style="font-size: 1rem; font-weight: 600; margin-top: 6px;">
                <span>TOTAL PAGO:</span>
                <span>${formatBRL(total)}</span>
            </div>
        `;

        lastReceiptText =
`========================================
             SOUND ARCHIVE
        COMPROVANTE DE PAGAMENTO
========================================
Status: PAGAMENTO REALIZADO
Protocolo: #${protocol}
Data/Hora: ${dateStr}
Cliente: ${customerName}
Pagamento: ${methodLabel}
Endereço: ${fullAddressText}
----------------------------------------
ITENS DO PEDIDO:
${itemsTxt}----------------------------------------
Subtotal: ${formatBRL(subtotal)}
Taxa de Entrega: ${formatBRL(shippingFee)}
TOTAL PAGO: ${formatBRL(total)}
========================================
Obrigado por comprar na Sound Archive!
`;

        cart = [];
        shippingCalculated = false;
        shippingFee = 0;
        updateCartUI();

        document.getElementById('paymentStep').style.display = 'none';
        document.getElementById('receiptStep').style.display = 'block';
        showToast('Pagamento aprovado com sucesso!');
    }

    document.getElementById('downloadReceiptBtn').addEventListener('click', () => {
        const blob = new Blob([lastReceiptText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'comprovante-sound-archive.txt';
        link.click();
        URL.revokeObjectURL(url);
    });
});