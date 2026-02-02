// Task Manager Pro - Main Application
// GitHub Pages Ready - No Backend Required

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

let currentUser = null;
let currentPage = 'dashboard';

const DB = {
    users: [],
    plans: [],
    reports: [],
    taskGroups: [],
    taskLines: [],
    approvals: [],
    auditLogs: [],
    departments: [],
    uiSettings: {}
};

// ============================================================================
// INITIALIZATION
// ============================================================================

function init() {
    loadFromStorage();
    loadUISettings();
    checkAutoLogin();
    createServiceWorker();
}

function initDefaultData() {
    // Default users
    DB.users = [
        {
            id: '1',
            username: 'admin',
            password: 'admin123',
            fullName: 'Админ Хэрэглэгч',
            email: 'admin@company.mn',
            role: 'admin',
            position: 'Систем Админ',
            department: 'IT',
            status: 'active',
            createdAt: new Date().toISOString()
        },
        {
            id: '2',
            username: 'supervisor',
            password: 'super123',
            fullName: 'Ахлах Ажилтан',
            email: 'supervisor@company.mn',
            role: 'supervisor',
            position: 'Хэлтсийн дарга',
            department: 'Хамтын ажиллагаа',
            managerId: '1',
            status: 'active',
            createdAt: new Date().toISOString()
        },
        {
            id: '3',
            username: 'employee',
            password: 'emp123',
            fullName: 'Ажилтан БМ',
            email: 'employee@company.mn',
            role: 'employee',
            position: 'Байгууллагын менежер',
            department: 'Хамтын ажиллагаа',
            managerId: '2',
            status: 'active',
            createdAt: new Date().toISOString()
        }
    ];

    // Default departments
    DB.departments = [
        { id: '1', name: 'Хамтын ажиллагаа', parentId: null },
        { id: '2', name: 'IT хэлтэс', parentId: null },
        { id: '3', name: 'Санхүү', parentId: null }
    ];

    // Sample plan
    const samplePlan = {
        id: 'plan-1',
        year: 2026,
        month: 1,
        departmentId: '1',
        title: '2026 оны 1 сарын үйл ажиллагааны төлөвлөгөө',
        ownerId: '3',
        status: 'draft',
        createdBy: '3',
        createdAt: new Date().toISOString()
    };

    DB.plans.push(samplePlan);

    // Sample task group
    const taskGroup = {
        id: 'group-1',
        planId: 'plan-1',
        displayNo: '1',
        category: 'Гэрээжилт',
        orderIndex: 1
    };

    DB.taskGroups.push(taskGroup);

    // Sample task line
    const taskLine = {
        id: 'line-1',
        groupId: 'group-1',
        orderIndex: 1,
        activity: 'Дараах үйлдвэрийн нийлүүлэлтийн гэрээ болон бусад холбогдох гэрээжилтийн ажлууд',
        targetResult: '6-р сард нийт үйлдвэрлэгчтэй гэрээ байгуулах',
        kpi: '1',
        expectedResult: 'Төсөвгүй',
        budgetType: 'none',
        startDate: '2026-01-01',
        endDate: '2026-01-31',
        assigneeId: '3',
        planWeeks: [true, true, true, true, false],
        status: 'NOT_STARTED',
        progressPercent: 0
    };

    DB.taskLines.push(taskLine);

    saveToStorage();
}

function saveToStorage() {
    try {
        localStorage.setItem('taskManagerDB', JSON.stringify(DB));
    } catch (e) {
        console.error('Failed to save to storage:', e);
    }
}

function loadFromStorage() {
    try {
        const stored = localStorage.getItem('taskManagerDB');
        if (stored) {
            Object.assign(DB, JSON.parse(stored));
        } else {
            initDefaultData();
        }
    } catch (e) {
        console.error('Failed to load from storage:', e);
        initDefaultData();
    }
}

// ============================================================================
// AUTHENTICATION
// ============================================================================

function login(event) {
    event.preventDefault();
    
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    const user = DB.users.find(u => u.username === username && u.password === password && u.status === 'active');
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        addAuditLog('LOGIN', 'user', user.id, 'User logged in');
        showMainApp();
    } else {
        showLoginError('Нэвтрэх нэр эсвэл нууц үг буруу байна!');
    }
}

