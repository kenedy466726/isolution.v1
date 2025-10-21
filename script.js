// Renderiza lista de downloads para o admin com botões de editar e excluir
function renderAdminDownloadsList() {
    const downloads = JSON.parse(localStorage.getItem('downloadsUtil') || '[]');
    const list = document.getElementById('downloads-list-admin');
    if (!list) return;
    if (downloads.length === 0) {
        list.innerHTML = '<div style="text-align:center;color:#888;">Nenhum download cadastrado ainda.</div>';
        return;
    }
    list.innerHTML = `<table class="admin-downloads-table" style="width:100%;border-collapse:collapse;">
        <thead><tr><th>Título</th><th>Descrição</th><th>Link</th><th>Ações</th></tr></thead>
        <tbody>
        ${downloads.map(item => `
            <tr>
                <td>${item.title}</td>
                <td>${item.desc}</td>
                <td><a href="${item.link}" target="_blank">Baixar</a></td>
                <td>
                    <button class="btn btn-small btn-edit-download" data-id="${item.id}">Editar</button>
                    <button class="btn btn-small btn-danger btn-delete-download" data-id="${item.id}">Excluir</button>
                </td>
            </tr>
        `).join('')}
        </tbody></table>`;

    // Adiciona eventos aos botões
    list.querySelectorAll('.btn-edit-download').forEach(btn => {
        btn.onclick = function() {
            const id = this.getAttribute('data-id');
            editAdminDownload(id);
        };
    });
    list.querySelectorAll('.btn-delete-download').forEach(btn => {
        btn.onclick = function() {
            const id = this.getAttribute('data-id');
            if (confirm('Tem certeza que deseja excluir este download?')) {
                deleteAdminDownload(id);
            }
        };
    });
}

// Editar download: preenche o formulário com os dados
function editAdminDownload(id) {
    const downloads = JSON.parse(localStorage.getItem('downloadsUtil') || '[]');
    const item = downloads.find(d => d.id == id);
    if (!item) return;
    document.getElementById('download-title').value = item.title;
    document.getElementById('download-desc').value = item.desc;
    document.getElementById('download-link').value = item.link;
    document.getElementById('download-img-url').value = item.img || '';
    document.getElementById('download-id').value = item.id;
    document.getElementById('cancel-edit-download').style.display = '';
}

// Excluir download
function deleteAdminDownload(id) {
    let downloads = JSON.parse(localStorage.getItem('downloadsUtil') || '[]');
    downloads = downloads.filter(d => d.id != id);
    localStorage.setItem('downloadsUtil', JSON.stringify(downloads));
    renderAdminDownloadsList();
    renderDownloadsUtil();
}

// Salvar download (novo ou edição)
const originalSaveAdminDownload = saveAdminDownload;
saveAdminDownload = function() {
    const id = document.getElementById('download-id').value;
    if (id) {
        // Editar existente
        let downloads = JSON.parse(localStorage.getItem('downloadsUtil') || '[]');
        const idx = downloads.findIndex(d => d.id == id);
        if (idx !== -1) {
            downloads[idx].title = document.getElementById('download-title').value.trim();
            downloads[idx].desc = document.getElementById('download-desc').value.trim();
            downloads[idx].link = document.getElementById('download-link').value.trim();
            downloads[idx].img = document.getElementById('download-img-url').value.trim() || downloads[idx].img;
            localStorage.setItem('downloadsUtil', JSON.stringify(downloads));
            document.getElementById('download-util-form').reset();
            document.getElementById('download-id').value = '';
            document.getElementById('cancel-edit-download').style.display = 'none';
            renderAdminDownloadsList();
            renderDownloadsUtil();
            return;
        }
    }
    // Novo download
    originalSaveAdminDownload();
    renderAdminDownloadsList();
};

// Cancelar edição
document.addEventListener('DOMContentLoaded', function() {
    const btn = document.getElementById('cancel-edit-download');
    if (btn) {
        btn.onclick = function() {
            document.getElementById('download-util-form').reset();
            document.getElementById('download-id').value = '';
            btn.style.display = 'none';
        };
    }
    renderAdminDownloadsList();
});
// Garante que o formulário de download útil do admin salva e atualiza o grid público
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('download-util-form');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            saveAdminDownload();
        });
    }
});
// Exibir aba Download Útil ao clicar no botão do dashboard
document.addEventListener('DOMContentLoaded', function() {
    function setupDownloadUtilBtn() {
        const btn = document.getElementById('open-download-util');
        if (btn) {
            btn.onclick = function() {
                // Esconde todas as abas
                document.querySelectorAll('.tab-content').forEach(tab => {
                    tab.classList.remove('active');
                    tab.style.display = 'none';
                });
                // Mostra aba de downloads
                const tab = document.getElementById('download-util-tab');
                if (tab) {
                    tab.style.display = 'block';
                    tab.classList.add('active');
                    renderDownloadsUtil();
                }
            };
        }
    }
    setupDownloadUtilBtn();
    // Reaplica ao trocar de aba ou atualizar dashboard
    document.addEventListener('click', function(e) {
        if (e.target && e.target.id === 'open-download-util') {
            setTimeout(setupDownloadUtilBtn, 100);
        }
    });
});
// Renderiza lista de updates profissionais na aba Updates
function renderUpdatesList() {
    const updates = JSON.parse(localStorage.getItem('downloadsUpdates') || '[]');
    const list = document.getElementById('updates-list');
    if (!list) return;
    if (updates.length === 0) {
        list.innerHTML = '<div style="text-align:center;color:#888;">Nenhuma novidade cadastrada ainda.</div>';
        return;
    }
    list.innerHTML = updates.map(item => `
        <div class="update-item">
            <div class="update-title">${item.title}</div>
            <div class="update-desc">${item.desc}</div>
            <div class="update-date">${new Date(item.createdAt).toLocaleString('pt-BR')}</div>
        </div>
    `).join('');
}


// Renderizar updates ao abrir aba Updates
document.addEventListener('DOMContentLoaded', () => {
    // Detecta troca de abas pelo menu
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', function() {
            if (this.dataset.tab === 'updates') {
                renderUpdatesList();
            }
        });
    });
    // Renderiza se já estiver na aba Updates ao carregar
    if (document.getElementById('updates-list') && document.querySelector('.tab-content.active[data-tab="updates"]')) {
        renderUpdatesList();
    }
});
// Salva download útil cadastrado pelo admin e emite update
function saveAdminDownload() {
    const title = document.getElementById('download-title').value.trim();
    const desc = document.getElementById('download-desc').value.trim();
    const link = document.getElementById('download-link').value.trim();
    const imgUrl = document.getElementById('download-img-url').value.trim();
    const imgFileInput = document.getElementById('download-img-file');
    let img = '';
    if (imgUrl) {
        img = imgUrl;
    } else if (imgFileInput && imgFileInput.files && imgFileInput.files[0]) {
        // Salvar imagem como base64
        const reader = new FileReader();
        reader.onload = function(e) {
            img = e.target.result;
            saveDownloadItem(title, desc, img, link);
        };
        reader.readAsDataURL(imgFileInput.files[0]);
        return;
    }
    saveDownloadItem(title, desc, img, link);
}

function saveDownloadItem(title, desc, img, link) {
    if (!title || !desc || !link) {
        alert('Preencha todos os campos obrigatórios!');
        return;
    }
    const downloads = JSON.parse(localStorage.getItem('downloadsUtil') || '[]');
    const newDownload = {
        id: Date.now(),
        title,
        desc,
        img,
        link,
        createdAt: new Date().toISOString()
    };
    downloads.unshift(newDownload);
    localStorage.setItem('downloadsUtil', JSON.stringify(downloads));
    // Emitir update para usuários
    const updates = JSON.parse(localStorage.getItem('downloadsUpdates') || '[]');
    updates.unshift({
        id: newDownload.id,
        title: newDownload.title,
        desc: newDownload.desc,
        createdAt: newDownload.createdAt
    });
    localStorage.setItem('downloadsUpdates', JSON.stringify(updates));
    alert('Download útil cadastrado com sucesso! Novidade adicionada à aba Updates.');
    document.getElementById('download-util-form').reset();
    renderDownloadsUtil();
    if (typeof renderUpdatesList === 'function') renderUpdatesList();
}

// Renderiza grid de downloads úteis na aba para usuários
function renderDownloadsUtil(page = 1) {
    const downloads = JSON.parse(localStorage.getItem('downloadsUtil') || '[]');
    const grid = document.getElementById('downloads-util-grid');
    const pagination = document.getElementById('downloads-util-pagination');
    if (!grid) return;
    const perPage = 9;
    const total = downloads.length;
    const totalPages = Math.ceil(total / perPage);
    const start = (page - 1) * perPage;
    const end = start + perPage;
    const pageItems = downloads.slice(start, end);
    grid.innerHTML = pageItems.map(item => `
        <div class="download-card">
            ${item.img ? `<img src="${item.img}" alt="${item.title}">` : ''}
            <div class="download-title">${item.title}</div>
            <div class="download-desc">${item.desc}</div>
            <a class="download-link" href="${item.link}" target="_blank">Baixar</a>
        </div>
    `).join('');
    // Paginação
    if (pagination) {
        pagination.innerHTML = '';
        for (let i = 1; i <= totalPages; i++) {
            const btn = document.createElement('button');
            btn.textContent = i;
            btn.className = (i === page) ? 'active' : '';
            btn.onclick = () => renderDownloadsUtil(i);
            pagination.appendChild(btn);
        }
    }
}

// Renderizar downloads ao abrir aba
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('downloads-util-grid')) {
        renderDownloadsUtil();
    }
});
// Função global para logout usada em botões customizados
function logout() {
    if (window.AuthService && typeof AuthService.signOut === 'function') {
        AuthService.signOut();
    } else {
        // fallback: recarrega página removendo dados do usuário
        localStorage.removeItem('user');
        location.reload();
    }
}
// Garante que o campo de duração trial aparece corretamente ao abrir admin
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('admin-plan-type')) {
        toggleTrialDuration();
    }
});
// Exibe campo de duração customizada para trial no admin
function toggleTrialDuration() {
    const planType = document.getElementById('admin-plan-type').value;
    const trialGroup = document.getElementById('trial-duration-group');
    if (planType === 'trial') {
        trialGroup.style.display = '';
    } else {
        trialGroup.style.display = 'none';
    }
}
// Calculadora de Custo Profissional
function calcularCustoProAuto() {
    const custo = parseFloat(document.getElementById('custoPeca').value) || 0;
    const garantia = custo; // garantia igual ao custo
    const maoDeObra = 50;
    const subtotal = custo + garantia + maoDeObra;
    const imposto = subtotal * 0.05;
    const total = subtotal + imposto;
    const lucro = total - garantia - imposto;

    let resultado = '';
    if (custo > 0) {
        resultado = `
            <b>Resumo:</b><br>
            Custo: ${formatCurrency(custo)}<br>
            Garantia: ${formatCurrency(garantia)}<br>
            Mão de obra: ${formatCurrency(maoDeObra)}<br>
            Imposto (5%): ${formatCurrency(imposto)}<br>
            <b style="color:#2563eb;">Total sugerido: ${formatCurrency(total)}</b><br>
            <span style="color:#22c55e;font-weight:600;">Lucro: ${formatCurrency(lucro)}</span>
        `;
    }
    document.getElementById('resultadoCustoPro').innerHTML = resultado;


}
// Application State
const AppState = {
    user: null,
    loading: true,
    activeTab: 'dashboard',
    clients: [],
    orders: [],
    parts: [],
    nextClientId: 1,
    nextOrderId: 1,
    nextPartId: 1
};

// Utility Functions
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const showElement = (element) => {
    if (typeof element === 'string') element = $(element);
    if (element) {
        element.style.display = '';  // Reset to CSS default
        element.style.visibility = 'visible';
    }
};

const hideElement = (element) => {
    if (typeof element === 'string') element = $(element);
    if (element) {
        element.style.display = 'none';
        element.style.visibility = 'hidden';
    }
};

const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
};

const formatDate = (date) => {
    return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
};

// Storage Functions
const saveToStorage = (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
};

const getFromStorage = (key) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
};

// Authentication Functions
const AuthService = {
    async signIn(email, password, rememberMe = false) {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Validação básica
        if (!email || password.length < 6) {
            return { user: null, error: 'Email e senha são obrigatórios (mín. 6 caracteres)' };
        }
        
        // Verificar se é admin
        if (email === 'admin@admin.com' && password === 'admin123') {
            const user = {
                id: 1,
                email: email,
                name: 'Administrador',
                createdAt: new Date().toISOString()
            };
            
            AppState.user = user;
            saveToStorage('user', user);
            
            if (rememberMe) {
                saveToStorage('savedCredentials', { email });
            } else {
                localStorage.removeItem('savedCredentials');
            }
            
            return { user, error: null };
        }
        
        // Verificar se o usuário está registrado
        const registeredUsers = getFromStorage('registeredUsers') || [];
        const registeredUser = registeredUsers.find(u => u.email === email);
        
        if (!registeredUser) {
            return { user: null, error: 'Usuário não cadastrado. Faça seu registro primeiro.' };
        }
        
        // Verificar se a senha está correta (comparar com a senha salva)
        const userCredentials = getFromStorage(`${email}_credentials`);
        if (!userCredentials || userCredentials.password !== password) {
            return { user: null, error: 'Senha incorreta' };
        }
        
        // Verificar se o usuário está bloqueado
        if (userCredentials.blocked) {
            return { user: null, error: 'Usuário bloqueado pelo administrador. Entre em contato com o suporte.' };
        }
        
        // Verificar se assinatura está bloqueada
        const userSubscription = getFromStorage(`${email}_subscription`);
        if (userSubscription && userSubscription.blocked) {
            return { user: null, error: 'Conta bloqueada pelo administrador. Entre em contato com o suporte.' };
        }
        
        // Login bem-sucedido
        const user = {
            id: registeredUser.id || Date.now(),
            email: email,
            name: registeredUser.name,
            createdAt: registeredUser.createdAt || new Date().toISOString()
        };
        
        AppState.user = user;
        saveToStorage('user', user);
        
        // Save login credentials if remember me is checked
        if (rememberMe) {
            saveToStorage('savedCredentials', { email });
        } else {
            localStorage.removeItem('savedCredentials');
        }
        
        return { user, error: null };
    },

    async signUp(name, email, password) {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Verificar se o usuário já existe
        const registeredUsers = getFromStorage('registeredUsers') || [];
        const existingUser = registeredUsers.find(u => u.email === email);
        
        if (existingUser) {
            return { user: null, error: 'Email já cadastrado' };
        }
        
        // Validação básica
        if (!name || !email || password.length < 6) {
            return { user: null, error: 'Nome, email e senha (mín. 6 caracteres) são obrigatórios' };
        }
        
        // Criar usuário
        const user = {
            id: Date.now(),
            email: email,
            name: name,
            createdAt: new Date().toISOString()
        };
        
        // Salvar credenciais do usuário
        saveToStorage(`${email}_credentials`, {
            email: email,
            password: password,
            createdAt: new Date().toISOString()
        });
        
        AppState.user = user;
        saveToStorage('user', user);
        return { user, error: null };
    },

    async resetPassword(email) {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        if (email) {
            return { success: true, message: 'Link de recuperação enviado para seu e-mail!' };
        }
        
        return { success: false, error: 'E-mail inválido' };
    },

    signOut() {
        AppState.user = null;
        localStorage.removeItem('user');
        
        // Esconder menu admin no logout
        const adminMenuItem = $('.admin-only');
        if (adminMenuItem) {
            adminMenuItem.classList.remove('visible');
            adminMenuItem.style.display = 'none';
        }
        
        showAuthPages();
    },

    checkAuth() {
        const user = getFromStorage('user');
        if (user) {
            AppState.user = user;
            return true;
        }
        return false;
    }
};

