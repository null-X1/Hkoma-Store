
    <script>
        // --- PWA Initialization ---
        const manifest = {
            "name": "HKOMA √ STORE",
            "short_name": "HKOMA",
            "start_url": ".",
            "display": "standalone",
            "background_color": "#0a0a0f",
            "theme_color": "#0a0a0f",
            "icons": [{"src": "https://i.ibb.co/3m17mYsk/IMG-20260411-WA0033.jpg", "sizes": "512x512", "type": "image/jpeg"}]
        };
        const manifestBlob = new Blob([JSON.stringify(manifest)], {type: 'application/json'});
        document.getElementById('manifest-placeholder').href = URL.createObjectURL(manifestBlob);

        if ('serviceWorker' in navigator) {
            const swCode = `self.addEventListener('fetch', function(e) { });`;
            const swBlob = new Blob([swCode], {type: 'application/javascript'});
            navigator.serviceWorker.register(URL.createObjectURL(swBlob)).catch(()=>{});
        }

        // --- Data Arrays (Updated with HKOMA Pricing) ---
        const dataFFID = [
            { name: "شحن 110 جوهرة", amount: "110", price: "50", reqId: true },
            { name: "شحن 231 جوهرة", amount: "231", price: "95", reqId: true },
            { name: "شحن 341 جوهرة", amount: "341", price: "140", reqId: true },
            { name: "شحن 510 جوهرة", amount: "510", price: "220", reqId: true },
            { name: "شحن 600 جوهرة", amount: "600", price: "265", reqId: true },
            { name: "شحن 814 جوهرة", amount: "814", price: "340", reqId: true },
            { name: "شحن 1040 جوهرة", amount: "1040", price: "420", reqId: true },
            { name: "شحن 1500 جوهرة", amount: "1500", price: "600", reqId: true },
            { name: "شحن 2002 جوهرة", amount: "2002", price: "800", reqId: true },
            { name: "شحن 3000 جوهرة", amount: "3000", price: "1200", reqId: true },
            { name: "شحن 4000 جوهرة", amount: "4000", price: "1550", reqId: true },
            { name: "شحن 5000 جوهرة", amount: "5000", price: "1990", reqId: true },
            { name: "شحن 6000 جوهرة", amount: "6000", price: "2350", reqId: true },
            { name: "شحن 8000 جوهرة", amount: "8000", price: "3100", reqId: true },
            { name: "شحن 10000 جوهرة", amount: "10000", price: "3900", reqId: true }
        ];

        // رقم الواتساب الأساسي لاستقبال الطلبات من السلة
        const WHATSAPP_ORDER_NUMBER = "201154684684"; 

        // --- ANIMATIONS OBSERVER ---
        const initScrollAnimations = () => {
            const observerOptions = { threshold: 0.05, rootMargin: '0px 0px -10px 0px' };
            const observer = new IntersectionObserver((entries, obs) => {
                entries.forEach(entry => { 
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target); 
                    } 
                });
            }, observerOptions);

            const newElements = document.querySelectorAll('.anim-reveal:not(.is-visible), .anim-fade-left:not(.is-visible), .app-card:not(.is-visible)');
            newElements.forEach(el => observer.observe(el));
        };

        // --- TOAST NOTIFICATION ---
        const showToast = (message, type = 'success') => {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            let icon = '';
            if(type === 'success') icon = '<i class="fa-solid fa-check text-neonGreen toast-icon"></i>';
            else if(type === 'error') icon = '<i class="fa-solid fa-xmark text-red-500 toast-icon"></i>';
            else if(type === 'warning') icon = '<i class="fa-solid fa-exclamation text-yellow-500 toast-icon"></i>';

            toast.innerHTML = `${icon} <span class="toast-text">${message}</span>`;
            container.appendChild(toast);
            setTimeout(() => toast.classList.add('show'), 10);
            setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 500); }, 2500);
        };

        // --- CART LOGIC ---
        let cart = JSON.parse(localStorage.getItem('hkoma_cart')) || [];
        let pendingCartItem = null;

        const saveCart = () => localStorage.setItem('hkoma_cart', JSON.stringify(cart));

        const triggerCartAnimation = () => {
            const cartBtn = document.getElementById('btn-tab-cart');
            const badge = document.getElementById('nav-cart-badge');
            
            cartBtn.classList.remove('cart-added-anim');
            void cartBtn.offsetWidth; 
            cartBtn.classList.add('cart-added-anim');
            
            badge.classList.add('pop');
            
            setTimeout(() => {
                cartBtn.classList.remove('cart-added-anim');
                badge.classList.remove('pop');
            }, 800);
        };

        const updateCartUI = () => {
            const badge = document.getElementById('nav-cart-badge');
            const container = document.getElementById('cart-items-container');
            const totalEl = document.getElementById('cart-total-price');
            const floatingCheckout = document.getElementById('floating-checkout');

            saveCart();

            if (cart.length > 0) { badge.textContent = cart.length; badge.classList.remove('hidden'); } 
            else { badge.classList.add('hidden'); }

            if (cart.length === 0) {
                container.innerHTML = `<div class="anim-reveal flex flex-col items-center justify-center text-gray-500 h-full py-16 bg-white/5 rounded-2xl border border-white/5 border-dashed"><div class="w-20 h-20 bg-black/40 rounded-full flex items-center justify-center mb-4"><i class="fa-solid fa-cart-arrow-down text-3xl opacity-50"></i></div><p class="text-base font-bold text-gray-400">السلة فارغة حالياً</p><button data-action="switchTab" data-tab="tab-store" class="btn-press mt-4 px-6 py-2 rounded-lg bg-blue-500/20 text-neonBlue text-sm font-bold border border-blue-500/30 transition-colors hover:bg-blue-500/40">تصفح المتجر</button></div>`;
                totalEl.textContent = "0"; floatingCheckout.classList.add('hidden'); floatingCheckout.style.display = 'none'; 
                initScrollAnimations(); 
                return;
            }

            floatingCheckout.classList.remove('hidden');
            floatingCheckout.style.display = document.getElementById('tab-cart').classList.contains('active') ? 'block' : 'none';

            let total = 0;
            container.innerHTML = cart.map((item, index) => {
                total += parseInt(item.price);
                return `
                <div class="anim-reveal app-card p-4 flex flex-col relative overflow-hidden group" style="transition-delay: ${index * 50}ms">
                    <div class="flex justify-between items-start mb-3">
                        <div class="flex flex-col z-10">
                            <h4 class="font-bold text-white text-sm">${item.name}</h4>
                        </div>
                        <div class="flex items-center gap-4 z-10">
                            <span class="text-neonGreen font-black text-sm">${item.price} ج</span>
                            <button data-action="removeFromCart" data-index="${index}" class="btn-press w-8 h-8 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors border border-red-500/20"><i class="fa-solid fa-trash-can text-sm"></i></button>
                        </div>
                    </div>
                    ${item.requiresId ? `
                        <div class="mt-2 flex items-center bg-black/60 rounded-xl border border-white/10 px-3 py-2 focus-within:border-neonBlue focus-within:bg-black transition-colors">
                            <i class="fa-solid fa-id-card text-gray-500 text-xs ml-2"></i>
                            <input type="number" inputmode="numeric" data-action="updateCartId" data-index="${index}" value="${item.playerId || ''}" class="bg-transparent text-white text-sm w-full font-bold tracking-wider focus:outline-none placeholder-gray-600" placeholder="أدخل الـ ID الخاص بك هنا">
                        </div>
                    ` : ``}
                </div>`;
            }).join('');

            totalEl.textContent = total;
            initScrollAnimations();
        };

        document.addEventListener('input', (e) => {
            if (e.target.dataset.action === 'updateCartId') {
                cart[e.target.dataset.index].playerId = e.target.value;
                saveCart(); e.target.parentElement.classList.remove('border-red-500'); 
            }
        });

        const processAddToCart = (itemObj) => {
            cart.push(itemObj);
            updateCartUI(); 
            triggerCartAnimation();
            showToast('تم الإضافة للسلة بنجاح!', 'success');
        };

        const generateWhatsAppOrder = () => {
            if (cart.length === 0) return;
            const inputs = document.querySelectorAll('input[data-action="updateCartId"]');
            let hasError = false;
            cart.forEach((item, index) => {
                if (item.requiresId && (!item.playerId || item.playerId.length < 5)) {
                    hasError = true; if(inputs[index]) inputs[index].parentElement.classList.add('border-red-500');
                }
            });

            if (hasError) { showToast('يرجى التأكد من إدخال الـ ID لجميع المنتجات', 'error'); return; }
            
            let message = `*مرحباً متجر HKOMA، أريد طلب الآتي:* 🛒\n\n`;
            let total = 0;
            cart.forEach((item, index) => {
                total += parseInt(item.price);
                message += `*${index + 1}-* ${item.name}\n`;
                if (item.requiresId) message += `📍 الـ ID: ${item.playerId}\n`;
                message += `💰 السعر: ${item.price} ج.م\n➖\n`;
            });
            message += `\n*🧾 الإجمالي الكلي: ${total} ج.م*`;
            window.open(`https://wa.me/${WHATSAPP_ORDER_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
        };

        // --- RENDER STORE ---
        const renderStore = () => {
            document.getElementById('grid-ff-id').innerHTML = dataFFID.map((p, i) => {
                return `<div class="anim-reveal app-card glow-blue flex flex-col justify-between p-3" style="transition-delay: ${i*50}ms"><div class="flex items-center gap-2 mb-3"><div class="w-8 h-8 rounded bg-blue-500/10 flex items-center justify-center text-neonBlue text-sm border border-blue-500/20"><i class="fa-regular fa-gem"></i></div><div class="font-bold text-white text-sm">${p.amount}</div></div><div class="flex flex-col mt-auto gap-2"><span class="text-neonGreen font-black text-sm">${p.price} ج.م</span><button data-action="addToCart" data-item-name="${p.name}" data-price="${p.price}" data-requires-id="${p.reqId}" class="btn-press order-btn w-full bg-white/5 hover:bg-white/10 py-1.5 rounded-lg text-xs font-bold text-gray-300 border border-white/5 shadow-sm">+ سلة</button></div></div>`; 
            }).join('');
        };

        // --- Navigation Logic ---
        const switchTab = (tabId) => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            const floatingCheckout = document.getElementById('floating-checkout');
            
            document.querySelectorAll('.main-tab').forEach(tab => tab.classList.remove('active'));
            document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
            
            const targetTab = document.getElementById(tabId);
            targetTab.querySelectorAll('.anim-reveal, .anim-fade-left').forEach(el => el.classList.remove('is-visible'));

            setTimeout(() => { 
                targetTab.classList.add('active'); 
                document.getElementById(`btn-${tabId}`)?.classList.add('active');
                initScrollAnimations(); 
            }, 50);
            
            if (tabId === 'tab-cart' && cart.length > 0) floatingCheckout.style.display = 'block'; 
            else floatingCheckout.style.display = 'none';
        };

        const openModal = (id) => { const m = document.getElementById(id); if(!m) return; m.classList.remove('hidden'); setTimeout(() => { m.classList.remove('opacity-0', 'pointer-events-none'); m.classList.add('modal-active'); }, 10); };
        const closeModal = (id) => { const m = document.getElementById(id); if(!m) return; m.classList.add('opacity-0', 'pointer-events-none'); m.classList.remove('modal-active'); setTimeout(() => m.classList.add('hidden'), 300); };

        // --- MASTER CLICK EVENT DELEGATION ---
        document.addEventListener('click', (e) => {
            const actionBtn = e.target.closest('[data-action]');
            if (actionBtn) {
                const action = actionBtn.dataset.action;
                
                if (action === 'switchTab') switchTab(actionBtn.dataset.tab);
                else if (action === 'closeModal') closeModal(actionBtn.dataset.modalId);
                else if (action === 'checkoutCart') generateWhatsAppOrder();
                else if (action === 'clearCart') { cart = []; updateCartUI(); showToast('تم إفراغ السلة', 'warning'); }
                else if (action === 'removeFromCart') { cart.splice(parseInt(actionBtn.dataset.index), 1); updateCartUI(); showToast('تم الحذف', 'warning'); }
                
                else if (action === 'copyNumber') {
                    e.stopPropagation();
                    const tempInput = document.createElement("input"); tempInput.value = actionBtn.dataset.num; document.body.appendChild(tempInput); tempInput.select();
                    try { document.execCommand("copy"); showToast('تم نسخ الرقم', 'success'); } catch (err) {}
                    document.body.removeChild(tempInput);
                }
                
                // Add to Cart Master Logic
                else if (action === 'addToCart') {
                    e.preventDefault(); e.stopPropagation();
                    
                    const itemName = actionBtn.dataset.itemName || 'منتج'; 
                    const price = actionBtn.dataset.price;
                    if(!price || !itemName) return; 
                    
                    const requiresId = actionBtn.dataset.requiresId === 'true'; 

                    if (requiresId) {
                        pendingCartItem = { name: itemName, price: price, requiresId: true };
                        document.getElementById('modal-item-name').innerText = itemName;
                        const inputField = document.getElementById('player-id-input');
                        inputField.value = ''; inputField.classList.remove('border-red-500'); document.getElementById('id-error-msg').classList.add('hidden');
                        openModal('id-modal'); setTimeout(() => inputField.focus(), 300);
                    }
                }
                else if (action === 'addToCartSkipId') {
                    if(!pendingCartItem) return;
                    const originalText = actionBtn.innerHTML; actionBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
                    setTimeout(() => { 
                        processAddToCart({ name: pendingCartItem.name, price: pendingCartItem.price, requiresId: true, playerId: '' }); 
                        pendingCartItem = null; 
                        actionBtn.innerHTML = originalText;
                        closeModal('id-modal'); 
                    }, 300);
                }
                else if (action === 'confirmAddToCart') {
                    if(!pendingCartItem) return;
                    const playerIdInput = document.getElementById('player-id-input'); const playerId = playerIdInput.value.trim();
                    if (!playerId || playerId.length < 5) { document.getElementById('id-error-msg').classList.remove('hidden'); playerIdInput.classList.add('border-red-500'); return; }
                    const originalText = actionBtn.innerHTML; actionBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
                    setTimeout(() => { 
                        processAddToCart({ name: pendingCartItem.name, price: pendingCartItem.price, requiresId: true, playerId: playerId }); 
                        pendingCartItem = null; 
                        actionBtn.innerHTML = originalText;
                        closeModal('id-modal'); 
                    }, 300);
                }
            }
        });

        document.addEventListener('DOMContentLoaded', () => {
            renderStore(); 
            initScrollAnimations(); 
            updateCartUI(); 
        });
    </script>