function quickLogin(username, password) {
    document.getElementById('login-username').value = username;
    document.getElementById('login-password').value = password;
    const form = document.querySelector('#login-screen form');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

function showLoginError(message) {
    const errorDiv = document.getElementById('login-error');
    errorDiv.innerHTML = `<div class="alert alert-error">${message}</div>`;
    setTimeout(() => errorDiv.innerHTML = '', 3000);
}

function logout() {
    if (confirm('Системээс гарах уу?')) {
        addAuditLog('LOGOUT', 'user', currentUser.id, 'User logged out');
        currentUser = null;
        localStorage.removeItem('currentUser');
        document.getElementById('login-screen').style.display = 'flex';
        document.getElementById('main-app').style.display = 'none';
        document.getElementById('login-username').value = '';
        document.getElementById('login-password').value = '';
    }
}

function checkAutoLogin() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            // Verify user still exists and is active
            const user = DB.users.find(u => u.id === currentUser.id && u.status === 'active');
            if (user) {
                showMainApp();
            } else {
                localStorage.removeItem('currentUser');
            }
        } catch (e) {
            localStorage.removeItem('currentUser');
        }
    }
}

function showMainApp() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('main-app').style.display = 'flex';
    
    document.getElementById('current-user-name').textContent = currentUser.fullName;
    document.getElementById('current-user-role').textContent = getRoleLabel(currentUser.role);
    
    updateUIPermissions();
    updateApprovalBadge();
    navigateTo('dashboard');
}

function getRoleLabel(role) {
    const labels = {
        'admin': 'Систем Админ',
        'supervisor': 'Ахлах ажилтан / Хянагч',
        'employee': 'Ажилтан'
    };
    return labels[role] || role;
}

function updateUIPermissions() {
    if (currentUser.role === 'admin') {
        document.getElementById('admin-section').style.display = 'block';
    }
}

function updateApprovalBadge() {
    const pendingApprovals = DB.approvals.filter(a => 
        a.approverId === currentUser.id && !a.decision
    ).length;
    
    const badge = document.getElementById('approval-badge');
    badge.textContent = pendingApprovals;
    badge.style.display = pendingApprovals > 0 ? 'block' : 'none';
}

// ============================================================================
// NAVIGATION
// ============================================================================

function navigateTo(page) {
    currentPage = page;
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    if (event?.target) {
        event.target.closest('.nav-item')?.classList.add('active');
    }
    
    // Update page title
    const titles = {
        'dashboard': 'Хянах самбар',
        'plans': 'Төлөвлөгөө',
        'reports': 'Тайлан',
        'approvals': 'Батлах',
        'users': 'Хэрэглэгчийн удирдлага',
        'departments': 'Хэлтсийн удирдлага',
        'audit': 'Audit лог'
    };
    document.getElementById('page-title').textContent = titles[page] || page;
    
    // Close sidebar on mobile
    if (window.innerWidth <= 768) {
        document.getElementById('sidebar').classList.remove('active');
    }
    
    renderPage(page);
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

// ============================================================================
// PAGE RENDERING
// ============================================================================

function renderPage(page) {
    const content = document.getElementById('main-content');
    
    switch(page) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'plans':
            renderPlans();
            break;
        case 'reports':
            renderReports();
            break;
        case 'approvals':
            renderApprovals();
            break;
        case 'users':
            renderUsers();
            break;
        case 'departments':
            renderDepartments();
            break;
        case 'audit':
            renderAuditLog();
            break;
        default:
            content.innerHTML = '<div class="card"><p>Хуудас олдсонгүй</p></div>';
    }
}