// Data Management
const DataService = {
    getUserDataKey(dataType) {
        // Criar chave única para cada usuário
        const userEmail = AppState.user?.email || 'anonymous';
        return `${userEmail}_${dataType}`;
    },
    
    loadData() {
        console.log('Carregando dados do localStorage para o usuário:', AppState.user?.email);
        
        // Load data from localStorage with error handling - dados específicos do usuário
        try {
            const clients = getFromStorage(this.getUserDataKey('clients'));
            const orders = getFromStorage(this.getUserDataKey('orders'));
            const parts = getFromStorage(this.getUserDataKey('parts'));
            
            AppState.clients = Array.isArray(clients) ? clients : [];
            AppState.orders = Array.isArray(orders) ? orders : [];
            AppState.parts = Array.isArray(parts) ? parts : [];
            
            console.log(`Carregados para ${AppState.user?.email}: ${AppState.clients.length} clientes, ${AppState.orders.length} ordens, ${AppState.parts.length} peças`);
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            AppState.clients = [];
            AppState.orders = [];
            AppState.parts = [];
        }
        
        // Set next IDs
        if (AppState.clients.length > 0) {
            AppState.nextClientId = Math.max(...AppState.clients.map(c => c.id)) + 1;
        } else {
            AppState.nextClientId = 1;
        }
        
        if (AppState.orders.length > 0) {
            AppState.nextOrderId = Math.max(...AppState.orders.map(o => o.id)) + 1;
        } else {
            AppState.nextOrderId = 1;
        }
        
        if (AppState.parts.length > 0) {
            AppState.nextPartId = Math.max(...AppState.parts.map(p => p.id)) + 1;
        } else {
            AppState.nextPartId = 1;
        }
    },

    saveClients() {
        saveToStorage(this.getUserDataKey('clients'), AppState.clients);
    },

    saveOrders() {
        saveToStorage(this.getUserDataKey('orders'), AppState.orders);
    },

    saveParts() {
        saveToStorage(this.getUserDataKey('parts'), AppState.parts);
    },

    getUserSubscriptionKey() {
        const userEmail = AppState.user?.email || 'anonymous';
        return `${userEmail}_subscription`;
    },

    saveUserSubscription(subscriptionData) {
        saveToStorage(this.getUserSubscriptionKey(), subscriptionData);
    },

    getUserSubscription() {
        return getFromStorage(this.getUserSubscriptionKey());
    },

    getUserStoreSettingsKey() {
        const userEmail = AppState.user?.email || 'anonymous';
        return `${userEmail}_storeSettings`;
    },

    saveUserStoreSettings(storeSettings) {
        saveToStorage(this.getUserStoreSettingsKey(), storeSettings);
    },

    getUserStoreSettings() {
        return getFromStorage(this.getUserStoreSettingsKey());
    },

    // Funções para gerenciar lista global de usuários registrados
    addRegisteredUser(userData) {
        let registeredUsers = getFromStorage('registeredUsers') || [];
        
        // Verificar se usuário já existe
        const existingIndex = registeredUsers.findIndex(user => user.email === userData.email);
        
        if (existingIndex === -1) {
            // Adicionar novo usuário
            registeredUsers.push({
                email: userData.email,
                name: userData.name,
                registeredAt: new Date().toISOString(),
                planType: userData.email === 'admin@admin.com' ? 'admin' : 'trial',
                active: true
            });
            
            saveToStorage('registeredUsers', registeredUsers);
            console.log(`Usuário ${userData.email} adicionado à lista de registrados`);
        }
    },

    getRegisteredUsers() {
        return getFromStorage('registeredUsers') || [];
    },

    saveRegisteredUsers(users) {
        saveToStorage('registeredUsers', users);
    },

    updateRegisteredUserPlan(email, planData) {
        let registeredUsers = this.getRegisteredUsers();
        const userIndex = registeredUsers.findIndex(user => user.email === email);
        
        if (userIndex >= 0) {
            registeredUsers[userIndex] = { ...registeredUsers[userIndex], ...planData };
            saveToStorage('registeredUsers', registeredUsers);
        }
    },

    addClient(clientData) {
        const client = {
            id: AppState.nextClientId++,
            ...clientData,
            createdAt: new Date().toISOString(),
            ordersCount: 0
        };
        
        AppState.clients.push(client);
        this.saveClients();
        return client;
    },

    addOrder(orderData) {
        const order = {
            id: AppState.nextOrderId++,
            ...orderData,
            status: orderData.status || 'Aguardando',
            createdAt: new Date().toISOString()
        };
        
        AppState.orders.push(order);
        
        // Update client orders count
        const client = AppState.clients.find(c => c.id === parseInt(orderData.clientId));
        if (client) {
            client.ordersCount++;
            this.saveClients();
        }
        
        this.saveOrders();
        return order;
    },

    addPart(partData) {
        const part = {
            id: AppState.nextPartId++,
            ...partData,
            createdAt: new Date().toISOString(),
            entryDate: partData.entryDate || new Date().toISOString()
        };
        
        AppState.parts.push(part);
        this.saveParts();
        return part;
    },

    getStats() {
        const today = new Date().toDateString();
        const thisMonth = new Date().getMonth();
        const thisYear = new Date().getFullYear();
        
        const totalParts = AppState.parts.reduce((sum, part) => sum + part.quantity, 0);
        const lowStockParts = AppState.parts.filter(part => part.quantity <= part.minStock).length;
        
        return {
            totalOrders: AppState.orders.length,
            completedToday: AppState.orders.filter(o => 
                o.status === 'Entregue' && 
                new Date(o.createdAt).toDateString() === today
            ).length,
            totalClients: AppState.clients.length,
            totalParts: totalParts,
            lowStockParts: lowStockParts,
            monthlyRevenue: AppState.orders
                .filter(o => {
                    const orderDate = new Date(o.createdAt);
                    const hasValue = o.value && o.value !== '' && !isNaN(parseFloat(o.value)) && parseFloat(o.value) > 0;
                    return orderDate.getMonth() === thisMonth && 
                           orderDate.getFullYear() === thisYear &&
                           (o.status === 'Entregue' || o.status === 'Pronto') &&
                           hasValue;
                })
                .reduce((sum, o) => sum + parseFloat(o.value), 0)
        };
    }
};

// UI Functions
const showLoadingScreen = () => {
    showElement('#loading-screen');
    hideElement('#auth-container');
    hideElement('#dashboard-container');
};

const showAuthPages = () => {
    hideElement('#loading-screen');
    showElement('#auth-container');
    hideElement('#dashboard-container');
    showLoginForm();
    
    // Load saved credentials if available
    loadSavedCredentials();
};

const showDashboard = () => {
    hideElement('#loading-screen');
    hideElement('#auth-container');
    hideElement('#subscription-expired-container');
    showElement('#dashboard-container');
    
    // Update user info
    if (AppState.user) {
        $('#user-name').textContent = AppState.user.name;
        $('#user-email').textContent = AppState.user.email;
        
        // Controlar visibilidade do menu admin
        const adminMenuItem = $('.admin-only');
        if (adminMenuItem) {
            if (AppState.user.email === 'admin@admin.com') {
                // Mostrar menu admin apenas para admin@admin.com
                adminMenuItem.classList.add('visible');
                adminMenuItem.style.display = 'flex';
            } else {
                // Esconder menu admin para todos os outros usuários
                adminMenuItem.classList.remove('visible');
                adminMenuItem.style.display = 'none';
            }
        }
    }
    
    // Load data first
    DataService.loadData();
    
    // Load store settings
    loadStoreSettings();
    
    // Add a small delay to ensure DOM is ready
    setTimeout(() => {
        updateDashboardStats();
        updateTables();
        initializeCharts();
        updateSubscriptionDisplay(); // Atualizar display da assinatura
        updateInterfaceAccess(); // Verificar e atualizar acesso às funcionalidades
        
        // Verificar acesso após carregar dados (não bloqueia inicialmente)
        if (!checkSubscriptionAccess()) {
            return; // Redireciona se necessário
        }
    }, 100);
    
    // Ensure dashboard tab is visible by default
    AppState.activeTab = 'dashboard';
    
    // Force show dashboard tab
    $$('.tab-content').forEach(content => {
        content.style.display = 'none';
        content.classList.remove('active');
    });
    
    const dashboardTab = $('#dashboard-tab');
    if (dashboardTab) {
        dashboardTab.style.display = 'block';
        dashboardTab.classList.add('active');
    }
    
    // Update navigation
    $$('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.tab === 'dashboard') {
            item.classList.add('active');
        }
    });
    
    // Ensure we start at the top
    setTimeout(() => {
        const mainContent = $('.main-content');
        if (mainContent) {
            mainContent.scrollTop = 0;
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
    }, 100);
    
    console.log('Dashboard shown, active tab:', AppState.activeTab);
};

const showLoginForm = () => {
    showElement('#login-form');
    hideElement('#register-form');
    hideElement('#reset-password-form');
};

const showRegisterForm = () => {
    hideElement('#login-form');
    showElement('#register-form');
    hideElement('#reset-password-form');
};

const showResetPasswordForm = () => {
    hideElement('#login-form-element');
    showElement('#reset-password-form');
};

const hideResetPasswordForm = () => {
    showElement('#login-form-element');
    hideElement('#reset-password-form');
};

// Load saved credentials function
const loadSavedCredentials = () => {
    const savedCredentials = getFromStorage('savedCredentials');
    if (savedCredentials && savedCredentials.email) {
        $('#login-email').value = savedCredentials.email;
        $('#remember-me').checked = true;
    }
};

// Error/Success Message Functions
const showError = (elementId, message) => {
    const errorElement = $(elementId);
    if (errorElement) {
        errorElement.querySelector('span').textContent = message;
        showElement(errorElement);
    }
};

const hideError = (elementId) => {
    hideElement(elementId);
};

const showSuccess = (elementId, message) => {
    const successElement = $(elementId);
    if (successElement) {
        successElement.querySelector('span').textContent = message;
        showElement(successElement);
    }
};

// Tab Functions
const switchTab = (tabName) => {
    // Verificar se usuário pode acessar aba admin
    if (tabName === 'admin') {
        if (!AppState.user || AppState.user.email !== 'admin@admin.com') {
            console.log('Acesso negado à aba admin');
            return; // Bloquear acesso
        }
    }
    
    AppState.activeTab = tabName;
    
    // Update nav items
    $$('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.tab === tabName) {
            item.classList.add('active');
        }
    });
    
    // Update tab content - ensure proper display
    $$('.tab-content').forEach(content => {
        content.classList.remove('active');
        content.style.display = 'none';
    });
    
    const activeTab = $(`#${tabName}-tab`);
    if (activeTab) {
        activeTab.classList.add('active');
        activeTab.style.display = 'block';
        activeTab.style.visibility = 'visible';
    }
    
    // Always scroll to top when changing tabs
    const mainContent = $('.main-content');
    if (mainContent) {
        mainContent.scrollTop = 0;
    }
    
    // Also scroll window to top for mobile
    window.scrollTo({ top: 0, behavior: 'auto' });
    
    // Update content based on tab
    if (tabName === 'dashboard') {
        updateDashboardStats();
        // Verificar expiração ao acessar dashboard
        if (AppState.user && AppState.user.email !== 'admin@admin.com') {
            checkAndExpireSubscription();
        }
    } else if (tabName === 'admin') {
        updateAdminUsersTable();
        // Carregar solicitações de upgrade automaticamente
        loadAdminUpgradeRequests();
    } else if (tabName === 'subscription') {
        // Verificar expiração ao acessar aba de assinatura
        if (AppState.user && AppState.user.email !== 'admin@admin.com') {
            checkAndExpireSubscription();
        }
    }
    
    // Update mobile navigation scroll position
    updateMobileNavScroll(tabName);
    
    // Debug log
    console.log(`Switched to tab: ${tabName}`, activeTab);
};

// Mobile navigation scroll helper
const updateMobileNavScroll = (activeTab) => {
    if (window.innerWidth <= 768) {
        const activeNavItem = $(`.nav-item[data-tab="${activeTab}"]`);
        if (activeNavItem) {
            activeNavItem.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'center'
            });
        }
    }
};

// Dashboard Functions
const updateDashboardStats = () => {
    const stats = DataService.getStats();
    
    $('#total-orders').textContent = stats.totalOrders;
    $('#completed-orders').textContent = stats.completedToday;
    $('#total-clients').textContent = stats.totalClients;
    $('#total-parts').textContent = stats.totalParts;
    $('#low-stock-parts').textContent = stats.lowStockParts;
    $('#monthly-revenue').textContent = formatCurrency(stats.monthlyRevenue);

    // Atualizar contagem de downloads úteis
    const downloadsUtil = JSON.parse(localStorage.getItem('downloadsUtil') || '[]');
    if (document.getElementById('total-downloads-util')) {
        document.getElementById('total-downloads-util').textContent = downloadsUtil.length;
    }

    // Update charts
    updateDashboardCharts();
};

// Chart management
let dashboardCharts = {};

const initializeCharts = () => {
    if (typeof Chart !== 'undefined') {
        initOrdersChart();
        initRevenueChart();
        initStockChart();
        initClientsChart();
    } else {
        console.warn('Chart.js não foi carregado');
    }
};

