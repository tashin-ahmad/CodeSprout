tailwind.config = { darkMode: 'class' };

let chart;
const DAILY_GOAL = 3000;
let rideHistory = JSON.parse(localStorage.getItem('hacklance_pro_v2')) || [];

window.addEventListener('DOMContentLoaded', initApp);

function initApp() {
    const storedTheme = localStorage.getItem('hacklanceTheme');
    if (storedTheme === 'dark') {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
    document.getElementById('themeIcon').innerText = document.documentElement.classList.contains('dark') ? '☾' : '☼';
    switchPage('home');
    if (rideHistory.length) {
        renderHistory();
        updateVisuals();
    }
}

function switchPage(pageId) {
    document.querySelectorAll('.page-view').forEach(p => p.classList.add('hidden'));
    document.querySelectorAll('.nav-btn').forEach(b => {
        b.classList.remove('active', 'text-white');
        b.classList.add('text-slate-400');
    });
    
    document.getElementById(pageId + 'Page').classList.remove('hidden');
    const btn = document.getElementById('nav-' + pageId);
    btn.classList.add('active', 'text-white');
    btn.classList.remove('text-slate-400');
    
    document.getElementById('pageTitle').innerText = pageId.charAt(0).toUpperCase() + pageId.slice(1);
    if(pageId === 'analytics') setTimeout(initChart, 150);
}

function showDashboard() {
    const id = document.getElementById('driverID').value;
    const pin = document.getElementById('password').value;
    const loginCard = document.getElementById('loginCard');

    if (id === "DRIVER786" && pin === "2026") {
        document.getElementById('loginPage').classList.add('hidden');
        document.getElementById('mainApp').classList.remove('hidden');
        renderHistory();
        updateVisuals();
    } else {
        loginCard.classList.add('shake');
        setTimeout(() => loginCard.classList.remove('shake'), 500);
    }
}

function toggleTheme() {
    document.documentElement.classList.toggle('dark');
    const isDark = document.documentElement.classList.contains('dark');
    document.getElementById('themeIcon').innerText = isDark ? '☾' : '☼';
    localStorage.setItem('hacklanceTheme', isDark ? 'dark' : 'light');
}

function updateDashboard() {
    const fare = parseFloat(document.getElementById('fareInput').value) || 0;
    const fuel = parseFloat(document.getElementById('fuelInput').value) || 0;
    const misc = parseFloat(document.getElementById('miscInput').value) || 0;
    const profit = fare - (fuel + misc);

    if (fare <= 0) return;

    rideHistory.push({
        date: new Date().toLocaleDateString('en-GB', { day:'2-digit', month:'short' }),
        day: new Date().toLocaleDateString('en-US', { weekday: 'short' }),
        fare, expenses: fuel + misc, profit
    });

    localStorage.setItem('hacklance_pro_v2', JSON.stringify(rideHistory));
    renderHistory();
    updateVisuals();
    
    document.querySelectorAll('.input-field').forEach(i => i.value = '');
}

function renderHistory() {
    const body = document.getElementById('historyBody');
    if (!rideHistory.length) {
        body.innerHTML = `<tr><td colspan="4" class="p-12 text-center text-slate-500 dark:text-slate-400">No history yet. Add a fare to start tracking performance.</td></tr>`;
        return;
    }

    body.innerHTML = rideHistory.slice().reverse().map(r => `
        <tr class="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800">
            <td class="p-6 text-xs font-bold text-slate-400 uppercase">${r.date}</td>
            <td class="p-6 font-bold">₹${r.fare.toLocaleString()}</td>
            <td class="p-6 text-rose-500 font-bold">₹${r.expenses.toLocaleString()}</td>
            <td class="p-6 font-black text-emerald-500 text-lg">₹${r.profit.toLocaleString()}</td>
        </tr>
    `).join('');
}

function updateVisuals() {
    const totals = rideHistory.reduce((acc, r) => {
        acc.fare += r.fare;
        acc.expenses += r.expenses;
        acc.profit += r.profit;
        return acc;
    }, { fare: 0, expenses: 0, profit: 0 });

    document.getElementById('statRevenue').innerText = `₹${totals.fare.toLocaleString()}`;
    document.getElementById('statExpenses').innerText = `₹${totals.expenses.toLocaleString()}`;
    document.getElementById('statProfit').innerText = `₹${totals.profit.toLocaleString()}`;

    const goalPercent = Math.min((totals.profit / DAILY_GOAL) * 100, 100).toFixed(0);
    document.getElementById('goalBar').style.width = goalPercent + "%";
    document.getElementById('goalPercent').innerText = goalPercent + "%";
}

function initChart() {
    const ctx = document.getElementById('earningsChart').getContext('2d');
    if (chart) chart.destroy();
    
    const weekMap = { Mon:0, Tue:0, Wed:0, Thu:0, Fri:0, Sat:0, Sun:0 };
    rideHistory.forEach(r => { if(weekMap.hasOwnProperty(r.day)) weekMap[r.day] += r.profit; });

    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Object.keys(weekMap),
            datasets: [{
                data: Object.values(weekMap),
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 4,
                tension: 0.4,
                fill: true,
                pointRadius: 4,
                pointBackgroundColor: '#6366f1'
            }]
        },
        options: { 
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { 
                y: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { weight: 'bold' } } },
                x: { grid: { display: false }, ticks: { font: { weight: 'bold' } } }
            }
        }
    });
}

function exportToPDF() {
    const element = document.getElementById('pageContainer');
    html2pdf().from(element).save('Hacklance_Pro_Report.pdf');
}