document.addEventListener('DOMContentLoaded', () => {
    loadAnalytics();

    const form = document.getElementById('churn-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        const btn = form.querySelector('.btn-vanguard');
        const originalText = btn.innerText;
        btn.innerText = 'EXECUTING ENGINE...';
        btn.disabled = true;

        try {
            const response = await fetch('/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();
            showResult(result);
        } catch (error) {
            console.error('Error:', error);
            alert('SYSTEM OFFLINE: RECHECK CORE CONNECTION.');
        } finally {
            btn.innerText = originalText;
            btn.disabled = false;
        }
    });

    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
        });
    });
});

async function loadAnalytics() {
    try {
        const response = await fetch('/analytics');
        const data = await response.json();
        
        animateValue('stat-total-obs', 0, data.summary.total_customers, 1200);
        document.getElementById('stat-churn-rate').innerText = data.summary.churn_rate.toFixed(1) + '%';
        document.getElementById('stat-avg-tenure').innerText = data.summary.avg_tenure.toFixed(1) + ' mo';
        document.getElementById('stat-avg-rev').innerText = '$' + data.summary.avg_charges.toFixed(2);
        
        renderContractChart(data.contract_churn);
        renderTenureChart(data.tenure_data);
        renderImportanceChart(data.importance);
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

function animateValue(id, start, end, duration) {
    const obj = document.getElementById(id);
    if (!obj) return;
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start).toLocaleString();
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

function renderContractChart(churnData) {
    const ctx = document.getElementById('contractChart').getContext('2d');
    const labels = Object.keys(churnData);
    const yesData = labels.map(l => churnData[l].Yes);
    const noData = labels.map(l => churnData[l].No);

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Retained',
                    data: noData,
                    backgroundColor: '#10b981',
                    borderColor: 'rgba(16, 185, 129, 0.5)',
                    borderWidth: 1
                },
                {
                    label: 'Churned',
                    data: yesData,
                    backgroundColor: '#fbbf24',
                    borderColor: 'rgba(251, 191, 36, 0.5)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: '#a1a1aa', font: { family: 'Inter', weight: 600 } } }
            },
            scales: {
                y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#a1a1aa' } },
                x: { grid: { display: false }, ticks: { color: '#a1a1aa' } }
            }
        }
    });
}

function renderTenureChart(tenureData) {
    const ctx = document.getElementById('tenureChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: Object.keys(tenureData),
            datasets: [{
                label: 'Variance',
                data: Object.values(tenureData),
                borderColor: '#ffffff',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                fill: true,
                tension: 0.2,
                pointRadius: 0,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#a1a1aa' } },
                x: { grid: { display: false }, ticks: { color: '#a1a1aa' } }
            }
        }
    });
}

function renderImportanceChart(importanceData) {
    if (!importanceData || Object.keys(importanceData).length === 0) return;
    
    const ctx = document.getElementById('importanceChart').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(importanceData).map(k => k.replace('_', ' ')),
            datasets: [{
                label: 'Impact Score',
                data: Object.values(importanceData),
                backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 400, 0);
                    gradient.addColorStop(0, '#10b981');
                    gradient.addColorStop(1, 'rgba(16, 185, 129, 0.1)');
                    return gradient;
                },
                borderWidth: 0
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#a1a1aa' } },
                y: { grid: { display: false }, ticks: { color: '#a1a1aa' } }
            }
        }
    });
}

function showResult(result) {
    const overlay = document.getElementById('result-overlay');
    const label = document.getElementById('risk-label');
    const percent = document.getElementById('risk-percent');
    const hex = document.getElementById('risk-circle-border');
    
    const prob = (result.probability * 100).toFixed(1);
    percent.innerText = prob + '%';
    label.innerText = result.churn === 1 ? 'HIGH RISK' : 'LOW RISK';
    
    if (result.churn === 1) {
        hex.style.borderColor = '#fbbf24';
        percent.style.color = '#fbbf24';
        label.style.color = '#fbbf24';
        hex.style.boxShadow = '0 0 30px rgba(251, 191, 36, 0.2)';
    } else {
        hex.style.borderColor = '#10b981';
        percent.style.color = '#10b981';
        label.style.color = '#10b981';
        hex.style.boxShadow = '0 0 30px rgba(16, 185, 129, 0.2)';
    }
    
    overlay.classList.add('active');
}

function closeResult() {
    const overlay = document.getElementById('result-overlay');
    overlay.classList.remove('active');
}