const updateDashboardCharts = () => {
    initOrdersChart();
    initRevenueChart();
    initStockChart();
    initClientsChart();
};

const generateLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date.toISOString().split('T')[0]);
    }
    return days;
};

const initOrdersChart = () => {
    const ctx = $('#ordersChart');
    if (!ctx) return;

    if (dashboardCharts.orders) {
        dashboardCharts.orders.destroy();
    }

    const last7Days = generateLast7Days();
    const ordersData = last7Days.map(date => {
        return AppState.orders.filter(order => 
            order.createdAt.split('T')[0] === date
        ).length;
    });

    dashboardCharts.orders = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days.map(date => new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })),
            datasets: [{
                label: 'Ordens Criadas',
                data: ordersData,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#3b82f6',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
};

const initRevenueChart = () => {
    const ctx = $('#revenueChart');
    if (!ctx) return;

    if (dashboardCharts.revenue) {
        dashboardCharts.revenue.destroy();
    }

    const last7Days = generateLast7Days();
    const revenueData = last7Days.map(date => {
        return AppState.orders
            .filter(order => 
                order.createdAt.split('T')[0] === date && 
                (order.status === 'Entregue' || order.status === 'Pronto') &&
                order.value && !isNaN(parseFloat(order.value))
            )
            .reduce((sum, order) => sum + parseFloat(order.value), 0);
    });

    dashboardCharts.revenue = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days.map(date => new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })),
            datasets: [{
                label: 'Faturamento (R$)',
                data: revenueData,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#10b981',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'R$ ' + value.toFixed(0);
                        }
                    }
                }
            }
        }
    });
};

