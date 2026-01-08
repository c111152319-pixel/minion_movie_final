// script.js
let GLOBAL_MOVIE_LIST = [];

document.addEventListener('DOMContentLoaded', () => {
    if (typeof MOVIE_CSV_DATA === 'undefined') {
        alert("錯誤：找不到資料檔 data.js");
        return;
    }

    // 綁定按鈕事件 (對應 HTML 的 ID)
    document.getElementById('btn-show-revenue').addEventListener('click', () => showSortedList('revenue'));
    document.getElementById('btn-show-rating').addEventListener('click', () => showSortedList('rating'));
    document.getElementById('btn-close-modal').addEventListener('click', closeModal);
    document.getElementById('data-modal').addEventListener('click', (e) => {
        if (e.target.id === 'data-modal') closeModal();
    });

    processData(MOVIE_CSV_DATA);
});

function closeModal() {
    document.getElementById('data-modal').classList.add('hidden');
}

function processData(csvText) {
    // 使用 PapaParse 解析 CSV
    Papa.parse(csvText, {
        header: true, // 這次我們開啟 header 模式，比較好讀取欄位
        skipEmptyLines: true,
        complete: function (results) {
            analyzeMovieData(results.data);
        }
    });
}

function analyzeMovieData(data) {
    let totalMovies = data.length;
    let totalRevenue = 0;
    let highRatingCount = 0; // 評分 > 8.0
    let blockbusters = 0;    // 票房 > 10億

    GLOBAL_MOVIE_LIST = data.map(item => {
        const revenue = parseFloat(item.Revenue);
        const rating = parseFloat(item.Rating);
        
        // 累加數據
        totalRevenue += revenue;
        if (rating >= 8.0) highRatingCount++;
        if (revenue >= 1000000000) blockbusters++;

        return {
            rank: item.Rank,
            title: item.Title,
            genre: item.Genre,
            revenue: revenue,
            rating: rating,
            year: item.Year
        };
    });

    // 計算平均票房 (億美元)
    const avgRevenue = (totalRevenue / totalMovies / 100000000).toFixed(2);
    
    // 更新畫面上方的卡片數據
    document.getElementById('stat-total-movies').textContent = totalMovies;
    document.getElementById('stat-avg-revenue').textContent = `$${avgRevenue}億`;
    document.getElementById('stat-high-rating').textContent = highRatingCount;
    document.getElementById('stat-blockbusters').textContent = blockbusters;
}

function showSortedList(type) {
    const modal = document.getElementById('data-modal');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-list-body');
    
    modal.classList.remove('hidden');
    body.innerHTML = '';

    let sorted = [...GLOBAL_MOVIE_LIST];

    if (type === 'revenue') {
        title.textContent = "💰 票房排行榜 (Top Revenue)";
        // 票房由高到低排序
        sorted.sort((a, b) => b.revenue - a.revenue);
    } else if (type === 'rating') {
        title.textContent = "⭐ 觀眾好評榜 (Top Rated)";
        // 評分由高到低排序
        sorted.sort((a, b) => b.rating - a.rating);
    }

    // 生成表格內容
    sorted.forEach((movie, index) => {
        const tr = document.createElement('tr');
        tr.className = "border-b border-slate-700/50 hover:bg-slate-700/30 transition";

        // 根據評分給予顏色 (超過 8.0 為金色，否則為白色)
        const ratingColor = movie.rating >= 8.0 ? 'text-yellow-400 font-bold' : 'text-slate-300';
        
        // 格式化票房數字 (轉成百萬美元 M)
        const revenueText = (movie.revenue / 1000000).toFixed(1) + ' M';

        tr.innerHTML = `
            <td class="py-3 px-2 text-slate-400">#${index + 1}</td>
            <td class="py-3 px-2 font-semibold text-white">
                ${movie.title} <span class="text-xs text-slate-500 ml-1">(${movie.year})</span>
            </td>
            <td class="py-3 px-2 text-right text-slate-300">$${revenueText}</td>
            <td class="py-3 px-2 text-right ${ratingColor}">
                ★ ${movie.rating}
            </td>
        `;
        body.appendChild(tr);
    });
}