function renderDashboard() {
    const content = document.getElementById('main-content');
    
    const myPlans = DB.plans.filter(p => p.ownerId === currentUser.id);
    const myReports = DB.reports.filter(r => r.createdBy === currentUser.id);
    const pendingApprovals = DB.approvals.filter(a => 
        a.approverId === currentUser.id && !a.decision
    );
    
    content.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card" style="border-left-color: var(--primary);">
                <div class="stat-label">Миний төлөвлөгөө</div>
                <div class="stat-value">${myPlans.length}</div>
            </div>
            <div class="stat-card" style="border-left-color: var(--secondary);">
                <div class="stat-label">Миний тайлан</div>
                <div class="stat-value">${myReports.length}</div>
            </div>
            <div class="stat-card" style="border-left-color: var(--warning);">
                <div class="stat-label">Батлах хүлээгдэж буй</div>
                <div class="stat-value">${pendingApprovals.length}</div>
            </div>
            <div class="stat-card" style="border-left-color: var(--success);">
                <div class="stat-label">Нийт хэрэглэгч</div>
                <div class="stat-value">${DB.users.filter(u => u.status === 'active').length}</div>
            </div>
        </div>

        <div class="card">
            <div class="card-header">
                <div class="card-title">Тавтай морил, ${currentUser.fullName}! 👋</div>
            </div>
            <p style="color: var(--text-light); margin-bottom: 24px;">
                Энэ нь таны байгууллагын төлөвлөгөө ба тайлангийн систем юм. 
                Зүүн талын цэснээс шаардлагатай хэсэг рүү шилжинэ үү.
            </p>

            <div class="alert alert-success">
                <span>✓</span>
                <div>
                    <strong>GitHub Pages дээр ажиллаж байна!</strong>
                    Бүх өгөгдөл таны browser дээр хадгалагдаж байна.
                    ${currentUser.role === 'admin' ? 'Та UI Editor ашиглан дизайн өөрчилж болно.' : ''}
                </div>
            </div>
        </div>

        <div class="card">
            <div class="card-header">
                <div class="card-title">Системийн онцлог</div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px;">
                <div style="padding: 20px; background: var(--light); border-radius: 12px; border-left: 4px solid var(--primary);">
                    <div style="font-size: 32px; margin-bottom: 12px;">📋</div>
                    <h4 style="margin-bottom: 8px;">Төлөвлөгөө үүсгэх</h4>
                    <p style="font-size: 14px; color: var(--text-light);">
                        Task Group ба Task Line бүтэцтэй Excel загвартай нийцтэй
                    </p>
                </div>
                <div style="padding: 20px; background: var(--light); border-radius: 12px; border-left: 4px solid var(--secondary);">
                    <div style="font-size: 32px; margin-bottom: 12px;">📊</div>
                    <h4 style="margin-bottom: 8px;">Тайлан бичих</h4>
                    <p style="font-size: 14px; color: var(--text-light);">
                        Гүйцэтгэл ба үнэлгээ оруулах, автомат дундаж бодох
                    </p>
                </div>
                <div style="padding: 20px; background: var(--light); border-radius: 12px; border-left: 4px solid var(--warning);">
                    <div style="font-size: 32px; margin-bottom: 12px;">✓</div>
                    <h4 style="margin-bottom: 8px;">Батлах процесс</h4>
                    <p style="font-size: 14px; color: var(--text-light);">
                        3 түвшний батлалт: Employee → Supervisor → Management
                    </p>
                </div>
                <div style="padding: 20px; background: var(--light); border-radius: 12px; border-left: 4px solid var(--accent);">
                    <div style="font-size: 32px; margin-bottom: 12px;">🎨</div>
                    <h4 style="margin-bottom: 8px;">UI Editor</h4>
                    <p style="font-size: 14px; color: var(--text-light);">
                        ${currentUser.role === 'admin' ? 'Та дизайн, өнгө, лого өөрчилж болно' : 'Админ дизайн өөрчилж болно'}
                    </p>
                </div>
            </div>
        </div>
    `;
}

function renderPlans() {
    const content = document.getElementById('main-content');
    
    const plans = DB.plans.filter(p => 
        currentUser.role === 'admin' || 
        p.ownerId === currentUser.id || 
        p.departmentId === currentUser.department
    );
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">Сарын төлөвлөгөө</div>
                <button class="btn btn-primary" onclick="createNewPlan()">
                    <span>➕</span>
                    <span>Шинэ төлөвлөгөө</span>
                </button>
            </div>
            ${plans.length === 0 ? `
                <div style="text-align: center; padding: 64px;">
                    <div style="font-size: 64px; opacity: 0.3;">📋</div>
                    <h3 style="margin: 16px 0 8px;">Төлөвлөгөө байхгүй байна</h3>
                    <p style="color: var(--text-light);">Шинэ төлөвлөгөө үүсгэхийн тулд дээрх товчийг дарна уу</p>
                </div>
            ` : `
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Гарчиг</th>
                                <th>Он/Сар</th>
                                <th>Хэлтэс</th>
                                <th>Эзэмшигч</th>
                                <th>Төлөв</th>
                                <th>Огноо</th>
                                <th>Үйлдэл</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${plans.map(plan => `
                                <tr>
                                    <td><strong>${plan.title}</strong></td>
                                    <td>${plan.year}/${plan.month}</td>
                                    <td>${getDepartmentName(plan.departmentId)}</td>
                                    <td>${getUserName(plan.ownerId)}</td>
                                    <td><span class="badge badge-${plan.status}">${getStatusLabel(plan.status)}</span></td>
                                    <td>${formatDate(plan.createdAt)}</td>
                                    <td>
                                        <button class="btn btn-secondary btn-sm" onclick="viewPlan('${plan.id}')">
                                            Харах
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `}
        </div>
    `;
}

function renderReports() {
    const content = document.getElementById('main-content');
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">Сарын тайлан</div>
                <button class="btn btn-primary" onclick="createReportFromPlan()">
                    <span>📊</span>
                    <span>Төлөвлөгөөнөөс тайлан үүсгэх</span>
                </button>
            </div>
            <div style="text-align: center; padding: 64px;">
                <div style="font-size: 64px; opacity: 0.3;">📊</div>
                <h3 style="margin: 16px 0 8px;">Тайлан байхгүй байна</h3>
                <p style="color: var(--text-light);">Батлагдсан төлөвлөгөөнөөс тайлан үүсгэнэ</p>
            </div>
        </div>
    `;
}

function renderApprovals() {
    const content = document.getElementById('main-content');
    
    const approvals = DB.approvals.filter(a => 
        a.approverId === currentUser.id && !a.decision
    );
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">Батлах хүлээж буй баримтууд</div>
            </div>
            ${approvals.length === 0 ? `
                <div style="text-align: center; padding: 64px;">
                    <div style="font-size: 64px; opacity: 0.3;">✓</div>
                    <h3 style="margin: 16px 0 8px;">Батлах зүйл байхгүй байна</h3>
                    <p style="color: var(--text-light);">Илгээгдсэн баримтууд энд харагдана</p>
                </div>
            ` : `
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Төрөл</th>
                                <th>Гарчиг</th>
                                <th>Илгээгч</th>
                                <th>Огноо</th>
                                <th>Үйлдэл</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${approvals.map(approval => `
                                <tr>
                                    <td><span class="badge badge-submitted">${approval.docType}</span></td>
                                    <td>Document #${approval.docId}</td>
                                    <td>${getUserName(approval.createdBy)}</td>
                                    <td>${formatDate(approval.createdAt)}</td>
                                    <td>
                                        <button class="btn btn-success btn-sm" onclick="approveDocument('${approval.id}')">
                                            ✓ Батлах
                                        </button>
                                        <button class="btn btn-danger btn-sm" onclick="rejectDocument('${approval.id}')">
                                            ✗ Буцаах
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `}
        </div>
    `;
}

function renderUsers() {
    if (currentUser.role !== 'admin') {
        document.getElementById('main-content').innerHTML = '<div class="card"><p>Эрх хүрэхгүй байна</p></div>';
        return;
    }
    
    const content = document.getElementById('main-content');
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">Хэрэглэгчийн удирдлага</div>
                <button class="btn btn-primary" onclick="alert('Хэрэглэгч нэмэх функц хөгжүүлэгдэж байна')">
                    <span>➕</span>
                    <span>Шинэ хэрэглэгч</span>
                </button>
            </div>
            <div class="table-container">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Нэр</th>
                            <th>Нэвтрэх нэр</th>
                            <th>Албан тушаал</th>
                            <th>Хэлтэс</th>
                            <th>Эрх</th>
                            <th>Төлөв</th>
                            <th>Үйлдэл</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${DB.users.map(user => `
                            <tr>
                                <td><strong>${user.fullName}</strong></td>
                                <td>${user.username}</td>
                                <td>${user.position}</td>
                                <td>${user.department}</td>
                                <td><span class="badge badge-${user.role === 'admin' ? 'approved' : 'submitted'}">${getRoleLabel(user.role)}</span></td>
                                <td><span class="badge badge-${user.status === 'active' ? 'approved' : 'rejected'}">${user.status}</span></td>
                                <td>
                                    <button class="btn btn-secondary btn-sm" onclick="alert('Засах функц хөгжүүлэгдэж байна')">
                                        Засах
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderDepartments() {
    if (currentUser.role !== 'admin') {
        document.getElementById('main-content').innerHTML = '<div class="card"><p>Эрх хүрэхгүй байна</p></div>';
        return;
    }
    
    const content = document.getElementById('main-content');
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">Хэлтсийн удирдлага</div>
                <button class="btn btn-primary" onclick="alert('Хэлтэс нэмэх функц хөгжүүлэгдэж байна')">
                    <span>➕</span>
                    <span>Шинэ хэлтэс</span>
                </button>
            </div>
            <div class="table-container">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Нэр</th>
                            <th>Дэд хэлтэс</th>
                            <th>Үйлдэл</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${DB.departments.map(dept => `
                            <tr>
                                <td><strong>${dept.name}</strong></td>
                                <td>${dept.parentId ? getDepartmentName(dept.parentId) : '-'}</td>
                                <td>
                                    <button class="btn btn-secondary btn-sm" onclick="alert('Засах функц хөгжүүлэгдэж байна')">
                                        Засах
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderAuditLog() {
    if (currentUser.role !== 'admin') {
        document.getElementById('main-content').innerHTML = '<div class="card"><p>Эрх хүрэхгүй байна</p></div>';
        return;
    }
    
    const content = document.getElementById('main-content');
    const logs = DB.auditLogs.slice(-50).reverse(); // Last 50 logs
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <div class="card-title">Audit лог (сүүлийн 50)</div>
            </div>
            ${logs.length === 0 ? `
                <div style="text-align: center; padding: 64px;">
                    <div style="font-size: 64px; opacity: 0.3;">📜</div>
                    <h3 style="margin: 16px 0 8px;">Audit түүх хоосон байна</h3>
                    <p style="color: var(--text-light);">Системийн үйл ажиллагаа энд бүртгэгдэнэ</p>
                </div>
            ` : `
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Огноо</th>
                                <th>Хэрэглэгч</th>
                                <th>Үйлдэл</th>
                                <th>Төрөл</th>
                                <th>Тайлбар</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${logs.map(log => `
                                <tr>
                                    <td>${formatDateTime(log.createdAt)}</td>
                                    <td>${getUserName(log.createdBy)}</td>
                                    <td><span class="badge badge-submitted">${log.action}</span></td>
                                    <td>${log.entityType}</td>
                                    <td style="max-width: 300px; overflow: hidden; text-overflow: ellipsis;">${log.description || '-'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `}
        </div>
    `;
}

// ============================================================================
// UI EDITOR
// ============================================================================

function toggleUIEditor() {
    const editor = document.getElementById('ui-editor');
    editor.classList.toggle('active');
}

function loadUISettings() {
    const saved = localStorage.getItem('uiSettings');
    if (saved) {
        try {
            DB.uiSettings = JSON.parse(saved);
            applyUISettings();
        } catch (e) {
            console.error('Failed to load UI settings:', e);
        }
    }
}

function applyUISettings() {
    const root = document.documentElement;
    
    if (DB.uiSettings.primaryColor) {
        root.style.setProperty('--primary', DB.uiSettings.primaryColor);
        document.getElementById('color-primary').value = DB.uiSettings.primaryColor;
    }
    
    if (DB.uiSettings.secondaryColor) {
        root.style.setProperty('--secondary', DB.uiSettings.secondaryColor);
        document.getElementById('color-secondary').value = DB.uiSettings.secondaryColor;
    }
    
    if (DB.uiSettings.sidebarBg) {
        root.style.setProperty('--sidebar-bg', DB.uiSettings.sidebarBg);
        document.getElementById('color-sidebar').value = DB.uiSettings.sidebarBg;
    }
    
    if (DB.uiSettings.borderRadius) {
        root.style.setProperty('--border-radius', DB.uiSettings.borderRadius + 'px');
        document.getElementById('border-radius').value = DB.uiSettings.borderRadius;
        document.getElementById('radius-value').textContent = DB.uiSettings.borderRadius;
    }
    
    if (DB.uiSettings.logo) {
        updateLogo(DB.uiSettings.logo, false);
        document.getElementById('edit-logo').value = DB.uiSettings.logo;
    }
    
    if (DB.uiSettings.title) {
        updateTitle(DB.uiSettings.title, false);
        document.getElementById('edit-title').value = DB.uiSettings.title;
    }
}

function updateColor(colorName, value) {
    document.documentElement.style.setProperty('--' + colorName, value);
}

function updateBorderRadius(value) {
    document.documentElement.style.setProperty('--border-radius', value + 'px');
    document.getElementById('radius-value').textContent = value;
}

function updateLogo(logo, save = true) {
    const elements = ['app-logo-icon', 'login-logo-display'];
    elements.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = logo;
    });
    if (save) DB.uiSettings.logo = logo;
}

function updateTitle(title, save = true) {
    const elements = ['app-title', 'login-title-display'];
    elements.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = title;
    });
    if (save) DB.uiSettings.title = title;
}

function saveUISettings() {
    DB.uiSettings = {
        primaryColor: document.getElementById('color-primary').value,
        secondaryColor: document.getElementById('color-secondary').value,
        sidebarBg: document.getElementById('color-sidebar').value,
        borderRadius: parseInt(document.getElementById('border-radius').value),
        logo: document.getElementById('edit-logo').value,
        title: document.getElementById('edit-title').value
    };
    
    localStorage.setItem('uiSettings', JSON.stringify(DB.uiSettings));
    addAuditLog('UI_UPDATE', 'system', 'ui-settings', 'UI settings updated');
    
    const successMsg = document.getElementById('save-success');
    successMsg.style.display = 'block';
    setTimeout(() => successMsg.style.display = 'none', 3000);
}

function resetUISettings() {
    if (confirm('Бүх өөрчлөлтийг цуцлаад анхдагш болгох уу?')) {
        localStorage.removeItem('uiSettings');
        DB.uiSettings = {};
        location.reload();
    }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getStatusLabel(status) {
    const labels = {
        'draft': 'Ноорог',
        'submitted': 'Илгээсэн',
        'approved': 'Батлагдсан',
        'rejected': 'Буцаагдсан'
    };
    return labels[status] || status;
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('mn-MN');
}

function formatDateTime(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('mn-MN');
}

function getUserName(userId) {
    const user = DB.users.find(u => u.id === userId);
    return user ? user.fullName : 'Unknown';
}

function getDepartmentName(deptId) {
    const dept = DB.departments.find(d => d.id === deptId);
    return dept ? dept.name : deptId;
}

function addAuditLog(action, entityType, entityId, description) {
    const log = {
        id: 'audit-' + Date.now(),
        action,
        entityType,
        entityId,
        description,
        createdBy: currentUser?.id || 'system',
        createdAt: new Date().toISOString()
    };
    
    DB.auditLogs.push(log);
    saveToStorage();
}

// ============================================================================
// PLACEHOLDER FUNCTIONS
// ============================================================================

function createNewPlan() {
    alert('Төлөвлөгөө үүсгэх функц удахгүй нэмэгдэнэ');
}

function viewPlan(id) {
    alert('Төлөвлөгөө харах функц удахгүй нэмэгдэнэ: ' + id);
}

function createReportFromPlan() {
    alert('Тайлан үүсгэх функц удахгүй нэмэгдэнэ');
}

function approveDocument(id) {
    if (confirm('Энэ баримтыг батлах уу?')) {
        const approval = DB.approvals.find(a => a.id === id);
        if (approval) {
            approval.decision = 'approved';
            approval.decidedAt = new Date().toISOString();
            addAuditLog('APPROVE', approval.docType, approval.docId, 'Document approved');
            saveToStorage();
            updateApprovalBadge();
            renderApprovals();
        }
    }
}

function rejectDocument(id) {
    const reason = prompt('Буцаах шалтгаанаа оруулна уу:');
    if (reason) {
        const approval = DB.approvals.find(a => a.id === id);
        if (approval) {
            approval.decision = 'rejected';
            approval.comment = reason;
            approval.decidedAt = new Date().toISOString();
            addAuditLog('REJECT', approval.docType, approval.docId, 'Document rejected: ' + reason);
            saveToStorage();
            updateApprovalBadge();
            renderApprovals();
        }
    }
}

// ============================================================================
// SERVICE WORKER (PWA Support)
// ============================================================================

function createServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(err => {
            console.log('Service Worker registration failed:', err);
        });
    }
}

// ============================================================================
// INITIALIZE
// ============================================================================

init();