const initStockChart = () => {
    const ctx = $('#stockChart');
    if (!ctx) return;

    if (dashboardCharts.stock) {
        dashboardCharts.stock.destroy();
    }

    const last7Days = generateLast7Days();
    const stockData = last7Days.map(date => {
        return AppState.parts
            .filter(part => part.createdAt.split('T')[0] === date)
            .reduce((sum, part) => sum + part.quantity, 0);
    });

    dashboardCharts.stock = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days.map(date => new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })),
            datasets: [{
                label: 'Peças Adicionadas',
                data: stockData,
                borderColor: '#0f766e',
                backgroundColor: 'rgba(15, 118, 110, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#0f766e',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
};

const initClientsChart = () => {
    const ctx = $('#clientsChart');
    if (!ctx) return;

    if (dashboardCharts.clients) {
        dashboardCharts.clients.destroy();
    }

    const last7Days = generateLast7Days();
    const clientsData = last7Days.map(date => {
        return AppState.clients.filter(client => 
            client.createdAt.split('T')[0] === date
        ).length;
    });

    dashboardCharts.clients = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days.map(date => new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })),
            datasets: [{
                label: 'Novos Clientes',
                data: clientsData,
                borderColor: '#7c3aed',
                backgroundColor: 'rgba(124, 58, 237, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#7c3aed',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
};

const updateTables = () => {
    updateClientsTable();
    updateOrdersTable();
    updatePartsTable();
    updateClientSelect();
};

const updateClientsTable = () => {
    const tbody = $('#clients-table tbody');
    
    if (!tbody) {
        console.error('Tabela de clientes não encontrada');
        return;
    }
    
    console.log(`Atualizando tabela de clientes com ${AppState.clients.length} registros`);
    
    if (AppState.clients.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="7" class="empty-state">
                    <i data-lucide="users"></i>
                    <p>Nenhum cliente encontrado</p>
                    <button class="btn btn-outline" onclick="openClientModal()">
                        Cadastrar primeiro cliente
                    </button>
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = AppState.clients.map(client => `
            <tr>
                <td>${client.name}</td>
                <td class="hide-mobile">${client.cpf || '-'}</td>
                <td class="hide-mobile">${client.email || '-'}</td>
                <td>${client.phone}</td>
                <td class="hide-mobile">${client.ordersCount}</td>
                <td class="hide-mobile">${formatDate(client.createdAt)}</td>
                <td>
                    <button class="btn btn-sm btn-edit" onclick="editClient(${client.id})" title="Editar">
                        <i data-lucide="edit"></i>
                    </button>
                    <button class="btn btn-sm btn-delete" onclick="deleteClient(${client.id})" title="Excluir">
                        <i data-lucide="trash-2"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
    
    // Re-render lucide icons
    if (window.lucide) {
        lucide.createIcons();
    }
};

const updateOrdersTable = () => {
    const tbody = $('#orders-table tbody');
    
    if (!tbody) {
        console.error('Tabela de ordens não encontrada');
        return;
    }
    
    console.log(`Atualizando tabela de ordens com ${AppState.orders.length} registros`);
    
    if (AppState.orders.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="10" class="empty-state">
                    <i data-lucide="clipboard-list"></i>
                    <p>Nenhuma ordem de serviço encontrada</p>
                    <button class="btn btn-outline" onclick="openOrderModal()">
                        Criar primeira ordem
                    </button>
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = AppState.orders.map(order => {
            const client = AppState.clients.find(c => c.id === order.clientId);
            return `
                <tr>
                    <td>#${order.id}</td>
                    <td>${client ? client.name : 'Cliente não encontrado'}</td>
                    <td>${order.brand || '-'}</td>
                    <td class="hide-mobile">${order.model || '-'}</td>
                    <td class="hide-mobile">${order.imei1 || '-'}</td>
                    <td class="hide-mobile">${order.color || '-'}</td>
                    <td>
                        <span class="status-badge status-${order.status.toLowerCase().replace(' ', '-')}">
                            ${order.status}
                        </span>
                    </td>
                    <td class="hide-mobile">${formatDate(order.createdAt)}</td>
                    <td class="hide-mobile">${order.value ? formatCurrency(parseFloat(order.value)) : '-'}</td>
                    <td>
                        <button class="btn btn-sm btn-edit" onclick="editOrder(${order.id})" title="Editar">
                            <i data-lucide="edit"></i>
                        </button>
                        <button class="btn btn-sm btn-status" onclick="updateStatus(${order.id})" title="Atualizar Status">
                            <i data-lucide="clock"></i>
                        </button>
                        <button class="btn btn-sm btn-download" onclick="generateOrderPDF(${order.id})" title="Baixar PDF">
                            <i data-lucide="download"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }
    
    // Re-render lucide icons
    if (window.lucide) {
        lucide.createIcons();
    }
};

const updateClientSelect = () => {
    const select = $('#order-client');
    if (select) {
        select.innerHTML = '<option value="">Selecione um cliente</option>' +
            AppState.clients.map(client => 
                `<option value="${client.id}">${client.name}</option>`
            ).join('');
    }
};

const updatePartsTable = () => {
    const tbody = $('#parts-table tbody');
    
    if (!tbody) {
        console.error('Tabela de peças não encontrada');
        return;
    }
    
    console.log(`Atualizando tabela de peças com ${AppState.parts.length} registros`);
    
    if (AppState.parts.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="9" class="empty-state">
                    <i data-lucide="package"></i>
                    <p>Nenhuma peça encontrada</p>
                    <button class="btn btn-outline" onclick="openPartModal()">
                        Cadastrar primeira peça
                    </button>
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = AppState.parts.map(part => {
            const stockStatus = part.quantity <= part.minStock ? 'low-stock' : 'ok-stock';
            const stockIcon = part.quantity <= part.minStock ? '⚠️' : '✅';
            
            return `
                <tr class="${stockStatus}">
                    <td>${part.code}</td>
                    <td>${part.name}</td>
                    <td><span class="category-badge category-${part.category.toLowerCase()}">${part.category}</span></td>
                    <td class="hide-mobile">${part.compatibility || '-'}</td>
                    <td>${stockIcon} ${part.quantity}</td>
                    <td class="hide-mobile">${part.minStock}</td>
                    <td class="hide-mobile">${part.cost ? formatCurrency(parseFloat(part.cost)) : '-'}</td>
                    <td class="hide-mobile">${part.price ? formatCurrency(parseFloat(part.price)) : '-'}</td>
                    <td>
                        <button class="btn btn-sm btn-edit" onclick="editPart(${part.id})" title="Editar">
                            <i data-lucide="edit"></i>
                        </button>
                        <button class="btn btn-sm btn-delete" onclick="deletePart(${part.id})" title="Excluir">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }
    
    // Re-render lucide icons
    if (window.lucide) {
        lucide.createIcons();
    }
    
    // Update stock alerts
    updateStockAlerts();
};

const updateStockAlerts = () => {
    const lowStockParts = AppState.parts.filter(part => part.quantity <= part.minStock);
    const alertsContainer = $('#stock-alerts');
    const alertsList = $('#alerts-list');
    
    if (lowStockParts.length === 0) {
        alertsContainer.style.display = 'none';
    } else {
        alertsContainer.style.display = 'block';
        alertsList.innerHTML = lowStockParts.map(part => `
            <div class="alert-item ${part.quantity === 0 ? 'alert-critical' : 'alert-warning'}">
                <div class="alert-info">
                    <strong>${part.name}</strong> (${part.code})
                    <span class="alert-status">
                        ${part.quantity === 0 ? '❌ Sem estoque' : `⚠️ Estoque baixo: ${part.quantity} unidades`}
                    </span>
                </div>
                <button class="btn btn-sm btn-primary" onclick="editPart(${part.id})">
                    Reabastecer
                </button>
            </div>
        `).join('');
    }
};

// Modal Functions
const openModal = (modalId) => {
    // Verificar se é modal de upgrade e mostrar status
    if (modalId === 'upgrade-modal') {
        setTimeout(() => {
            showUpgradeStatus();
        }, 100);
    }
    
    // Hide all modals first
    $$('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
    
    // Show overlay and specific modal
    showElement('#modal-overlay');
    const targetModal = $(`#${modalId}`);
    if (targetModal) {
        targetModal.style.display = 'block';
    }
};

const closeModal = (modalId) => {
    hideElement('#modal-overlay');
    const targetModal = $(`#${modalId}`);
    if (targetModal) {
        targetModal.style.display = 'none';
    }
    
    // Limpar modal de upgrade quando fechar
    if (modalId === 'upgrade-modal') {
        cleanUpgradeModal();
    }
    
    // Reset forms and clear edit state
    if (modalId === 'client-modal') {
        const form = $('#client-form');
        if (form) form.reset();
        form.removeAttribute('data-edit-id');
        const title = $('#client-modal-title');
        if (title) title.textContent = 'Novo Cliente';
    } else if (modalId === 'order-modal') {
        const form = $('#order-form');
        if (form) form.reset();
        form.removeAttribute('data-edit-id');
        const title = $('#order-modal-title');
        if (title) title.textContent = 'Nova Ordem de Serviço';
    }
};

const openClientModal = () => {
    const isAdmin = AppState.user?.email === 'admin@admin.com';
    const subscription = DataService.getUserSubscription();
    
    // Só bloquear se explicitamente não tem acesso
    let shouldBlock = false;
    if (!isAdmin && subscription && !subscription.active) {
        shouldBlock = true;
    } else if (!isAdmin && subscription && subscription.endDate) {
        const now = new Date();
        const endDate = new Date(subscription.endDate);
        if (now > endDate) {
            shouldBlock = true;
        }
    }
    
    if (shouldBlock) {
        alert('🔒 Acesso Negado\n\nSua assinatura expirou. Renove seu plano para continuar cadastrando clientes.');
        showUpgradeModal();
        return;
    }
    
    // Reset form for new client
    const form = $('#client-form');
    if (form) {
        form.reset();
        delete form.dataset.editId;
    }
    
    // Reset modal title for new client
    const title = $('#client-modal-title');
    if (title) title.textContent = 'Novo Cliente';
    
    openModal('client-modal');
};

const openClientModalForEdit = () => {
    // Don't reset form or title - let editClient function handle it
    openModal('client-modal');
};
const openOrderModal = () => {
    const isAdmin = AppState.user?.email === 'admin@admin.com';
    const subscription = DataService.getUserSubscription();
    
    // Só bloquear se explicitamente não tem acesso
    let shouldBlock = false;
    if (!isAdmin && subscription && !subscription.active) {
        shouldBlock = true;
    } else if (!isAdmin && subscription && subscription.endDate) {
        const now = new Date();
        const endDate = new Date(subscription.endDate);
        if (now > endDate) {
            shouldBlock = true;
        }
    }
    
    if (shouldBlock) {
        alert('🔒 Acesso Negado\n\nSua assinatura expirou. Renove seu plano para continuar criando ordens de serviço.');
        showUpgradeModal();
        return;
    }
    
    openModal('order-modal');
};

const openPartModal = () => {
    // Reset form for new part
    const form = $('#part-form');
    if (form) {
        form.reset();
        delete form.dataset.editId;
    }
    
    // Set default entry date to today
    const today = new Date().toISOString().split('T')[0];
    $('#part-entry-date').value = today;
    
    // Reset modal title for new part
    const title = $('#part-modal-title');
    if (title) title.textContent = 'Nova Peça';
    
    openModal('part-modal');
};

// Form Handlers
const handleLogin = async (e) => {
    e.preventDefault();
    
    const email = $('#login-email').value;
    const password = $('#login-password').value;
    const rememberMe = $('#remember-me').checked;
    
    hideError('#login-error');
    
    // Show loading
    const submitBtn = $('#login-submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnSpinner = submitBtn.querySelector('.btn-spinner');
    
    btnText.style.display = 'none';
    showElement(btnSpinner);
    submitBtn.disabled = true;
    
    try {
        const { user, error } = await AuthService.signIn(email, password, rememberMe);
        
        if (error) {
            showError('#login-error', error);
        } else {
            // Adicionar usuário à lista global (apenas para garantia)
            DataService.addRegisteredUser({ email, name: user.name });
            
            // Verificar/configurar assinatura no login
            let subscription = DataService.getUserSubscription();
            
            if (email === 'admin@admin.com') {
                // Admin sempre tem acesso
                if (!subscription || !subscription.isAdmin) {
                    subscription = {
                        email: email,
                        planType: 'admin',
                        startDate: new Date().toISOString(),
                        endDate: null,
                        active: true,
                        isAdmin: true
                    };
                    DataService.saveUserSubscription(subscription);
                }
            } else if (!subscription) {
                // Usuário novo sem assinatura - dar trial
                const now = new Date();
                const trialEnd = new Date(now.getTime() + (14 * 24 * 60 * 60 * 1000));
                
                subscription = {
                    email: email,
                    planType: 'trial',
                    startDate: now.toISOString(),
                    endDate: trialEnd.toISOString(),
                    active: true,
                    isAdmin: false
                };
                DataService.saveUserSubscription(subscription);
            }
            
            // Verificar se o plano está expirado (exceto admin)
            if (!subscription.isAdmin && subscription.endDate) {
                const now = new Date();
                const endDate = new Date(subscription.endDate);
                
                if (now > endDate) {
                    subscription.active = false;
                    DataService.saveUserSubscription(subscription);
                    showSubscriptionExpired();
                    return;
                }
            }
            
            showDashboard();
            
            // Verificar expiração após login bem-sucedido
            setTimeout(() => {
                if (AppState.user && AppState.user.email !== 'admin@admin.com') {
                    checkAndExpireSubscription();
                }
            }, 1000);
        }
    } finally {
        btnText.style.display = 'inline';
        hideElement(btnSpinner);
        submitBtn.disabled = false;
    }
};

const handleRegister = async (e) => {
    e.preventDefault();
    
    const name = $('#register-name').value;
    const email = $('#register-email').value;
    const password = $('#register-password').value;
    const confirmPassword = $('#register-confirm-password').value;
    
    hideError('#register-error');
    
    if (password !== confirmPassword) {
        showError('#register-error', 'As senhas não coincidem');
        return;
    }
    
    // Show loading
    const submitBtn = $('#register-submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnSpinner = submitBtn.querySelector('.btn-spinner');
    
    btnText.style.display = 'none';
    showElement(btnSpinner);
    submitBtn.disabled = true;
    
    try {
        const { user, error } = await AuthService.signUp(name, email, password);
        
        if (error) {
            showError('#register-error', error);
        } else {
            // Adicionar usuário à lista global de registrados
            DataService.addRegisteredUser({ email, name });
            
            // Ativar 14 dias grátis para usuários (exceto admin)
            if (email !== 'admin@admin.com') {
                const now = new Date();
                const trialEnd = new Date(now.getTime() + (14 * 24 * 60 * 60 * 1000)); // 14 dias
                
                const subscriptionData = {
                    email: email,
                    planType: 'trial',
                    startDate: now.toISOString(),
                    endDate: trialEnd.toISOString(),
                    active: true,
                    isAdmin: false
                };
                
                DataService.saveUserSubscription(subscriptionData);
            } else {
                // Admin tem acesso ilimitado
                const adminSubscription = {
                    email: email,
                    planType: 'admin',
                    startDate: new Date().toISOString(),
                    endDate: null,
                    active: true,
                    isAdmin: true
                };
                
                DataService.saveUserSubscription(adminSubscription);
            }
            
            showDashboard();
        }
    } finally {
        btnText.style.display = 'inline';
        hideElement(btnSpinner);
        submitBtn.disabled = false;
    }
};

const handleResetPassword = async (e) => {
    e.preventDefault();
    
    const email = $('#reset-email').value;
    
    try {
        const { success, message, error } = await AuthService.resetPassword(email);
        
        if (success) {
            showSuccess('#reset-success', message);
        } else {
            showError('#login-error', error);
        }
    } catch (err) {
        showError('#login-error', 'Erro ao enviar e-mail de recuperação');
    }
};

const handleClientForm = (e) => {
    e.preventDefault();
    
    const formData = {
        name: $('#client-name').value,
        cpf: $('#client-cpf').value,
        email: $('#client-email').value,
        phone: $('#client-phone').value,
        address: $('#client-address').value
    };
    
    // Check if editing existing client
    const editId = e.target.dataset.editId;
    
    if (editId) {
        // Update existing client
        const clientIndex = AppState.clients.findIndex(c => c.id === parseInt(editId));
        if (clientIndex !== -1) {
            AppState.clients[clientIndex] = {
                ...AppState.clients[clientIndex],
                ...formData
            };
            DataService.saveClients();
        }
    } else {
        // Add new client
        DataService.addClient(formData);
    }
    
    updateTables();
    updateDashboardStats();
    closeModal('client-modal');
};

const handleStatusForm = (e) => {
    e.preventDefault();
    
    const orderId = parseInt($('#status-form').dataset.orderId);
    const newStatus = $('#status-new').value;
    
    if (!newStatus) {
        alert('Por favor, selecione um novo status');
        return;
    }
    
    // Find and update the order
    const orderIndex = AppState.orders.findIndex(o => o.id === orderId);
    if (orderIndex !== -1) {
        const oldStatus = AppState.orders[orderIndex].status;
        
        if (newStatus !== oldStatus) {
            AppState.orders[orderIndex].status = newStatus;
            AppState.orders[orderIndex].updatedAt = new Date().toISOString();
            DataService.saveOrders();
            
            // Update UI
            updateTables();
            updateDashboardStats();
            
            closeModal('status-modal');
            alert(`Status atualizado de "${oldStatus}" para "${newStatus}"`);
        } else {
            alert('O status selecionado é o mesmo que o atual.');
        }
    } else {
        alert('Erro: Ordem não encontrada.');
    }
};

const handlePartForm = (e) => {
    e.preventDefault();
    
    const formData = {
        code: $('#part-code').value,
        name: $('#part-name').value,
        category: $('#part-category').value,
        compatibility: $('#part-compatibility').value,
        quantity: parseInt($('#part-quantity').value) || 0,
        minStock: parseInt($('#part-min-stock').value) || 0,
        cost: $('#part-cost').value,
        price: $('#part-price').value,
        supplier: $('#part-supplier').value,
        entryDate: $('#part-entry-date').value,
        invoice: $('#part-invoice').value,
        notes: $('#part-notes').value
    };

    // Validate required fields
    if (!formData.code || !formData.name || !formData.category) {
        alert('Por favor, preencha os campos obrigatórios: Código, Nome e Categoria');
        return;
    }

    // Check if editing existing part
    const editId = e.target.dataset.editId;
    
    if (editId) {
        // Update existing part
        const partIndex = AppState.parts.findIndex(p => p.id === parseInt(editId));
        if (partIndex !== -1) {
            AppState.parts[partIndex] = {
                ...AppState.parts[partIndex],
                ...formData,
                updatedAt: new Date().toISOString()
            };
            DataService.saveParts();
        }
    } else {
        // Add new part
        DataService.addPart(formData);
    }
    
    updateTables();
    updateDashboardStats();
    closeModal('part-modal');
};

const handleOrderForm = (e) => {
    e.preventDefault();
    
    const formData = {
        clientId: parseInt($('#order-client').value),
        brand: $('#order-brand').value,
        model: $('#order-model').value,
        imei1: $('#order-imei1').value,
        imei2: $('#order-imei2').value,
        serial: $('#order-serial').value,
        color: $('#order-color').value,
        problem: $('#order-problem').value,
        service: $('#order-service').value,
        diagnosis: $('#order-diagnosis').value,
        status: $('#order-status').value || 'Aguardando',
        value: $('#order-value').value
    };
    
    if (!formData.clientId) {
        alert('Por favor, selecione um cliente');
        return;
    }
    
    if (!formData.brand || !formData.model) {
        alert('Por favor, preencha a marca e modelo');
        return;
    }
    
    const editId = $('#order-form').dataset.editId;
    
    if (editId) {
        // Update existing order
        const orderIndex = AppState.orders.findIndex(o => o.id === parseInt(editId));
        if (orderIndex !== -1) {
            AppState.orders[orderIndex] = {
                ...AppState.orders[orderIndex],
                ...formData,
                updatedAt: new Date().toISOString()
            };
            DataService.saveOrders();
        }
    } else {
        // Create new order
        DataService.addOrder(formData);
    }
    
    updateTables();
    updateDashboardStats();
    closeModal('order-modal');
};

// Client management functions
const editClient = (clientId) => {
    const client = AppState.clients.find(c => c.id === clientId);
    if (client) {
        // Populate form with existing data
        $('#client-name').value = client.name || '';
        $('#client-cpf').value = client.cpf || '';
        $('#client-email').value = client.email || '';
        $('#client-phone').value = client.phone || '';
        $('#client-address').value = client.address || '';
        
        // Change modal title
        const title = $('#client-modal-title');
        if (title) title.textContent = 'Editar Cliente';
        
        // Store client ID for update
        $('#client-form').dataset.editId = clientId;
        
        openClientModalForEdit();
    }
};

const deleteClient = (clientId) => {
    const client = AppState.clients.find(c => c.id === clientId);
    if (client) {
        const hasOrders = AppState.orders.some(o => o.clientId === clientId);
        
        let confirmMessage = `Tem certeza que deseja excluir o cliente "${client.name}"?`;
        if (hasOrders) {
            confirmMessage += '\n\nATENÇÃO: Este cliente possui ordens de serviço associadas. Elas também serão removidas.';
        }
        
        if (confirm(confirmMessage)) {
            // Remove client
            AppState.clients = AppState.clients.filter(c => c.id !== clientId);
            
            // Remove associated orders
            AppState.orders = AppState.orders.filter(o => o.clientId !== clientId);
            
            // Save changes
            DataService.saveClients();
            DataService.saveOrders();
            
            // Update UI
            updateTables();
            updateDashboardStats();
        }
    }
};

// Part management functions
const editPart = (partId) => {
    const part = AppState.parts.find(p => p.id === partId);
    if (part) {
        // Populate form with existing data
        $('#part-code').value = part.code || '';
        $('#part-name').value = part.name || '';
        $('#part-category').value = part.category || '';
        $('#part-compatibility').value = part.compatibility || '';
        $('#part-quantity').value = part.quantity || 0;
        $('#part-min-stock').value = part.minStock || 0;
        $('#part-cost').value = part.cost || '';
        $('#part-price').value = part.price || '';
        $('#part-supplier').value = part.supplier || '';
        $('#part-entry-date').value = part.entryDate ? part.entryDate.split('T')[0] : '';
        $('#part-invoice').value = part.invoice || '';
        $('#part-notes').value = part.notes || '';
        
        // Change modal title
        const title = $('#part-modal-title');
        if (title) title.textContent = 'Editar Peça';
        
        // Store part ID for update
        $('#part-form').dataset.editId = partId;
        
        openModal('part-modal');
    }
};

const deletePart = (partId) => {
    const part = AppState.parts.find(p => p.id === partId);
    if (part) {
        const confirmMessage = `Tem certeza que deseja excluir a peça "${part.name}" (${part.code})?`;
        
        if (confirm(confirmMessage)) {
            // Remove part
            AppState.parts = AppState.parts.filter(p => p.id !== partId);
            
            // Save changes
            DataService.saveParts();
            
            // Update UI
            updateTables();
            updateDashboardStats();
        }
    }
};

const filterParts = () => {
    const searchTerm = $('#parts-search').value.toLowerCase();
    const categoryFilter = $('#category-filter').value;
    const stockFilter = $('#stock-filter').value;
    
    let filteredParts = AppState.parts;
    
    // Apply search filter
    if (searchTerm) {
        filteredParts = filteredParts.filter(part => 
            part.name.toLowerCase().includes(searchTerm) ||
            part.code.toLowerCase().includes(searchTerm) ||
            (part.compatibility && part.compatibility.toLowerCase().includes(searchTerm))
        );
    }
    
    // Apply category filter
    if (categoryFilter) {
        filteredParts = filteredParts.filter(part => part.category === categoryFilter);
    }
    
    // Apply stock filter
    if (stockFilter) {
        switch (stockFilter) {
            case 'low':
                filteredParts = filteredParts.filter(part => part.quantity <= part.minStock && part.quantity > 0);
                break;
            case 'out':
                filteredParts = filteredParts.filter(part => part.quantity === 0);
                break;
            case 'ok':
                filteredParts = filteredParts.filter(part => part.quantity > part.minStock);
                break;
        }
    }
    
    // Update table with filtered results
    updatePartsTableWithData(filteredParts);
};

const updatePartsTableWithData = (parts) => {
    const tbody = $('#parts-table tbody');
    
    if (parts.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="9" class="empty-state">
                    <i data-lucide="search"></i>
                    <p>Nenhuma peça encontrada com os filtros aplicados</p>
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = parts.map(part => {
            const stockStatus = part.quantity <= part.minStock ? 'low-stock' : 'ok-stock';
            const stockIcon = part.quantity <= part.minStock ? '⚠️' : '✅';
            
            return `
                <tr class="${stockStatus}">
                    <td>${part.code}</td>
                    <td>${part.name}</td>
                    <td><span class="category-badge category-${part.category.toLowerCase()}">${part.category}</span></td>
                    <td class="hide-mobile">${part.compatibility || '-'}</td>
                    <td>${stockIcon} ${part.quantity}</td>
                    <td class="hide-mobile">${part.minStock}</td>
                    <td class="hide-mobile">${part.cost ? formatCurrency(parseFloat(part.cost)) : '-'}</td>
                    <td class="hide-mobile">${part.price ? formatCurrency(parseFloat(part.price)) : '-'}</td>
                    <td>
                        <button class="btn btn-sm btn-edit" onclick="editPart(${part.id})" title="Editar">
                            <i data-lucide="edit"></i>
                        </button>
                        <button class="btn btn-sm btn-delete" onclick="deletePart(${part.id})" title="Excluir">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }
    
    // Re-render lucide icons
    if (window.lucide) {
        lucide.createIcons();
    }
};

// Order management functions
const updateStatus = (orderId) => {
    const order = AppState.orders.find(o => o.id === orderId);
    if (order) {
        const client = AppState.clients.find(c => c.id === order.clientId);
        const clientName = client ? client.name : 'Cliente não encontrado';
        
        // Populate modal with order information
        $('#status-order-info').value = `#${order.id} - ${clientName} (${order.brand} ${order.model})`;
        $('#status-current').value = order.status;
        $('#status-new').value = '';
        
        // Store order ID for update
        $('#status-form').dataset.orderId = orderId;
        
        openModal('status-modal');
    }
};

const editOrder = (orderId) => {
    const order = AppState.orders.find(o => o.id === orderId);
    if (order) {
        // Populate form with existing data
        $('#order-client').value = order.clientId;
        $('#order-brand').value = order.brand || '';
        $('#order-model').value = order.model || '';
        $('#order-imei1').value = order.imei1 || '';
        $('#order-imei2').value = order.imei2 || '';
        $('#order-serial').value = order.serial || '';
        $('#order-color').value = order.color || '';
        $('#order-problem').value = order.problem || '';
        $('#order-service').value = order.service || '';
        $('#order-diagnosis').value = order.diagnosis || '';
        $('#order-status').value = order.status || 'Aguardando';
        $('#order-value').value = order.value || '';
        
        // Change modal title
        const title = $('#order-modal-title');
        if (title) title.textContent = 'Editar Ordem de Serviço';
        
        // Store order ID for update
        $('#order-form').dataset.editId = orderId;
        
        openOrderModal();
    }
};

// Event Listeners Setup
const setupEventListeners = () => {
    // Auth form handlers
    $('#login-form-element')?.addEventListener('submit', handleLogin);
    $('#register-form-element')?.addEventListener('submit', handleRegister);
    $('#reset-password-form-element')?.addEventListener('submit', handleResetPassword);
    
    // Auth navigation
    $('#show-register')?.addEventListener('click', showRegisterForm);
    $('#show-login')?.addEventListener('click', showLoginForm);
    $('#show-reset-password')?.addEventListener('click', showResetPasswordForm);
    $('#cancel-reset')?.addEventListener('click', hideResetPasswordForm);
    
    // Logout
    $('#logout-btn')?.addEventListener('click', AuthService.signOut);
    
    // Tab navigation
    $$('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            switchTab(item.dataset.tab);
            // Se for a calculadora de custo, inicializa eventos e cálculo
            if (item.dataset.tab === 'calculadora-custo') {
                setTimeout(() => {
                    const custoInput = document.getElementById('custoPeca');
                    const limparBtn = document.getElementById('limparCustoPro');
                    if (custoInput && limparBtn) {
                        custoInput.oninput = calcularCustoProAuto;
                        limparBtn.onclick = function() {
                            custoInput.value = '';
                            calcularCustoProAuto();
                        };
                        // Força atualização do gráfico após exibir aba
                        setTimeout(() => calcularCustoProAuto(), 100);
                    }
                }, 200);
            }
        });
    });
    
    // Modal handlers
    $('#add-client-btn')?.addEventListener('click', openClientModal);
    $('#add-order-btn')?.addEventListener('click', openOrderModal);
    $('#add-part-btn')?.addEventListener('click', openPartModal);
    $('#add-first-client')?.addEventListener('click', openClientModal);
    $('#add-first-order')?.addEventListener('click', openOrderModal);
    
    // Modal close handlers
    $$('[data-modal]').forEach(btn => {
        btn.addEventListener('click', () => {
            closeModal(btn.dataset.modal);
        });
    });
    
    // Form handlers
    $('#client-form')?.addEventListener('submit', handleClientForm);
    $('#order-form')?.addEventListener('submit', handleOrderForm);
    $('#status-form')?.addEventListener('submit', handleStatusForm);
    $('#part-form')?.addEventListener('submit', handlePartForm);
    
    // Stock filters
    $('#parts-search')?.addEventListener('input', filterParts);
    $('#category-filter')?.addEventListener('change', filterParts);
    $('#stock-filter')?.addEventListener('change', filterParts);

    // Modal overlay click to close
    $('#modal-overlay')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) {
            hideElement('#modal-overlay');
        }
    });
    
    // Window resize handler for responsive adjustments
    window.addEventListener('resize', debounce(() => {
        updateMobileNavScroll(AppState.activeTab);
    }, 250));
    
    // Touch/scroll optimizations for mobile
    if ('ontouchstart' in window) {
        document.body.style.webkitOverflowScrolling = 'touch';
    }
};

// Debounce utility function
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Initialize Application
const initApp = async () => {
    showLoadingScreen();
    
    // Carregamento imediato, sem delay
    
    AppState.loading = false;
    
    // Check authentication
    if (AuthService.checkAuth()) {
        showDashboard();
    } else {
        showAuthPages();
    }
    
    // Initialize Lucide icons
    if (window.lucide) {
        lucide.createIcons();
    }
};

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Garantir que menu admin esteja escondido por padrão
    const adminMenuItem = $('.admin-only');
    if (adminMenuItem) {
        adminMenuItem.classList.remove('visible');
        adminMenuItem.style.display = 'none';
    }
    
    setupEventListeners();
    initApp();
});

// Add CSS for status badges
const style = document.createElement('style');
style.textContent = `
    .status-badge {
        padding: 4px 8px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
    }
    
    .status-pendente {
        background: #fef3c7;
        color: #d97706;
    }
    
    .status-concluído {
        background: #d1fae5;
        color: #059669;
    }
    
    .status-cancelado {
        background: #fee2e2;
        color: #dc2626;
    }
    
    .status-admin {
        background: #ede9fe;
        color: #7c3aed;
        font-weight: 600;
    }
`;
document.head.appendChild(style);

// Store Settings Functions
const saveStoreSettings = () => {
    const storeSettings = {
        name: $('#store-name').value.trim(),
        address: $('#store-address').value.trim(),
        phone: $('#store-phone').value.trim(),
        document: $('#store-document').value.trim(),
        email: $('#store-email').value.trim()
    };
    
    if (!storeSettings.name) {
        alert('Por favor, preencha pelo menos o nome da loja.');
        return;
    }
    
    DataService.saveUserStoreSettings(storeSettings);
    alert('Configurações da loja salvas com sucesso!');
};

const loadStoreSettings = () => {
    const storeSettings = DataService.getUserStoreSettings();
    if (storeSettings) {
        $('#store-name').value = storeSettings.name || '';
        $('#store-address').value = storeSettings.address || '';
        $('#store-phone').value = storeSettings.phone || '';
        $('#store-document').value = storeSettings.document || '';
        $('#store-email').value = storeSettings.email || '';
    }
};

// PDF Generation Function
const generateOrderPDF = (orderId) => {
    const order = AppState.orders.find(o => o.id === orderId);
    if (!order) {
        alert('Ordem de serviço não encontrada!');
        return;
    }
    
    const client = AppState.clients.find(c => c.id === order.clientId);
    if (!client) {
        alert('Cliente não encontrado!');
        return;
    }
    
    const storeSettings = DataService.getUserStoreSettings() || {
        name: 'iSolution Pro',
        address: 'Rua Exemplo, 123',
        phone: '(61) 99999-9999',
        document: '00.000.000/0001-00',
        email: 'contato@isolution.com'
    };
    
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Define simple two-color palette
        const colors = {
            primary: [37, 99, 235],      // Blue - main color
            dark: [31, 41, 55],          // Dark gray - text color
            light: [156, 163, 175],      // Light gray - secondary text
            white: [255, 255, 255],      // White - backgrounds
            lightBg: [248, 250, 252]     // Very light blue/gray - section backgrounds
        };
        
        // Header with clean blue background
        doc.setFillColor(...colors.primary);
        doc.rect(0, 0, 210, 28, 'F');
        
        // Company info - left side
        doc.setTextColor(...colors.white);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(storeSettings.name, 20, 14);
        
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.text(`${storeSettings.address} | ${storeSettings.phone}`, 20, 20);
        if (storeSettings.email || storeSettings.document) {
            const emailDocText = [];
            if (storeSettings.email) emailDocText.push(storeSettings.email);
            if (storeSettings.document) emailDocText.push(storeSettings.document);
            doc.text(emailDocText.join(' | '), 20, 25);
        }
        
        // Order info - right side with clean badge
        doc.setFillColor(...colors.dark);
        doc.roundedRect(140, 4, 60, 16, 2, 2, 'F');
        
        doc.setTextColor(...colors.white);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(`ORDEM #${order.id}`, 145, 11);
        
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.text(`Data: ${formatDate(order.createdAt)}`, 145, 17);
        
        let yPos = 35;
        
        // Client section - more compact
        doc.setFillColor(...colors.lightBg);
        doc.rect(15, yPos, 180, 35, 'F');
        
        // Blue accent line
        doc.setFillColor(...colors.primary);
        doc.rect(15, yPos, 180, 2, 'F');
        
        doc.setTextColor(...colors.dark);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('DADOS DO CLIENTE', 20, yPos + 10);
        
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...colors.dark);
        
        // Two column layout for client info
        doc.text(`Nome: ${client.name}`, 20, yPos + 18);
        doc.text(`CPF: ${client.cpf || 'Nao informado'}`, 20, yPos + 23);
        doc.text(`Telefone: ${client.phone}`, 20, yPos + 28);
        
        doc.text(`E-mail: ${client.email || 'Nao informado'}`, 110, yPos + 18);
        doc.text(`Endereco: ${client.address || 'Nao informado'}`, 110, yPos + 23);
        
        yPos += 42;
        
        // Device section
        doc.setFillColor(...colors.lightBg);
        doc.rect(15, yPos, 180, 35, 'F');
        
        doc.setFillColor(...colors.primary);
        doc.rect(15, yPos, 180, 3, 'F');
        
        doc.setTextColor(...colors.dark);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('INFORMACOES DO APARELHO', 20, yPos + 12);
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        
        // Two column layout for device info
        doc.text(`Marca/Modelo: ${order.brand || 'N/I'} ${order.model || ''}`, 20, yPos + 25);
        doc.text(`IMEI 1: ${order.imei1 || 'Nao informado'}`, 20, yPos + 32);
        doc.text(`Serie: ${order.serial || 'Nao informado'}`, 20, yPos + 39);
        
        doc.text(`Cor: ${order.color || 'Nao informado'}`, 110, yPos + 25);
        doc.text(`IMEI 2: ${order.imei2 || 'Nao informado'}`, 110, yPos + 32);
        
        yPos += 60;
        
        // Service section - more compact
        doc.setFillColor(...colors.lightBg);
        doc.rect(15, yPos, 180, 28, 'F');
        
        doc.setFillColor(...colors.primary);
        doc.rect(15, yPos, 180, 2, 'F');
        
        doc.setTextColor(...colors.dark);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('DETALHES DO SERVICO', 20, yPos + 10);
        
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        
        doc.text(`Problema: ${order.problem || 'Nao informado'}`, 20, yPos + 17);
        doc.text(`Servico: ${order.service || 'Nao informado'}`, 20, yPos + 21);
        doc.text(`Diagnostico: ${order.diagnosis || 'Nao informado'}`, 20, yPos + 25);
        
        yPos += 35;
        
        // Value and Status section - ultra compact
        if (order.value) {
            doc.setFillColor(...colors.primary);
            doc.roundedRect(20, yPos, 45, 8, 1, 1, 'F');
            doc.setTextColor(...colors.white);
            doc.setFontSize(7);
            doc.setFont('helvetica', 'bold');
            doc.text(`VALOR: ${formatCurrency(parseFloat(order.value))}`, 22, yPos + 5);
        }
        
        // Status - ultra compact
        let statusColor = order.status === 'Concluído' ? colors.primary : colors.dark;
        doc.setFillColor(...statusColor);
        doc.roundedRect(75, yPos, 45, 8, 1, 1, 'F');
        doc.setTextColor(...colors.white);
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.text(`STATUS: ${order.status}`, 77, yPos + 5);
        
        yPos += 15;
        
        // Signatures section - ultra compact
        doc.setFillColor(...colors.lightBg);
        doc.rect(15, yPos, 180, 25, 'F');
        
        doc.setTextColor(...colors.dark);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('ASSINATURAS', 20, yPos + 8);
        
        // Client signature field
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.text('CLIENTE:', 20, yPos + 14);
        doc.line(20, yPos + 18, 90, yPos + 18);
        doc.setFontSize(6);
        doc.text(`${client.name}`, 20, yPos + 22);
        
        // Technician signature field
        doc.setFontSize(7);
        doc.text('TÉCNICO:', 105, yPos + 14);
        doc.line(105, yPos + 18, 185, yPos + 18);
        doc.setFontSize(6);
        doc.text('Assinatura do Técnico', 105, yPos + 22);
        
        yPos += 30;
        
        // Warranty section - detailed but compact
        doc.setFillColor(...colors.lightBg);
        doc.rect(15, yPos, 180, 45, 'F');
        
        doc.setTextColor(...colors.dark);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('TERMO DE GARANTIA', 20, yPos + 8);
        
        doc.setFontSize(6);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...colors.dark);
        doc.text('Conforme o Código de Defesa do Consumidor – Lei nº 8.078/90, este serviço possui', 20, yPos + 15);
        doc.text('garantia legal de 90 (noventa) dias a partir da data de entrega do produto.', 20, yPos + 19);
        
        doc.text('A garantia cobre defeitos relacionados ao serviço realizado e peças substituídas.', 20, yPos + 25);
        doc.text('Não cobre danos por mau uso, quedas, umidade, oxidação, violação do aparelho ou', 20, yPos + 29);
        doc.text('defeitos não relacionados ao reparo executado.', 20, yPos + 33);
        
        doc.text('Para acioná-la, o cliente deve apresentar a Ordem de Serviço.', 20, yPos + 39);
        
        yPos += 50;
        
        // Footer - positioned at bottom of page
        const footerY = 285; // Fixed position near bottom of A4 page (297mm total)
        doc.setFillColor(...colors.dark);
        doc.rect(0, footerY, 210, 8, 'F');
        
        doc.setTextColor(...colors.white);
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.text('ISOLUTIONCELL - Assistência Técnica Especializada', 15, footerY + 5);
        
        // Save the PDF
        const fileName = `OS_${order.id}_${client.name.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
        
    } catch (error) {
        console.error('Erro ao gerar PDF:', error);
        alert('Erro ao gerar PDF. Verifique se a biblioteca jsPDF foi carregada corretamente.');
    }
};

// === SUBSCRIPTION FUNCTIONS ===

const updateSubscriptionDisplay = () => {
    if (!AppState.user) return;
    
    // Verificar se é admin
    const isAdmin = AppState.user.email === 'admin@admin.com';
    if (isAdmin) {
        const subscriptionCard = $('#subscription-card');
        if (subscriptionCard) subscriptionCard.style.display = 'none';
        return;
    }
    
    const subscription = getFromStorage(`${AppState.user.email}_subscription`);
    
    if (subscription && subscription.active) {
        const expirationDate = new Date(subscription.expirationDate || subscription.endDate);
        const now = new Date();
        const daysRemaining = Math.ceil((expirationDate - now) / (1000 * 60 * 60 * 24));
        
        if (daysRemaining > 0) {
            // Assinatura ativa - atualizar interface da aba assinatura
            const currentPlanTitle = $('#current-plan-title');
            const currentPlanDescription = $('#current-plan-description');
            
            if (currentPlanTitle) {
                currentPlanTitle.textContent = '✅ Plano Premium Ativo';
            }
            
            if (currentPlanDescription) {
                const statusHtml = `
                    <div class="subscription-active">
                        <div class="status-badge active">
                            <i data-lucide="check-circle"></i>
                            <span>Assinatura Ativa</span>
                        </div>
                        <div class="expiration-info">
                            <p><strong>Válido até:</strong> ${formatDate(expirationDate)}</p>
                            <div class="countdown">
                                <span class="countdown-number">${daysRemaining}</span>
                                <span class="countdown-label">${daysRemaining === 1 ? 'dia restante' : 'dias restantes'}</span>
                            </div>
                        </div>
                        <div class="renewal-section">
                            <p class="renewal-note">💡 Renove antes do vencimento para não perder o acesso</p>
                            ${subscription.planType === 'trial' ? `
                                <button class="btn btn-outline btn-sm" onclick="openModal('upgrade-modal')">
                                    <i data-lucide="credit-card"></i>
                                    Fazer Upgrade para Premium - R$ 39,99
                                </button>
                            ` : daysRemaining <= 3 ? `
                                <button class="btn btn-outline btn-sm" onclick="openModal('upgrade-modal')">
                                    <i data-lucide="refresh-cw"></i>
                                    Renovar Antecipadamente - R$ 39,99
                                </button>
                            ` : `
                                <button class="btn btn-outline btn-sm btn-disabled" onclick="showRenewalBlockedAlert(${daysRemaining})" disabled>
                                    <i data-lucide="lock"></i>
                                    Renovação bloqueada (${daysRemaining} dias restantes)
                                </button>
                                <p class="renewal-blocked-note">🔒 Renovação disponível apenas nos últimos 3 dias</p>
                            `}
                        </div>
                    </div>
                `;
                currentPlanDescription.innerHTML = statusHtml;
            }
            
            // Atualizar dashboard - card de assinatura
            const trialDaysElement = $('#trial-days-remaining');
            const subscriptionCard = $('#subscription-card');
            
            if (trialDaysElement && subscriptionCard) {
                subscriptionCard.style.display = 'block';
                trialDaysElement.textContent = daysRemaining;
                trialDaysElement.parentElement.querySelector('.stat-label').textContent = 'Dias Restantes (Premium)';
                
                if (daysRemaining <= 3) {
                    subscriptionCard.style.borderColor = '#dc2626';
                    subscriptionCard.querySelector('.stat-icon').className = 'stat-icon red';
                } else if (daysRemaining <= 7) {
                    subscriptionCard.style.borderColor = '#fbbf24';
                    subscriptionCard.querySelector('.stat-icon').className = 'stat-icon yellow';
                } else {
                    subscriptionCard.style.borderColor = '#10b981';
                    subscriptionCard.querySelector('.stat-icon').className = 'stat-icon green';
                }
            }
            
            // Esconder botão principal de upgrade (exceto para trial)
            const upgradeBtn = $('#upgrade-subscription-btn');
            if (upgradeBtn) {
                if (subscription.planType === 'trial') {
                    upgradeBtn.style.display = 'block';
                    upgradeBtn.innerHTML = `
                        <i data-lucide="credit-card"></i>
                        Fazer Upgrade para Premium - R$ 39,99 (30 dias)
                    `;
                } else {
                    upgradeBtn.style.display = 'none';
                }
            }
            
            // Mostrar botão de upgrade do dashboard para trial
            const upgradePlanBtn = $('#upgrade-plan-btn');
            if (upgradePlanBtn) {
                if (subscription.planType === 'trial') {
                    upgradePlanBtn.style.display = 'block';
                    upgradePlanBtn.textContent = 'Fazer Upgrade';
                } else {
                    upgradePlanBtn.style.display = 'none';
                }
            }
        } else {
            // Assinatura expirada
            expireSubscription();
        }
    } else {
        // Usuário sem assinatura
        showExpiredSubscription();
    }
    
    // Recriar ícones Lucide
    if (window.lucide) {
        lucide.createIcons();
    }
    
    // Atualizar acesso às funcionalidades
    updateInterfaceAccess();
};

// Função para expirar assinatura
const expireSubscription = () => {
    if (!AppState.user) return;
    
    const subscription = getFromStorage(`${AppState.user.email}_subscription`);
    if (subscription) {
        subscription.active = false;
        saveToStorage(`${AppState.user.email}_subscription`, subscription);
    }
    
    showExpiredSubscription();
};

// Função para mostrar interface de assinatura expirada
const showExpiredSubscription = () => {
    const currentPlanTitle = $('#current-plan-title');
    const currentPlanDescription = $('#current-plan-description');
    
    if (currentPlanTitle) {
        currentPlanTitle.textContent = '❌ Assinatura Expirada';
    }
    
    if (currentPlanDescription) {
        const expiredHtml = `
            <div class="subscription-expired">
                <div class="status-badge expired">
                    <i data-lucide="x-circle"></i>
                    <span>Assinatura Expirada</span>
                </div>
                <div class="expired-message">
                    <p>⚠️ Sua assinatura Premium expirou</p>
                    <p>Renove agora para continuar usando todos os recursos do sistema</p>
                </div>
                <div class="benefits-reminder">
                    <h4>🚀 Recursos Premium:</h4>
                    <ul>
                        <li>✅ Clientes ilimitados</li>
                        <li>✅ Ordens de serviço ilimitadas</li>
                        <li>✅ Controle de estoque avançado</li>
                        <li>✅ Relatórios detalhados</li>
                        <li>✅ Suporte prioritário</li>
                    </ul>
                </div>
            </div>
        `;
        currentPlanDescription.innerHTML = expiredHtml;
    }
    
    // Mostrar botão de renovação
    const upgradeBtn = $('#upgrade-subscription-btn');
    if (upgradeBtn) {
        upgradeBtn.style.display = 'block';
        upgradeBtn.innerHTML = `
            <i data-lucide="refresh-cw"></i>
            Renovar Assinatura - R$ 39,99 (30 dias)
        `;
    }
    
    // Atualizar dashboard - card de assinatura
    const trialDaysElement = $('#trial-days-remaining');
    const subscriptionCard = $('#subscription-card');
    
    if (trialDaysElement && subscriptionCard) {
        subscriptionCard.style.display = 'block';
        trialDaysElement.textContent = '0';
        trialDaysElement.parentElement.querySelector('.stat-label').textContent = 'Assinatura Expirada';
        subscriptionCard.style.borderColor = '#dc2626';
        subscriptionCard.querySelector('.stat-icon').className = 'stat-icon red';
    }
    
    // Mostrar botão de upgrade no dashboard
    const upgradePlanBtn = $('#upgrade-plan-btn');
    if (upgradePlanBtn) {
        upgradePlanBtn.style.display = 'block';
        upgradePlanBtn.textContent = 'Renovar';
    }
    
    // Recriar ícones
    if (window.lucide) {
        lucide.createIcons();
    }
};

const checkSubscriptionAccess = () => {
    const subscription = DataService.getUserSubscription();
    const currentUser = AppState.user;
    
    // Se não há usuário logado, não fazer verificação
    if (!currentUser) {
        return true;
    }
    
    // Admin sempre tem acesso
    if (currentUser.email === 'admin@admin.com') {
        return true;
    }
    
    // Função para expirar assinatura
const expireSubscription = () => {
    if (!AppState.user) return;
    
    const subscription = getFromStorage(`${AppState.user.email}_subscription`);
    if (subscription) {
        subscription.active = false;
        saveToStorage(`${AppState.user.email}_subscription`, subscription);
    }
    
    showExpiredSubscription();
};

// Função para mostrar interface de assinatura expirada
const showExpiredSubscription = () => {
    $('#current-plan-title').textContent = '❌ Assinatura Expirada';
    
    const expiredHtml = `
        <div class="subscription-expired">
            <div class="status-badge expired">
                <i data-lucide="x-circle"></i>
                <span>Assinatura Expirada</span>
            </div>
            <div class="expired-message">
                <p>⚠️ Sua assinatura Premium expirou</p>
                <p>Renove agora para continuar usando todos os recursos do sistema</p>
            </div>
            <div class="benefits-reminder">
                <h4>🚀 Recursos Premium:</h4>
                <ul>
                    <li>✅ Clientes ilimitados</li>
                    <li>✅ Ordens de serviço ilimitadas</li>
                    <li>✅ Controle de estoque avançado</li>
                    <li>✅ Relatórios detalhados</li>
                    <li>✅ Suporte prioritário</li>
                </ul>
            </div>
        </div>
    `;
    $('#current-plan-description').innerHTML = expiredHtml;
    
    // Mostrar botão de renovação
    const upgradeBtn = $('#upgrade-subscription-btn');
    if (upgradeBtn) {
        upgradeBtn.style.display = 'block';
        upgradeBtn.innerHTML = `
            <i data-lucide="refresh-cw"></i>
            Renovar Assinatura - R$ 39,99 (30 dias)
        `;
    }
    
    // Recriar ícones
    if (window.lucide) {
        lucide.createIcons();
    }
};

// Se não tem assinatura, criar trial automaticamente
    if (!subscription) {
        const now = new Date();
        const trialEnd = new Date(now.getTime() + (14 * 24 * 60 * 60 * 1000));
        
        const newSubscription = {
            email: currentUser.email,
            planType: 'trial',
            startDate: now.toISOString(),
            endDate: trialEnd.toISOString(),
            active: true,
            isAdmin: false
        };
        
        DataService.saveUserSubscription(newSubscription);
        return true;
    }
    
    // Se é admin por configuração
    if (subscription.isAdmin) {
        return true;
    }
    
    // Verificar se trial/plano expirou
    if (subscription.endDate) {
        const now = new Date();
        const endDate = new Date(subscription.endDate);
        
        if (now > endDate) {
            showSubscriptionExpired();
            return false;
        }
    }
    
    return true;
};

const showSubscriptionExpired = () => {
    // Esconder dashboard e mostrar tela de assinatura expirada
    hideElement('#dashboard-container');
    showElement('#subscription-expired-container');
};

const showUpgradeModal = () => {
    openModal('upgrade-modal');
};

// Função para lidar com clique no botão de upgrade/renovação
const handleUpgradeClick = () => {
    const subscription = DataService.getUserSubscription();
    
    if (!subscription || !subscription.active) {
        // Se não tem assinatura ativa, pode fazer upgrade normalmente
        showUpgradeModal();
        return;
    }
    
    // Se tem assinatura ativa, verificar o tipo de plano e regras
    const now = new Date();
    const endDate = new Date(subscription.endDate);
    const daysRemaining = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
    
    // Se é período trial (14 dias grátis), sempre permitir upgrade
    if (subscription.planType === 'trial') {
        showUpgradeModal();
        return;
    }
    
    // Se é assinatura premium paga, aplicar regra dos 3 dias
    if (subscription.planType === 'premium') {
        if (daysRemaining <= 3) {
            // Permitir renovação nos últimos 3 dias
            showUpgradeModal();
        } else {
            // Mostrar alerta de bloqueio
            showRenewalBlockedAlert(daysRemaining);
        }
        return;
    }
    
    // Para qualquer outro tipo, permitir upgrade
    showUpgradeModal();
};

// === ADMIN FUNCTIONS ===

const activateUserSubscription = () => {
    const email = $('#admin-user-email').value.trim();
    const planType = $('#admin-plan-type').value;
    const duration = $('#admin-plan-duration').value;
    const transactionId = $('#admin-transaction-id').value.trim();
    const trialMinutes = document.getElementById('admin-trial-minutes')?.value;
    if (!email) {
        alert('Por favor, informe o email do usuário.');
        return;
    }
    if (!transactionId && planType === 'premium') {
        alert('Por favor, informe o ID da transação para planos premium.');
        return;
    }
    const now = new Date();
    let endDate = null;
    // Calcular data de vencimento baseada no plano
    if (planType === 'premium' || planType === 'trial') {
        let durationValue = duration;
        let end = null;
        if (durationValue && durationValue.endsWith('m')) {
            // Exemplo: '1m', '5m' para minutos
            const minutes = parseInt(durationValue);
            end = new Date(now.getTime() + (minutes * 60 * 1000));
        } else if (planType === 'premium') {
            // Dias padrão premium
            const days = parseInt(durationValue) || 30;
            end = new Date(now.getTime() + (days * 24 * 60 * 60 * 1000));
        } else if (planType === 'trial') {
            if (trialMinutes && !isNaN(trialMinutes)) {
                end = new Date(now.getTime() + (parseInt(trialMinutes) * 60 * 1000));
            } else {
                end = new Date(now.getTime() + (14 * 24 * 60 * 60 * 1000));
            }
        }
        endDate = end;
    }
    
    // Salvar dados de usuários admin (simulação)
    let adminUsers = getFromStorage('adminUsers') || [];
    
    // Verificar se usuário já existe
    const existingUserIndex = adminUsers.findIndex(user => user.email === email);
    
    const userData = {
        email: email,
        planType: planType,
        startDate: now.toISOString(),
        endDate: endDate ? endDate.toISOString() : null,
        active: true,
        transactionId: transactionId,
        isAdmin: false,
        activatedBy: AppState.user.email,
        activatedAt: now.toISOString()
    };
    
    if (existingUserIndex >= 0) {
        adminUsers[existingUserIndex] = userData;
    } else {
        adminUsers.push(userData);
    }
    
    saveToStorage('adminUsers', adminUsers);
    
    // Atualizar também a assinatura específica do usuário se ele estiver registrado
    const userSubscriptionKey = `${email}_subscription`;
    const userSubscription = {
        email: email,
        planType: planType,
        startDate: now.toISOString(),
        endDate: endDate ? endDate.toISOString() : null,
        active: true,
        isAdmin: false,
        activatedBy: AppState.user.email,
        activatedAt: now.toISOString(),
        transactionId: transactionId
    };
    
    // Salvar a assinatura específica do usuário
    saveToStorage(userSubscriptionKey, userSubscription);
    
    console.log(`Assinatura ativada para ${email}:`, userSubscription);
    // Atualizar tabela de usuários imediatamente
    if (typeof updateAdminUsersTable === 'function') {
        updateAdminUsersTable();
    }
    
    // Atualizar dados do usuário registrado
    DataService.updateRegisteredUserPlan(email, {
        planType: planType,
        lastUpdated: now.toISOString(),
        updatedBy: AppState.user.email
    });
    
    // Limpar formulário
    $('#admin-user-email').value = '';
    $('#admin-plan-type').value = 'trial';
    $('#admin-plan-duration').value = '30';
    $('#admin-transaction-id').value = '';
    
    alert(`Assinatura ${planType} ativada com sucesso para ${email}!`);
    updateAdminUsersTable();
};

const updateAdminUsersTable = () => {
    const tbody = $('#admin-users-table');
    
    if (!tbody) return;
    
    // Combinar usuários registrados com dados de assinatura
    const registeredUsers = DataService.getRegisteredUsers();
    const adminUsers = getFromStorage('adminUsers') || [];
    
    // Mesclar dados para mostrar todos os usuários registrados
    const allUsers = registeredUsers.map(registeredUser => {
        // Procurar dados de assinatura administrativa para este usuário
        const adminData = adminUsers.find(admin => admin.email === registeredUser.email);
        
        if (adminData) {
            // Usar dados administrativos se existirem
            return adminData;
        } else {
            // Usar dados de registro + assinatura do usuário
            const userSubscription = getFromStorage(`${registeredUser.email}_subscription`);
            
            return {
                email: registeredUser.email,
                name: registeredUser.name,
                planType: userSubscription?.planType || 'trial',
                startDate: userSubscription?.startDate || registeredUser.registeredAt,
                endDate: userSubscription?.endDate || null,
                active: userSubscription?.active !== false,
                isAdmin: registeredUser.email === 'admin@admin.com',
                source: 'registered' // Marcar como usuário registrado
            };
        }
    });
    
    if (allUsers.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="5" class="empty-state">
                    <i data-lucide="users"></i>
                    <p>Nenhum usuário cadastrado</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = allUsers.map(user => {
        const endDate = user.endDate ? new Date(user.endDate) : null;
        const now = new Date();
        const isExpired = endDate && now > endDate && !user.isAdmin;
        const isBlocked = user.blocked || false;
        
        let status, statusClass;
        if (user.isAdmin) {
            status = 'Admin';
            statusClass = 'status-admin';
        } else if (isBlocked) {
            status = 'Bloqueado';
            statusClass = 'status-bloqueado';
        } else if (isExpired) {
            status = 'Expirado';
            statusClass = 'status-cancelado';
        } else {
            status = 'Ativo';
            statusClass = 'status-ativo';
        }
        
        return `
            <tr ${isBlocked ? 'style="opacity: 0.6;"' : ''}>
                <td>${user.email}${user.name ? ` (${user.name})` : ''}</td>
                <td><span class="category-badge category-${user.planType}">${user.planType.toUpperCase()}</span></td>
                <td><span class="status-badge ${statusClass}">${status}</span></td>
                <td>${endDate ? formatDate(user.endDate) : (user.isAdmin ? 'Admin' : 'Sem data')}</td>
                <td>
                    ${!user.isAdmin ? `
                        <button class="btn btn-sm btn-edit" onclick="renewUserSubscription('${user.email}')" title="Renovar Plano" ${isBlocked ? 'disabled' : ''}>
                            <i data-lucide="refresh-cw"></i>
                        </button>
                        <button class="btn btn-sm ${isBlocked ? 'btn-success' : 'btn-warning'}" onclick="${isBlocked ? 'unblockUser' : 'blockUser'}('${user.email}')" title="${isBlocked ? 'Desbloquear' : 'Bloquear'} Usuário">
                            <i data-lucide="${isBlocked ? 'unlock' : 'lock'}"></i>
                        </button>
                        <button class="btn btn-sm btn-delete" onclick="deactivateUserSubscription('${user.email}')" title="Desativar Plano">
                            <i data-lucide="user-x"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteUser('${user.email}')" title="Excluir Usuário">
                            <i data-lucide="trash-2"></i>
                        </button>
                    ` : 'Admin'}
                </td>
            </tr>
        `;
    }).join('');
    
    // Re-render lucide icons
    if (window.lucide) {
        lucide.createIcons();
    }
};

const renewUserSubscription = (email) => {
    const adminUsers = getFromStorage('adminUsers') || [];
    const userIndex = adminUsers.findIndex(user => user.email === email);
    
    if (userIndex >= 0) {
        const duration = prompt('Renovar por quantos dias?', '30');
        
        if (duration === null) return; // Cancelado
        
        const now = new Date();
        let endDate = null;
        
        // Sempre 30 dias para renovação
        const days = parseInt(duration) || 30; // Default 30 dias
        if (isNaN(days) || days <= 0) {
            alert('Duração inválida! Usando 30 dias como padrão.');
            const defaultDays = 30;
            endDate = new Date(now.getTime() + (defaultDays * 24 * 60 * 60 * 1000));
        } else {
            endDate = new Date(now.getTime() + (days * 24 * 60 * 60 * 1000));
        }
        
        adminUsers[userIndex].endDate = endDate.toISOString();
        adminUsers[userIndex].active = true;
        
        saveToStorage('adminUsers', adminUsers);
        alert(`Assinatura renovada para ${email}!`);
        updateAdminUsersTable();
    }
};

const deactivateUserSubscription = (email) => {
    if (!confirm(`Tem certeza que deseja desativar a assinatura de ${email}?`)) {
        return;
    }
    
    const adminUsers = getFromStorage('adminUsers') || [];
    const userIndex = adminUsers.findIndex(user => user.email === email);
    
    if (userIndex >= 0) {
        adminUsers[userIndex].active = false;
        adminUsers[userIndex].endDate = new Date().toISOString(); // Expira agora
        
        saveToStorage('adminUsers', adminUsers);
        
        // Também desativar a assinatura específica do usuário
        const userSubscriptionKey = `${email}_subscription`;
        const userSubscription = getFromStorage(userSubscriptionKey);
        if (userSubscription) {
            userSubscription.active = false;
            userSubscription.endDate = new Date().toISOString();
            saveToStorage(userSubscriptionKey, userSubscription);
        }
        
        alert(`Assinatura desativada para ${email}!`);
        updateAdminUsersTable();
    }
};

const blockUser = (email) => {
    if (!confirm(`Tem certeza que deseja BLOQUEAR o usuário ${email}?\n\nUsuário bloqueado não conseguirá fazer login.`)) {
        return;
    }
    
    // Bloquear nas três estruturas de dados
    
    // 1. AdminUsers
    let adminUsers = getFromStorage('adminUsers') || [];
    const adminUserIndex = adminUsers.findIndex(user => user.email === email);
    if (adminUserIndex >= 0) {
        adminUsers[adminUserIndex].blocked = true;
        adminUsers[adminUserIndex].blockedAt = new Date().toISOString();
        adminUsers[adminUserIndex].blockedBy = AppState.user.email;
    } else {
        // Criar entrada se não existir
        const registeredUsers = DataService.getRegisteredUsers();
        const registeredUser = registeredUsers.find(u => u.email === email);
        if (registeredUser) {
            adminUsers.push({
                email: email,
                name: registeredUser.name,
                planType: 'trial',
                startDate: registeredUser.registeredAt || new Date().toISOString(),
                endDate: null,
                active: false,
                blocked: true,
                blockedAt: new Date().toISOString(),
                blockedBy: AppState.user.email,
                isAdmin: false
            });
        }
    }
    saveToStorage('adminUsers', adminUsers);
    
    // 2. Assinatura do usuário
    const userSubscriptionKey = `${email}_subscription`;
    const userSubscription = getFromStorage(userSubscriptionKey);
    if (userSubscription) {
        userSubscription.blocked = true;
        userSubscription.active = false;
        userSubscription.blockedAt = new Date().toISOString();
        userSubscription.blockedBy = AppState.user.email;
        saveToStorage(userSubscriptionKey, userSubscription);
    }
    
    // 3. Credenciais do usuário
    const userCredentialsKey = `${email}_credentials`;
    const userCredentials = getFromStorage(userCredentialsKey);
    if (userCredentials) {
        userCredentials.blocked = true;
        userCredentials.blockedAt = new Date().toISOString();
        userCredentials.blockedBy = AppState.user.email;
        saveToStorage(userCredentialsKey, userCredentials);
    }
    
    alert(`Usuário ${email} foi BLOQUEADO com sucesso!\n\nEle não conseguirá mais fazer login.`);
    updateAdminUsersTable();
};

const unblockUser = (email) => {
    if (!confirm(`Tem certeza que deseja DESBLOQUEAR o usuário ${email}?`)) {
        return;
    }
    
    // Desbloquear nas três estruturas de dados
    
    // 1. AdminUsers
    let adminUsers = getFromStorage('adminUsers') || [];
    const adminUserIndex = adminUsers.findIndex(user => user.email === email);
    if (adminUserIndex >= 0) {
        delete adminUsers[adminUserIndex].blocked;
        delete adminUsers[adminUserIndex].blockedAt;
        delete adminUsers[adminUserIndex].blockedBy;
        adminUsers[adminUserIndex].active = true;
    }
    saveToStorage('adminUsers', adminUsers);
    
    // 2. Assinatura do usuário
    const userSubscriptionKey = `${email}_subscription`;
    const userSubscription = getFromStorage(userSubscriptionKey);
    if (userSubscription) {
        delete userSubscription.blocked;
        delete userSubscription.blockedAt;
        delete userSubscription.blockedBy;
        userSubscription.active = true;
        saveToStorage(userSubscriptionKey, userSubscription);
    }
    
    // 3. Credenciais do usuário
    const userCredentialsKey = `${email}_credentials`;
    const userCredentials = getFromStorage(userCredentialsKey);
    if (userCredentials) {
        delete userCredentials.blocked;
        delete userCredentials.blockedAt;
        delete userCredentials.blockedBy;
        saveToStorage(userCredentialsKey, userCredentials);
    }
    
    alert(`Usuário ${email} foi DESBLOQUEADO com sucesso!`);
    updateAdminUsersTable();
};

const deleteUser = (email) => {
    const confirmText = prompt(
        `⚠️  ATENÇÃO: EXCLUSÃO PERMANENTE ⚠️\n\n` +
        `Você está prestes a EXCLUIR PERMANENTEMENTE o usuário:\n${email}\n\n` +
        `Esta ação irá:\n` +
        `• Remover completamente a conta do usuário\n` +
        `• Excluir todos os dados (clientes, ordens, peças)\n` +
        `• Remover credenciais de login\n` +
        `• Esta ação NÃO PODE ser desfeita!\n\n` +
        `Para confirmar, digite: EXCLUIR`
    );
    
    if (confirmText !== 'EXCLUIR') {
        if (confirmText !== null) {
            alert('Exclusão cancelada. Texto de confirmação incorreto.');
        }
        return;
    }
    
    try {
        // 1. Remover de adminUsers
        let adminUsers = getFromStorage('adminUsers') || [];
        adminUsers = adminUsers.filter(user => user.email !== email);
        saveToStorage('adminUsers', adminUsers);
        
        // 2. Remover de registeredUsers
        let registeredUsers = DataService.getRegisteredUsers();
        registeredUsers = registeredUsers.filter(user => user.email !== email);
        DataService.saveRegisteredUsers(registeredUsers);
        
        // 3. Remover todos os dados específicos do usuário
        const keysToRemove = [
            `${email}_subscription`,
            `${email}_credentials`,
            `${email}_clients`,
            `${email}_orders`,
            `${email}_parts`,
            `${email}_storeSettings`
        ];
        
        keysToRemove.forEach(key => {
            localStorage.removeItem(key);
        });
        
        alert(`✅ Usuário ${email} foi EXCLUÍDO PERMANENTEMENTE!\n\nTodos os dados foram removidos.`);
        updateAdminUsersTable();
        
    } catch (error) {
        console.error('Erro ao excluir usuário:', error);
        alert('❌ Erro ao excluir usuário. Tente novamente.');
    }
};

// ===== SISTEMA DE UPGRADE =====

// Função para lidar com o envio de solicitação de upgrade
const handleUpgradeSubmit = () => {
    const form = $('#upgrade-form');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const transactionId = $('#transaction-id').value.trim();
        
        if (!transactionId || transactionId.length !== 5 || !/^\d{5}$/.test(transactionId)) {
            alert('❌ Por favor, digite exatamente 5 números do ID da transação.');
            return;
        }
        
        // Dados da solicitação
        const upgradeRequest = {
            id: generateUpgradeRequestId(),
            userEmail: AppState.user.email,
            userName: AppState.user.name || AppState.user.email,
            transactionId: transactionId,
            requestDate: new Date().toISOString(),
            status: 'pending',
            timestamp: Date.now()
        };
        
        // Salvar solicitação
        saveUpgradeRequest(upgradeRequest);
        
        // Fechar modal
        closeModal('upgrade-modal');
        
        // Limpar formulário
        $('#transaction-id').value = '';
        
        // Mostrar sucesso
        alert('✅ Solicitação de upgrade enviada com sucesso!\n\nEm até 1 minuto o administrador aprovará sua solicitação.');
        
        // Atualizar interface admin automaticamente em qualquer aba admin aberta
        updateAllAdminInterfaces();
        
        // Mostrar status no modal
        setTimeout(() => {
            showUpgradeStatus();
        }, 500);
    });
};

// Função para gerar ID único da solicitação
const generateUpgradeRequestId = () => {
    return 'UPG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};

// Função para atualizar todas as interfaces admin abertas
const updateAllAdminInterfaces = () => {
    // Broadcast para outras abas/janelas
    localStorage.setItem('admin_update_trigger', Date.now().toString());
    
    // Atualizar interface atual se for admin
    setTimeout(() => {
        if (AppState.user && AppState.user.role === 'admin') {
            loadAdminUpgradeRequests();
        }
    }, 100);
};

// Listener para atualizações cross-tab
window.addEventListener('storage', (e) => {
    if (e.key === 'admin_update_trigger' && AppState.user && AppState.user.role === 'admin') {
        loadAdminUpgradeRequests();
    }
});

// Função para salvar solicitação de upgrade
const saveUpgradeRequest = (request) => {
    try {
        // Obter todas as solicitações globais (para admin)
        const allRequests = JSON.parse(localStorage.getItem('all_upgrade_requests') || '[]');
        allRequests.push(request);
        
        // Salvar usando a nova função
        saveUpgradeRequests(allRequests);
        
        console.log('✅ Solicitação de upgrade salva:', request);
    } catch (error) {
        console.error('❌ Erro ao salvar solicitação:', error);
    }
};

// Função para obter todas as solicitações de upgrade
const getUpgradeRequests = () => {
    try {
        // Migrar dados antigos se necessário
        migrateOldUpgradeRequests();
        
        // Para admin: ver todas as solicitações de todos os usuários
        if (AppState.user && AppState.user.email === 'admin@admin.com') {
            const requests = localStorage.getItem('all_upgrade_requests');
            return requests ? JSON.parse(requests) : [];
        }
        // Para usuários comuns: ver apenas suas próprias solicitações
        else if (AppState.user) {
            const allRequests = localStorage.getItem('all_upgrade_requests');
            const requests = allRequests ? JSON.parse(allRequests) : [];
            return requests.filter(req => req.userEmail === AppState.user.email);
        }
        return [];
    } catch (error) {
        console.error('❌ Erro ao carregar solicitações:', error);
        return [];
    }
};

// Função para migrar dados antigos
const migrateOldUpgradeRequests = () => {
    try {
        const oldRequests = localStorage.getItem('upgrade_requests');
        if (oldRequests && !localStorage.getItem('all_upgrade_requests')) {
            console.log('🔄 Migrando solicitações antigas...');
            localStorage.setItem('all_upgrade_requests', oldRequests);
            localStorage.removeItem('upgrade_requests');
            console.log('✅ Migração concluída');
        }
    } catch (error) {
        console.error('❌ Erro na migração:', error);
    }
};

// Função para salvar solicitações de upgrade
const saveUpgradeRequests = (requests) => {
    try {
        // Salvar na lista global (para admin e filtros por usuário)
        localStorage.setItem('all_upgrade_requests', JSON.stringify(requests));
        
        console.log('✅ Solicitações salvas:', requests.length);
    } catch (error) {
        console.error('❌ Erro ao salvar solicitações:', error);
    }
};

// Função para carregar solicitações de upgrade na interface admin
const loadAdminUpgradeRequests = () => {
    try {
        const requests = getUpgradeRequests().filter(req => req.status === 'pending');
        const container = $('#upgrade-requests-container');
        const emptyMessage = $('#empty-requests-message');
        
        if (requests.length === 0) {
            showElement(emptyMessage);
            container.innerHTML = '';
            container.appendChild(emptyMessage);
            return;
        }
        
        hideElement(emptyMessage);
        
        container.innerHTML = requests.map(request => `
            <div class="upgrade-request-card" data-request-id="${request.id}">
                <div class="request-header">
                    <div class="request-info">
                        <h4>${request.userName}</h4>
                        <p>📧 ${request.userEmail}</p>
                        <p>🆔 Solicitação: ${request.id}</p>
                    </div>
                    <div class="request-timestamp">
                        ${formatDateTime(request.requestDate)}
                    </div>
                </div>
                
                <div class="request-details">
                    <div class="detail-item transaction-id">
                        <div class="detail-label">ID da Transação</div>
                        <div class="detail-value">${request.transactionId}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Status</div>
                        <div class="detail-value">🟡 Pendente</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Tipo</div>
                        <div class="detail-value">📈 Upgrade Premium</div>
                    </div>
                </div>
                
                <div class="request-actions">
                    <button class="btn-approve" onclick="approveUpgrade('${request.id}')">
                        <i data-lucide="check"></i>
                        Aprovar
                    </button>
                    <button class="btn-reject" onclick="rejectUpgrade('${request.id}')">
                        <i data-lucide="x"></i>
                        Rejeitar
                    </button>
                    <div class="processing-indicator" id="processing-${request.id}">
                        <div class="processing-spinner"></div>
                        Processando...
                    </div>
                </div>
            </div>
        `).join('');
        
        // Recriar ícones Lucide
        if (window.lucide) {
            lucide.createIcons();
        }
        
    } catch (error) {
        console.error('❌ Erro ao carregar solicitações de upgrade:', error);
    }
};

// Função para formatar data e hora
const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// Função para aprovar upgrade
const approveUpgrade = async (requestId) => {
    try {
        const processingEl = $(`#processing-${requestId}`);
        processingEl.classList.add('show');
        
        // Simular processamento
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const requests = getUpgradeRequests();
        const requestIndex = requests.findIndex(req => req.id === requestId);
        
        if (requestIndex === -1) {
            throw new Error('Solicitação não encontrada');
        }
        
        const request = requests[requestIndex];
        
        // Atualizar status da solicitação
        requests[requestIndex].status = 'approved';
        requests[requestIndex].approvedAt = new Date().toISOString();
        requests[requestIndex].approvedBy = AppState.user.email;
        
        // Salvar solicitações atualizadas
        saveUpgradeRequests(requests);
        
        // Ativar assinatura premium para o usuário
        const subscription = {
            type: 'premium',
            startDate: new Date().toISOString(),
            endDate: new Date(Date.now() + (30 * 24 * 60 * 60 * 1000)).toISOString(), // 30 dias (mensal)
            expirationDate: new Date(Date.now() + (30 * 24 * 60 * 60 * 1000)).toISOString(),
            active: true,
            transactionId: request.transactionId,
            approvedBy: AppState.user.email
        };
        
        localStorage.setItem(`${request.userEmail}_subscription`, JSON.stringify(subscription));
        
        // Mostrar sucesso
        const expirationDate = new Date(Date.now() + (30 * 24 * 60 * 60 * 1000));
        alert(`✅ Upgrade aprovado com sucesso!\n\n👤 Usuário: ${request.userName}\n🆔 Transação: ${request.transactionId}\n📅 Assinatura Premium ativada por 30 dias\n⏰ Válida até: ${formatDate(expirationDate)}`);
        
        // Recarregar lista
        loadAdminUpgradeRequests();
        
    } catch (error) {
        console.error('❌ Erro ao aprovar upgrade:', error);
        alert('❌ Erro ao aprovar upgrade. Tente novamente.');
        
        const processingEl = $(`#processing-${requestId}`);
        processingEl.classList.remove('show');
    }
};

// Função para rejeitar upgrade
const rejectUpgrade = async (requestId) => {
    try {
        const confirmed = confirm('❓ Tem certeza que deseja REJEITAR esta solicitação de upgrade?\n\nEsta ação não pode ser desfeita.');
        
        if (!confirmed) return;
        
        const processingEl = $(`#processing-${requestId}`);
        processingEl.classList.add('show');
        
        // Simular processamento
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const requests = getUpgradeRequests();
        const requestIndex = requests.findIndex(req => req.id === requestId);
        
        if (requestIndex === -1) {
            throw new Error('Solicitação não encontrada');
        }
        
        const request = requests[requestIndex];
        
        // Atualizar status da solicitação
        requests[requestIndex].status = 'rejected';
        requests[requestIndex].rejectedAt = new Date().toISOString();
        requests[requestIndex].rejectedBy = AppState.user.email;
        
        // Salvar solicitações atualizadas
        saveUpgradeRequests(requests);
        
        // Mostrar confirmação
        alert(`❌ Solicitação rejeitada!\n\n👤 Usuário: ${request.userName}\n🆔 Transação: ${request.transactionId}`);
        
        // Recarregar lista
        loadAdminUpgradeRequests();
        
    } catch (error) {
        console.error('❌ Erro ao rejeitar upgrade:', error);
        alert('❌ Erro ao rejeitar upgrade. Tente novamente.');
        
        const processingEl = $(`#processing-${requestId}`);
        processingEl.classList.remove('show');
    }
};

// Função para verificar status do upgrade do usuário
const checkUserUpgradeStatus = () => {
    if (!AppState.user) return null;
    
    const requests = getUpgradeRequests();
    console.log(`🔍 Verificando status para ${AppState.user.email}:`, requests);
    
    const userRequest = requests.find(req => req.userEmail === AppState.user.email && req.status === 'pending');
    console.log(`📋 Solicitação pendente encontrada:`, userRequest);
    
    return userRequest;
};

// Função para mostrar status do upgrade no modal
const showUpgradeStatus = () => {
    const userRequest = checkUserUpgradeStatus();
    
    if (userRequest) {
        // Remover seção de status anterior se existir
        const existingStatus = $('.status-section');
        if (existingStatus) {
            existingStatus.remove();
        }
        
        // Adicionar seção de status no modal
        const statusSection = document.createElement('div');
        statusSection.className = 'status-section';
        statusSection.innerHTML = `
            <div class="upgrade-status">
                <div class="status-icon">
                    <i data-lucide="clock"></i>
                </div>
                <div class="status-content">
                    <h4>🟡 Solicitação em Análise</h4>
                    <p><strong>ID da Transação:</strong> ${userRequest.transactionId}</p>
                    <p><strong>Enviado em:</strong> ${formatDateTime(userRequest.requestDate)}</p>
                    <p>Aguarde, em até 1 minuto seu upgrade será aprovado pelo administrador.</p>
                </div>
            </div>
        `;
        
        const upgradeInfo = $('.upgrade-info');
        if (upgradeInfo) {
            upgradeInfo.insertBefore(statusSection, upgradeInfo.firstChild);
        }
        
        // Esconder formulário de envio
        const transactionSection = $('.transaction-section');
        if (transactionSection) {
            transactionSection.style.display = 'none';
        }
        
        // Recriar ícones Lucide
        if (window.lucide) {
            lucide.createIcons();
        }
    }
};

// Função para limpar modal de upgrade
const cleanUpgradeModal = () => {
    // Remover seção de status
    const statusSection = $('.status-section');
    if (statusSection) {
        statusSection.remove();
    }
    
    // Mostrar formulário de envio novamente
    const transactionSection = $('.transaction-section');
    if (transactionSection) {
        transactionSection.style.display = 'block';
    }
    
    // Limpar campo de transação
    const transactionInput = $('#transaction-id');
    if (transactionInput) {
        transactionInput.value = '';
    }
};

// Inicializar sistema de upgrade
document.addEventListener('DOMContentLoaded', () => {
    // Configurar envio do formulário de upgrade
    handleUpgradeSubmit();
    
    // Verificar expiração de assinatura a cada minuto
    setInterval(() => {
        if (AppState.user && AppState.user.email !== 'admin@admin.com') {
            checkAndExpireSubscription();
        }
    }, 60000); // 1 minuto
});

// Função para mostrar alerta quando renovação está bloqueada
const showRenewalBlockedAlert = (daysRemaining) => {
    alert(`🔒 Renovação Bloqueada\n\n⏰ Sua assinatura ainda tem ${daysRemaining} dias restantes.\n\n📅 A renovação antecipada estará disponível apenas nos últimos 3 dias do seu plano.\n\n💡 Isso evita cobranças desnecessárias e garante que você aproveite todo o período pago.\n\n✅ Volte aqui quando restarem 3 dias ou menos!`);
};

// Função para verificar se usuário pode acessar funcionalidades
const canUserAccessFeatures = () => {
    // Administrador sempre tem acesso total
    if (AppState.user?.email === 'admin@admin.com') {
        return true;
    }
    
    const subscription = DataService.getUserSubscription();
    
    // Se não tem assinatura, considerar como trial (usuário novo)
    if (!subscription) {
        return true; // Usuário novo tem acesso até configurar trial
    }
    
    // Se assinatura não está ativa, verificar se expirou
    if (!subscription.active) {
        return false;
    }
    
    // Verificar se assinatura expirou
    const now = new Date();
    const endDate = new Date(subscription.endDate);
    
    if (now > endDate) {
        // Assinatura expirou, marcar como inativa
        subscription.active = false;
        DataService.saveUserSubscription(subscription);
        return false;
    }
    
    // Se chegou aqui, assinatura está ativa e dentro do prazo
    // Trial ou Premium ativo = acesso liberado
    return true;
};

// Função para bloquear/desbloquear interface baseado no acesso
const updateInterfaceAccess = () => {
    const isAdmin = AppState.user?.email === 'admin@admin.com';
    const subscription = DataService.getUserSubscription();
    
    // Por padrão, dar acesso (para usuários novos)
    let shouldBlock = false;
    
    // Só bloquear se explicitamente não tem acesso
    if (!isAdmin) {
        // Se tem assinatura inativa ou expirada, bloquear
        if (subscription && !subscription.active) {
            shouldBlock = true;
        } else if (subscription && subscription.endDate) {
            const now = new Date();
            const endDate = new Date(subscription.endDate);
            if (now > endDate) {
                shouldBlock = true;
            }
        }
        // Se não tem assinatura, não bloquear (usuário novo)
    }
    
    // Elementos que devem ser bloqueados para usuários sem acesso

    // Adiciona também bloqueio para calculadora e abas
    const moreToBlock = [
        '#calculadoraCustoProForm',
        '#custoPeca',
        '#limparCustoPro',
        '#calculadora-custo-tab',
        '#clients-tab',
        '#orders-tab'
    ];
    const allToToggle = [
        '#add-client-btn',
        '#add-order-btn',
        '#add-first-client',
        '#add-first-order',
        ...moreToBlock
    ];
    allToToggle.forEach(selector => {
        const element = $(selector);
        if (element) {
            if (shouldBlock) {
                element.style.pointerEvents = 'none';
                element.style.opacity = '0.5';
                element.disabled = true;
                element.classList.add('blocked-feature');
            } else {
                element.style.pointerEvents = '';
                element.style.opacity = '';
                element.disabled = false;
                element.classList.remove('blocked-feature');
            }
        }
    });
    
    // Mostrar/ocultar mensagem de bloqueio
    if (shouldBlock) {
        showBlockedFeaturesMessage();
    } else {
        hideBlockedFeaturesMessage();
    }
};

// Função para mostrar mensagem de funcionalidades bloqueadas
const showBlockedFeaturesMessage = () => {
    const existingMessage = $('#blocked-features-message');
    if (existingMessage) return;
    
    const message = document.createElement('div');
    message.id = 'blocked-features-message';
    message.className = 'blocked-message';
    message.innerHTML = `
        <div class="blocked-content">
            <i class="lucide-lock"></i>
            <h3>🔒 Funcionalidades Bloqueadas</h3>
            <p>Sua assinatura expirou. Renove seu plano para continuar usando o sistema.</p>
            <button class="btn btn-primary" onclick="showUpgradeModal()">
                <i class="lucide-credit-card"></i>
                Renovar Assinatura
            </button>
        </div>
    `;
    
    const dashboardContent = $('#dashboard-content');
    if (dashboardContent) {
        dashboardContent.insertBefore(message, dashboardContent.firstChild);
    }
};

// Função para ocultar mensagem de funcionalidades bloqueadas
const hideBlockedFeaturesMessage = () => {
    const message = $('#blocked-features-message');
    if (message) {
        message.remove();
    }
};

// Função para verificar e expirar assinatura automaticamente
const checkAndExpireSubscription = () => {
    if (!AppState.user) return;
    // Nunca expira para admin
    if (AppState.user.email === 'admin@admin.com') return;
    const subscription = getFromStorage(`${AppState.user.email}_subscription`);
    if (subscription && subscription.active) {
        const expirationDate = new Date(subscription.expirationDate || subscription.endDate);
        const now = new Date();
        if (now >= expirationDate) {
            console.log('Assinatura expirada, bloqueando acesso...');
            expireSubscription();
            alert('⚠️ Sua assinatura Premium expirou!\n\nRenove agora para continuar usando todos os recursos do sistema.');
        }
    }
};

// Checagem automática de expiração de assinatura a cada 5 segundos
setInterval(() => {
    checkAndExpireSubscription();
}, 5000);